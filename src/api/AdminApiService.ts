import { APIRequestContext, APIResponse, chromium, request } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';
import { DashboardLoginPage } from '../pages/dashboard/DashboardLoginPage';
dotenv.config();

type StorageState = Awaited<ReturnType<APIRequestContext['storageState']>>;

interface SessionCacheFile {
  sessions?: Record<string, StorageState>;
  cooldowns?: Record<string, number>;
}

export class AdminApiService {
  private static readonly MAX_RATE_LIMIT_RETRIES = 4;
  private static readonly BASE_RETRY_DELAY_MS = 2000;
  private static readonly MAX_RETRY_DELAY_MS = 16000;
  private static readonly COOLDOWN_AFTER_429_MS = 25000;
  private static readonly SESSION_CACHE_FILE = path.resolve(process.cwd(), 'test-results', '.admin-api-session.json');
  private static sessionCache = new Map<string, StorageState>();
  private static cooldownCache = new Map<string, number>();
  private static pendingLogins = new Map<string, Promise<StorageState>>();

  private apiContext: APIRequestContext | null = null;
  private readonly baseUrl: string;
  private cacheKey: string | null = null;
  private cachedElibraryDTO: any = null;

  constructor() {
    this.baseUrl = process.env.DASHBOARD_URL || 'https://qa-v2.knimbus.com';
    // We assume the API is at the same base domain. Adjust if API is on a different subdomain.
    // In our capture, login was at https://qa-v2.knimbus.com/login
  }

  private getDefaultHeaders() {
    return {
      'Accept': 'application/json, text/plain, */*',
      'Content-Type': 'application/json;charset=UTF-8',
      'Origin': this.baseUrl,
      'Referer': `${this.baseUrl}/`
    };
  }

  private getSessionCacheKey(username: string): string {
    return `${this.baseUrl}|${username}`;
  }

  private readCacheFile(): SessionCacheFile {
    try {
      if (!fs.existsSync(AdminApiService.SESSION_CACHE_FILE)) {
        return {};
      }
      const parsed = JSON.parse(fs.readFileSync(AdminApiService.SESSION_CACHE_FILE, 'utf-8')) as SessionCacheFile;
      if (parsed && typeof parsed === 'object') {
        return parsed;
      }
    } catch {
      // Ignore corrupt/unavailable cache file.
    }
    return {};
  }

  private writeCacheFile(updater: (data: SessionCacheFile) => void) {
    try {
      const dir = path.dirname(AdminApiService.SESSION_CACHE_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const data = this.readCacheFile();
      updater(data);
      fs.writeFileSync(AdminApiService.SESSION_CACHE_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch {
      // Disk cache is best-effort; in-memory cache still works within the worker.
    }
  }

  private readCachedSession(cacheKey: string): StorageState | null {
    const inMemory = AdminApiService.sessionCache.get(cacheKey);
    if (inMemory) {
      return inMemory;
    }

    const fromDisk = this.readCacheFile().sessions?.[cacheKey];
    if (fromDisk) {
      AdminApiService.sessionCache.set(cacheKey, fromDisk);
      return fromDisk;
    }

    return null;
  }

  private stripTransientCookies(state: StorageState): StorageState {
    return {
      ...state,
      cookies: state.cookies.filter((c) => c.name !== '_rndKy')
    };
  }

  private writeCachedSession(cacheKey: string, state: StorageState) {
    const sanitized = this.stripTransientCookies(state);
    AdminApiService.sessionCache.set(cacheKey, sanitized);
    this.writeCacheFile((data) => {
      data.sessions = data.sessions || {};
      data.sessions[cacheKey] = sanitized;
    });
  }

  private clearCachedSession(cacheKey: string) {
    AdminApiService.sessionCache.delete(cacheKey);
    this.writeCacheFile((data) => {
      if (data.sessions?.[cacheKey]) {
        delete data.sessions[cacheKey];
      }
    });
  }

  private getCooldownUntil(): number {
    const inMemory = AdminApiService.cooldownCache.get(this.baseUrl) || 0;
    if (inMemory > 0) {
      return inMemory;
    }
    const fromDisk = this.readCacheFile().cooldowns?.[this.baseUrl] || 0;
    if (fromDisk > 0) {
      AdminApiService.cooldownCache.set(this.baseUrl, fromDisk);
    }
    return fromDisk;
  }

  private setCooldownUntil(untilMs: number) {
    AdminApiService.cooldownCache.set(this.baseUrl, untilMs);
    this.writeCacheFile((data) => {
      data.cooldowns = data.cooldowns || {};
      if (untilMs > 0) {
        data.cooldowns[this.baseUrl] = untilMs;
      } else {
        delete data.cooldowns[this.baseUrl];
      }
    });
  }

  private async waitForCooldownIfActive() {
    const remainingMs = this.getCooldownUntil() - Date.now();
    if (remainingMs <= 0) {
      return;
    }
    const waitMs = Math.min(remainingMs, AdminApiService.COOLDOWN_AFTER_429_MS);
    console.warn(
      `[AdminApiService] Previous 429 rate-limit cooldown active. Waiting ${Math.ceil(waitMs / 1000)}s before retrying login...`
    );
    await new Promise((resolve) => setTimeout(resolve, waitMs));
  }

  /**
   * Computes wait time before retrying a 429 response, honoring Retry-After if provided.
   */
  private getRetryDelayMs(res: APIResponse, attempt: number): number {
    const retryAfter = res.headers()['retry-after'];
    if (retryAfter) {
      const numericSeconds = Number(retryAfter);
      if (!Number.isNaN(numericSeconds) && numericSeconds > 0) {
        return Math.min(Math.max(numericSeconds * 1000, 1000), 30000);
      }

      const retryDateMs = Date.parse(retryAfter);
      if (!Number.isNaN(retryDateMs)) {
        const deltaMs = retryDateMs - Date.now();
        if (deltaMs > 0) {
          return Math.min(Math.max(deltaMs, 1000), 30000);
        }
      }
    }

    const expDelay = Math.min(
      AdminApiService.BASE_RETRY_DELAY_MS * Math.pow(2, attempt),
      AdminApiService.MAX_RETRY_DELAY_MS
    );
    const jitter = Math.floor(Math.random() * 1000);
    return expDelay + jitter;
  }

  /**
   * Executes an API call and automatically retries when the server responds with HTTP 429.
   */
  private async executeWithRateLimitRetry(
    actionName: string,
    requestFn: () => Promise<APIResponse>,
    maxRetries = AdminApiService.MAX_RATE_LIMIT_RETRIES
  ): Promise<APIResponse> {
    let lastResponse!: APIResponse;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      lastResponse = await requestFn();
      if (lastResponse.status() !== 429) {
        return lastResponse;
      }

      if (attempt === maxRetries) {
        break;
      }

      const delayMs = this.getRetryDelayMs(lastResponse, attempt);
      console.warn(
        `[AdminApiService] Rate limited (429) during ${actionName}. Waiting ${Math.ceil(delayMs / 1000)}s before retry ${attempt + 1}/${maxRetries}...`
      );
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }

    return lastResponse;
  }

  private async isSessionValid(ctx: APIRequestContext): Promise<boolean> {
    try {
      const res = await this.executeWithRateLimitRetry('session check', () =>
        ctx.get('/ws/getElibraryDTO', { maxRedirects: 0, timeout: 30000 })
      );
      if (res.status() !== 200) {
        return false;
      }
      const data = await res.json();
      if (data?.elibraryInfoDTO) {
        this.cachedElibraryDTO = data;
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  private async primeFreshRndKy(authContext: APIRequestContext): Promise<void> {
    let targetPath = '/';
    for (let hop = 0; hop < 3; hop++) {
      const res = await authContext.get(targetPath, { maxRedirects: 0 }).catch(() => null);
      if (!res) break;

      const state = await authContext.storageState();
      if (state.cookies.some((c) => c.name === '_rndKy')) {
        return;
      }

      const location = res.headers()['location'];
      if (res.status() >= 300 && res.status() < 400 && location) {
        targetPath = location.replace(/^http:\/\//i, 'https://');
        continue;
      }
      break;
    }

    // Fallback: hit /ws/getElibrary if root route did not set _rndKy
    await authContext.get('/ws/getElibrary', { maxRedirects: 0 }).catch(() => {});
  }

  private async authenticateViaBrowserUi(username: string, password: string, cacheKey: string): Promise<StorageState> {
    console.warn(`[AdminApiService] Establishing admin session via browser UI fallback (${this.baseUrl})...`);
    const browser = await chromium.launch({ headless: true });

    try {
      const context = await browser.newContext();
      const page = await context.newPage();
      const dashboardLoginPage = new DashboardLoginPage(page);

      await dashboardLoginPage.login(username, password, this.baseUrl);
      await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => { });

      const state = await context.storageState();
      const verifyCtx = await request.newContext({
        baseURL: this.baseUrl,
        extraHTTPHeaders: this.getDefaultHeaders(),
        storageState: state
      });

      try {
        if (!(await this.isSessionValid(verifyCtx))) {
          throw new Error('Browser UI login completed, but /ws/getElibraryDTO session check failed.');
        }
      } finally {
        await verifyCtx.dispose();
      }

      this.setCooldownUntil(0);
      this.writeCachedSession(cacheKey, state);
      return state;
    } finally {
      await browser.close();
    }
  }

  private async authenticateFreshSession(username: string, password: string, cacheKey: string): Promise<StorageState> {
    const existingPending = AdminApiService.pendingLogins.get(cacheKey);
    if (existingPending) {
      return await existingPending;
    }

    const loginPromise = (async () => {
      const hadActiveCooldown = this.getCooldownUntil() > Date.now();
      await this.waitForCooldownIfActive();

      const authContext = await request.newContext({
        baseURL: this.baseUrl,
        extraHTTPHeaders: this.getDefaultHeaders()
      });

      try {
        // Always fetch a fresh _rndKy and load-balancer cookies before posting credentials.
        await this.primeFreshRndKy(authContext);

        const maxRetries = hadActiveCooldown ? 2 : AdminApiService.MAX_RATE_LIMIT_RETRIES;
        const loginRes = await this.executeWithRateLimitRetry(
          'API login',
          () => authContext.post('/login', { data: { username, password } }),
          maxRetries
        );

        if (loginRes.status() === 429) {
          this.setCooldownUntil(Date.now() + AdminApiService.COOLDOWN_AFTER_429_MS);
          throw new Error(`API Login failed with status: ${loginRes.status()}`);
        }

        if (!loginRes.ok()) {
          throw new Error(`API Login failed with status: ${loginRes.status()}`);
        }

        this.setCooldownUntil(0);

        const loginText = await loginRes.text();
        if (loginText) {
          try {
            const loginJson = JSON.parse(loginText);
            if (loginJson?.signin === 'FALSE') {
              const reason = loginJson.errorLockedMessage || 'Invalid credentials or locked account';
              if (/forbidden|refresh|not allowed/i.test(reason)) {
                console.warn(`[AdminApiService] API login rejected ("${reason}"). Trying browser UI fallback...`);
                return await this.authenticateViaBrowserUi(username, password, cacheKey);
              }
              throw new Error(`API Login rejected: ${reason}`);
            }
          } catch (err) {
            if (err instanceof Error && err.message.startsWith('API Login rejected:')) {
              throw err;
            }
          }
        }

        // Also add logging just like the UI does (optional, but good for parity)
        await authContext.post('/ws/addLogging', {
          data: { action: 'Login', actionValue: 'Login Success' }
        }).catch(() => { });

        const state = await authContext.storageState();
        this.writeCachedSession(cacheKey, state);
        return state;
      } finally {
        await authContext.dispose();
      }
    })();

    AdminApiService.pendingLogins.set(cacheKey, loginPromise);
    try {
      return await loginPromise;
    } finally {
      AdminApiService.pendingLogins.delete(cacheKey);
    }
  }

  /**
   * Initializes the API context and authenticates the user, reusing a valid cached session
   * when available to prevent 429 rate-limit errors on /login.
   * This MUST be called before any other methods.
   */
  async login(username = process.env.ADMIN_USER as string, password = process.env.ADMIN_PASSWORD as string) {
    if (!username || !password) {
      throw new Error('Admin credentials are missing. Check ADMIN_USER and ADMIN_PASSWORD in .env');
    }

    const cacheKey = this.getSessionCacheKey(username);
    this.cacheKey = cacheKey;

    const cachedState = this.readCachedSession(cacheKey);
    if (cachedState) {
      const cachedContext = await request.newContext({
        baseURL: this.baseUrl,
        extraHTTPHeaders: this.getDefaultHeaders(),
        storageState: cachedState
      });

      if (await this.isSessionValid(cachedContext)) {
        this.apiContext = cachedContext;
        console.log(`[AdminApiService] Reused cached API session for ${username}.`);
        return;
      }

      await cachedContext.dispose();
      this.clearCachedSession(cacheKey);
    }

    console.log(`[AdminApiService] Authenticating ${username} via API...`);
    const freshState = await this.authenticateFreshSession(username, password, cacheKey);
    this.apiContext = await request.newContext({
      baseURL: this.baseUrl,
      extraHTTPHeaders: this.getDefaultHeaders(),
      storageState: freshState
    });
    console.log(`[AdminApiService] API Authentication successful.`);
  }

  /**
   * Helper to ensure the API context is initialized.
   */
  private getContext(): APIRequestContext {
    if (!this.apiContext) {
      throw new Error('AdminApiService is not authenticated. Call login() first.');
    }
    return this.apiContext;
  }

  /**
   * Fetches the current library configuration (DTO) from the server.
   */
  private async getElibraryDTO() {
    if (this.cachedElibraryDTO) {
      const dto = this.cachedElibraryDTO;
      this.cachedElibraryDTO = null;
      return dto;
    }
    const context = this.getContext();
    const res = await this.executeWithRateLimitRetry('getElibraryDTO', () =>
      context.get('/ws/getElibraryDTO', { maxRedirects: 0, timeout: 30000 })
    );
    if (!res.ok()) throw new Error(`Failed to fetch Elibrary DTO: ${res.status()}`);
    return await res.json();
  }

  /**
   * Saves the modified library configuration (DTO) back to the server.
   */
  private async saveElibraryDTO(dto: any) {
    const context = this.getContext();
    // Send the exact same DTO to the distinct API endpoints for each setting
    // The backend extracts the relevant field based on the endpoint called.
    const endpoints = [
      '/ws/updateRegistrationDomain',
      '/ws/updateSelfRegnStatus',
      '/ws/updateAutomatedUserApprovalStatus',
      '/ws/updateTwoFactorAuthStatus',
      '/ws/updateLibraryCustomFields',
      '/ws/updateLibraryAuthDenials'
    ];

    for (const endpoint of endpoints) {
      console.log(`[API Admin] Sending update to ${endpoint}...`);
      const res = await this.executeWithRateLimitRetry(endpoint, () =>
        context.post(endpoint, {
          data: dto
        })
      );

      if (!res.ok()) {
        const text = await res.text();
        throw new Error(`Failed to update admin settings at ${endpoint}: ${res.status()} ${text}`);
      }
    }

    console.log('[API Admin] Successfully updated all security settings via distinct endpoints.');
  }

  /**
   * Batch updates multiple security settings in a single API call for maximum performance.
   * Only the provided properties in `settings` will be updated.
   */
  async updateSecuritySettings(settings: {
    selfRegistration?: boolean;
    automatedVerification?: boolean;
    twoFactorAuth?: boolean;
    domainRestriction?: string[];
    authDenyPatterns?: { denialPatterns: string[], allowedPatterns: string[] | null };
    mandatoryFields?: { fields: string[], isMandatory: boolean };
  }) {
    console.log('[AdminApiService] Fetching current security settings...');
    const dto = await this.getElibraryDTO();
    let needsSave = false;

    const info = dto.elibraryInfoDTO;

    if (settings.selfRegistration !== undefined && info.isSelfRegnAllowed !== settings.selfRegistration) {
      console.log(`[AdminApiService] Updating Self Registration -> ${settings.selfRegistration}`);
      info.isSelfRegnAllowed = settings.selfRegistration;
      needsSave = true;
    }

    if (settings.automatedVerification !== undefined && info.isAutomatedApprovalEnabled !== settings.automatedVerification) {
      console.log(`[AdminApiService] Updating Automated Verification -> ${settings.automatedVerification}`);
      info.isAutomatedApprovalEnabled = settings.automatedVerification;
      needsSave = true;
    }

    if (settings.twoFactorAuth !== undefined && info.is2FAEnabled !== settings.twoFactorAuth) {
      console.log(`[AdminApiService] Updating Two-Factor Auth -> ${settings.twoFactorAuth}`);
      info.is2FAEnabled = settings.twoFactorAuth;
      needsSave = true;
    }

    if (settings.domainRestriction !== undefined) {
      // The API expects a comma-separated string (e.g. "yopmail.com, test.com" or just "yopmail.com")
      // An empty array means no restriction (empty string)
      const domainString = settings.domainRestriction.join(', ');
      // The API might store it as null if empty, or just empty string. Let's use empty string.
      const currentDomainString = info.eLibRegistrationDomain || '';
      if (currentDomainString !== domainString) {
        console.log(`[AdminApiService] Updating Domain Restriction -> [${domainString}]`);
        info.eLibRegistrationDomain = domainString;
        needsSave = true;
      }
    }

    if (settings.authDenyPatterns !== undefined) {
      console.log(`[AdminApiService] Updating Auth Denial Patterns -> ${JSON.stringify(settings.authDenyPatterns)}`);
      info.authDenyPatterns = settings.authDenyPatterns;
      needsSave = true;
    }

    if (settings.mandatoryFields) {
      const customFields = JSON.parse(info.eLibCustomFields || '[]');
      let fieldsChanged = false;

      for (const field of customFields) {
        if (settings.mandatoryFields.isMandatory) {
          // If fields array is empty, enable ALL fields. Otherwise, only enable the specific ones in the array.
          const shouldBeMandatory = settings.mandatoryFields.fields.length === 0 ? true : settings.mandatoryFields.fields.includes(field.fieldName);
          if (field.isMandatory !== shouldBeMandatory) {
            field.isMandatory = shouldBeMandatory;
            fieldsChanged = true;
          }
        } else {
          // If isMandatory is false and fields array is empty, disable ALL mandatory fields.
          // Otherwise, only disable the specific fields in the array.
          if (settings.mandatoryFields.fields.length === 0) {
            if (field.isMandatory) {
              field.isMandatory = false;
              fieldsChanged = true;
            }
          } else {
            if (settings.mandatoryFields.fields.includes(field.fieldName) && field.isMandatory) {
              field.isMandatory = false;
              fieldsChanged = true;
            }
          }
        }
      }

      if (fieldsChanged) {
        console.log(`[AdminApiService] Updating Mandatory Fields -> ${settings.mandatoryFields.fields.join(', ')} to ${settings.mandatoryFields.isMandatory}`);
        info.eLibCustomFields = JSON.stringify(customFields);
        needsSave = true;
      }
    }

    if (needsSave) {
      console.log('[AdminApiService] Saving updated security settings...');
      await this.saveElibraryDTO(dto);
      console.log('[AdminApiService] Security settings saved successfully.');
    } else {
      console.log('[AdminApiService] Security settings already match desired state. No update needed.');
    }
  }

  /**
   * Adds a new single user via the User Management API.
   */
  async addSingleUser(username: string, email: string) {
    console.log(`[AdminApiService] Creating new user: ${username} (${email})...`);
    const context = this.getContext();
    const dto = await this.getElibraryDTO();

    if (!dto.organizationDTO?.orgId || !dto.elibraryInfoDTO?.libraryId) {
      throw new Error("Unable to extract orgId or libraryId from DTO");
    }

    const payload = {
      orgId: dto.organizationDTO.orgId,
      libraryId: dto.elibraryInfoDTO.libraryId,
      role: "STUDENT",
      userName: username,
      email: email,
      isVerified: true,
      contentGroupIds: []
    };

    const res = await this.executeWithRateLimitRetry('addNewUser', () =>
      context.post('/ws/addNewUser', { data: payload })
    );
    if (!res.ok()) throw new Error(`Failed to add user via API: ${res.status()}`);
    console.log(`[AdminApiService] User ${email} created successfully.`);
  }

  /**
   * Changes the password for a given user via API.
   */
  async changeUserPassword(email: string, newPassword: string) {
    console.log(`[AdminApiService] Changing password for ${email}...`);
    const context = this.getContext();
    const userId = email.replace('@', '_');

    const payload = {
      userId: userId,
      email: email,
      password: newPassword,
      confirmPassword: newPassword
    };

    const res = await this.executeWithRateLimitRetry('resetUserPassword', () =>
      context.post('/ws/resetUserPassword', { data: payload })
    );
    if (!res.ok()) throw new Error(`Failed to change password via API: ${res.status()}`);

    await this.executeWithRateLimitRetry('addLogging', () =>
      context.post('/ws/addLogging', {
        data: { action: "Update Password", actionValue: userId, version: "4.0" }
      })
    );
    console.log(`[AdminApiService] Password for ${email} updated successfully.`);
  }

  /**
   * Clears specific profile fields for a user, forcing the mandatory details form.
   */
  async clearUserProfileFields(email: string, username: string) {
    console.log(`[AdminApiService] Clearing profile fields for ${email}...`);
    const context = this.getContext();
    const dto = await this.getElibraryDTO();
    const userId = email.replace('@', '_');

    const payload = {
      loginId: userId,
      libraryId: dto.elibraryInfoDTO.libraryId,
      userName: username,
      raExpiryDate: null,
      isExpiryDateModified: "",
      alternateEmail: "",
      contactNos: "",
      userType: "",
      gender: "",
      isVerified: true,
      staffId: "",
      affiliation: "",
      department: "",
      degree: "",
      designation: "",
      speciality: "",
      rank: "",
      batch: "",
      cadre: "",
      year: "",
      contentGroupIds: [],
      groupId: "",
      membershipStatus: "",
      membershipType: ""
    };

    const res = await this.executeWithRateLimitRetry('updateRAUser', () =>
      context.post('/ws/updateRAUser', { data: payload })
    );
    if (!res.ok()) throw new Error(`Failed to clear user fields via API: ${res.status()}`);
    console.log(`[AdminApiService] User profile fields cleared successfully.`);
  }

  /**
   * Disposes the underlying API context to free resources, persisting the latest session state.
   */
  async close() {
    if (this.apiContext) {
      if (this.cacheKey) {
        try {
          const state = await this.apiContext.storageState();
          this.writeCachedSession(this.cacheKey, state);
        } catch {
          // Ignore if context cannot export state during shutdown.
        }
      }
      await this.apiContext.dispose();
      this.apiContext = null;
    }
  }
}
