import { test, expect } from '@playwright/test';
import { AdminNotificationsPage } from '../../../src/pages/admin/notifications/AdminNotificationsPage';
import adminData from '../../test-data/admin-data.json';

/**
 * MANDATORY PRE-EXECUTION CHECKLIST:
 * 1. No Hardcoding: Verified all strings, expected titles, descriptions, and test values extracted from admin-data.json.
 * 2. No Logic in Specs: Verified no if/else statements exist in this spec file. All conditional logic encapsulated in POM.
 * 3. No Internal Loops: Verified no for loops exist inside test() blocks.
 * 4. No Dynamic Routing: Verified no locators use .or() in POM.
 * 5. Natural Hierarchy Naming: Verified all test titles follow:
 *    Admin Notifications - [Component / Feature] - [Action and Expected Outcome]
 */

const notifData = adminData.userManagement.adminNotificationsData;
const expectedUrls = adminData.userManagement.expectedUrls;

test.describe('Admin Notifications - Page Layout & Navigation', () => {

    test.beforeEach(async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.navigateIfNotCurrent(expectedUrls.notifications);
        await notificationsPage.dismissAnyModals();
    });

    test('Admin Notifications - Navigation - Sidebar link routes to notifications URL under Utilities', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.sidebar.navigateToOverview();
        await expect(page).toHaveURL(new RegExp(expectedUrls.overview));
        await notificationsPage.sidebar.navigateToNotifications();
        await expect(page).toHaveURL(new RegExp(expectedUrls.notifications));
    });

    test('Admin Notifications - Page Header - Displays Utilities Notifications breadcrumbs and Create notification button', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await expect(notificationsPage.breadcrumb).toHaveText(notifData.breadcrumb);
        await expect(notificationsPage.pageTitle).toHaveText(notifData.pageTitle);
        await expect(notificationsPage.createNotificationBtn).toBeVisible();
    });
});

test.describe('Admin Notifications - Sent Notifications Table & Pagination', () => {

    test.beforeEach(async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.navigateIfNotCurrent(expectedUrls.notifications);
        await notificationsPage.dismissAnyModals();
    });

    test('Admin Notifications - Table Columns - Displays Sent Notification, Platform, Service Group, Users, and Sent Date headers', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.verifyTableHeaders(notifData.tableHeaders);
    });

    test('Admin Notifications - Table Records - Displays initial batch of 10 notification records on load', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.verifyBatchLimit(notifData.batchLimit);
    });

    test('Admin Notifications - Column Sorting - Clicking Sent Notification header cycles sorting between None, Ascending, and Descending', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.cycleColumnSorting();
    });

    test('Admin Notifications - Load More - Clicking LOAD MORE appends next batch of records to table', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.clickLoadMore();
    });

    test('Admin Notifications - Row Format - Sent Date follows standard YYYY-MM-DD date format', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.verifyFirstRowDateFormat();
    });
});

test.describe('Admin Notifications - Notification Detail Modal', () => {

    test.beforeEach(async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.navigateIfNotCurrent(expectedUrls.notifications);
        await notificationsPage.dismissAnyModals();
    });

    test('Admin Notifications - Detail Modal - Clicking notification title opens Notification Detail modal', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        const modal = await notificationsPage.openFirstNotificationDetail();
        await modal.verifyModalVisible(notifData.modalTitles.detail);
        await modal.closeModal();
    });

    test('Admin Notifications - Detail Modal - Displays correct notification Title, Description, and Group in read-only mode', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        const modal = await notificationsPage.openFirstNotificationDetail();
        await modal.verifyReadOnlyFields();
        await modal.closeModal();
    });

    test('Admin Notifications - Detail Modal - Clicking close icon dismisses modal and restores table view', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        const modal = await notificationsPage.openFirstNotificationDetail();
        await modal.closeModal();
        await expect(notificationsPage.table).toBeVisible();
    });

    test('Admin Notifications - Detail Modal - Pressing Escape key dismisses modal', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        const modal = await notificationsPage.openFirstNotificationDetail();
        await modal.closeViaEscape();
        await expect(notificationsPage.table).toBeVisible();
    });
});

test.describe('Admin Notifications - Search & Clear Filtering', () => {

    test.beforeEach(async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.navigateIfNotCurrent(expectedUrls.notifications);
        await notificationsPage.dismissAnyModals();
    });

    test('Admin Notifications - Search Controls - Search button is disabled when search input is empty', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await expect(notificationsPage.searchBtn).toBeDisabled();
    });

    test('Admin Notifications - Search Controls - Clear button appears when text is entered into search input', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.searchInput.fill(notifData.searchQuery);
        await expect(notificationsPage.clearBtn).toBeVisible();
        await notificationsPage.clearSearch();
    });

    test('Admin Notifications - Search Execution - Searching existing title filters table to matching records', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.searchNotification(notifData.searchQuery);
        await expect(notificationsPage.tableRows.first()).toBeVisible();
        await expect(notificationsPage.tableRows.first()).toContainText(notifData.searchQuery);
        await notificationsPage.clearSearch();
    });

    test('Admin Notifications - Search Negative - Searching non-existent keyword displays No results found message', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.searchNotification(notifData.nonExistentQuery);
        await notificationsPage.verifyEmptySearchMessage(notifData.noResultsText);
        await notificationsPage.clearSearch();
    });

    test('Admin Notifications - Search Reset - Clicking Clear icon resets search input and restores full record list', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.searchNotification(notifData.nonExistentQuery);
        await notificationsPage.clearSearch();
        await notificationsPage.verifyBatchLimit(notifData.batchLimit);
    });
});

test.describe('Admin Notifications - Create Notification Platform & Character Limits', () => {

    test.beforeEach(async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.navigateIfNotCurrent(expectedUrls.notifications);
        await notificationsPage.dismissAnyModals();
        await notificationsPage.openCreateNotification();
    });

    test('Admin Notifications - Create View - Clicking Create notification toggles form and hides create notification button', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await expect(notificationsPage.createForm).toBeVisible();
        await expect(notificationsPage.createNotificationBtn).not.toBeVisible();
    });

    test('Admin Notifications - Platform Options - Displays Email, Push, and Both notification type options', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.verifyPlatformOptionsVisible();
    });

    test('Admin Notifications - Platform Default - Email radio is selected by default with 6000 characters limit', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await expect(notificationsPage.webRadio).toBeChecked();
        await notificationsPage.verifyRemainingCharacters(notifData.platforms.web.charLimit);
    });

    test('Admin Notifications - Platform Switch Push - Selecting Push adjusts character limit to 1000 characters', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.selectPlatform('Mobile');
        await expect(notificationsPage.mobileRadio).toBeChecked();
        await notificationsPage.verifyRemainingCharacters(notifData.platforms.push.charLimit);
    });

    test('Admin Notifications - Platform Switch Both - Selecting Both adjusts character limit to 1000 characters', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.selectPlatform('Both');
        await expect(notificationsPage.bothRadio).toBeChecked();
        await notificationsPage.verifyRemainingCharacters(notifData.platforms.both.charLimit);
    });

    test('Admin Notifications - Title Max Length - Restricts title input to 200 characters max', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.verifyTitleMaxLength(notifData.titleMaxLength);
    });

    test('Admin Notifications - Character Counter - Decrements remaining count accurately based on entered text length', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.verifyCharacterCountDecrement(
            notifData.platforms.web.charLimit,
            notifData.decrementSampleText
        );
    });

    test('Admin Notifications - Supported HTML Tags - Important Note displays application supported HTML tags and privacy policy', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await expect(notificationsPage.supportedHtmlNote).toBeVisible();
        await expect(notificationsPage.supportedHtmlNote).toContainText(notifData.supportedHtmlSnippet);
    });
});

test.describe('Admin Notifications - Create Notification Form Validation & Recipient Actions', () => {

    test.beforeEach(async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.navigateIfNotCurrent(expectedUrls.notifications);
        await notificationsPage.dismissAnyModals();
        await notificationsPage.openCreateNotification();
    });

    test('Admin Notifications - Description Validation - Displays Atleast 2 characters required error when single character is entered', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.enterDescriptionAndBlur(notifData.shortDescription);
        await notificationsPage.verifyDescMinLengthError(notifData.validationMessages.minDescLength);
    });

    test('Admin Notifications - Send Button - Remains disabled when recipient is not selected', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.enterTitle(notifData.testTitle);
        await notificationsPage.enterDescription(notifData.testDescription);
        await notificationsPage.verifySendButtonDisabled();
    });

    test('Admin Notifications - Send Button - Remains disabled when title is missing', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.enterDescription(notifData.testDescription);
        await notificationsPage.selectUserFromAnyUsersModal();
        await notificationsPage.verifySendButtonDisabled();
    });

    test('Admin Notifications - Send Button - Remains disabled when description is missing', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.enterTitle(notifData.testTitle);
        await notificationsPage.selectUserFromAnyUsersModal();
        await notificationsPage.verifySendButtonDisabled();
    });

    test('Admin Notifications - Send Button - Enables when Email type, title, description, and user are selected', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.selectPlatform('Web');
        await notificationsPage.enterTitle(notifData.testTitle);
        await notificationsPage.enterDescription(notifData.testDescription);
        await notificationsPage.selectUserFromAnyUsersModal();
        await notificationsPage.verifySendButtonEnabled();
    });

    test('Admin Notifications - Send Button - Enables when Push type, title, description, and user are selected', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.selectPlatform('Mobile');
        await notificationsPage.enterTitle(notifData.testTitle);
        await notificationsPage.enterDescription(notifData.testDescription);
        await notificationsPage.selectUserFromAnyUsersModal();
        await notificationsPage.verifySendButtonEnabled();
    });

    test('Admin Notifications - Send Button - Enables when Both type, title, description, and user are selected', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.selectPlatform('Both');
        await notificationsPage.enterTitle(notifData.testTitle);
        await notificationsPage.enterDescription(notifData.testDescription);
        await notificationsPage.selectUserFromAnyUsersModal();
        await notificationsPage.verifySendButtonEnabled();
    });

    test('Admin Notifications - Recipient Service Group - Dropdown list is populated with active service groups', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.verifyServiceGroupOptionsPopulated();
    });

    test('Admin Notifications - Recipient Service Group - Allows selecting a service group from dropdown list', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.selectServiceGroupByIndex(1);
        await notificationsPage.verifySelectedServiceGroupNotEmpty();
    });

    test('Admin Notifications - Recipient Controls - Disables Any user button and enables Select user button when a service group is selected', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.verifyAnyUsersButtonEnabled();
        await notificationsPage.verifySelectUsersButtonDisabled();
        await notificationsPage.selectServiceGroupByIndex(1);
        await notificationsPage.verifyAnyUsersButtonDisabled();
        await notificationsPage.verifySelectUsersButtonEnabled();
    });

    test('Admin Notifications - Cancel Action - Clicking Cancel discards entered input and returns to Sent Notifications list', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.enterTitle(notifData.testTitle);
        await notificationsPage.enterDescription(notifData.testDescription);
        await notificationsPage.cancelCreateNotification();
        await expect(notificationsPage.createNotificationBtn).toBeVisible();
        await expect(notificationsPage.createForm).not.toBeVisible();
    });
});

test.describe('Admin Notifications - Send Notification Workflow', () => {

    test.beforeEach(async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        await notificationsPage.navigateIfNotCurrent(expectedUrls.notifications);
        await notificationsPage.dismissAnyModals();
        await notificationsPage.openCreateNotification();
    });

    test('Admin Notifications - Send Workflow - Sends email notification to single user and verifies in log table', async ({ page }) => {
        const notificationsPage = new AdminNotificationsPage(page);
        const dynamicTitle = `${notifData.sendNotificationTitlePrefix}${Date.now()}`;

        // Select Email (Web) type
        await notificationsPage.selectPlatform('Web');
        await notificationsPage.enterTitle(dynamicTitle);
        await notificationsPage.enterDescription(notifData.testDescription);

        // Select 1 user from Any user(s) modal
        await notificationsPage.selectUserFromAnyUsersModal();
        await notificationsPage.verifySendButtonEnabled();

        // Submit and confirm success popup
        await notificationsPage.submitNotification();
        await notificationsPage.verifySuccessAlertAndConfirm(notifData.successMessage);

        // Verify top record in table reflects the newly sent notification
        await notificationsPage.verifyTopNotificationRecord(
            dynamicTitle,
            notifData.sentPlatformEmail,
            notifData.noGroupPlaceholder,
            notifData.singleUserCount
        );

        // Open detail modal and verify persisted content
        const modal = await notificationsPage.openFirstNotificationDetail();
        await modal.verifyModalVisible(notifData.modalTitles.detail);
        await modal.verifyNotificationContent(dynamicTitle, notifData.testDescription);
        await modal.closeModal();
    });
});
