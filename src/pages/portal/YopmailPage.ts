import { Locator, Page } from '@playwright/test';

export class YopmailPage {
  readonly page: Page;
  private readonly emailInput: Locator;
  private readonly openInboxButton: Locator;
  private readonly refreshButton: Locator;
  private readonly captchaPrompt: Locator;
  private readonly emailBodyFrame: ReturnType<Page['frameLocator']>;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.locator('#yp-name');
    this.openInboxButton = page.getByRole('button', { name: 'Open inbox' });
    this.refreshButton = page.getByRole('button', { name: 'Refresh', exact: true }).or(page.locator('#refresh')).first();
    this.captchaPrompt = page.getByText(/Complete the CAPTCHA to continue|Please confirm you're human to continue/i);
    this.emailBodyFrame = page.frameLocator('main iframe, iframe#ifmail').first();
  }

  /**
   * Navigates to YOPmail's landing page, submits the inbox prefix, and waits for webmail (/wm).
   */
  private async openInbox(email: string): Promise<void> {
    const inboxName = email.split('@')[0].trim();
    await this.page.goto('https://yopmail.com/', { waitUntil: 'domcontentloaded' });
    await this.emailInput.fill(inboxName);
    await this.openInboxButton.click();
    await this.page.waitForURL(/yopmail\.com\/wm/, { timeout: 15000 }).catch(() => {});
  }

  private async throwIfCaptchaBlocked(): Promise<void> {
    if (await this.captchaPrompt.isVisible().catch(() => false)) {
      throw new Error(
        '[Yopmail] Blocked by YOPmail CAPTCHA ("Complete the CAPTCHA to continue"). Automated inbox reading cannot bypass CAPTCHA.'
      );
    }
  }

  private async pollInbox<T>(timeoutSeconds: number, extractor: () => Promise<T | null>): Promise<T | null> {
    const deadline = Date.now() + timeoutSeconds * 1000;

    while (Date.now() < deadline) {
      await this.throwIfCaptchaBlocked();

      try {
        const result = await extractor();
        if (result !== null) {
          return result;
        }
      } catch {
        // Frame or inbox list might still be refreshing or loading
      }

      if (Date.now() >= deadline) {
        break;
      }

      if (await this.refreshButton.isVisible({ timeout: 2000 }).catch(() => false)) {
        await this.refreshButton.click({ timeout: 3000 }).catch(() => {});
      }
      await this.page.waitForTimeout(2500);
    }

    await this.throwIfCaptchaBlocked();
    return null;
  }

  async getLatestOtp(email: string): Promise<string> {
    console.log(`[Yopmail] Fetching OTP for ${email}...`);
    await this.openInbox(email);

    let lastEmailText = '';
    const otp = await this.pollInbox(45, async () => {
      lastEmailText = await this.emailBodyFrame.locator('body').innerText({ timeout: 3000 });
      const match = lastEmailText.match(/\b\d{6}\b/);
      return match ? match[0] : null;
    });

    if (!otp) {
      throw new Error(`Could not find a 6-digit OTP in the Yopmail email body. Email body: ${lastEmailText}`);
    }

    console.log(`[Yopmail] Successfully extracted OTP: ${otp}`);
    return otp;
  }

  async getResetLink(email: string): Promise<string> {
    console.log(`[Yopmail] Fetching Reset Link for ${email}...`);
    await this.openInbox(email);

    let lastEmailText = '';
    const resetLink = await this.pollInbox(45, async () => {
      lastEmailText = await this.emailBodyFrame.locator('body').innerText({ timeout: 3000 });
      const match = lastEmailText.match(/https:\/\/[^\s\/]+\/portal\/v2\/default\/verifyToken\?token=[a-z0-9-]+/);
      return match ? match[0] : null;
    });

    if (!resetLink) {
      throw new Error(`Could not find a reset link in the Yopmail email body. Email body: ${lastEmailText}`);
    }

    console.log(`[Yopmail] Successfully extracted Reset Link: ${resetLink}`);
    return resetLink;
  }

  private matchesSubject(text: string, expectedPattern?: string | RegExp): boolean {
    if (!expectedPattern) {
      return true;
    }
    return typeof expectedPattern === 'string'
      ? text.toLowerCase().includes(expectedPattern.toLowerCase())
      : expectedPattern.test(text);
  }

  /**
   * Waits for and retrieves the title/subject of the latest email for a given user on Yopmail.
   * Supports both the updated /wm message-list DOM and legacy #ifinbox iframe.
   */
  async getLatestEmailTitle(email: string, expectedPattern?: string | RegExp, timeoutSeconds = 30): Promise<string> {
    console.log(`[Yopmail] Fetching latest email title for ${email}...`);
    await this.openInbox(email);

    const matchedSubject = await this.pollInbox(timeoutSeconds, async () => {
      // Updated YOPmail /wm UI renders message rows alongside checkboxes inside <main>
      const wmMessageButtons = this.page.locator('main div:has(> input[type="checkbox"]) button');
      const count = await wmMessageButtons.count().catch(() => 0);

      if (count > 0) {
        const inspectCount = Math.min(count, 5);
        for (let i = 0; i < inspectCount; i++) {
          const rowText = (await wmMessageButtons.nth(i).innerText({ timeout: 2000 })).replace(/\s+/g, ' ').trim();
          if (this.matchesSubject(rowText, expectedPattern)) {
            console.log(`[Yopmail] Found email title: "${rowText}"`);
            return rowText;
          }
        }
        return null;
      }

      // Legacy fallback (#ifinbox)
      const inboxFrame = this.page.frameLocator('iframe#ifinbox');
      const firstMail = inboxFrame.locator('.m').first();
      if (!(await firstMail.isVisible({ timeout: 2000 }))) {
        return null;
      }

      const subject = (await firstMail.locator('.lms').innerText({ timeout: 2000 })).trim();
      if (this.matchesSubject(subject, expectedPattern)) {
        console.log(`[Yopmail] Found email title: "${subject}"`);
        return subject;
      }

      return null;
    });

    if (!matchedSubject) {
      throw new Error(`[Yopmail] Expected email matching pattern "${expectedPattern}" was not found in ${email} inbox within ${timeoutSeconds}s.`);
    }

    return matchedSubject;
  }
}
