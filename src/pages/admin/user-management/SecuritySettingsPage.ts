import { Page, Locator, expect } from '@playwright/test';
import { AdminBasePage } from '../AdminBasePage';
import { AdminApiService } from '../../../api/AdminApiService';

export class SecuritySettingsPage extends AdminBasePage {
    // Header & Layout
    readonly breadcrumb: Locator;
    readonly pageTitle: Locator;

    // Section Headings
    readonly registrationHeading: Locator;
    readonly domainRestrictionHeading: Locator;
    readonly authDenialHeading: Locator;

    // Guidance / Descriptions
    readonly selfRegnDescription: Locator;
    readonly passwordResetDescription: Locator;
    readonly automatedVerificationDescription: Locator;
    readonly twoFactorAuthDescription: Locator;
    readonly domainRestrictionDescription: Locator;
    readonly authDenialDescription: Locator;

    // Registration Settings Cards & Switches
    readonly selfRegistrationCard: Locator;
    readonly selfRegistrationSwitch: Locator;
    readonly passwordResetCard: Locator;
    readonly passwordResetSwitch: Locator;
    readonly automatedVerificationCard: Locator;
    readonly automatedVerificationSwitch: Locator;
    readonly twoFactorAuthCard: Locator;
    readonly twoFactorAuthSwitch: Locator;
    readonly allSwitches: Locator;

    // Email Domain Restriction Section
    readonly domainForm: Locator;
    readonly domainInputs: Locator;
    readonly domainPrefixLabel: Locator;
    readonly addDomainBtn: Locator;
    readonly removeDomainBtns: Locator;
    readonly saveDomainBtn: Locator;
    readonly domainFeedbackError: Locator;

    // Auth Denial Settings Section
    readonly authDenialForm: Locator;
    readonly authPatternInputs: Locator;
    readonly authPatternLabel: Locator;
    readonly addPatternBtn: Locator;
    readonly removePatternBtns: Locator;
    readonly authDenyMessageLabel: Locator;
    readonly authDenyMessageTextarea: Locator;
    readonly saveAuthDenialBtn: Locator;

    // SweetAlert Feedback
    readonly swalPopup: Locator;
    readonly swalToast: Locator;
    readonly swalTitle: Locator;
    readonly swalConfirmBtn: Locator;

    constructor(page: Page) {
        super(page);

        // Header & Breadcrumbs
        this.breadcrumb = page.locator('.db-breadcrumb, nav, div').filter({ hasText: /^Utilities\s*>\s*User Management$/i }).first();
        this.pageTitle = page.locator('h1, h2, h3, h4, .page-title, div.menu-label-name').filter({ hasText: /^Security Settings$/ }).first();

        // Section Headings
        this.registrationHeading = page.locator('.db-white-container-heading, h5, h6').filter({ hasText: /^Registration settings$/i }).first();
        this.domainRestrictionHeading = page.locator('.db-white-container-heading, h5, h6').filter({ hasText: /^Email Domain Restriction$/i }).first();
        this.authDenialHeading = page.locator('.db-white-container-heading, h5, h6').filter({ hasText: /^Auth Denial settings$/i }).first();

        // Registration Cards
        this.selfRegistrationCard = page.locator('.security-settings-card').filter({ hasText: 'Self Registration' }).first();
        this.selfRegistrationSwitch = this.selfRegistrationCard.locator('input[type="checkbox"]');
        this.selfRegnDescription = this.selfRegistrationCard.locator('.security-settings-desc, p, div').filter({ hasText: 'Allow users to self-register through library portal.' }).first();

        this.passwordResetCard = page.locator('.security-settings-card').filter({ hasText: 'Password Reset on First Login' }).first();
        this.passwordResetSwitch = this.passwordResetCard.locator('input[type="checkbox"]');
        this.passwordResetDescription = this.passwordResetCard.locator('.security-settings-desc, p, div').filter({ hasText: 'Force users to reset password on their first login.' }).first();

        this.automatedVerificationCard = page.locator('.security-settings-card').filter({ hasText: 'Automated User Verification' }).first();
        this.automatedVerificationSwitch = this.automatedVerificationCard.locator('input[type="checkbox"]');
        this.automatedVerificationDescription = this.automatedVerificationCard.locator('.security-settings-desc, p, div').filter({ hasText: 'Automatically verify newly registered users.' }).first();

        this.twoFactorAuthCard = page.locator('.security-settings-card').filter({ hasText: 'Two-Factor Authentication' }).first();
        this.twoFactorAuthSwitch = this.twoFactorAuthCard.locator('input[type="checkbox"]');
        this.twoFactorAuthDescription = this.twoFactorAuthCard.locator('.security-settings-desc, p, div').filter({ hasText: 'Enable e-mail based OTP verification' }).first();

        this.allSwitches = page.locator('.security-settings-card input[type="checkbox"]');

        // Email Domain Restriction Section
        this.domainForm = page.locator('#emailDomainSettingForm');
        this.domainInputs = this.domainForm.locator('input[placeholder*="example.com"], input[id*="pattern"]');
        this.domainPrefixLabel = this.domainForm.getByText('user@', { exact: true });
        this.domainRestrictionDescription = page.locator('.db-white-container').filter({ has: this.domainForm }).getByText('To allow users to register from specific email domain(s) only', { exact: false }).first();
        this.addDomainBtn = this.domainForm.locator('a[title="Add domain"], button:has-text("Add more")').first();
        this.removeDomainBtns = this.domainForm.locator('a[title="Remove domain"]');
        this.saveDomainBtn = this.domainForm.locator('button').filter({ hasText: 'Save changes' });
        this.domainFeedbackError = this.domainForm.locator('.invalid-feedback');

        // Auth Denial Settings Section
        this.authDenialForm = page.locator('#authDenialSettingForm');
        this.authPatternInputs = this.authDenialForm.locator('input[name*="pattern"]');
        this.authPatternLabel = this.authDenialForm.locator('label').filter({ hasText: 'Email / pattern' }).first();
        this.authDenialDescription = page.locator('.db-white-container').filter({ has: this.authDenialForm }).getByText('To restrict the users to deny login from specific email(s) or pattern(s)', { exact: false }).first();
        this.addPatternBtn = this.authDenialForm.locator('a[title="Add pattern"], button:has-text("Add more")').first();
        this.removePatternBtns = this.authDenialForm.locator('a[title="Remove pattern"]');
        this.authDenyMessageLabel = this.authDenialForm.locator('label').filter({ hasText: /Auth denial message/i }).first();
        this.authDenyMessageTextarea = this.authDenialForm.locator('#authDenyMessage, textarea[name="authDenyMessage"]');
        this.saveAuthDenialBtn = this.authDenialForm.locator('button').filter({ hasText: 'Save changes' });

        // Feedback / SweetAlert
        this.swalPopup = page.locator('.swal2-popup');
        this.swalToast = page.locator('.swal2-toast');
        this.swalTitle = page.locator('.swal2-title');
        this.swalConfirmBtn = page.locator('.swal2-confirm');
    }

    /**
     * Navigates directly to the Security Settings page if not already there.
     */
    async navigateIfNotCurrent(expectedSubUrl: string) {
        if (!this.page.url().includes(expectedSubUrl)) {
            const targetUrl = `${process.env.ADMIN_TEST_URL}/librarian/v2/elibrarySetup${expectedSubUrl}`;
            await this.page.goto(targetUrl);
            await this.page.waitForLoadState('networkidle').catch(() => {});
        }
        await this.registrationHeading.waitFor({ state: 'visible', timeout: 15000 });
        await this.page.waitForLoadState('networkidle').catch(() => {});
    }

    /**
     * Toggles a specified switch to the desired boolean state.
     * Note: Switches auto-save on change.
     */
    async setSwitchState(
        switchName: 'selfRegistration' | 'passwordReset' | 'automatedVerification' | 'twoFactorAuth',
        desiredState: boolean
    ) {
        const targetSwitch = this.getSwitchLocator(switchName);
        await targetSwitch.waitFor({ state: 'visible' });
        const currentState = await targetSwitch.isChecked();
        if (currentState !== desiredState) {
            const updatePromise = this.page.waitForResponse(
                res => res.url().includes('/ws/update') && res.status() === 200,
                { timeout: 8000 }
            ).catch(() => null);

            await targetSwitch.click();
            const confirmBtn = this.page.getByRole('button', { name: /Yes, proceed|Confirm|Yes/i });
            if (await confirmBtn.isVisible({ timeout: 1500 }).catch(() => false)) {
                await confirmBtn.click();
            }
            await updatePromise;
            await this.page.waitForTimeout(500);
        }
    }

    /**
     * Toggles a specified switch and returns the new state.
     */
    async toggleSwitch(switchName: 'selfRegistration' | 'passwordReset' | 'automatedVerification' | 'twoFactorAuth'): Promise<boolean> {
        const targetSwitch = this.getSwitchLocator(switchName);
        await targetSwitch.waitFor({ state: 'visible' });

        const updatePromise = this.page.waitForResponse(
            res => res.url().includes('/ws/update') && res.status() === 200,
            { timeout: 8000 }
        ).catch(() => null);

        await targetSwitch.click();
        const confirmBtn = this.page.getByRole('button', { name: /Yes, proceed|Confirm|Yes/i });
        if (await confirmBtn.isVisible({ timeout: 1500 }).catch(() => false)) {
            await confirmBtn.click();
        }
        await updatePromise;
        await this.page.waitForTimeout(500);
        return await targetSwitch.isChecked();
    }

    /**
     * Gets the checked state of a specified switch.
     */
    async getSwitchState(switchName: 'selfRegistration' | 'passwordReset' | 'automatedVerification' | 'twoFactorAuth'): Promise<boolean> {
        const targetSwitch = this.getSwitchLocator(switchName);
        await targetSwitch.waitFor({ state: 'visible' });
        return await targetSwitch.isChecked();
    }

    getSwitchLocator(switchName: 'selfRegistration' | 'passwordReset' | 'automatedVerification' | 'twoFactorAuth'): Locator {
        switch (switchName) {
            case 'selfRegistration':
                return this.selfRegistrationSwitch;
            case 'passwordReset':
                return this.passwordResetSwitch;
            case 'automatedVerification':
                return this.automatedVerificationSwitch;
            case 'twoFactorAuth':
                return this.twoFactorAuthSwitch;
        }
    }

    // ==========================================
    // Email Domain Restriction Operations
    // ==========================================

    async addDomainRow() {
        await this.addDomainBtn.click();
        await this.page.waitForTimeout(300);
    }

    async removeDomainRow(index: number) {
        const removeBtn = this.removeDomainBtns.nth(index);
        await removeBtn.click();
        await this.page.waitForTimeout(300);
    }

    async fillDomain(index: number, domain: string) {
        const input = this.domainInputs.nth(index);
        await input.fill(domain);
    }

    async getDomainCount(): Promise<number> {
        return await this.domainInputs.count();
    }

    async getDomainValue(index: number): Promise<string> {
        return await this.domainInputs.nth(index).inputValue();
    }

    async saveDomainSettings() {
        const responsePromise = this.page.waitForResponse(
            res => res.url().includes('/ws/updateRegistrationDomain') && res.status() === 200,
            { timeout: 5000 }
        ).catch(() => null);
        await this.saveDomainBtn.click();
        await responsePromise;
        await this.page.waitForTimeout(500);
    }

    async clearAllDomains() {
        while ((await this.removeDomainBtns.count()) > 0) {
            await this.removeDomainBtns.first().click();
            await this.page.waitForTimeout(400);
        }
        if ((await this.domainInputs.count()) > 0) {
            await this.domainInputs.first().clear();
        }
        await this.saveDomainSettings();
    }

    // ==========================================
    // Auth Denial Settings Operations
    // ==========================================

    async addPatternRow() {
        await this.addPatternBtn.click();
        await this.page.waitForTimeout(300);
    }

    async removePatternRow(index: number) {
        const removeBtn = this.removePatternBtns.nth(index);
        await removeBtn.click();
        await this.page.waitForTimeout(300);
    }

    async fillPattern(index: number, pattern: string) {
        const input = this.authPatternInputs.nth(index);
        await input.fill(pattern);
    }

    async fillDenialMessage(message: string) {
        await this.authDenyMessageTextarea.fill(message);
    }

    async getPatternCount(): Promise<number> {
        return await this.authPatternInputs.count();
    }

    async getPatternValue(index: number): Promise<string> {
        return await this.authPatternInputs.nth(index).inputValue();
    }

    async getDenialMessageValue(): Promise<string> {
        return await this.authDenyMessageTextarea.inputValue();
    }

    async saveAuthDenialSettings() {
        const responsePromise = this.page.waitForResponse(
            res => res.url().includes('/ws/updateLibraryAuthDenials') && res.status() === 200,
            { timeout: 5000 }
        ).catch(() => null);
        await this.saveAuthDenialBtn.click();
        await responsePromise;
        await this.page.waitForTimeout(500);
    }

    async clearAllPatternsAndMessage(adminApi?: AdminApiService) {
        while ((await this.removePatternBtns.count()) > 0) {
            await this.removePatternBtns.first().click();
            await this.page.waitForTimeout(400);
        }
        if ((await this.authPatternInputs.count()) > 0) {
            await this.authPatternInputs.first().clear();
        }
        await this.authDenyMessageTextarea.clear();
        if (adminApi) {
            try {
                await adminApi.updateSecuritySettings({
                    authDenyPatterns: { denialPatterns: [], allowedPatterns: null }
                });
            } catch (e) {
                console.warn('[SecuritySettingsPage] API Auth Denial clear warning:', e);
            }
        } else {
            await this.saveAuthDenialSettings();
        }
    }

    // ==========================================
    // Verification Helpers (Logicless Spec Support)
    // ==========================================

    async verifySectionHeadings(headings: {
        registrationSettings: string;
        emailDomainRestriction: string;
        authDenialSettings: string;
    }) {
        await expect(this.registrationHeading).toBeVisible();
        await expect(this.registrationHeading).toHaveText(headings.registrationSettings);
        await expect(this.domainRestrictionHeading).toBeVisible();
        await expect(this.domainRestrictionHeading).toHaveText(headings.emailDomainRestriction);
        await expect(this.authDenialHeading).toBeVisible();
        await expect(this.authDenialHeading).toHaveText(headings.authDenialSettings);
    }

    async verifyGuidanceDescriptions(descriptions: {
        selfRegistration: string;
        passwordResetOnFirstLogin: string;
        automatedUserVerification: string;
        twoFactorAuthentication: string;
        emailDomainRestriction: string;
        authDenialSettings: string;
    }) {
        await expect(this.page.getByText(descriptions.selfRegistration, { exact: false })).toBeVisible();
        await expect(this.page.getByText(descriptions.passwordResetOnFirstLogin, { exact: false })).toBeVisible();
        await expect(this.page.getByText(descriptions.automatedUserVerification, { exact: false })).toBeVisible();
        await expect(this.page.getByText(descriptions.twoFactorAuthentication, { exact: false })).toBeVisible();
        await expect(this.page.getByText(descriptions.emailDomainRestriction, { exact: false })).toBeVisible();
        await expect(this.page.getByText(descriptions.authDenialSettings, { exact: false })).toBeVisible();
    }

    async verifySwitchIsolation(targetSwitch: 'twoFactorAuth' | 'passwordReset' | 'selfRegistration' | 'automatedVerification') {
        // Ensure switches are visible and state is stable
        await this.selfRegistrationSwitch.waitFor({ state: 'visible' });
        await this.page.waitForTimeout(500);

        const beforeStates = {
            selfRegistration: await this.selfRegistrationSwitch.isChecked(),
            passwordReset: await this.passwordResetSwitch.isChecked(),
            automatedVerification: await this.automatedVerificationSwitch.isChecked(),
            twoFactorAuth: await this.twoFactorAuthSwitch.isChecked(),
        };

        // Toggle the target switch
        await this.toggleSwitch(targetSwitch);
        await this.page.waitForTimeout(500);

        // Verify the other switches retained their states
        if (targetSwitch !== 'selfRegistration') {
            expect(await this.selfRegistrationSwitch.isChecked()).toBe(beforeStates.selfRegistration);
        }
        if (targetSwitch !== 'passwordReset') {
            expect(await this.passwordResetSwitch.isChecked()).toBe(beforeStates.passwordReset);
        }
        if (targetSwitch !== 'automatedVerification') {
            expect(await this.automatedVerificationSwitch.isChecked()).toBe(beforeStates.automatedVerification);
        }
        if (targetSwitch !== 'twoFactorAuth') {
            expect(await this.twoFactorAuthSwitch.isChecked()).toBe(beforeStates.twoFactorAuth);
        }
    }

    // ==========================================
    // Full Baseline Teardown / Reset Helper
    // ==========================================

    /**
     * Resets all Security Settings to their known baseline state:
     * - Self Registration: ON (true)
     * - Password Reset on First Login: OFF (false)
     * - Automated User Verification: ON (true)
     * - Two-Factor Authentication: OFF (false)
     * - Email Domain Restriction: Empty (cleared)
     * - Auth Denial Patterns & Message: Empty (cleared)
     */
    async resetAllToDefault(adminApi?: AdminApiService) {
        if (adminApi) {
            try {
                await adminApi.updateSecuritySettings({
                    selfRegistration: true,
                    automatedVerification: true,
                    twoFactorAuth: false,
                    domainRestriction: [],
                    authDenyPatterns: { denialPatterns: [], allowedPatterns: null }
                });
            } catch (e) {
                console.warn('[SecuritySettingsPage] API Reset warning:', e);
            }
        }

        // Also ensure UI switches reflect baseline if currently on the page
        if (this.page.url().includes('/userManagement/securitySettings')) {
            await this.setSwitchState('selfRegistration', true);
            await this.setSwitchState('passwordReset', false);
            await this.setSwitchState('automatedVerification', true);
            await this.setSwitchState('twoFactorAuth', false);
            await this.clearAllDomains();
            await this.clearAllPatternsAndMessage();
        }
    }
}
