import { test, expect } from '@playwright/test';
import { InstituteSubscriptionsPage } from '../../../src/pages/admin/content/InstituteSubscriptionsPage';
import adminData from '../../test-data/admin-data.json';

/**
 * MANDATORY PRE-EXECUTION CHECKLIST:
 * 1. No Hardcoding: Verified all strings, expected titles, breadcrumbs, descriptions, and URLs are extracted from admin-data.json.
 * 2. No Logic in Specs: Verified no if/else statements exist in this spec file. All assertions and logic are encapsulated in POM.
 * 3. No Internal Loops: Verified no for loops exist inside test() blocks.
 * 4. No Dynamic Routing: Verified no locators use .or() in POM.
 * 5. Natural Hierarchy Naming: Verified all test titles follow:
 *    Institute Subscriptions - [Component / Feature] - [Action and Expected Outcome]
 */

const subData = adminData.instituteSubscriptions;
const expectedUrls = subData.expectedUrls;

test.describe('Institute Subscriptions - Page Header, Layout & Navigation', () => {

    test.beforeEach(async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.navigate(expectedUrls.instituteSubscriptions);
        await subscriptionsPage.dismissAnyModals();
    });

    test('Institute Subscriptions - Page Header - Displays correct breadcrumb path Setup > Content', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifyBreadcrumb(subData.breadcrumb);
    });

    test('Institute Subscriptions - Page Header - Displays page title Institute Subscriptions', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifyPageTitle(subData.pageTitle);
    });

    test('Institute Subscriptions - Page Header - Displays subtitle guidance text regarding library packages', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifySubtitle(subData.subtitle);
    });

    test('Institute Subscriptions - Navigation - Sidebar accordion navigates to Institute Subscriptions from Content menu', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.sidebar.navigateToOverview();
        await expect(page).toHaveURL(new RegExp(expectedUrls.overview));
        await subscriptionsPage.sidebar.navigateToInstituteSubscriptions();
        await expect(page).toHaveURL(new RegExp(expectedUrls.instituteSubscriptions));
    });

    test('Institute Subscriptions - Page Layout - Displays Sources, Packages, and Selected Packages management panes', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifySubscriberManagementPanes();
    });

    test('Institute Subscriptions - Save Changes - Save changes button is visible and enabled on initial page load', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifySaveChangesButtonInitialState();
    });
});

test.describe('Institute Subscriptions - Sources Management & Search Filtering', () => {

    test.beforeEach(async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.navigate(expectedUrls.instituteSubscriptions);
        await subscriptionsPage.dismissAnyModals();
    });

    test('Institute Subscriptions - Sources Header - Displays Sources title with box-open icon and available source count', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifySourcesHeader();
    });

    test('Institute Subscriptions - Sources Search - Displays search input with placeholder Search within sources', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifySourcesSearchInput(subData.placeholders.searchSources);
    });

    test('Institute Subscriptions - Sources List - Highlights the default active source on initial page load', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifyDefaultActiveSource(subData.testInputs.defaultActiveSource);
    });

    test('Institute Subscriptions - Sources List - Available sources count in header matches rendered list items count', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifySourcesCountMatchesList();
    });

    test('Institute Subscriptions - Sources Search - Filters source list dynamically when typing matching query', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.filterSources(subData.testInputs.searchSourceQuery);
        await subscriptionsPage.verifyFilteredSources(subData.testInputs.searchSourceQuery);
    });

    test('Institute Subscriptions - Sources Search - Restores full list of available sources when search input is cleared', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.filterSources(subData.testInputs.searchSourceQuery);
        await subscriptionsPage.clearSourcesSearch();
        await subscriptionsPage.verifySourcesCountMatchesList();
    });

    test('Institute Subscriptions - Sources Search - Displays empty list when searching for a non-existent source string', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifyEmptySourcesState(subData.testInputs.nonExistentQuery);
    });

    test('Institute Subscriptions - Sources Selection - Updates active selection highlight when clicking a different source', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.selectSource(subData.testInputs.targetSourceToSelect);
    });

    test('Institute Subscriptions - Sources Selection - Dynamically updates Packages list when switching selected source', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.selectSource(subData.testInputs.targetSourceToSelect);
        await subscriptionsPage.verifyPackagesUpdatedForSelectedSource();
    });
});

test.describe('Institute Subscriptions - Packages Header & Dynamic Count', () => {

    test.beforeEach(async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.navigate(expectedUrls.instituteSubscriptions);
        await subscriptionsPage.dismissAnyModals();
    });

    test('Institute Subscriptions - Packages Header - Displays Packages title with folder-open icon and count for the selected source', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifyPackagesHeader();
    });

    test('Institute Subscriptions - Packages Header - Updates available package count dynamically when switching sources', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        const countBefore = await subscriptionsPage.getPackagesCountFromHeader();
        await subscriptionsPage.selectSource(subData.testInputs.targetSourceToSelect);
        await subscriptionsPage.verifyPackagesCountUpdated(countBefore);
    });
});

test.describe('Institute Subscriptions - Packages Search & Item States', () => {

    test.beforeEach(async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.navigate(expectedUrls.instituteSubscriptions);
        await subscriptionsPage.dismissAnyModals();
        await subscriptionsPage.selectSource(subData.testInputs.targetSourceToSelect);
    });

    test('Institute Subscriptions - Packages Search - Displays search input with placeholder Search within packages', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifyPackagesSearchInput(subData.placeholders.searchPackages);
    });

    test('Institute Subscriptions - Packages Search - Filters package list dynamically within the currently selected source', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.filterPackages(subData.testInputs.searchPackageQuery);
        await subscriptionsPage.verifyFilteredPackages(subData.testInputs.searchPackageQuery);
    });

    test('Institute Subscriptions - Packages Search - Restores full package list for selected source when package search is cleared', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.filterPackages(subData.testInputs.searchPackageQuery);
        await subscriptionsPage.clearPackagesSearch();
        await subscriptionsPage.verifyPackagesCountMatchesList();
    });

    test('Institute Subscriptions - Packages Search - Displays no packages when searching for a non-existent package query', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifyEmptyPackagesState(subData.testInputs.nonExistentPackageQuery);
    });

    test('Institute Subscriptions - Package Item - Displays package title along with available title count badge', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifyFirstPackageItemDetails();
    });

    test('Institute Subscriptions - Package Item - Renders unselected package with circle icon and clickable styling', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifyUnselectedPackageStateDynamic();
    });

    test('Institute Subscriptions - Package Item - Renders already subscribed package with circle-check icon and click-disable class', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifyAlreadySelectedPackageStateDynamic();
    });

    test('Institute Subscriptions - Package Item - Prevents click interaction on already subscribed packages to avoid duplicates', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifyAlreadySelectedPackageNonClickableDynamic();
    });
});

test.describe('Institute Subscriptions - Selected Packages & Removal Mechanics', () => {

    test.beforeEach(async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.navigate(expectedUrls.instituteSubscriptions);
        await subscriptionsPage.dismissAnyModals();
    });

    test('Institute Subscriptions - Selected Packages Header - Displays Selected Packages title with check-to-slot icon and total count', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifySelectedPackagesHeader();
    });

    test('Institute Subscriptions - Selected Packages List - Total count in header dynamically matches rendered subscribed packages list count', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifySelectedPackagesCountMatchesList();
    });

    test('Institute Subscriptions - Selected Packages List - Displays subscribed package card with title and publisher name', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifySelectedPackageCardDetails();
    });

    test('Institute Subscriptions - Selected Packages List - Displays remove icon circle-xmark with tooltip Remove package', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifyRemovePackageIcon(subData.tooltips.removePackage);
    });

    test('Institute Subscriptions - Package Removal - Removes package from Selected Packages pane when clicking remove icon', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.removeFirstSelectedPackage();
    });

    test('Institute Subscriptions - Package Removal - Decrements total subscribed count in Selected Packages header upon package removal', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifySelectedPackagesCountDecrementsOnRemoval();
    });

    test('Institute Subscriptions - Package Removal - Reverts removed package in Packages pane from selected state to unselected state', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.selectSource(subData.testInputs.targetSourceToSelect);
        await subscriptionsPage.verifyRemovedPackageRevertsInPackagesPane();
    });

    test('Institute Subscriptions - Package Removal - Keeps Save changes button interactive when a package is removed', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifySaveButtonRemainsInteractiveOnRemoval();
    });
});

test.describe('Institute Subscriptions - Package Selection Modal & Staging Workflows', () => {

    test.beforeEach(async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.navigate(expectedUrls.instituteSubscriptions);
        await subscriptionsPage.dismissAnyModals();
        await subscriptionsPage.selectSource(subData.testInputs.targetSourceToSelect);
    });

    test('Institute Subscriptions - Package Selection Modal - Clicking an unselected package displays Info confirmation modal', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.clickFirstUnselectedPackage();
        await subscriptionsPage.verifyInfoModalDetails(subData.infoModal.title);
    });

    test('Institute Subscriptions - Package Selection Modal - Dismissing modal via Cancel button leaves subscriptions unchanged', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifyCancelInfoModalLeavesCountUnchanged();
    });

    test('Institute Subscriptions - Package Staging - Clicking Proceed in Info modal adds package to Selected Packages pane', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifyProceedInfoModalStagesPackage();
    });

    test('Institute Subscriptions - Package Staging - Increments total subscribed count in Selected Packages header when package is added', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifyProceedInfoModalIncrementsCount();
    });

    test('Institute Subscriptions - Package Staging - Transitions added package in Packages pane to disabled selected state', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifyProceedInfoModalDisablesPackageInList();
    });

    test('Institute Subscriptions - State Reset - Discarding staged package additions by reloading preserves original server subscription state', async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.verifyDiscardStagedChangesViaReload();
    });
});

test.describe('Institute Subscriptions - Save Changes & Backend Synchronization', () => {

    test.beforeEach(async ({ page }) => {
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.navigate(expectedUrls.instituteSubscriptions);
        await subscriptionsPage.dismissAnyModals();
    });

    test.skip('Institute Subscriptions - Save Changes - Clicking Save changes triggers modification progress notification and locks button', async ({ page }) => {
        // Forcefully skipped per requirement: Do not click Save changes during automated test execution
        // as it triggers a lengthy asynchronous backend indexing job that locks tenant content modification.
        const subscriptionsPage = new InstituteSubscriptionsPage(page);
        await subscriptionsPage.clickSaveChanges();
        await subscriptionsPage.verifyModificationProgressAlert(subData.progressAlert.message);
        await subscriptionsPage.verifySaveButtonLockedOrProgressActive();
    });
});

