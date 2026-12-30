import { APIRequestContext, request } from '@playwright/test';
import * as dotenv from 'dotenv';
dotenv.config();

export class AdminApiService {
  private apiContext: APIRequestContext | null = null;
  private baseUrl: string;
  private lastUsername?: string;
  private lastPassword?: string;
  private cachedOrgId?: string;
  private cachedLibraryId?: string;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || process.env.DASHBOARD_URL || 'https://qa-v2.knimbus.com';
    // We assume the API is at the same base domain. Adjust if API is on a different subdomain.
    // In our capture, login was at https://qa-v2.knimbus.com/login
  }

  private getDefaultHeaders() {
    return {
      'Accept': 'application/json, text/plain, */*',
      'Content-Type': 'application/json;charset=UTF-8',
      'Origin': this.baseUrl,
      'Referer': `${this.baseUrl}/`,
      'X-Requested-With': 'XMLHttpRequest',
      'product-version': 'v3'
    };
  }

  /**
   * Initializes the API context and authenticates the user.
   * This MUST be called before any other methods.
   */
  async login(username = process.env.ADMIN_USER as string, password = process.env.ADMIN_PASSWORD as string) {
    this.lastUsername = username;
    this.lastPassword = password;
    console.log(`[AdminApiService] Authenticating ${username} via API...`);
    this.apiContext = await request.newContext({
      baseURL: this.baseUrl,
      extraHTTPHeaders: this.getDefaultHeaders()
    });

    // Warm up session/load-balancer cookies before posting credentials
    await this.apiContext.get('/');

    const loginRes = await this.apiContext.post('/login', {
      data: { username, password }
    });

    if (!loginRes.ok()) {
      throw new Error(`API Login failed with status: ${loginRes.status()}`);
    }

    const loginText = await loginRes.text();
    let loginJson: { signin?: string; errorLockedMessage?: string } | null = null;
    try {
      loginJson = JSON.parse(loginText);
    } catch {
      // Non-JSON response fallback
    }
    if (loginJson && loginJson.signin !== 'TRUE') {
      throw new Error(`API Login rejected (${loginText})`);
    }
    
    // Also add logging just like the UI does (optional, but good for parity)
    await this.apiContext.post('/ws/addLogging', {
      data: { action: "Login", actionValue: "Login Success" }
    });
    
    if (username === process.env.ADMIN_TEST_EMAIL) {
      await this.apiContext.storageState({ path: '.auth/admin.json' });
      console.log(`[AdminApiService] API Authentication successful and session cached to .auth/admin.json.`);
    } else {
      console.log(`[AdminApiService] API Authentication successful for portal tenant.`);
    }
  }

  /**
   * Initializes the API context using an existing saved storage state (cookies)
   * to prevent generating a new session token that invalidates the UI session.
   */
  async initFromState(storageStatePath: string = '.auth/admin.json', username = process.env.ADMIN_TEST_EMAIL as string, password = process.env.ADMIN_TEST_PASSWORD as string) {
    this.baseUrl = process.env.ADMIN_TEST_URL || this.baseUrl;
    this.lastUsername = username;
    this.lastPassword = password;
    this.apiContext = await request.newContext({
      baseURL: this.baseUrl,
      storageState: storageStatePath,
      extraHTTPHeaders: this.getDefaultHeaders()
    });
    console.log(`[AdminApiService] API context initialized from state: ${storageStatePath}`);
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
   * Fetches the current library configuration (DTO) from the server with auto-retry and re-authentication.
   */
  private async getElibraryDTO(retries = 3): Promise<any> {
    const context = this.getContext();
    try {
      const res = await context.get('/ws/getElibraryDTO', { maxRedirects: 0 });
      if (res.status() === 302 || res.url().includes('signin')) {
        throw new Error(`Session invalidated/redirected to login (HTTP ${res.status()})`);
      }
      if (!res.ok()) {
        throw new Error(`Failed to fetch Elibrary DTO: HTTP ${res.status()}`);
      }
      const text = await res.text();
      try {
        return JSON.parse(text);
      } catch (parseErr) {
        throw new Error(`Invalid JSON in Elibrary DTO: ${text.substring(0, 100)}`);
      }
    } catch (err: any) {
      if (retries > 0 && this.lastUsername && this.lastPassword) {
        console.warn(`[AdminApiService] getElibraryDTO encounter (${err.message}). Re-authenticating and retrying (${retries} retries left)...`);
        await new Promise(r => setTimeout(r, 1000));
        await this.login(this.lastUsername, this.lastPassword);
        return this.getElibraryDTO(retries - 1);
      }
      throw err;
    }
  }

  /**
   * Saves the modified library configuration (DTO) back to the server with auto-retry and re-authentication.
   */
  private async saveElibraryDTO(dto: any, retries = 3): Promise<void> {
    const endpoints = [
      '/ws/updateRegistrationDomain',
      '/ws/updateSelfRegnStatus',
      '/ws/updateAutomatedUserApprovalStatus',
      '/ws/updateTwoFactorAuthStatus',
      '/ws/updateLibraryCustomFields',
      '/ws/updateLibraryAuthDenials'
    ];

    try {
      const context = this.getContext();
      for (const endpoint of endpoints) {
        console.log(`[API Admin] Sending update to ${endpoint}...`);
        const res = await context.post(endpoint, {
          data: dto,
          maxRedirects: 0
        });
        
        if (res.status() === 302 || res.url().includes('signin') || !res.ok()) {
          const text = await res.text().catch(() => '');
          throw new Error(`Failed to update admin settings at ${endpoint}: HTTP ${res.status()} ${text.substring(0, 100)}`);
        }
      }
      console.log('[API Admin] Successfully updated all security settings via distinct endpoints.');
    } catch (err: any) {
      if (retries > 0 && this.lastUsername && this.lastPassword) {
        console.warn(`[AdminApiService] saveElibraryDTO encounter (${err.message}). Re-authenticating and retrying (${retries} retries left)...`);
        await new Promise(r => setTimeout(r, 1000));
        await this.login(this.lastUsername, this.lastPassword);
        return this.saveElibraryDTO(dto, retries - 1);
      }
      throw err;
    }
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
    authDenyMessage?: string;
    mandatoryFields?: { fields: string[], isMandatory: boolean };
    allFieldsEditable?: boolean;
    editableFields?: { fields: string[], isEditable: boolean };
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
      if (settings.authDenyPatterns.denialPatterns.length === 0) {
        info.authDenyMessage = '';
      }
      needsSave = true;
    }

    if (settings.authDenyMessage !== undefined) {
      console.log(`[AdminApiService] Updating Auth Denial Message -> ${settings.authDenyMessage}`);
      info.authDenyMessage = settings.authDenyMessage;
      needsSave = true;
    }

    if (settings.mandatoryFields || settings.allFieldsEditable !== undefined || settings.editableFields) {
      const customFields = JSON.parse(info.eLibCustomFields || '[]');
      let fieldsChanged = false;
      
      for (const field of customFields) {
        if (settings.mandatoryFields) {
            // NEVER turn off mandatory for Name and Email, they are inherently mandatory.
            if (field.fieldName === 'Name' || field.fieldName === 'Email') {
               if (!field.isMandatory) {
                 field.isMandatory = true;
                 fieldsChanged = true;
               }
            } else {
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
        }
        
        if (settings.allFieldsEditable !== undefined) {
            if (field.isEditable !== settings.allFieldsEditable) {
                field.isEditable = settings.allFieldsEditable;
                fieldsChanged = true;
            }
        }

        if (settings.editableFields) {
            if (settings.editableFields.isEditable) {
                // If fields array is empty, enable ALL fields. Otherwise, only enable the specific ones.
                const shouldBeEditable = settings.editableFields.fields.length === 0 ? true : settings.editableFields.fields.includes(field.fieldName);
                if (field.isEditable !== shouldBeEditable) {
                    field.isEditable = shouldBeEditable;
                    fieldsChanged = true;
                }
            } else {
                // If isEditable is false and fields array is empty, disable ALL fields.
                // Otherwise, only disable the specific fields in the array, keeping others enabled.
                if (settings.editableFields.fields.length === 0) {
                    if (field.isEditable) {
                        field.isEditable = false;
                        fieldsChanged = true;
                    }
                } else {
                    const shouldBeEditable = !settings.editableFields.fields.includes(field.fieldName);
                    if (field.isEditable !== shouldBeEditable) {
                        field.isEditable = shouldBeEditable;
                        fieldsChanged = true;
                    }
                }
            }
        }
      }
      
      if (fieldsChanged) {
        console.log(`[AdminApiService] Updating Custom Fields (Mandatory/Editable)`);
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
   * Adds a new single user via the User Management API with timeout and retries.
   */
  async addSingleUser(username: string, email: string, retries = 2): Promise<void> {
    console.log(`[AdminApiService] Creating new user: ${username} (${email})...`);
    const context = this.getContext();
    
    let orgId = this.cachedOrgId;
    let libraryId = this.cachedLibraryId;
    if (!orgId || !libraryId) {
      const dto = await this.getElibraryDTO();
      this.cachedOrgId = dto.organizationDTO?.orgId;
      this.cachedLibraryId = dto.elibraryInfoDTO?.libraryId;
      orgId = this.cachedOrgId;
      libraryId = this.cachedLibraryId;
    }
    
    if (!orgId || !libraryId) {
       throw new Error("Unable to extract orgId or libraryId from DTO");
    }

    const payload = {
      orgId: orgId,
      libraryId: libraryId,
      role: "STUDENT",
      userName: username,
      email: email,
      isVerified: true,
      contentGroupIds: []
    };

    try {
      const res = await context.post('/ws/addNewUser', { 
        data: payload,
        timeout: 15000 
      });
      const text = await res.text();
      console.log(`[AdminApiService] addNewUser response for ${email}: ${text}`);
      if (!res.ok()) throw new Error(`Failed to add user via API: ${res.status()}`);
      console.log(`[AdminApiService] User ${email} created successfully.`);
    } catch (err: any) {
      if (retries > 0) {
        console.warn(`[AdminApiService] addSingleUser encounter (${err.message}). Retrying in 1.5s (${retries} retries left)...`);
        await new Promise(r => setTimeout(r, 1500));
        return this.addSingleUser(username, email, retries - 1);
      }
      throw err;
    }
  }

  /**
   * Sends a notification to a specific user via the Admin Notification API.
   */
  async sendNotification(options: {
    title: string;
    description: string;
    email: string;
    platform?: 'Web' | 'Mobile' | 'Both';
  }) {
    console.log(`[AdminApiService] Sending notification to ${options.email}: "${options.title}"...`);
    const context = this.getContext();
    const platform = options.platform || 'Web';
    const notificationType = platform === 'Web' ? 'Email' : platform === 'Mobile' ? 'Push' : 'Both';
    const userId = options.email.replace('@', '_');

    const payload = {
      title: options.title,
      description: options.description,
      users: [userId],
      platform: platform,
      notificationType: notificationType,
      isLink: false,
      notificationOperationType: "Single"
    };

    const res = await context.post('/ws/addNotification', { data: payload });
    if (!res.ok()) throw new Error(`Failed to send notification via API: HTTP ${res.status()}`);
    const text = await res.text();
    console.log(`[AdminApiService] addNotification response for ${options.email}: ${text}`);
    return text;
  }

  /**
   * Declines the Off-Campus Access (OCA) request for a specific user.
   */
  async declineOcaRequest(email: string) {
    console.log(`[AdminApiService] Declining OCA request for ${email}...`);
    const context = this.getContext();
    const userId = email.replace('@', '_');
    
    // The user provided endpoint is https://product.knimbus.com/ws/declineRaRequest?userId=...
    // The base URL is already configured in the context, so we use relative path.
    // Use GET as the user instructions implied and as POST returns 500 error.
    const res = await context.get(`/ws/declineRaRequest?userId=${userId}`);
    
    if (!res.ok()) throw new Error(`Failed to decline OCA request via API: ${res.status()}`);
    
    const bodyText = await res.text();
    console.log(`[AdminApiService] Decline response body: ${bodyText}`);
    
    // Check for logical errors inside a 200 OK response
    if (bodyText.includes('"responseCode":101') || bodyText.includes('"responseCode":500') || bodyText.toLowerCase().includes('error')) {
      throw new Error(`Failed to decline OCA request (API returned logical error): ${bodyText}`);
    }
    
    console.log(`[AdminApiService] OCA request for ${email} declined successfully.`);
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

    const res = await context.post('/ws/resetUserPassword', { data: payload });
    const text = await res.text();
    console.log(`[AdminApiService] resetUserPassword response for ${email}: ${text}`);
    if (!res.ok()) throw new Error(`Failed to change password via API: ${res.status()}`);
    
    await context.post('/ws/addLogging', {
      data: { action: "Update Password", actionValue: userId, version: "4.0" }
    });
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

    const res = await context.post('/ws/updateRAUser', { data: payload });
    if (!res.ok()) throw new Error(`Failed to clear user fields via API: ${res.status()}`);
    console.log(`[AdminApiService] User profile fields cleared successfully.`);
  }

  /**
   * Disposes the underlying API context to free resources.
   */
  async close() {
    if (this.apiContext) {
      await this.apiContext.dispose();
      this.apiContext = null;
    }
  }
}
