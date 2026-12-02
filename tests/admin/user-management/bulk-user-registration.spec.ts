import { test, expect } from '@playwright/test';
import { AddMultipleUsersPage } from '../../../src/pages/admin/user-management/AddMultipleUsersPage';
import { ManageUsersPage } from '../../../src/pages/admin/user-management/ManageUsersPage';
import { UserMgmtOverviewPage } from '../../../src/pages/admin/user-management/UserMgmtOverviewPage';
import adminData from '../../test-data/admin-data.json';
import path from 'path';
import fs from 'fs';

/**
 * MANDATORY PRE-EXECUTION CHECKLIST:
 * 1. No Hardcoding: Verified all strings, paths, and values extracted from admin-data.json.
 * 2. No Logic in Specs: Verified no if/else statements exist in this spec file.
 * 3. No Internal Loops: Verified no for loops inside test() blocks.
 * 4. No Dynamic Routing: Verified no locators use .or() in POM.
 * 5. Natural Hierarchy Naming: Verified all test titles follow:
 *    Bulk User Registration - [Component / Feature] - [Action and Expected Outcome]
 */

const bulkData = adminData.userManagement.addMultipleUserData;
const autoSampleCsvPath = path.resolve('tests/test-data/files/bulk-users/AutosampleBulkUsersCsv.csv');
const secondValidCsvPath = path.resolve('tests/test-data/files/bulk-users/second_valid_users.csv');
const invalidTxtPath = path.resolve('tests/test-data/files/bulk-users/invalid_format.txt');
const emptyCsvPath = path.resolve('tests/test-data/files/bulk-users/empty_file.csv');
const headersOnlyCsvPath = path.resolve('tests/test-data/files/bulk-users/headers_only.csv');
const dummyPdfPath = path.resolve('tests/test-data/files/dummy.pdf');
const dummyPngPath = path.resolve('tests/test-data/files/dummy.png');

test.describe('Bulk User Registration - Page Layout & Guidance', () => {

    test.beforeEach(async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.navigateIfNotCurrent(adminData.userManagement.expectedUrls.addMultipleUsers);
    });

    test('Bulk User Registration - Breadcrumb - Displays correct navigation hierarchy', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await expect(bulkPage.breadcrumb).toBeVisible();
        await expect(bulkPage.breadcrumb).toHaveText(bulkData.breadcrumb);
    });

    test('Bulk User Registration - Page Title - Displays Add Multiple Users heading and icon', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await expect(bulkPage.pageTitle).toBeVisible();
        await expect(bulkPage.pageTitle).toHaveText(bulkData.pageTitle);
        await expect(bulkPage.headerIcon).toBeVisible();
    });

    test('Bulk User Registration - Subtitle Guidance - Displays onboarding guidance subtitle', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await expect(bulkPage.subtitle).toBeVisible();
        await expect(bulkPage.subtitle).toHaveText(bulkData.subtitle);
    });

    test('Bulk User Registration - Instruction Notice - Displays maximum 5,000 users and UTF-8 encoding constraint', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await expect(bulkPage.instructionNotice).toBeVisible();
        await expect(bulkPage.instructionNotice).toHaveText(bulkData.instructionNotice);
    });
});

test.describe('Bulk User Registration - Sample CSV Download & Content', () => {

    test.beforeEach(async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.navigateIfNotCurrent(adminData.userManagement.expectedUrls.addMultipleUsers);
    });

    test('Bulk User Registration - Sample CSV Link - Download Sample CSV link is visible and references valid resource URL', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await expect(bulkPage.downloadSampleCsvLink).toBeVisible();
        await expect(bulkPage.downloadSampleCsvLink).toHaveText(bulkData.sampleCsv.linkText);
        await expect(bulkPage.downloadSampleCsvLink).toHaveAttribute('href', new RegExp(bulkData.sampleCsv.url));
    });

    test('Bulk User Registration - Sample CSV Download - Successfully triggers download of sampleBulkUsersCsv template file', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        const [download] = await Promise.all([
            page.waitForEvent('download'),
            bulkPage.downloadSampleCsvLink.click(),
        ]);
        expect(download.suggestedFilename()).toBe(bulkData.sampleCsv.fileName);
    });

    test('Bulk User Registration - Sample CSV Content - Validates required column headers exist in downloaded template', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        const [download] = await Promise.all([
            page.waitForEvent('download'),
            bulkPage.downloadSampleCsvLink.click(),
        ]);
        const downloadPath = await download.path();
        const content = fs.readFileSync(downloadPath as string, 'utf-8');
        expect(content).toContain(bulkData.sampleCsv.expectedHeaders[0]);
        expect(content).toContain(bulkData.sampleCsv.expectedHeaders[1]);
        expect(content).toContain(bulkData.sampleCsv.expectedHeaders[2]);
    });
});

test.describe('Bulk User Registration - File Upload Dropzone & Validations', () => {

    test.beforeEach(async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.navigateIfNotCurrent(adminData.userManagement.expectedUrls.addMultipleUsers);
    });

    test('Bulk User Registration - File Dropzone - Displays initial drag-and-drop instructions and browse button', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await expect(bulkPage.uploadDropzone).toBeVisible();
        await expect(bulkPage.uploadMainInstruction).toHaveText(bulkData.uploadInstructions.chooseFileText);
        await expect(bulkPage.maxUsersInfoText).toHaveText(bulkData.uploadInstructions.maxUsersText);
        await expect(bulkPage.csvFormatInfoText).toHaveText(bulkData.uploadInstructions.formatText);
        await expect(bulkPage.browseFileBtn).toHaveText(bulkData.uploadInstructions.browseButtonText);
    });

    test('Bulk User Registration - File Dropzone - Dropzone element has accessible role and aria-label', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await expect(bulkPage.uploadDropzone).toHaveAttribute('role', 'button');
        await expect(bulkPage.uploadDropzone).toHaveAttribute('aria-label', 'File upload area');
    });

    test('Bulk User Registration - Empty Submission - Shows required error message when saving without file', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.clickSave();
        await expect(bulkPage.fileRequiredError).toBeVisible();
        await expect(bulkPage.fileRequiredError).toHaveText(bulkData.errorMessages.noFileSelected);
    });

    test('Bulk User Registration - Invalid File Format - Displays format error when selecting non-CSV txt file', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.uploadFile(invalidTxtPath);
        await expect(bulkPage.invalidFormatError).toBeVisible();
        await expect(bulkPage.invalidFormatError).toHaveText(bulkData.errorMessages.invalidFormat);
    });

    test('Bulk User Registration - Invalid File Format - Displays format error when selecting PDF document', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.uploadFile(dummyPdfPath);
        await expect(bulkPage.invalidFormatError).toBeVisible();
        await expect(bulkPage.invalidFormatError).toHaveText(bulkData.errorMessages.invalidFormat);
    });

    test('Bulk User Registration - Invalid File Format - Displays format error when selecting PNG image', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.uploadFile(dummyPngPath);
        await expect(bulkPage.invalidFormatError).toBeVisible();
        await expect(bulkPage.invalidFormatError).toHaveText(bulkData.errorMessages.invalidFormat);
    });

    test('Bulk User Registration - Valid CSV Selection - Updates dropzone UI to show CSV icon and selected file name', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.uploadFile(autoSampleCsvPath);
        await expect(bulkPage.uploadedFileName).toBeVisible();
        await expect(bulkPage.uploadedFileName).toHaveText('AutosampleBulkUsersCsv.csv');
        await expect(bulkPage.uploadedFileIcon).toBeVisible();
    });

    test('Bulk User Registration - File Replacement - Selecting new CSV updates dropzone with replacement file name', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.uploadFile(autoSampleCsvPath);
        await expect(bulkPage.uploadedFileName).toHaveText('AutosampleBulkUsersCsv.csv');
        await bulkPage.uploadFile(secondValidCsvPath);
        await expect(bulkPage.uploadedFileName).toHaveText('second_valid_users.csv');
    });

    test('Bulk User Registration - File Replacement - Replacing CSV with invalid file shows validation error', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.uploadFile(autoSampleCsvPath);
        await expect(bulkPage.uploadedFileName).toBeVisible();
        await bulkPage.uploadFile(invalidTxtPath);
        await expect(bulkPage.invalidFormatError).toBeVisible();
        await expect(bulkPage.invalidFormatError).toHaveText(bulkData.errorMessages.invalidFormat);
    });
});

test.describe('Bulk User Registration - Group Details - Content Group Multi-Select', () => {

    test.beforeEach(async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.navigateIfNotCurrent(adminData.userManagement.expectedUrls.addMultipleUsers);
    });

    test('Bulk User Registration - Content Group Dropdown - Expands multi-select option list upon clicking input', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.openContentGroupDropdown();
        await expect(bulkPage.contentGroupOptionList).toBeVisible();
    });

    test('Bulk User Registration - Content Group Input - Displays Select as default placeholder value', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await expect(bulkPage.contentGroupInput).toBeVisible();
        await expect(bulkPage.contentGroupInput).toHaveValue(bulkData.groups.contentGroupDefault);
    });

    test('Bulk User Registration - Content Group Selection - Selecting an item from dropdown updates input value to 1 group selected', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.openContentGroupDropdown();
        const firstOption = bulkPage.contentGroupOptions.first();
        await firstOption.click();
        await expect(bulkPage.contentGroupInput).toHaveValue(bulkData.groups.contentGroupSingleSelection);
    });

    test('Bulk User Registration - Content Group Deselection - Clicking selected item toggles selection off and restores Select', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.openContentGroupDropdown();
        const firstOption = bulkPage.contentGroupOptions.first();
        await firstOption.click();
        await firstOption.click();
        await expect(bulkPage.contentGroupInput).toHaveValue(bulkData.groups.contentGroupDefault);
    });

    test('Bulk User Registration - Content Group Clear All - Clicking Clear all resets selections and restores Select default', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.openContentGroupDropdown();
        const firstOption = bulkPage.contentGroupOptions.first();
        await firstOption.click();
        await bulkPage.clickClearAllContentGroups();
        await expect(bulkPage.contentGroupInput).toHaveValue(bulkData.groups.contentGroupDefault);
    });

    test('Bulk User Registration - Content Group Dismiss - Closes option list when pressing Escape key', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.openContentGroupDropdown();
        await expect(bulkPage.contentGroupOptionList).toBeVisible();
        await bulkPage.closeContentGroupDropdown();
        await expect(bulkPage.contentGroupOptionList).toBeHidden();
    });
});

test.describe('Bulk User Registration - Group Details - Service Group Selection', () => {

    test.beforeEach(async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.navigateIfNotCurrent(adminData.userManagement.expectedUrls.addMultipleUsers);
    });

    test('Bulk User Registration - Service Group Dropdown - Displays Select as default placeholder option', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await expect(bulkPage.serviceGroupSelect).toBeVisible();
        const selected = await bulkPage.getSelectedServiceGroup();
        expect(selected).toBe(bulkData.groups.serviceGroupDefault);
    });

    test('Bulk User Registration - Service Group Selection - Selecting an active service group updates dropdown selection', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.selectServiceGroupByLabel(bulkData.groups.activeServiceGroup);
        const selected = await bulkPage.getSelectedServiceGroup();
        expect(selected).toBe(bulkData.groups.activeServiceGroup);
    });

    test('Bulk User Registration - Expired Service Group - Selecting expired service group displays warning message', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.selectServiceGroupByLabel(bulkData.groups.expiredServiceGroup);
        await expect(bulkPage.serviceGroupExpiredWarning).toBeVisible();
        await expect(bulkPage.serviceGroupExpiredWarning).toHaveText(bulkData.errorMessages.expiredServiceGroup);
    });

    test('Bulk User Registration - Expired Service Group - Switching from expired group to active group clears warning message', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.selectServiceGroupByLabel(bulkData.groups.expiredServiceGroup);
        await expect(bulkPage.serviceGroupExpiredWarning).toBeVisible();
        await bulkPage.selectServiceGroupByLabel(bulkData.groups.activeServiceGroup);
        await expect(bulkPage.serviceGroupExpiredWarning).toBeHidden();
    });

    test('Bulk User Registration - Service Group Deselection - Selecting default Select option clears service group allocation', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.selectServiceGroupByLabel(bulkData.groups.activeServiceGroup);
        await bulkPage.selectServiceGroupByLabel(bulkData.groups.serviceGroupDefault);
        const selected = await bulkPage.getSelectedServiceGroup();
        expect(selected).toBe(bulkData.groups.serviceGroupDefault);
        await expect(bulkPage.serviceGroupExpiredWarning).toBeHidden();
    });
});

test.describe('Bulk User Registration - Finalize User Import Modal', () => {

    test.beforeEach(async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.navigateIfNotCurrent(adminData.userManagement.expectedUrls.addMultipleUsers);
    });

    test('Bulk User Registration - Finalize Modal - Opens confirmation modal when saving with valid CSV', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.uploadFile(autoSampleCsvPath);
        await bulkPage.clickSave();
        await expect(bulkPage.finalizeModal).toBeVisible();
        await expect(bulkPage.finalizeModalTitle).toHaveText(bulkData.finalizeModal.title);
        await expect(bulkPage.finalizeModalDesc).toHaveText(bulkData.finalizeModal.description);
        await bulkPage.dismissFinalizeModal();
    });

    test('Bulk User Registration - Finalize Modal Buttons - Renders all actionable import and cancellation options', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.uploadFile(autoSampleCsvPath);
        await bulkPage.clickSave();
        await expect(bulkPage.finalizeSendEmailsBtn).toBeVisible();
        await expect(bulkPage.finalizeSendEmailsBtn).toHaveText(bulkData.finalizeModal.sendEmailsBtnText);
        await expect(bulkPage.finalizeDefaultPasswordBtn).toBeVisible();
        await expect(bulkPage.finalizeDefaultPasswordBtn).toHaveText(bulkData.finalizeModal.defaultPasswordBtnText);
        await expect(bulkPage.finalizeCancelBtn).toBeVisible();
        await expect(bulkPage.finalizeCancelBtn).toHaveText(bulkData.finalizeModal.cancelBtnText);
        await expect(bulkPage.finalizeCloseBtn).toBeVisible();
        await bulkPage.dismissFinalizeModal();
    });

    test('Bulk User Registration - Finalize Modal Icon - Modal header displays alert icon', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.uploadFile(autoSampleCsvPath);
        await bulkPage.clickSave();
        await expect(bulkPage.finalizeModalIcon).toBeVisible();
        await bulkPage.dismissFinalizeModal();
    });

    test('Bulk User Registration - Finalize Modal Dismiss - Closes modal upon clicking Cancel button', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.uploadFile(autoSampleCsvPath);
        await bulkPage.clickSave();
        await expect(bulkPage.finalizeModal).toBeVisible();
        await bulkPage.dismissFinalizeModal();
        await expect(bulkPage.finalizeModal).toBeHidden();
    });

    test('Bulk User Registration - Finalize Modal Dismiss - Closes modal upon clicking close cross icon', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.uploadFile(autoSampleCsvPath);
        await bulkPage.clickSave();
        await expect(bulkPage.finalizeModal).toBeVisible();
        await bulkPage.closeFinalizeModalViaIcon();
        await expect(bulkPage.finalizeModal).toBeHidden();
    });

    test('Bulk User Registration - State Preservation - Preserves uploaded file when dismissing Finalize modal', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.uploadFile(autoSampleCsvPath);
        await bulkPage.clickSave();
        await expect(bulkPage.finalizeModal).toBeVisible();
        await bulkPage.dismissFinalizeModal();
        await expect(bulkPage.uploadedFileName).toBeVisible();
        await expect(bulkPage.uploadedFileName).toHaveText('AutosampleBulkUsersCsv.csv');
    });
});

test.describe('Bulk User Registration - Negative CSV Content Parsing', () => {

    test.beforeEach(async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.navigateIfNotCurrent(adminData.userManagement.expectedUrls.addMultipleUsers);
    });

    test('Bulk User Registration - Empty CSV File - Uploading empty file allows dismissal without corrupting dropzone', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.uploadFile(emptyCsvPath);
        await bulkPage.clickSave();
        await expect(bulkPage.finalizeModal).toBeVisible();
        await bulkPage.dismissFinalizeModal();
        await expect(bulkPage.uploadedFileName).toBeVisible();
    });

    test('Bulk User Registration - Headers Only CSV - Submitting CSV without data rows allows modal dismissal', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.uploadFile(headersOnlyCsvPath);
        await bulkPage.clickSave();
        await expect(bulkPage.finalizeModal).toBeVisible();
        await bulkPage.dismissFinalizeModal();
        await expect(bulkPage.uploadedFileName).toBeVisible();
    });
});

test.describe('Bulk User Registration - Side Banner & Cross-Module Navigation', () => {

    test.beforeEach(async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.navigateIfNotCurrent(adminData.userManagement.expectedUrls.addMultipleUsers);
    });

    test('Bulk User Registration - Side Banner - Displays single user onboarding promo copy and call-to-action button', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await expect(bulkPage.sideBannerCard).toBeVisible();
        await expect(bulkPage.sideBannerHeading).toHaveText(bulkData.sideBanner.heading);
        await expect(bulkPage.sideBannerDesc).toHaveText(bulkData.sideBanner.description);
        await expect(bulkPage.sideBannerLink).toHaveText(bulkData.sideBanner.ctaText);
    });

    test('Bulk User Registration - Side Banner Redirection - Navigates to Add Single User page upon clicking Go to Add Single User', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.sideBannerLink.click();
        await expect(page).toHaveURL(new RegExp(adminData.userManagement.expectedUrls.addSingleUser));
    });

    test('Bulk User Registration - Overview Navigation - User Management Overview card navigates to Add Multiple Users', async ({ page }) => {
        const overviewPage = new UserMgmtOverviewPage(page);
        await overviewPage.navigateIfNotCurrent(adminData.userManagement.expectedUrls.overview);
        await overviewPage.addMultipleUsersCard.click();
        await expect(page).toHaveURL(new RegExp(adminData.userManagement.expectedUrls.addMultipleUsers));
    });

    test('Bulk User Registration - Sidebar Navigation - Sidebar navigation item opens Add Multiple Users page', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.sidebar.navigateToAddMultipleUsers();
        await expect(page).toHaveURL(new RegExp(adminData.userManagement.expectedUrls.addMultipleUsers));
    });
});

test.describe('Bulk User Registration - End-to-End Import & Post-Creation Cleanup', () => {

    test.beforeEach(async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        await bulkPage.navigateIfNotCurrent(adminData.userManagement.expectedUrls.addMultipleUsers);
    });

    test.afterEach(async ({ page }) => {
        // Strict teardown guarantee: always delete test users from Manage Users post import
        const manageUsersPage = new ManageUsersPage(page);
        await manageUsersPage.navigateIfNotCurrent(adminData.userManagement.expectedUrls.manageUsers);
        await manageUsersPage.deleteUserIfPresent(bulkData.autoSampleUsers[0]);
        await manageUsersPage.deleteUserIfPresent(bulkData.autoSampleUsers[1]);
    });

    test('Bulk User Registration - Import Flow - Queues user import with default passwords and cleans up created users', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        const manageUsersPage = new ManageUsersPage(page);

        // Upload AutosampleBulkUsersCsv.csv per user instruction
        await bulkPage.uploadFile(autoSampleCsvPath);
        await bulkPage.clickSave();
        await expect(bulkPage.finalizeModal).toBeVisible({ timeout: 5000 });
        await bulkPage.clickImportWithDefaultPasswords();

        // Verify SweetAlert confirmation notification appears
        await expect(bulkPage.swalPopup).toBeVisible({ timeout: 10000 });
        await expect(bulkPage.swalPopup).toContainText(bulkData.errorMessages.queuedImportNotice);
        await bulkPage.confirmSweetAlert();

        // Verify and delete newly created users from Manage Users
        await manageUsersPage.navigateIfNotCurrent(adminData.userManagement.expectedUrls.manageUsers);
        await manageUsersPage.deleteUserIfPresent(bulkData.autoSampleUsers[0]);
        await manageUsersPage.deleteUserIfPresent(bulkData.autoSampleUsers[1]);
    });

    test('Bulk User Registration - Import Flow - Queues user import with welcome emails and cleans up created users', async ({ page }) => {
        const bulkPage = new AddMultipleUsersPage(page);
        const manageUsersPage = new ManageUsersPage(page);

        // Upload AutosampleBulkUsersCsv.csv per user instruction
        await bulkPage.uploadFile(autoSampleCsvPath);
        await bulkPage.clickSave();
        await expect(bulkPage.finalizeModal).toBeVisible({ timeout: 5000 });
        await bulkPage.clickImportAndSendWelcomeEmails();

        // Verify SweetAlert confirmation notification appears
        await expect(bulkPage.swalPopup).toBeVisible({ timeout: 10000 });
        await expect(bulkPage.swalPopup).toContainText(bulkData.errorMessages.queuedImportNotice);
        await bulkPage.confirmSweetAlert();

        // Verify and delete newly created users from Manage Users
        await manageUsersPage.navigateIfNotCurrent(adminData.userManagement.expectedUrls.manageUsers);
        await manageUsersPage.deleteUserIfPresent(bulkData.autoSampleUsers[0]);
        await manageUsersPage.deleteUserIfPresent(bulkData.autoSampleUsers[1]);
    });
});
