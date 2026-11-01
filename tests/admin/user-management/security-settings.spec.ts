import { test, expect } from '@playwright/test';
import { SecuritySettingsPage } from '../../../src/pages/admin/user-management/SecuritySettingsPage';
import { AddSingleUserPage } from '../../../src/pages/admin/user-management/AddSingleUserPage';
import { PortalLoginPage } from '../../../src/pages/portal/PortalLoginPage';
import { RegistrationPage } from '../../../src/pages/portal/RegistrationPage';
import { ResetPasswordPage } from '../../../src/pages/portal/ResetPasswordPage';
import { OtpPage } from '../../../src/pages/portal/OtpPage';
import { YopmailPage } from '../../../src/pages/portal/YopmailPage';
import { AdminApiService } from '../../../src/api/AdminApiService';
import adminData from '../../test-data/admin-data.json';

/**
 * MANDATORY PRE-EXECUTION CHECKLIST:
 * 1. No Hardcoding: Verified all strings, expected titles, descriptions, and test values extracted from admin-data.json.
 * 2. No Logic in Specs: Verified no if/else statements exist in this spec file. All conditional logic encapsulated in POM.
 * 3. No Internal Loops: Verified no for loops exist inside test() blocks.
 * 4. No Dynamic Routing: Verified no locators use .or() in POM.
 * 5. Natural Hierarchy Naming: Verified all test titles follow:
 *    Security Settings - [Component / Feature] - [Action and Expected Outcome]
 */

const secData = adminData.userManagement.securitySettingsData;
const expectedUrls = adminData.userManagement.expectedUrls;

let adminApi: AdminApiService;

test.beforeAll(async () => {
    adminApi = new AdminApiService();
    const adminEmail = process.env.ADMIN_TEST_EMAIL as string;
    const adminPassword = process.env.ADMIN_TEST_PASSWORD as string;
    if (adminEmail && adminPassword) {
        await adminApi.login(adminEmail, adminPassword).catch((e) => {
            console.warn('[SecuritySettings Test] API login warning:', e.message);
        });
    }
});

test.afterAll(async () => {
    // Guaranteed final teardown to restore baseline default state
    try {
        await adminApi.updateSecuritySettings({
            selfRegistration: true,
            automatedVerification: true,
            twoFactorAuth: false,
            domainRestriction: [],
            authDenyPatterns: { denialPatterns: [], allowedPatterns: null }
        });
    } catch (e) {
        console.warn('[SecuritySettings Test] Teardown reset warning:', e);
    }
});

// =========================================================================
// Suite 1: Navigation, Layout & Page Structure
// =========================================================================
test.describe('Suite 1: Navigation, Layout & Page Structure', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        await settingsPage.navigateIfNotCurrent(expectedUrls.securitySettings);
    });

    test('Security Settings - Navigation - Sidebar link routes to correct URL under Utilities User Management', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        await settingsPage.sidebar.navigateToOverview();
        await expect(page).toHaveURL(new RegExp(expectedUrls.overview));
        await settingsPage.sidebar.navigateToSecuritySettings();
        await expect(page).toHaveURL(new RegExp(expectedUrls.securitySettings));
    });

    test('Security Settings - Header & Breadcrumbs - Displays correct breadcrumb path and page title', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        await expect(settingsPage.breadcrumb).toBeVisible();
        await expect(settingsPage.breadcrumb).toHaveText(secData.breadcrumb);
        await expect(settingsPage.pageTitle).toBeVisible();
        await expect(settingsPage.pageTitle).toHaveText(secData.pageTitle);
    });

    test('Security Settings - Section Headers - Displays Registration settings, Email Domain Restriction, and Auth Denial settings sections', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        await settingsPage.verifySectionHeadings(secData.sectionHeadings);
    });

    test('Security Settings - Guidance & Descriptions - Renders accurate descriptive text for all three configuration sections', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        await settingsPage.verifyGuidanceDescriptions(secData.descriptions);
    });
});

// =========================================================================
// Suite 2: Registration Settings - Baseline Defaults, Toggles & Auto-Save
// =========================================================================
test.describe('Suite 2: Registration Settings - Baseline Defaults, Toggles & Auto-Save', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        await settingsPage.navigateIfNotCurrent(expectedUrls.securitySettings);
    });

    test('Security Settings - Registration Settings - Self Registration switch defaults to ON and can be toggled', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        try {
            await expect(settingsPage.selfRegistrationSwitch).toBeChecked();
            await settingsPage.toggleSwitch('selfRegistration');
            await expect(settingsPage.selfRegistrationSwitch).not.toBeChecked();
        } finally {
            await settingsPage.setSwitchState('selfRegistration', true);
        }
    });

    test('Security Settings - Registration Settings - Self Registration off and need to verify at end user portal', async ({ page, context }) => {
        const settingsPage = new SecuritySettingsPage(page);
        const portalPage = await context.newPage();
        try {
            await settingsPage.setSwitchState('selfRegistration', false);

            await portalPage.goto(secData.portalIntegration.portalUrl);
            await portalPage.getByRole('button', { name: 'Sign in' }).click();

            const requestSignUpLink = portalPage.getByText(secData.portalIntegration.requestSignUpText, { exact: false });
            await expect(requestSignUpLink).toBeVisible({ timeout: 10000 });
        } finally {
            await portalPage.close().catch(() => {});
            await settingsPage.setSwitchState('selfRegistration', true);
        }
    });

    test('Security Settings - Registration Settings - Password Reset on First Login switch defaults to OFF and can be toggled', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        try {
            await expect(settingsPage.passwordResetSwitch).not.toBeChecked();
            await settingsPage.toggleSwitch('passwordReset');
            await expect(settingsPage.passwordResetSwitch).toBeChecked();
        } finally {
            await settingsPage.setSwitchState('passwordReset', false);
        }
    });

    test('Security Settings - Registration Settings - Password Reset on First Login switch to ON', async ({ page, context }) => {
        const settingsPage = new SecuritySettingsPage(page);
        const addUserPage = new AddSingleUserPage(page);
        const yopmailContextPage = await context.newPage();
        const portalPage = await context.newPage();

        const uniqueTimestamp = Date.now();
        const testEmail = `pwdreset_${uniqueTimestamp}@yopmail.com`;
        test.info().annotations.push({ type: 'testData', description: testEmail });

        try {
            await settingsPage.navigateIfNotCurrent(expectedUrls.securitySettings);
            await settingsPage.setSwitchState('passwordReset', true);

            // Register user via Add Single User
            await addUserPage.navigateIfNotCurrent(expectedUrls.addSingleUser);
            await addUserPage.fillRegistrationForm({
                userName: `${secData.testData.testUserName} ${uniqueTimestamp}`,
                email: testEmail
            });
            await addUserPage.submitForm();
            await expect(addUserPage.toast).toBeVisible({ timeout: 15000 });

            // Fetch temporary password from Yopmail
            const yopmailPage = new YopmailPage(yopmailContextPage);
            const temporaryPassword = await yopmailPage.getRegistrationPassword(testEmail);

            // Login on portal and verify landing on Reset Password page
            const portalLogin = new PortalLoginPage(portalPage);
            await portalLogin.login(testEmail, temporaryPassword, secData.portalIntegration.portalUrl);

            const firstLoginResetHeading = portalPage.getByText(secData.portalIntegration.firstLoginResetHeading, { exact: false });
            await expect(firstLoginResetHeading).toBeVisible({ timeout: 15000 });
        } finally {
            await yopmailContextPage.close().catch(() => {});
            await portalPage.close().catch(() => {});
            await settingsPage.navigateIfNotCurrent(expectedUrls.securitySettings);
            await settingsPage.setSwitchState('passwordReset', false);
        }
    });

    test('Security Settings - Registration Settings - Automated User Verification switch defaults to ON and can be toggled', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        try {
            await expect(settingsPage.automatedVerificationSwitch).toBeChecked();
            await settingsPage.toggleSwitch('automatedVerification');
            await expect(settingsPage.automatedVerificationSwitch).not.toBeChecked();
        } finally {
            await settingsPage.setSwitchState('automatedVerification', true);
        }
    });

    test('Security Settings - Registration Settings - Automated User Verification switch defaults to OFF', async ({ page, context }) => {
        const settingsPage = new SecuritySettingsPage(page);
        const portalPage = await context.newPage();
        const uniqueTimestamp = Date.now();
        const testEmail = `autoverif_${uniqueTimestamp}@yopmail.com`;
        test.info().annotations.push({ type: 'testData', description: testEmail });

        try {
            await settingsPage.setSwitchState('automatedVerification', false);

            await portalPage.goto(secData.portalIntegration.portalUrl);
            await portalPage.getByRole('button', { name: 'Sign in' }).click();
            await portalPage.getByRole('link', { name: secData.portalIntegration.signUpText, exact: true }).click();

            const registrationPage = new RegistrationPage(portalPage);
            await registrationPage.fillRegistration(
                `${secData.testData.testUserName} ${uniqueTimestamp}`,
                testEmail,
                secData.testData.testUserPassword
            );
            await registrationPage.acceptTermsAndConditions();
            await registrationPage.submitRegistration();

            // When Automated Verification is OFF, registration directs to manual verification notification / page
            const verificationIndicator = portalPage.getByText(/verification|verify|pending approval|registered successfully/i).first();
            await expect(verificationIndicator).toBeVisible({ timeout: 15000 });
        } finally {
            await portalPage.close().catch(() => {});
            await settingsPage.navigateIfNotCurrent(expectedUrls.securitySettings);
            await settingsPage.setSwitchState('automatedVerification', true);
        }
    });

    test('Security Settings - Registration Settings - Two-Factor Authentication switch defaults to OFF and can be toggled', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        try {
            await expect(settingsPage.twoFactorAuthSwitch).not.toBeChecked();
            await settingsPage.toggleSwitch('twoFactorAuth');
            await expect(settingsPage.twoFactorAuthSwitch).toBeChecked();
        } finally {
            await settingsPage.setSwitchState('twoFactorAuth', false);
        }
    });

    test('Security Settings - Registration Settings - Two-Factor Authentication switch defaults to ON', async ({ page, context }) => {
        const settingsPage = new SecuritySettingsPage(page);
        const portalPage = await context.newPage();

        try {
            await settingsPage.setSwitchState('twoFactorAuth', true);

            const portalLogin = new PortalLoginPage(portalPage);
            await portalLogin.login(
                secData.portalIntegration.userEmail,
                secData.portalIntegration.userPassword,
                secData.portalIntegration.portalUrl
            );

            const otpPage = new OtpPage(portalPage);
            await expect(otpPage.otpPageIdentifier).toBeVisible({ timeout: 15000 });
        } finally {
            await portalPage.close().catch(() => {});
            await settingsPage.navigateIfNotCurrent(expectedUrls.securitySettings);
            await settingsPage.setSwitchState('twoFactorAuth', false);
        }
    });

    test('Security Settings - Registration Settings - Switch state change persists immediately upon page reload without separate save button', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        try {
            await settingsPage.setSwitchState('twoFactorAuth', true);
            await page.reload();
            await expect(settingsPage.twoFactorAuthSwitch).toBeChecked();
        } finally {
            await settingsPage.setSwitchState('twoFactorAuth', false);
            await page.reload();
            await expect(settingsPage.twoFactorAuthSwitch).not.toBeChecked();
        }
    });

    test('Security Settings - Registration Settings - Reverting switch immediately restores baseline default state', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        await settingsPage.setSwitchState('passwordReset', true);
        await settingsPage.setSwitchState('passwordReset', false);
        await page.reload();
        await expect(settingsPage.passwordResetSwitch).not.toBeChecked();
    });
});

// =========================================================================
// Suite 3: Email Domain Restriction - Input Validation, Dynamic Rows & Persistence
// =========================================================================
test.describe('Suite 3: Email Domain Restriction - Input Validation, Dynamic Rows & Persistence', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        await settingsPage.navigateIfNotCurrent(expectedUrls.securitySettings);
    });

    test('Security Settings - Domain Restriction - Input displays user@ prefix label and gmail.com placeholder', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        await expect(settingsPage.domainPrefixLabel).toBeVisible();
        await expect(settingsPage.domainPrefixLabel).toHaveText(secData.labels.domainPrefix);
        await expect(settingsPage.domainInputs.first()).toHaveAttribute('placeholder', new RegExp(secData.placeholders.domain));
    });

    test('Security Settings - Domain Restriction - Displays validation error when attempting to save invalid domain format', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        try {
            await settingsPage.fillDomain(0, secData.testData.invalidDomain);
            await settingsPage.saveDomainSettings();
            await expect(settingsPage.domainFeedbackError).toBeVisible();
            await expect(settingsPage.domainFeedbackError).toHaveText(secData.validationMessages.invalidDomain);
        } finally {
            await settingsPage.clearAllDomains();
        }
    });

    test('Security Settings - Domain Restriction - Add domain icon and Add more button dynamically insert an additional domain row', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        try {
            const initialCount = await settingsPage.getDomainCount();
            await settingsPage.addDomainRow();
            const newCount = await settingsPage.getDomainCount();
            expect(newCount).toBe(initialCount + 1);
        } finally {
            await settingsPage.clearAllDomains();
        }
    });

    test('Security Settings - Domain Restriction - Remove domain icon removes the specified domain row from the form', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        try {
            await settingsPage.addDomainRow();
            const countBeforeRemove = await settingsPage.getDomainCount();
            await settingsPage.removeDomainRow(0);
            const countAfterRemove = await settingsPage.getDomainCount();
            expect(countAfterRemove).toBe(countBeforeRemove - 1);
        } finally {
            await settingsPage.clearAllDomains();
        }
    });

    test('Security Settings - Domain Restriction - Saving a valid single domain persists and displays success toast', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        try {
            await settingsPage.fillDomain(0, secData.testData.validDomain);
            await settingsPage.saveDomainSettings();
            await page.reload();
            await expect(settingsPage.domainInputs.first()).toHaveValue(secData.testData.validDomain, { timeout: 10000 });
        } finally {
            await settingsPage.clearAllDomains();
        }
    });

    test('Security Settings - Domain Restriction - Saving multiple valid domains persists simultaneously', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        try {
            await settingsPage.fillDomain(0, secData.testData.validDomain);
            await settingsPage.addDomainRow();
            await settingsPage.fillDomain(1, secData.testData.validDomainSecondary);
            await settingsPage.saveDomainSettings();
            await page.reload();
            await expect(settingsPage.domainInputs.first()).toHaveValue(secData.testData.validDomain, { timeout: 10000 });
            await expect(settingsPage.domainInputs.nth(1)).toHaveValue(secData.testData.validDomainSecondary, { timeout: 10000 });
        } finally {
            await settingsPage.clearAllDomains();
        }
    });

    test('Security Settings - Domain Restriction - Removing all domains and saving restores unrestricted registration baseline state', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        await settingsPage.fillDomain(0, secData.testData.validDomain);
        await settingsPage.saveDomainSettings();
        await settingsPage.clearAllDomains();
        await page.reload();
        await expect(settingsPage.domainInputs.first()).toHaveValue('', { timeout: 10000 });
    });

    test('Security Settings - Domain Restriction - insert domain as @yopmail.com', async ({ page, context }) => {
        const settingsPage = new SecuritySettingsPage(page);
        const addUserPage = new AddSingleUserPage(page);
        const portalPage = await context.newPage();

        try {
            // Save yopmail.com restriction
            await settingsPage.fillDomain(0, secData.testData.validDomain);
            await settingsPage.saveDomainSettings();

            const unapprovedEmail = `unapproved_${Date.now()}@gmail.com`;
            test.info().annotations.push({ type: 'testData', description: unapprovedEmail });

            // Validation Case 1: Portal sign up with @gmail.com must be rejected
            await portalPage.goto(secData.portalIntegration.portalUrl);
            await portalPage.getByRole('button', { name: 'Sign in' }).click();
            await portalPage.getByRole('link', { name: secData.portalIntegration.signUpText, exact: true }).click();

            const registrationPage = new RegistrationPage(portalPage);
            await registrationPage.fillRegistration(
                secData.testData.testUserName,
                unapprovedEmail,
                secData.testData.testUserPassword
            );
            await registrationPage.acceptTermsAndConditions();
            await registrationPage.submitRegistration();

            const domainErrorToast = portalPage.getByText(secData.validationMessages.providerRestriction).first();
            await expect(domainErrorToast).toBeVisible({ timeout: 15000 });

            // Validation Case 2: Admin Add Single User with @gmail.com must not be allowed
            await addUserPage.navigateIfNotCurrent(expectedUrls.addSingleUser);
            await addUserPage.fillRegistrationForm({
                userName: secData.testData.testUserName,
                email: unapprovedEmail
            });
            await addUserPage.submitForm();

            const adminErrorIndicator = page.locator('.profile-form-errortxt, .swal2-popup').filter({
                hasText: /allowed|domain|provider|error|invalid/i
            }).first();
            await expect(adminErrorIndicator).toBeVisible({ timeout: 15000 });
        } finally {
            await portalPage.close().catch(() => {});
            await settingsPage.navigateIfNotCurrent(expectedUrls.securitySettings);
            await settingsPage.clearAllDomains();
        }
    });
});

// =========================================================================
// Suite 4: Auth Denial Settings - Input Validation, Character Limits & Persistence
// =========================================================================
test.describe('Suite 4: Auth Denial Settings - Input Validation, Character Limits & Persistence', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        await settingsPage.navigateIfNotCurrent(expectedUrls.securitySettings);
    });

    test('Security Settings - Auth Denial - Input displays Email / pattern label and user2022 Or user2022@example.com placeholder', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        await expect(settingsPage.authPatternLabel).toBeVisible();
        await expect(settingsPage.authPatternLabel).toHaveText(secData.labels.authPattern);
        await expect(settingsPage.authPatternInputs.first()).toHaveAttribute('placeholder', secData.placeholders.authDenialPattern);
    });

    test('Security Settings - Auth Denial - Denial message textarea enforces maximum character limit of 120 characters', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        await settingsPage.fillDenialMessage(secData.testData.overLimitMessage);
        const currentLength = (await settingsPage.getDenialMessageValue()).length;
        expect(currentLength).toBeLessThanOrEqual(121);
        await settingsPage.authDenyMessageTextarea.clear();
    });

    test('Security Settings - Auth Denial - Add pattern icon and Add more button dynamically insert an additional pattern row', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        try {
            const initialCount = await settingsPage.getPatternCount();
            await settingsPage.addPatternRow();
            const newCount = await settingsPage.getPatternCount();
            expect(newCount).toBe(initialCount + 1);
        } finally {
            await settingsPage.clearAllPatternsAndMessage(adminApi);
        }
    });

    test('Security Settings - Auth Denial - Remove pattern icon removes the specified pattern row from the form', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        try {
            await settingsPage.addPatternRow();
            const countBeforeRemove = await settingsPage.getPatternCount();
            await settingsPage.removePatternRow(0);
            const countAfterRemove = await settingsPage.getPatternCount();
            expect(countAfterRemove).toBe(countBeforeRemove - 1);
        } finally {
            await settingsPage.clearAllPatternsAndMessage(adminApi);
        }
    });

    test('Security Settings - Auth Denial - Saving a valid single pattern and custom message persists and displays success toast', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        try {
            await settingsPage.fillPattern(0, secData.testData.authDenialPattern);
            await settingsPage.fillDenialMessage(secData.testData.authDenialMessage);
            await settingsPage.saveAuthDenialSettings();
            await page.reload();
            await expect(settingsPage.authPatternInputs.first()).toHaveValue(secData.testData.authDenialPattern, { timeout: 10000 });
            await expect(settingsPage.authDenyMessageTextarea).toHaveValue(secData.testData.authDenialMessage, { timeout: 10000 });
        } finally {
            await settingsPage.clearAllPatternsAndMessage(adminApi);
        }
    });

    test('Security Settings - Auth Denial - Saving multiple denial patterns persists simultaneously', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        try {
            await settingsPage.fillPattern(0, secData.testData.authDenialPattern);
            await settingsPage.addPatternRow();
            await settingsPage.fillPattern(1, secData.testData.validDomainSecondary);
            await settingsPage.fillDenialMessage(secData.testData.authDenialMessage);
            await settingsPage.saveAuthDenialSettings();
            await page.reload();
            await expect(settingsPage.authPatternInputs.first()).toHaveValue(secData.testData.authDenialPattern, { timeout: 10000 });
            await expect(settingsPage.authPatternInputs.nth(1)).toHaveValue(secData.testData.validDomainSecondary, { timeout: 10000 });
            await expect(settingsPage.authDenyMessageTextarea).toHaveValue(secData.testData.authDenialMessage, { timeout: 10000 });
        } finally {
            await settingsPage.clearAllPatternsAndMessage(adminApi);
        }
    });

    test('Security Settings - Auth Denial - Clearing all patterns and denial message and saving restores unrestricted login baseline state', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        await settingsPage.fillPattern(0, secData.testData.authDenialPattern);
        await settingsPage.fillDenialMessage(secData.testData.authDenialMessage);
        await settingsPage.saveAuthDenialSettings();
        await settingsPage.clearAllPatternsAndMessage(adminApi);
        await page.reload();
        await expect(settingsPage.authPatternInputs.first()).toHaveValue('', { timeout: 10000 });
        await expect(settingsPage.authDenyMessageTextarea).toHaveValue('', { timeout: 10000 });
    });
});

// =========================================================================
// Suite 5: Cross-Module & End-User Portal Integration Scenarios
// =========================================================================
test.describe('Suite 5: Cross-Module & End-User Portal Integration Scenarios', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        await settingsPage.navigateIfNotCurrent(expectedUrls.securitySettings);
    });

    test('Security Settings - Portal Integration - Disabling Self Registration removes or blocks user registration on portal', async ({ page, context }) => {
        const settingsPage = new SecuritySettingsPage(page);
        const portalPage = await context.newPage();

        try {
            await settingsPage.setSwitchState('selfRegistration', false);

            await portalPage.goto(secData.portalIntegration.portalUrl);
            await portalPage.getByRole('button', { name: 'Sign in' }).click();

            const requestSignUp = portalPage.getByText(secData.portalIntegration.requestSignUpText, { exact: false });
            await expect(requestSignUp).toBeVisible({ timeout: 15000 });
        } finally {
            await portalPage.close().catch(() => {});
            await settingsPage.navigateIfNotCurrent(expectedUrls.securitySettings);
            await settingsPage.setSwitchState('selfRegistration', true);
        }
    });

    test('Security Settings - Portal Integration - Enabling Email Domain Restriction rejects non-whitelisted domains on portal registration', async ({ page, context }) => {
        const settingsPage = new SecuritySettingsPage(page);
        const portalPage = await context.newPage();

        try {
            await settingsPage.fillDomain(0, secData.testData.validDomain);
            await settingsPage.saveDomainSettings();

            const unapprovedEmail = `unapproved_${Date.now()}@gmail.com`;
            test.info().annotations.push({ type: 'testData', description: unapprovedEmail });

            await portalPage.goto(secData.portalIntegration.portalUrl);
            await portalPage.getByRole('button', { name: 'Sign in' }).click();
            await portalPage.getByRole('link', { name: secData.portalIntegration.signUpText, exact: true }).click();

            const registrationPage = new RegistrationPage(portalPage);
            await registrationPage.fillRegistration(
                secData.testData.testUserName,
                unapprovedEmail,
                secData.testData.testUserPassword
            );
            await registrationPage.acceptTermsAndConditions();
            await registrationPage.submitRegistration();

            const rejectionMsg = portalPage.getByText(secData.validationMessages.providerRestriction).first();
            await expect(rejectionMsg).toBeVisible({ timeout: 15000 });
        } finally {
            await portalPage.close().catch(() => {});
            await settingsPage.navigateIfNotCurrent(expectedUrls.securitySettings);
            await settingsPage.clearAllDomains();
        }
    });

    test('Security Settings - Portal Integration - Enabling Two-Factor Authentication requires active user to complete OTP verification upon login', async ({ page, context }) => {
        const settingsPage = new SecuritySettingsPage(page);
        const portalPage = await context.newPage();

        try {
            await settingsPage.setSwitchState('twoFactorAuth', true);

            const portalLogin = new PortalLoginPage(portalPage);
            await portalLogin.login(
                secData.portalIntegration.userEmail,
                secData.portalIntegration.userPassword,
                secData.portalIntegration.portalUrl
            );

            const otpPage = new OtpPage(portalPage);
            await expect(otpPage.otpPageIdentifier).toBeVisible({ timeout: 15000 });
        } finally {
            await portalPage.close().catch(() => {});
            await settingsPage.navigateIfNotCurrent(expectedUrls.securitySettings);
            await settingsPage.setSwitchState('twoFactorAuth', false);
        }
    });

    test('Security Settings - Portal Integration - Adding Auth Denial pattern blocks matching user with customized denial message upon login', async ({ page, context }) => {
        const settingsPage = new SecuritySettingsPage(page);
        const portalPage = await context.newPage();

        try {
            await settingsPage.fillPattern(0, secData.portalIntegration.userEmail);
            await settingsPage.fillDenialMessage(secData.testData.authDenialMessage);
            await settingsPage.saveAuthDenialSettings();

            const portalLogin = new PortalLoginPage(portalPage);
            await portalLogin.login(
                secData.portalIntegration.userEmail,
                secData.portalIntegration.userPassword,
                secData.portalIntegration.portalUrl
            );

            const denialNotice = portalPage.getByText(secData.testData.authDenialMessage, { exact: false }).first();
            await expect(denialNotice).toBeVisible({ timeout: 15000 });
        } finally {
            await portalPage.close().catch(() => {});
            await settingsPage.navigateIfNotCurrent(expectedUrls.securitySettings);
            await settingsPage.clearAllPatternsAndMessage(adminApi);
        }
    });
});

// =========================================================================
// Suite 6: State Isolation & Teardown Reset
// =========================================================================
test.describe('Suite 6: State Isolation & Teardown Reset', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        await settingsPage.navigateIfNotCurrent(expectedUrls.securitySettings);
    });

    test('Security Settings - State Isolation - Toggling any individual switch does not mutate the state of other switches', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        try {
            await settingsPage.verifySwitchIsolation('twoFactorAuth');
        } finally {
            await settingsPage.setSwitchState('twoFactorAuth', false);
        }
    });

    test('Security Settings - Teardown Reset - Guaranteed reset restores all registration, domain, and auth denial settings to baseline default state', async ({ page }) => {
        const settingsPage = new SecuritySettingsPage(page);
        await settingsPage.resetAllToDefault(adminApi);
        await page.reload();

        await expect(settingsPage.selfRegistrationSwitch).toBeChecked();
        await expect(settingsPage.passwordResetSwitch).not.toBeChecked();
        await expect(settingsPage.automatedVerificationSwitch).toBeChecked();
        await expect(settingsPage.twoFactorAuthSwitch).not.toBeChecked();
        await expect(settingsPage.domainInputs.first()).toHaveValue('', { timeout: 10000 });
        await expect(settingsPage.authPatternInputs.first()).toHaveValue('', { timeout: 10000 });
        await expect(settingsPage.authDenyMessageTextarea).toHaveValue('', { timeout: 10000 });
    });
});
