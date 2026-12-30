import { ImapFlow } from 'imapflow';
import { simpleParser } from 'mailparser';
import { randomInt } from 'crypto';

const usedAliases = new Set<string>();

export interface EmailClientConfig {
  user: string;
  host: string;
  port: number;
  password: string;
}

/**
 * Generates a unique alias that delivers into TEST_EMAIL_USER's IMAP inbox.
 * For Gmail domains, uses dot-aliasing (no '+') because Knimbus QA's
 * /ws/sendEmailOTP endpoint does not deliver OTPs to '+' aliases.
 * Falls back to plus-addressing for non-Gmail domains.
 */
export function createTestEmailAlias(tag: string): string {
  const baseEmail = process.env.TEST_EMAIL_USER?.trim();
  if (!baseEmail || !baseEmail.includes('@')) {
    throw new Error('TEST_EMAIL_USER must be defined as a valid email address in .env');
  }
  const [rawLocal, rawDomain] = baseEmail.split('@');
  const domain = rawDomain.toLowerCase();
  const baseLocal = rawLocal.split('+')[0];

  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    const plain = baseLocal.replace(/\./g, '');
    const slotCount = plain.length - 1;
    if (slotCount >= 1) {
      const maxMask = (1 << Math.min(slotCount, 30)) - 1;
      for (let attempt = 0; attempt < 50; attempt++) {
        const mask = randomInt(1, maxMask + 1);
        let dotted = plain[0];
        for (let i = 1; i < plain.length; i++) {
          if (i - 1 < 30 && (mask & (1 << (i - 1))) !== 0) {
            dotted += '.';
          }
          dotted += plain[i];
        }
        const candidate = `${dotted}@${rawDomain}`;
        const normalized = candidate.toLowerCase();
        if (normalized !== baseEmail.toLowerCase() && !usedAliases.has(normalized)) {
          usedAliases.add(normalized);
          return candidate;
        }
      }
    }
  }

  return `${baseLocal}+${tag}_${Date.now()}@${rawDomain}`;
}

export class TestEmailClient {
  private readonly config: EmailClientConfig;

  constructor(config?: Partial<EmailClientConfig>) {
    const user = (config?.user ?? process.env.TEST_EMAIL_USER ?? '').trim();
    const host = (config?.host ?? process.env.TEST_EMAIL_IMAP_HOST ?? 'imap.gmail.com').trim();
    const port = Number(config?.port ?? process.env.TEST_EMAIL_IMAP_PORT ?? 993);
    const password = (config?.password ?? process.env.TEST_EMAIL_IMAP_PASSWORD ?? '').replace(/\s+/g, '');

    if (!user || !password) {
      throw new Error('TEST_EMAIL_USER and TEST_EMAIL_IMAP_PASSWORD must be defined in .env');
    }

    this.config = { user, host, port, password };
  }

  private async connect(): Promise<ImapFlow> {
    const client = new ImapFlow({
      host: this.config.host,
      port: this.config.port,
      secure: true,
      auth: {
        user: this.config.user,
        pass: this.config.password,
      },
      logger: false,
    });
    await client.connect();
    return client;
  }

  private async findMatchingEmailValue(
    recipient: string,
    pattern: RegExp,
    options: { since?: Date; timeoutMs?: number; pollIntervalMs?: number; label: string; subjectOrBodyHint?: RegExp; allowRawHtml?: boolean }
  ): Promise<string> {
    const normalizedRecipient = recipient.trim().toLowerCase();
    const sinceMs = options.since ? options.since.getTime() : 0;
    const timeoutMs = options.timeoutMs ?? 60000;
    const pollIntervalMs = options.pollIntervalMs ?? 3000;
    const deadline = Date.now() + timeoutMs;
    const mailboxes = ['INBOX', '[Gmail]/Spam'];

    console.log(`[TestEmailClient] Waiting for ${options.label} sent to ${normalizedRecipient}...`);

    while (Date.now() < deadline) {
      let client: ImapFlow | null = null;
      try {
        client = await this.connect();

        for (const mailboxName of mailboxes) {
          let lock;
          try {
            lock = await client.getMailboxLock(mailboxName);
          } catch {
            continue;
          }

          try {
            const total = client.mailbox ? client.mailbox.exists : 0;
            if (total === 0) continue;

            const startSeq = Math.max(1, total - 24);
            const messages: Array<{ uid: number; date: Date; toAddresses: string[]; subject: string }> = [];

            for await (const msg of client.fetch(`${startSeq}:*`, { uid: true, envelope: true, internalDate: true })) {
              const rawDate = msg.internalDate ?? msg.envelope?.date ?? new Date(0);
              const msgDate = rawDate instanceof Date ? rawDate : new Date(rawDate);
              const toAddresses = (msg.envelope?.to ?? [])
                .map((addr) => (addr.address ?? '').trim().toLowerCase())
                .filter(Boolean);
              messages.push({ uid: msg.uid, date: msgDate, toAddresses, subject: msg.envelope?.subject ?? '' });
            }

            // Check newest messages first
            messages.sort((a, b) => b.date.getTime() - a.date.getTime());

            for (const msg of messages) {
              if (sinceMs && msg.date.getTime() < sinceMs) continue;
              if (!msg.toAddresses.includes(normalizedRecipient)) continue;

              const downloaded = await client.fetchOne(String(msg.uid), { source: true }, { uid: true });
              if (!downloaded || !downloaded.source) continue;

              const parsed = await simpleParser(downloaded.source);
              const textBody = parsed.text ?? '';
              const rawHtml = typeof parsed.html === 'string' ? parsed.html : '';
              const strippedHtml = rawHtml
                .replace(/<style[\s\S]*?<\/style>/gi, ' ')
                .replace(/<script[\s\S]*?<\/script>/gi, ' ')
                .replace(/<[^>]+>/g, ' ');

              if (options.subjectOrBodyHint) {
                const haystack = `${msg.subject}\n${textBody}\n${strippedHtml}`;
                if (!options.subjectOrBodyHint.test(haystack)) continue;
              }

              const match =
                textBody.match(pattern) ??
                strippedHtml.match(pattern) ??
                (options.allowRawHtml ? rawHtml.match(pattern) : null);
              if (match) {
                console.log(`[TestEmailClient] Found ${options.label} for ${normalizedRecipient} in ${mailboxName} (subject: "${msg.subject}").`);
                return match[1] ?? match[0];
              }
            }
          } finally {
            lock.release();
          }
        }
      } catch (err) {
        console.warn(`[TestEmailClient] IMAP poll warning: ${(err as Error).message}`);
      } finally {
        if (client) {
          await client.logout().catch(() => {});
        }
      }

      if (Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
      }
    }

    throw new Error(`Timed out after ${timeoutMs}ms waiting for ${options.label} sent to ${normalizedRecipient}`);
  }

  async getLatestOtp(email: string, since?: Date, timeoutMs = 60000): Promise<string> {
    return this.findMatchingEmailValue(email, /\b(\d{6})\b/, {
      since,
      timeoutMs,
      label: '6-digit OTP',
      subjectOrBodyHint: /\b(otp|one[\s-]?time|verification code)\b/i,
      allowRawHtml: false,
    });
  }

  async getResetLink(email: string, since?: Date, timeoutMs = 60000): Promise<string> {
    return this.findMatchingEmailValue(
      email,
      /(https:\/\/[^\s"'<>]+\/portal\/v2\/default\/verifyToken\?token=[a-z0-9-]+)/i,
      {
        since,
        timeoutMs,
        label: 'password reset link',
        allowRawHtml: true,
      }
    );
  }

  async getRegistrationPassword(email: string, since?: Date, timeoutMs = 60000): Promise<string> {
    return this.findMatchingEmailValue(
      email,
      /Password\s*:\s*([A-Za-z0-9!@#$%^&*()_+=\-{}[\];~]+)/i,
      {
        since,
        timeoutMs,
        label: 'temporary registration password',
        subjectOrBodyHint: /(Registration Successful|credential|Knimbus)/i,
        allowRawHtml: false,
      }
    );
  }
}
