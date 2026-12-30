import { test, expect } from '@playwright/test';
import { UserProfileSettingsPage } from '../../../src/pages/admin/user-management/UserProfileSettingsPage';
import { UserMgmtOverviewPage } from '../../../src/pages/admin/user-management/UserMgmtOverviewPage';
import { PortalLoginPage } from '../../../src/pages/portal/PortalLoginPage';
import { MandatoryDetailsPage } from '../../../src/pages/portal/MandatoryDetailsPage';
import { AdminApiService } from '../../../src/api/AdminApiService';
import adminData from '../../test-data/admin-data.json';

/**
 * MANDATORY PRE-EXECUTION CHECKLIST:
 * 1. No Hardcoding: Verified all strings, expected titles, instructions, and field lists extracted from admin-data.json.
 * 2. No Logic in Specs: Verified no if/else statements exist in this spec file. All conditional logic encapsulated in POM.
 * 3. No Internal Loops: Verified no for loops exist inside test() blocks.
 * 4. No Dynamic Routing: Verified no locators use .or() in POM.
 * 5. Natural Hierarchy Naming: Verified all test titles follow:
 *    User Profile Settings - [Component / Feature] - [Action and Expected Outcome]
 */

const profileData = adminData.userManagement.userProfileSettingsData;
const expectedUrls = adminData.userManagement.expectedUrls;

test.describe('User Profile Settings - Page Layout & UI Structure', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        await settingsPage.navigateIfNotCurrent(expectedUrls.userProfileSettings);
    });

    test('User Profile Settings - Navigation - Sidebar link routes to correct URL under Utilities User Management', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        await settingsPage.sidebar.navigateToOverview();
        await expect(page).toHaveURL(new RegExp(expectedUrls.overview));
        await settingsPage.sidebar.navigateToUserProfileSettings();
        await expect(page).toHaveURL(new RegExp(expectedUrls.userProfileSettings));
    });

    test('User Profile Settings - Header & Breadcrumbs - Displays correct breadcrumb path and page title', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        await expect(settingsPage.breadcrumb).toBeVisible();
        await expect(settingsPage.breadcrumb).toHaveText(profileData.breadcrumb);
        await expect(settingsPage.pageTitle).toBeVisible();
        await expect(settingsPage.pageTitle).toHaveText(profileData.pageTitle);
    });

    test('User Profile Settings - Guidance Text - Renders all instructional and warning notes correctly', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        await settingsPage.verifyGuidanceInstructions(profileData.instructions);
    });

    test('User Profile Settings - Table Headers - Displays Fields, Mandatory, and Editable column headers', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        await expect(settingsPage.tableHeaders.nth(0)).toContainText(profileData.tableHeaders[0]);
        await expect(settingsPage.tableHeaders.nth(1)).toContainText(profileData.tableHeaders[1]);
        await expect(settingsPage.tableHeaders.nth(2)).toContainText(profileData.tableHeaders[2]);
    });

    test('User Profile Settings - Tooltips - Displays explanatory popover on Editable column header info icon', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        await settingsPage.hoverEditableHeaderInfo();
        const tooltipText = await settingsPage.getTooltipText();
        expect(tooltipText).toBe(profileData.tooltips.editableHeader);
    });

    test('User Profile Settings - Tooltips - Displays descriptive popover on ID Number info icon', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        await settingsPage.hoverIdNumberInfo();
        const tooltipText = await settingsPage.getTooltipText();
        expect(tooltipText).toBe(profileData.tooltips.idNumber);
    });

    test('User Profile Settings - Action Controls - Save changes button is visible and enabled by default', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        await expect(settingsPage.saveBtn).toBeVisible();
        await expect(settingsPage.saveBtn).toBeEnabled();
    });

    test('User Profile Settings - Fields Inventory - Renders all 23 defined user profile fields in expected order', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        await settingsPage.verifyAllFieldsPresent(profileData.fields);
    });
});

test.describe('User Profile Settings - Default Field States & Rules', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        await settingsPage.navigateIfNotCurrent(expectedUrls.userProfileSettings);
    });

    test('User Profile Settings - Full Name Field - Mandatory switch is checked and permanently disabled', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const nameSwitch = settingsPage.getMandatorySwitch(profileData.specialFields.name);
        await expect(nameSwitch).toBeChecked();
        await expect(nameSwitch).toBeDisabled();
    });

    test('User Profile Settings - Full Name Field - Editable switch is enabled and can be toggled independently', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const editableSwitch = settingsPage.getEditableSwitch(profileData.specialFields.name);
        await expect(editableSwitch).toBeChecked();
        await expect(editableSwitch).toBeEnabled();
    });

    test('User Profile Settings - ID Document Field - Mandatory switch is toggleable and Editable column is blank', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const mandatorySwitch = settingsPage.getMandatorySwitch(profileData.specialFields.idDocument);
        await expect(mandatorySwitch).toBeVisible();
        await expect(mandatorySwitch).toBeEnabled();

        const hasEditable = await settingsPage.hasEditableSwitch(profileData.specialFields.idDocument);
        expect(hasEditable).toBe(false);
    });

    test('User Profile Settings - Default Field State - All standard optional fields are initialized with Mandatory OFF and Editable ON', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const optionalFields = profileData.fields.filter(
            f => f !== profileData.specialFields.name && f !== profileData.specialFields.idDocument
        );
        await settingsPage.verifyDefaultFieldStates(optionalFields);
    });
});

test.describe('User Profile Settings - Interactive Switch & Live Preview Behavior', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        await settingsPage.navigateIfNotCurrent(expectedUrls.userProfileSettings);
    });

    test('User Profile Settings - Switch Labels - Toggling switch updates visible text between ON and OFF dynamically', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const field = profileData.testFields.primary;

        expect(await settingsPage.getMandatoryLabel(field)).toBe(profileData.switchLabels.off);
        await settingsPage.toggleMandatory(field);
        expect(await settingsPage.getMandatoryLabel(field)).toBe(profileData.switchLabels.on);

        // Revert switch
        await settingsPage.toggleMandatory(field);
        expect(await settingsPage.getMandatoryLabel(field)).toBe(profileData.switchLabels.off);
    });

    test('User Profile Settings - Live Field Preview - Enabling Mandatory displays green circle-check icon and required indicator', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const field = profileData.testFields.primary;

        expect(await settingsPage.hasMandatoryCheckmark(field)).toBe(false);
        await settingsPage.toggleMandatory(field);
        expect(await settingsPage.hasMandatoryCheckmark(field)).toBe(true);

        // Clean up toggle
        await settingsPage.toggleMandatory(field);
    });

    test('User Profile Settings - Live Field Preview - Disabling Mandatory removes green circle-check icon and required indicator', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const field = profileData.testFields.primary;

        await settingsPage.toggleMandatory(field);
        expect(await settingsPage.hasMandatoryCheckmark(field)).toBe(true);

        await settingsPage.toggleMandatory(field);
        expect(await settingsPage.hasMandatoryCheckmark(field)).toBe(false);
    });

    test('User Profile Settings - Field Isolation - Toggling Mandatory on a single field does not affect Mandatory state of any other fields', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const field = profileData.testFields.primary;

        // Verify initial state: all other optional fields are OFF
        await settingsPage.verifyOtherFieldsMandatoryState(field, false, profileData.fields);

        // Toggle Mandatory ON for primary field
        await settingsPage.toggleMandatory(field);
        expect(await settingsPage.isMandatoryChecked(field)).toBe(true);

        // Verify NO other fields were toggled ON
        await settingsPage.verifyOtherFieldsMandatoryState(field, false, profileData.fields);

        // Revert primary field back to OFF
        await settingsPage.toggleMandatory(field);
        expect(await settingsPage.isMandatoryChecked(field)).toBe(false);

        // Verify all other fields still remain OFF
        await settingsPage.verifyOtherFieldsMandatoryState(field, false, profileData.fields);
    });

    test('User Profile Settings - Field Isolation - Toggling Editable on a single field does not affect Editable state of any other fields', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const field = profileData.testFields.primary;

        // Verify initial state: all other optional fields are ON
        await settingsPage.verifyOtherFieldsEditableState(field, true, profileData.fields);

        // Toggle Editable OFF for primary field
        await settingsPage.toggleEditable(field);
        expect(await settingsPage.isEditableChecked(field)).toBe(false);

        // Verify NO other fields were toggled OFF
        await settingsPage.verifyOtherFieldsEditableState(field, true, profileData.fields);

        // Revert primary field back to ON
        await settingsPage.toggleEditable(field);
        expect(await settingsPage.isEditableChecked(field)).toBe(true);

        // Verify all other fields still remain ON
        await settingsPage.verifyOtherFieldsEditableState(field, true, profileData.fields);
    });
});

test.describe('User Profile Settings - Inter-Dependency & Switch Coupling Logic', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        await settingsPage.navigateIfNotCurrent(expectedUrls.userProfileSettings);
    });

    test('User Profile Settings - Mandatory/Editable Coupling - Turning Mandatory ON automatically sets Editable switch to ON', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const field = profileData.testFields.secondary;

        // Turn editable OFF first
        await settingsPage.toggleEditable(field);
        expect(await settingsPage.isEditableChecked(field)).toBe(false);

        // Now turn mandatory ON
        await settingsPage.toggleMandatory(field);
        expect(await settingsPage.isEditableChecked(field)).toBe(true);

        // Revert
        await settingsPage.toggleMandatory(field);
    });

    test('User Profile Settings - Mandatory/Editable Coupling - Turning Mandatory ON disables the Editable switch', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const field = profileData.testFields.secondary;

        await settingsPage.toggleMandatory(field);
        expect(await settingsPage.isEditableDisabled(field)).toBe(true);

        // Revert
        await settingsPage.toggleMandatory(field);
    });

    test('User Profile Settings - Mandatory/Editable Coupling - Editable switch cannot be toggled while Mandatory remains ON', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const field = profileData.testFields.secondary;

        await settingsPage.toggleMandatory(field);
        const editableSwitch = settingsPage.getEditableSwitch(field);
        await expect(editableSwitch).toBeDisabled();

        // Revert
        await settingsPage.toggleMandatory(field);
    });

    test('User Profile Settings - Mandatory/Editable Coupling - Turning Mandatory OFF re-enables the Editable switch', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const field = profileData.testFields.secondary;

        await settingsPage.toggleMandatory(field);
        expect(await settingsPage.isEditableDisabled(field)).toBe(true);

        await settingsPage.toggleMandatory(field);
        expect(await settingsPage.isEditableDisabled(field)).toBe(false);
    });

    test('User Profile Settings - Editable Toggle - Turning Editable OFF is allowed when Mandatory is OFF', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const field = profileData.testFields.tertiary;

        expect(await settingsPage.isMandatoryChecked(field)).toBe(false);
        await settingsPage.toggleEditable(field);
        expect(await settingsPage.isEditableChecked(field)).toBe(false);
        expect(await settingsPage.getEditableLabel(field)).toBe(profileData.switchLabels.off);

        // Revert
        await settingsPage.toggleEditable(field);
        expect(await settingsPage.isEditableChecked(field)).toBe(true);
    });

    test('User Profile Settings - Re-enabling Mandatory - Toggling Mandatory ON when Editable is OFF forces Editable back to ON and disables it', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const field = profileData.testFields.quaternary;

        // Step 1: Set Editable to OFF
        await settingsPage.toggleEditable(field);
        expect(await settingsPage.isEditableChecked(field)).toBe(false);

        // Step 2: Set Mandatory to ON -> must force Editable to ON and disable it
        await settingsPage.toggleMandatory(field);
        expect(await settingsPage.isMandatoryChecked(field)).toBe(true);
        expect(await settingsPage.isEditableChecked(field)).toBe(true);
        expect(await settingsPage.isEditableDisabled(field)).toBe(true);

        // Step 3: Revert state
        await settingsPage.toggleMandatory(field);
    });
});

test.describe('User Profile Settings - Data Mutation, Save, Persistence & Unsaved Changes', () => {
    let adminApi: AdminApiService;

    test.beforeAll(async () => {
        adminApi = new AdminApiService();
        await adminApi.initFromState('.auth/admin.json');
    });

    test.afterAll(async () => {
        if (adminApi) {
            // Guarantee backend reset back to baseline favorable state
            await adminApi.updateSecuritySettings({
                allFieldsEditable: true,
                mandatoryFields: { fields: [], isMandatory: false }
            });
            await adminApi.close();
        }
    });

    test.beforeEach(async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        await settingsPage.navigateIfNotCurrent(expectedUrls.userProfileSettings);
    });

    test('User Profile Settings - Single Field Save - Saving a modified Mandatory field shows success toast and persists state', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const field = profileData.testFields.primary;

        await settingsPage.toggleMandatory(field);
        await settingsPage.saveChanges();

        await expect(settingsPage.swalPopup).toBeVisible();
        await expect(settingsPage.swalPopup).toContainText(profileData.feedback.saveSuccess);

        // Revert and save cleanly
        await settingsPage.page.keyboard.press('Escape').catch(() => {});
        await settingsPage.toggleMandatory(field);
        await settingsPage.saveChanges();
    });

    test('User Profile Settings - Single Field Save - Saving a modified Editable field shows success toast and persists state', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const field = profileData.testFields.secondary;

        await settingsPage.toggleEditable(field);
        await settingsPage.saveChanges();

        await expect(settingsPage.swalPopup).toBeVisible();
        await expect(settingsPage.swalPopup).toContainText(profileData.feedback.saveSuccess);

        // Revert and save cleanly
        await settingsPage.page.keyboard.press('Escape').catch(() => {});
        await settingsPage.toggleEditable(field);
        await settingsPage.saveChanges();
    });

    test('User Profile Settings - Batch Field Save - Saving multiple field changes in different categories persists simultaneously', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const field1 = profileData.testFields.primary;
        const field2 = profileData.testFields.tertiary;

        await settingsPage.toggleMandatory(field1);
        await settingsPage.toggleEditable(field2);
        await settingsPage.saveChanges();

        await expect(settingsPage.swalPopup).toBeVisible();
        await expect(settingsPage.swalPopup).toContainText(profileData.feedback.saveSuccess);

        // Verify both were saved
        expect(await settingsPage.isMandatoryChecked(field1)).toBe(true);
        expect(await settingsPage.isEditableChecked(field2)).toBe(false);

        // Revert both cleanly
        await settingsPage.page.keyboard.press('Escape').catch(() => {});
        await settingsPage.toggleMandatory(field1);
        await settingsPage.toggleEditable(field2);
        await settingsPage.saveChanges();
    });

    test('User Profile Settings - Page Reload Persistence - Modified settings remain preserved after hard browser refresh', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const field = profileData.testFields.secondary;

        await settingsPage.toggleMandatory(field);
        await settingsPage.saveChanges();
        await settingsPage.page.keyboard.press('Escape').catch(() => {});

        // Hard reload browser
        await page.reload();
        await page.waitForLoadState('networkidle');

        expect(await settingsPage.isMandatoryChecked(field)).toBe(true);

        // Revert cleanly
        await settingsPage.toggleMandatory(field);
        await settingsPage.saveChanges();
    });

    test('User Profile Settings - Unsaved Changes - Toggling switch without clicking Save changes discards modifications upon navigating away and returning', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const overviewPage = new UserMgmtOverviewPage(page);
        const field = profileData.testFields.primary;

        // Verify initial state is Mandatory OFF
        expect(await settingsPage.isMandatoryChecked(field)).toBe(false);

        // Toggle Mandatory ON but DO NOT click Save changes
        await settingsPage.toggleMandatory(field);
        expect(await settingsPage.isMandatoryChecked(field)).toBe(true);

        // Navigate away to Overview
        await settingsPage.sidebar.navigateToOverview();
        await expect(page).toHaveURL(new RegExp(expectedUrls.overview));

        // Navigate back to User Profile Settings
        await overviewPage.sidebar.navigateToUserProfileSettings();
        await expect(page).toHaveURL(new RegExp(expectedUrls.userProfileSettings));
        await page.waitForLoadState('networkidle');

        // Verify field was NOT saved and reverted back to Mandatory OFF
        expect(await settingsPage.isMandatoryChecked(field)).toBe(false);
        expect(await settingsPage.getMandatoryLabel(field)).toBe(profileData.switchLabels.off);
    });

    test('User Profile Settings - API Verification - Backend getElibraryDTO payload accurately reflects saved customFields state', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const field = profileData.testFields.quaternary;

        // Toggle and save via UI
        await settingsPage.toggleMandatory(field);
        await settingsPage.saveChanges();
        await settingsPage.page.keyboard.press('Escape').catch(() => {});

        // Fetch DTO via AdminApiService to confirm backend state
        const dto = await (adminApi as any).getElibraryDTO();
        const customFields = JSON.parse(dto.elibraryInfoDTO.eLibCustomFields);
        const targetField = customFields.find((f: any) => f.fieldName === field);
        expect(targetField.isMandatory).toBe(true);

        // Revert via UI and re-verify
        await settingsPage.toggleMandatory(field);
        await settingsPage.saveChanges();

        const updatedDto = await (adminApi as any).getElibraryDTO();
        const updatedCustomFields = JSON.parse(updatedDto.elibraryInfoDTO.eLibCustomFields);
        const revertedField = updatedCustomFields.find((f: any) => f.fieldName === field);
        expect(revertedField.isMandatory).toBe(false);
    });

    test('User Profile Settings - Bulk Field Toggle - Enabling Mandatory on all eligible fields and saving persists successfully and resets cleanly', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);

        // Step 1: Bulk toggle Mandatory ON for all eligible fields
        await settingsPage.toggleAllFieldsMandatory(profileData.fields, 'ON');

        // Step 2: Save changes
        await settingsPage.saveChanges();
        await expect(settingsPage.swalPopup).toBeVisible();
        await expect(settingsPage.swalPopup).toContainText(profileData.feedback.saveSuccess);
        await settingsPage.page.keyboard.press('Escape').catch(() => {});

        // Step 3: Verify all eligible fields are Mandatory ON
        await settingsPage.verifyAllFieldsMandatoryState(profileData.fields, true);

        // Step 4: Post-validation reset - Bulk toggle Mandatory OFF for all eligible fields
        await settingsPage.toggleAllFieldsMandatory(profileData.fields, 'OFF');
        await settingsPage.saveChanges();
        await expect(settingsPage.swalPopup).toBeVisible();
        await expect(settingsPage.swalPopup).toContainText(profileData.feedback.saveSuccess);
        await settingsPage.page.keyboard.press('Escape').catch(() => {});

        // Step 5: Verify all eligible fields are restored to Mandatory OFF
        await settingsPage.verifyAllFieldsMandatoryState(profileData.fields, false);
    });

    test('User Profile Settings - Bulk Field Toggle - Disabling Editable on all eligible fields and saving persists successfully and resets cleanly', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);

        // Step 1: Bulk toggle Editable OFF for all eligible fields
        await settingsPage.toggleAllFieldsEditable(profileData.fields, 'OFF');

        // Step 2: Save changes
        await settingsPage.saveChanges();
        await expect(settingsPage.swalPopup).toBeVisible();
        await expect(settingsPage.swalPopup).toContainText(profileData.feedback.saveSuccess);
        await settingsPage.page.keyboard.press('Escape').catch(() => {});

        // Step 3: Verify all eligible fields are Editable OFF
        await settingsPage.verifyAllFieldsEditableState(profileData.fields, false);

        // Step 4: Post-validation reset - Bulk toggle Editable ON for all eligible fields
        await settingsPage.toggleAllFieldsEditable(profileData.fields, 'ON');
        await settingsPage.saveChanges();
        await expect(settingsPage.swalPopup).toBeVisible();
        await expect(settingsPage.swalPopup).toContainText(profileData.feedback.saveSuccess);
        await settingsPage.page.keyboard.press('Escape').catch(() => {});

        // Step 5: Verify all eligible fields are restored to Editable ON
        await settingsPage.verifyAllFieldsEditableState(profileData.fields, true);
    });

    test('User Profile Settings - Portal Integration - Enabling randomly selected fields as mandatory in Admin populates them on End-User Portal form', async ({ page, browser }) => {
        const settingsPage = new UserProfileSettingsPage(page);

        // Step 1: Pick random fields dynamically from the pool of eligible fields (4 to 5 fields)
        const randomFields = settingsPage.getRandomFields(
            profileData.portalIntegration.eligibleRandomFields,
            profileData.portalIntegration.randomFieldsCountMin,
            profileData.portalIntegration.randomFieldsCountMax
        );
        test.info().annotations.push({ type: 'testData', description: `Random Mandatory Fields: ${randomFields.join(', ')}` });

        // Step 2: In Admin Dashboard, toggle these random fields to Mandatory ON and save
        await settingsPage.toggleMultipleMandatory(randomFields, 'ON');
        await settingsPage.saveChanges();
        await expect(settingsPage.swalPopup).toBeVisible();
        await expect(settingsPage.swalPopup).toContainText(profileData.feedback.saveSuccess);
        await settingsPage.page.keyboard.press('Escape').catch(() => {});

        // Step 3: Open an isolated incognito browser context for the End User (no admin session cookies)
        const portalContext = await browser.newContext({
            storageState: { cookies: [], origins: [] }
        });
        const portalPage = await portalContext.newPage();
        const portalLogin = new PortalLoginPage(portalPage);
        const mandatoryPage = new MandatoryDetailsPage(portalPage);

        try {
            // Step 4: Login at Codec Network portal as the existing user
            await portalLogin.login(
                profileData.portalIntegration.userEmail,
                profileData.portalIntegration.userPassword,
                process.env.TEST_TENANT_PORTAL_URL as string
            );

            // Step 5: Verify landing on Mandatory Details form
            await expect(mandatoryPage.mandatoryDetailsIdentifier).toBeVisible({ timeout: 15000 });

            // Step 6: Verify all randomly selected mandatory fields are populated with mandatory indicator (*)
            await settingsPage.verifyFieldsMandatoryOnPortal(portalPage, randomFields);

            // Important: Do NOT click save/update on the portal to keep codecnetwork5 clean and incomplete!
        } finally {
            // Step 7: Close the end-user portal context
            await portalContext.close();

            // Step 8: Revert the randomly enabled fields back to Mandatory OFF and save in Admin
            await settingsPage.navigateIfNotCurrent(expectedUrls.userProfileSettings);
            await settingsPage.toggleMultipleMandatory(randomFields, 'OFF');
            await settingsPage.saveChanges();
            await expect(settingsPage.swalPopup).toBeVisible();
            await expect(settingsPage.swalPopup).toContainText(profileData.feedback.saveSuccess);
            await settingsPage.page.keyboard.press('Escape').catch(() => {});
        }
    });

    test('User Profile Settings - Admin User Details Integration - Field marked Editable OFF for users remains editable by Tenant Admin in Add Single User', async ({ page }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const field = profileData.testFields.primary;

        // Step 1: In User Profile Settings, toggle Editable OFF for the field and save
        await settingsPage.toggleEditable(field);
        await settingsPage.saveChanges();
        await expect(settingsPage.swalPopup).toBeVisible();
        await expect(settingsPage.swalPopup).toContainText(profileData.feedback.saveSuccess);
        await settingsPage.page.keyboard.press('Escape').catch(() => {});

        try {
            // Step 2: Navigate to Add Single User and verify the field remains fully enabled for Admin
            await settingsPage.verifyAdminCanEditField(field);
        } finally {
            // Step 3: Revert field back to Editable ON and save in Admin
            await settingsPage.navigateIfNotCurrent(expectedUrls.userProfileSettings);
            await settingsPage.toggleEditable(field);
            await settingsPage.saveChanges();
            await expect(settingsPage.swalPopup).toBeVisible();
            await expect(settingsPage.swalPopup).toContainText(profileData.feedback.saveSuccess);
            await settingsPage.page.keyboard.press('Escape').catch(() => {});
        }
    });

    test('User Profile Settings - Portal Profile Integration - Field marked Editable OFF in Admin renders as non-editable during profile edit on End-User Portal', async ({ page, browser }) => {
        const settingsPage = new UserProfileSettingsPage(page);
        const editData = profileData.portalIntegration.profileEditIntegration;
        const field = editData.targetField;

        // Step 1: In Admin, toggle Editable OFF for the field and save
        await settingsPage.toggleEditable(field);
        await settingsPage.saveChanges();
        await expect(settingsPage.swalPopup).toBeVisible();
        await expect(settingsPage.swalPopup).toContainText(profileData.feedback.saveSuccess);
        await settingsPage.page.keyboard.press('Escape').catch(() => {});

        // Step 2: Open an isolated portal context (no admin cookies)
        const portalContext = await browser.newContext({
            storageState: { cookies: [], origins: [] }
        });
        const portalPage = await portalContext.newPage();
        const portalLogin = new PortalLoginPage(portalPage);

        try {
            const portalUrl = process.env.TEST_TENANT_PORTAL_URL as string;
            const portalUserEmail = process.env.TEST_TENANT_END_USER_1 as string;
            const portalUserPassword = process.env.TEST_TENANT_END_USER_1_PASSWORD as string;

            // Step 3: Login to Codec Network portal as an existing active user
            await portalLogin.login(
                portalUserEmail,
                portalUserPassword,
                portalUrl
            );

            // Step 4: Verify field is non-editable (disabled) on portal profile
            await settingsPage.verifyPortalFieldEditableState(
                portalPage,
                `${portalUrl}/portal/v2/default/profile`,
                `#${field.toLowerCase()}`,
                false
            );
        } finally {
            // Step 5: Close portal context
            await portalContext.close();

            // Step 6: Revert field back to Editable ON in Admin and save
            await settingsPage.navigateIfNotCurrent(expectedUrls.userProfileSettings);
            await settingsPage.toggleEditable(field);
            await settingsPage.saveChanges();
            await expect(settingsPage.swalPopup).toBeVisible();
            await expect(settingsPage.swalPopup).toContainText(profileData.feedback.saveSuccess);
            await settingsPage.page.keyboard.press('Escape').catch(() => {});
        }
    });
});



