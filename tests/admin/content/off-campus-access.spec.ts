import { test, expect } from '@playwright/test';
import { OffCampusAccessPage } from '../../../src/pages/admin/content/OffCampusAccessPage';
import adminData from '../../test-data/admin-data.json';

/**
 * MANDATORY PRE-EXECUTION CHECKLIST:
 * 1. No Hardcoding: Verified all strings, expected titles, breadcrumbs, and URLs are extracted from admin-data.json.
 * 2. No Logic in Specs: Verified no if/else statements exist in this spec file. All assertions and logic are encapsulated in POM.
 * 3. No Internal Loops: Verified no for loops exist inside test() blocks.
 * 4. No Dynamic Routing: Verified no locators use .or() in POM.
 * 5. Natural Hierarchy Naming: Verified all test titles follow:
 *    Off-Campus Access - [Component / Feature] - [Action and Expected Outcome]
 */

const ocaData = adminData.offCampusAccess;
const expectedUrls = ocaData.expectedUrls;

test.describe('Off-Campus Access - Page Header, Layout & Navigation', () => {

    test.beforeEach(async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.navigate(expectedUrls.offCampusAccess);
        await ocaPage.dismissAnyModals();
    });

    test('Off-Campus Access - Page Header - Displays correct breadcrumb path Setup > Content', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifyBreadcrumb(ocaData.breadcrumb);
    });

    test('Off-Campus Access - Page Header - Displays page title Off-Campus Access (OCA) with location pin icon', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifyPageTitle(ocaData.pageTitle);
        await ocaPage.verifyLocationPinIcon();
    });

    test('Off-Campus Access - Navigation - Sidebar accordion navigates to Off-Campus Access from Content menu', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.sidebar.navigateToOverview();
        await expect(page).toHaveURL(new RegExp(expectedUrls.overview));
        await ocaPage.sidebar.navigateToOffCampusAccess();
        await expect(page).toHaveURL(new RegExp(expectedUrls.offCampusAccess));
    });

    test('Off-Campus Access - Page Layout - Renders Manage OCA Resources and Manage Categories accordions in collapsed initial state', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifyAccordionsInitialCollapsedState();
    });

    test('Off-Campus Access - Accordion Controls - Toggling accordion expands and collapses section with +/- icon state transition', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        // Test toggle on first accordion (Manage OCA Resources)
        await ocaPage.verifyAccordionToggleTransition(0);
        // Test toggle on second accordion (Manage OCA Resource Categories)
        await ocaPage.verifyAccordionToggleTransition(1);
    });
});

test.describe('Off-Campus Access - Manage OCA Resources - Guidance & Dedicated IP Callout', () => {

    test.beforeEach(async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.navigate(expectedUrls.offCampusAccess);
        await ocaPage.dismissAnyModals();
        await ocaPage.expandManageOcaResources();
    });

    test('Off-Campus Access - Resources Guidance - Displays info callout with dedicated publisher IP address matching server configuration', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifyDedicatedPublisherIpCallout(ocaData.guidance.ipPrefix);
    });

    test('Off-Campus Access - Resources Guidance - Displays operational instructions for activating new and existing OCA resources', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifyOperationalInstructions(
            ocaData.guidance.newResourceText,
            ocaData.guidance.existingResourceText,
            ocaData.guidance.contactUsText
        );
    });

    test('Off-Campus Access - Resources Guidance - Displays note linking service group management to User Management', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifyUserManagementNote(ocaData.guidance.userManagementNote);
    });
});

test.describe('Off-Campus Access - Manage OCA Resources - Table Layout, Columns & Sorting', () => {

    test.beforeEach(async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.navigate(expectedUrls.offCampusAccess);
        await ocaPage.dismissAnyModals();
        await ocaPage.expandManageOcaResources();
    });

    test('Off-Campus Access - Resources Table - Displays table headers Resource Name with count badge, Assigned Service Groups, and Actions', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifyResourcesTableHeaders(
            ocaData.resourcesTable.headers.resourceNamePrefix,
            ocaData.resourcesTable.headers.assignedServiceGroups,
            ocaData.resourcesTable.headers.actions
        );
    });

    test('Off-Campus Access - Resources Table - Actions header displays info icon with tooltip Use actions to disable or enable a resource', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifyActionsHeaderTooltip(ocaData.resourcesTable.tooltips.actions);
    });

    test('Off-Campus Access - Resources Table - Each row displays resource title, destination URL, assigned service group badges, and edit action', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifyResourceRowsLayout();
    });

    test('Off-Campus Access - Resources Sorting - Toggling Resource Name column header switches sorting order between Ascending and Descending', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifyResourceNameSorting();
    });

    test('Off-Campus Access - Resources Table - Only edit icon is present when no service group is allocated', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.selectStatusFilter(ocaData.statusFilter.disabled);
        await ocaPage.verifyUnallocatedRowShowsOnlyEditIcon(0);
    });

    test('Off-Campus Access - Resources Table - Disable button only appears when at least one service group is assigned', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifyDisableButtonOnlyPresentForAssignedResources();
    });
});

test.describe('Off-Campus Access - Manage OCA Resources - Search & Status Filtering', () => {

    test.beforeEach(async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.navigate(expectedUrls.offCampusAccess);
        await ocaPage.dismissAnyModals();
        await ocaPage.expandManageOcaResources();
    });

    test('Off-Campus Access - Resources Search - Displays search input with placeholder Find resources and search button', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifySearchInputAndButton(ocaData.search.placeholder);
    });

    test('Off-Campus Access - Resources Search - Dynamically filters resource table when searching by publisher or resource name', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.searchResources(ocaData.search.validQuery);
        await ocaPage.verifyFilteredResources(ocaData.search.validQuery);
    });

    test('Off-Campus Access - Resources Search - Restores full list of resources when search input is cleared', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.searchResources(ocaData.search.validQuery);
        await ocaPage.verifyFilteredResources(ocaData.search.validQuery);
        await ocaPage.clearResourcesSearch();
        await ocaPage.verifyFullResourceListRestored();
    });

    test('Off-Campus Access - Resources Search - Displays empty state when searching for a non-existent resource string', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.searchResources(ocaData.search.nonExistentQuery);
        await ocaPage.verifyEmptyResourcesSearchState(ocaData.search.emptyStateText);
    });

    test('Off-Campus Access - Status Filter - Dropdown displays default selection Status: All', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifyDefaultStatusFilter(ocaData.statusFilter.defaultLabel);
    });

    test('Off-Campus Access - Status Filter - Selecting Enabled filters table to resources with active service group assignments', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.selectStatusFilter(ocaData.statusFilter.enabled);
        await ocaPage.verifyStatusFilterEnabled();
    });

    test('Off-Campus Access - Status Filter - Selecting Disabled filters table to resources without service group assignments', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.selectStatusFilter(ocaData.statusFilter.disabled);
        await ocaPage.verifyStatusFilterDisabled();
    });

    test('Off-Campus Access - Status Filter - Selecting All restores complete resource list', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.selectStatusFilter(ocaData.statusFilter.enabled);
        await ocaPage.verifyStatusFilterEnabled();
        await ocaPage.selectStatusFilter(ocaData.statusFilter.all);
        await ocaPage.verifyStatusFilterAll();
    });
});

test.describe('Off-Campus Access - Manage OCA Resources - Assign Service Group Modal', () => {

    test.beforeEach(async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.navigate(expectedUrls.offCampusAccess);
        await ocaPage.dismissAnyModals();
        await ocaPage.expandManageOcaResources();
    });

    test('Off-Campus Access - Assign Group Modal - Clicking edit pencil icon opens Assign group modal for the target resource', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openAssignGroupModal(0);
        await expect(ocaPage.assignGroupModal).toBeVisible();
        await ocaPage.assignGroupCancelBtn.click();
    });

    test('Off-Campus Access - Assign Group Modal - Displays modal title Assign group and dynamic Resource Name label', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        const resourceName = await ocaPage.openAssignGroupModal(0);
        await ocaPage.verifyAssignGroupModalHeader(
            ocaData.assignGroupModal.title,
            resourceName,
            ocaData.assignGroupModal.resourceNamePrefix
        );
        await ocaPage.assignGroupCancelBtn.click();
    });

    test('Off-Campus Access - Assign Group Modal - Displays search input with placeholder Find group to filter available groups', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openAssignGroupModal(0);
        await ocaPage.verifyAssignGroupSearchInput(ocaData.assignGroupModal.searchPlaceholder);
        await ocaPage.filterAssignGroups(ocaData.assignGroupModal.testSearchGroup);
        await ocaPage.clearAssignGroupFilter();
        await ocaPage.assignGroupCancelBtn.click();
    });

    test('Off-Campus Access - Assign Group Modal - Displays list of service groups with checkboxes and permission badges', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openAssignGroupModal(0);
        await ocaPage.verifyAssignGroupListStructure();
        await ocaPage.assignGroupCancelBtn.click();
    });

    test('Off-Campus Access - Assign Group Modal - Update and Cancel buttons are visible and clickable', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openAssignGroupModal(0);
        await ocaPage.verifyAssignGroupModalActionButtons(
            ocaData.assignGroupModal.updateBtn,
            ocaData.assignGroupModal.cancelBtn
        );
        await ocaPage.assignGroupCancelBtn.click();
    });

    test('Off-Campus Access - Assign Group Modal - Toggling service group checkboxes updates staging selection state', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openAssignGroupModal(0);
        await ocaPage.toggleServiceGroupCheckbox(0);
        await ocaPage.assignGroupCancelBtn.click();
    });

    test('Off-Campus Access - Assign Group Modal - Dismissing modal via Cancel or close button leaves group assignments unchanged.', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifyDismissModalLeavesAssignmentsUnchanged(0);
    });

    test('Off-Campus Access - Assign Group Modal - source associated in groups can be removed by unchecking the group.', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.selectStatusFilter(ocaData.statusFilter.enabled);
        await ocaPage.uncheckAssociatedGroupInModal(0);
    });

    test('Off-Campus Access - Assign Group Modal - Selected groups in modal are displayed in assigned service groups upon update', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.assignServiceGroupToSource(ocaData.assignGroupModal.testSearchGroup, 0);
    });
});

test.describe('Off-Campus Access - Manage OCA Resources - Disable Confirmation Alert', () => {

    test.beforeEach(async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.navigate(expectedUrls.offCampusAccess);
        await ocaPage.dismissAnyModals();
        await ocaPage.expandManageOcaResources();
    });

    test('Off-Campus Access - Disable Resource - Clicking Disable button opens confirmation alert modal', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.clickDisableResourceButton(0);
        await expect(ocaPage.disableAlertModal).toBeVisible();
        await ocaPage.disableAlertCancelBtn.click();
    });

    test('Off-Campus Access - Disable Resource - Confirmation modal displays warning icon and prompt Do you want to disable remote access?', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.clickDisableResourceButton(0);
        await ocaPage.verifyDisableConfirmationModal(
            ocaData.disableAlertModal.title,
            ocaData.disableAlertModal.prompt
        );
        await ocaPage.disableAlertCancelBtn.click();
    });

    test('Off-Campus Access - Disable Resource - Displays action buttons Yes, Disable and Cancel', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.clickDisableResourceButton(0);
        await ocaPage.verifyDisableModalButtons(
            ocaData.disableAlertModal.confirmBtn,
            ocaData.disableAlertModal.cancelBtn
        );
        await ocaPage.disableAlertCancelBtn.click();
    });

    test('Off-Campus Access - Disable Resource - Dismissing modal via Cancel button leaves remote access active and modal closed', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.clickDisableResourceButton(0);
        await ocaPage.dismissDisableModalLeavesRemoteAccessActive(0);
    });

    test('Off-Campus Access - Disable Resource - Clicking Yes Disable displays Updating state with spinner loader', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.clickDisableResourceButton(0);
        await ocaPage.clickYesDisableAndVerifyUpdatingState(ocaData.disableAlertModal.updatingText);
        // Re-enable resource to restore initial state
        await ocaPage.reEnableResourceViaEditModal(0);
    });

    test('Off-Campus Access - Disable Resource - Disabling resource hides Disable button while retaining assigned service groups', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        const row = ocaPage.resourceRows.nth(0);
        const initialGroupsText = await row.locator('td').nth(1).innerText();
        await ocaPage.clickDisableResourceButton(0);
        await ocaPage.clickYesDisableAndVerifyUpdatingState(ocaData.disableAlertModal.updatingText);
        await ocaPage.verifyResourceDisabledState(0, initialGroupsText);
        // Re-enable resource to restore initial state
        await ocaPage.reEnableResourceViaEditModal(0);
    });

    test('Off-Campus Access - Re-enable Resource - Updating service group modal re-enables remote access and restores Disable button', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        // Disable resource
        await ocaPage.clickDisableResourceButton(0);
        await ocaPage.clickYesDisableAndVerifyUpdatingState(ocaData.disableAlertModal.updatingText);
        // Re-enable resource and verify Disable button is restored
        await ocaPage.reEnableResourceViaEditModal(0);
    });
});

test.describe('Off-Campus Access - Manage OCA Resource Categories - Layout & Empty State', () => {

    test.beforeAll(async ({ browser }) => {
        const context = await browser.newContext({ storageState: '.auth/admin.json' });
        const page = await context.newPage();
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.navigate(expectedUrls.offCampusAccess);
        await ocaPage.dismissAnyModals();
        await ocaPage.expandManageOcaCategories();
        await ocaPage.cleanupAllTestCategories();
        await context.close();
    });

    test.beforeEach(async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.navigate(expectedUrls.offCampusAccess);
        await ocaPage.dismissAnyModals();
        await ocaPage.expandManageOcaCategories();
    });

    test('Off-Campus Access - Categories Header - Displays section title and subtitle Create and organize resources into categories', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifyCategoriesHeader(
            ocaData.categories.headerTitle,
            ocaData.categories.headerSubtitle
        );
    });

    test('Off-Campus Access - Categories Controls - Displays Create category button with plus icon and green styling', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifyCreateCategoryButton(ocaData.categories.createBtnText);
    });

    test('Off-Campus Access - Categories Search - Displays search input with placeholder Find category', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifyCategoriesSearchInput(ocaData.categories.searchPlaceholder);
    });

    test('Off-Campus Access - Categories Table - Displays headers Category Name, Associated Resources, and Actions', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifyCategoriesTableHeaders(
            ocaData.categories.headers.categoryNamePrefix,
            ocaData.categories.headers.associatedResources,
            ocaData.categories.headers.actions
        );
    });

    test('Off-Campus Access - Categories Empty State - Displays empty folder illustration and No results found text when count is zero', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifyCategoriesEmptyState(ocaData.categories.emptyStateText);
    });
});

test.describe('Off-Campus Access - Manage OCA Resource Categories - Create Category Modal & Validation', () => {

    test.beforeEach(async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.navigate(expectedUrls.offCampusAccess);
        await ocaPage.dismissAnyModals();
        await ocaPage.expandManageOcaCategories();
    });

    test('Off-Campus Access - Create Category Modal - Clicking Create category button opens Create category modal', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openCreateCategoryModal();
        await expect(ocaPage.categoryCreateModal).toBeVisible();
        await ocaPage.dismissCreateCategoryModalViaCancel();
    });

    test('Off-Campus Access - Create Category Modal - Displays Category Name required input with asterisk and placeholder', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openCreateCategoryModal();
        await ocaPage.verifyCreateCategoryModalFields(
            ocaData.categories.createModal.title,
            ocaData.categories.createModal.namePlaceholder,
            ocaData.categories.createModal.searchPlaceholder
        );
        await ocaPage.dismissCreateCategoryModalViaCancel();
    });

    test('Off-Campus Access - Create Category Modal - Displays search input with placeholder Find resources', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openCreateCategoryModal();
        await expect(ocaPage.categoryCandidateSearchInput).toBeVisible();
        await expect(ocaPage.categoryCandidateSearchInput).toHaveAttribute('placeholder', ocaData.categories.createModal.searchPlaceholder);
        await ocaPage.dismissCreateCategoryModalViaCancel();
    });

    test('Off-Campus Access - Create Category Modal - Displays candidate resources checklist with live selection counter Selected 0', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openCreateCategoryModal();
        await ocaPage.verifyCandidateChecklistAndSelectionCounter(ocaData.categories.createModal.selectionPrefix, 0);
        await ocaPage.dismissCreateCategoryModalViaCancel();
    });

    test('Off-Campus Access - Create Category Modal - Checking and unchecking resource checkboxes dynamically updates Selected counter', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openCreateCategoryModal();
        await ocaPage.toggleCandidateResource(0);
        await ocaPage.dismissCreateCategoryModalViaCancel();
    });

    test('Off-Campus Access - Create Category Modal - Create button remains disabled until category name is entered and at least one resource is selected', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openCreateCategoryModal();
        await ocaPage.verifyCreateButtonDisabledWhenFieldsIncomplete(ocaData.categories.testData.categoryName1);
        await ocaPage.dismissCreateCategoryModalViaCancel();
    });

    test('Off-Campus Access - Create Category Modal - Restricts category name input to maximum 50 characters', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openCreateCategoryModal();
        await ocaPage.verifyCategoryNameMaxLength(ocaData.categories.createModal.maxNameLength);
        await ocaPage.dismissCreateCategoryModalViaCancel();
    });

    test('Off-Campus Access - Create Category Modal - Displays required error when category name input loses focus while empty', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openCreateCategoryModal();
        await ocaPage.verifyCategoryNameValidationError('', ocaData.categories.createModal.requiredError);
        await ocaPage.dismissCreateCategoryModalViaCancel();
    });

    test('Off-Campus Access - Create Category Modal - Displays minimum character error when category name is shorter than 2 characters', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openCreateCategoryModal();
        await ocaPage.verifyCategoryNameValidationError(
            ocaData.categories.testData.singleCharInput,
            ocaData.categories.createModal.minCharError
        );
        await ocaPage.dismissCreateCategoryModalViaCancel();
    });

    test('Off-Campus Access - Create Category Modal - Displays plain text error when HTML or script tags are entered in category name', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openCreateCategoryModal();
        await ocaPage.verifyCategoryNameValidationError(
            ocaData.categories.testData.htmlTagInput,
            ocaData.categories.createModal.htmlTagError
        );
        await ocaPage.dismissCreateCategoryModalViaCancel();
    });

    test('Off-Campus Access - Create Category Modal - Displays whitespace error when category name has leading or trailing spaces', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openCreateCategoryModal();
        await ocaPage.verifyCategoryNameValidationError(
            ocaData.categories.testData.spacedInput,
            ocaData.categories.createModal.spacesError
        );
        await ocaPage.dismissCreateCategoryModalViaCancel();
    });

    test('Off-Campus Access - Create Category Modal - Dismissing modal via Cancel button discards inputs and leaves table unchanged', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openCreateCategoryModal();
        await ocaPage.categoryNameInput.fill(ocaData.categories.testData.categoryName1);
        await ocaPage.dismissCreateCategoryModalViaCancel();
        await expect(ocaPage.categoriesRows.filter({ hasText: ocaData.categories.testData.categoryName1 })).toHaveCount(0);
    });

    test('Off-Campus Access - Create Category Modal - Dismissing modal via close X button discards inputs and leaves table unchanged', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openCreateCategoryModal();
        await ocaPage.categoryNameInput.fill(ocaData.categories.testData.categoryName1);
        await ocaPage.dismissCreateCategoryModalViaClose();
        await expect(ocaPage.categoriesRows.filter({ hasText: ocaData.categories.testData.categoryName1 })).toHaveCount(0);
    });

    test('Off-Campus Access - Create Category Modal - Creating category increases category count and displays allocated resource count', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.createCategory(ocaData.categories.testData.categoryName1, [0]);
        await ocaPage.verifyCategoryCreatedInTable(ocaData.categories.testData.categoryName1, 1);
    });

    test('Off-Campus Access - Create Category Modal - Displays validation error when attempting to create category with duplicate name', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openCreateCategoryModal();
        await ocaPage.verifyDuplicateCategoryNameError(
            ocaData.categories.testData.categoryName1,
            ocaData.categories.createModal.duplicateError
        );
        await ocaPage.dismissCreateCategoryModalViaCancel();
    });
});

test.describe('Off-Campus Access - Manage OCA Resource Categories - Edit, Search & Delete Lifecycle', () => {

    test.beforeEach(async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.navigate(expectedUrls.offCampusAccess);
        await ocaPage.dismissAnyModals();
        await ocaPage.expandManageOcaCategories();
    });

    test.afterAll(async ({ browser }) => {
        const context = await browser.newContext({ storageState: '.auth/admin.json' });
        const page = await context.newPage();
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.navigate(expectedUrls.offCampusAccess);
        await ocaPage.dismissAnyModals();
        await ocaPage.expandManageOcaCategories();
        await ocaPage.cleanupAllTestCategories();
        await context.close();
    });

    test('Off-Campus Access - Edit Category Modal - Clicking edit icon opens edit modal with prefilled category name and selected resources', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openEditCategoryModal(ocaData.categories.testData.categoryName1);
        await ocaPage.verifyEditCategoryModalPrefill(ocaData.categories.testData.categoryName1, 1);
        await ocaPage.dismissEditCategoryModalViaCancel();
    });

    test('Off-Campus Access - Edit Category Modal - Find resources search dynamically filters candidate resources checklist', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openEditCategoryModal(ocaData.categories.testData.categoryName1);
        await ocaPage.filterCandidateResourcesInModal(ocaData.categories.testData.testResourceQuery, 'edit');
        await ocaPage.dismissEditCategoryModalViaCancel();
    });

    test('Off-Campus Access - Edit Category Modal - Displays validation error when updating to an existing duplicate category name', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        // Create second category to test duplicate collision on update
        await ocaPage.createCategory(ocaData.categories.testData.categoryName2, [1]);
        await ocaPage.openEditCategoryModal(ocaData.categories.testData.categoryName2);
        await ocaPage.verifyEditCategoryDuplicateError(
            ocaData.categories.testData.categoryName1,
            ocaData.categories.createModal.duplicateError
        );
        await ocaPage.dismissEditCategoryModalViaCancel();
        // Remove categoryName2
        await ocaPage.confirmDeleteCategory(ocaData.categories.testData.categoryName2);
    });

    test('Off-Campus Access - Edit Category Modal - Dismissing modal via Cancel discards edited name and leaves category unchanged', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifyDismissEditModalDiscardsChanges(
            ocaData.categories.testData.categoryName1,
            ocaData.categories.testData.categoryNameEdited
        );
    });

    test('Off-Campus Access - Edit Category Modal - Clicking Update saves edited category name and updates table', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.updateCategory(
            ocaData.categories.testData.categoryName1,
            ocaData.categories.testData.categoryNameEdited
        );
    });

    test('Off-Campus Access - Categories Search - Filtering by category name dynamically displays matching category rows', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.filterCategoriesTable(ocaData.categories.testData.categoryNameEdited);
    });

    test('Off-Campus Access - Categories Search - Clearing search restores complete categories table list', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.clearCategoriesTableSearch();
        await expect(ocaPage.categoriesRows.first()).toBeVisible();
    });

    test('Off-Campus Access - Delete Category Alert - Clicking delete icon opens confirmation modal with prompt and action buttons', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.openDeleteCategoryModal(ocaData.categories.testData.categoryNameEdited);
        await ocaPage.verifyDeleteCategoryModalPrompt(
            ocaData.categories.deleteModal.title,
            ocaData.categories.deleteModal.prompt,
            ocaData.categories.deleteModal.confirmBtn,
            ocaData.categories.deleteModal.cancelBtn
        );
        await ocaPage.dismissDeleteCategoryModalViaCancel();
    });

    test('Off-Campus Access - Delete Category Alert - Dismissing modal via Cancel leaves category intact', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.verifyDismissDeleteModalRetainsCategory(ocaData.categories.testData.categoryNameEdited);
    });

    test('Off-Campus Access - Delete Category Alert - Confirming delete removes category decrements count and restores empty state', async ({ page }) => {
        const ocaPage = new OffCampusAccessPage(page);
        await ocaPage.confirmDeleteCategory(ocaData.categories.testData.categoryNameEdited);
        await ocaPage.verifyCategoriesEmptyState(ocaData.categories.emptyStateText);
    });
});






