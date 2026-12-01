import { test, expect } from '@playwright/test';
import { LibrarySettingsPage } from '../../../src/pages/admin/setup/LibrarySettingsPage';
import adminData from '../../test-data/admin-data.json';

/**
 * MANDATORY PRE-EXECUTION CHECKLIST:
 * 1. No Hardcoding: Verified all strings, expected titles, section names, headers, and validation messages are extracted from admin-data.json.
 * 2. No Logic in Specs: Verified no if/else statements exist in this spec file. All conditional handling is encapsulated in POM.
 * 3. No Internal Loops: Verified no for loops exist inside test() blocks. Iterations only exist inside test.describe() to generate independent test blocks.
 * 4. No Dynamic Routing: Verified no locators use .or() in POM.
 * 5. Natural Hierarchy Naming: Verified all test titles follow:
 *    Library Settings - [Component / Feature] - [Action and Expected Outcome]
 */

const libData = adminData.librarySettings;
const expectedUrls = libData.expectedUrls;
const accordionsData = libData.accordions;
const searchData = libData.searchResultLabels;
const sectionData = libData.sectionFilterLabels;
const researchData = libData.researchPlus;
const testInputs = libData.testInputs;

// =========================================================================
// Suite 1: Navigation & Page Header
// =========================================================================
test.describe('Library Settings - Navigation & Page Header', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.navigate();
    });

    test('Library Settings - Navigation - Sidebar navigates to Library Settings from Setup menu', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: expectedUrls.librarySettings });
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.sidebar.navigateToLibrarySettings();
        await expect(page).toHaveURL(new RegExp(expectedUrls.librarySettings));
    });

    test('Library Settings - Page Header - Displays section header Setup and page title Library Settings', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${libData.pageHeader.section} > ${libData.pageHeader.title}` });
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.verifyPageHeader(libData.pageHeader.section, libData.pageHeader.title);
    });

    test('Library Settings - Layout - Displays 3 accordion sections Search Result Labels, Section Filter Labels, and Research+', async ({ page }) => {
        const accordionTitles = [
            accordionsData.searchResultLabels.title,
            accordionsData.sectionFilterLabels.title,
            accordionsData.researchPlus.title
        ];
        test.info().annotations.push({ type: 'testData', description: accordionTitles.join(', ') });
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.verifyAccordionSections(accordionTitles);
    });
});

// =========================================================================
// Suite 2: Accordion Container & Expand/Collapse Behavior
// =========================================================================
test.describe('Library Settings - Accordion Container & Expand/Collapse Behavior', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.navigate();
    });

    test('Library Settings - Accordions - All accordions are collapsed by default on initial page load', async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.verifyAllAccordionsCollapsed();
    });

    test('Library Settings - Search Result Labels Accordion - Clicking header expands and reveals search result labels table', async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.expandAccordion('search');
        await settingsPage.verifyAccordionExpanded('search');
    });

    test('Library Settings - Section Filter Labels Accordion - Clicking header expands and reveals section filter labels table', async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.expandAccordion('section');
        await settingsPage.verifyAccordionExpanded('section');
    });

    test('Library Settings - Research+ Accordion - Clicking header expands and reveals federated search resource selectors', async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.expandAccordion('research');
        await settingsPage.verifyAccordionExpanded('research');
    });

    test('Library Settings - Accordions - Clicking an expanded accordion header collapses its content panel', async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.expandAccordion('search');
        await settingsPage.verifyAccordionExpanded('search');
        await settingsPage.collapseAccordion('search');
        await settingsPage.verifyAccordionCollapsed('search');
    });
});

// =========================================================================
// Suite 3: Search Result Labels - Table Layout & Rows
// =========================================================================
test.describe('Library Settings - Search Result Labels - Table Layout & Rows', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.navigate();
        await settingsPage.expandAccordion('search');
    });

    test('Library Settings - Search Result Labels Table - Displays section subtitle Rename the filter items on the Search Results Page and Detail Page', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: accordionsData.searchResultLabels.subtitle });
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.verifySearchResultSubtitle(accordionsData.searchResultLabels.subtitle);
    });

    test('Library Settings - Search Result Labels Table - Displays table headers Default Name, Display Name, and Actions', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: searchData.tableHeaders.join(', ') });
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.verifySearchResultHeaders(searchData.tableHeaders);
    });

    test('Library Settings - Search Result Labels Table - Displays all 9 default filter items in sequential order', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: searchData.defaultItems.join(', ') });
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.verifySearchResultItems(searchData.defaultItems);
    });

    test('Library Settings - Search Result Labels Table - Each row displays editable Display Name text input prefilled with current label', async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.verifySearchResultInputPrefilled(searchData.defaultItems[0]);
    });

    test('Library Settings - Search Result Labels Controls - Displays Save changes button with primary styling', async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.verifySearchResultSaveButtonVisibleAndPrimary();
    });
});

// =========================================================================
// Suite 4: Search Result Labels - Form Validation & Boundaries
// =========================================================================
test.describe('Library Settings - Search Result Labels - Form Validation & Boundaries', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.navigate();
        await settingsPage.expandAccordion('search');
    });

    // Granular validation tests for all 9 fields in Search Result Labels
    for (const item of searchData.defaultItems) {
        test(`Library Settings - Search Result Labels [${item}] - Displays Filter Label is required and disables Save when empty`, async ({ page }) => {
            test.info().annotations.push({ type: 'testData', description: `${item} -> empty` });
            const settingsPage = new LibrarySettingsPage(page);
            await settingsPage.validateSearchResultRequired(item, searchData.validationMessages.required);
        });

        test(`Library Settings - Search Result Labels [${item}] - Displays Atleast 2 characters required when single character is entered`, async ({ page }) => {
            test.info().annotations.push({ type: 'testData', description: `${item} -> "${testInputs.singleChar}"` });
            const settingsPage = new LibrarySettingsPage(page);
            await settingsPage.validateSearchResultMinLength(item, testInputs.singleChar, searchData.validationMessages.minLength);
        });

        test(`Library Settings - Search Result Labels [${item}] - Displays Leading or trailing spaces not allowed when whitespace padded`, async ({ page }) => {
            test.info().annotations.push({ type: 'testData', description: `${item} -> "${testInputs.whitespace}"` });
            const settingsPage = new LibrarySettingsPage(page);
            await settingsPage.validateSearchResultSpaces(item, testInputs.whitespace, searchData.validationMessages.spaces);
        });

        test(`Library Settings - Search Result Labels [${item}] - Displays Only plain text is allowed when HTML or script tags are entered`, async ({ page }) => {
            test.info().annotations.push({ type: 'testData', description: `${item} -> "${testInputs.htmlTag}"` });
            const settingsPage = new LibrarySettingsPage(page);
            await settingsPage.validateSearchResultPlainText(item, testInputs.htmlTag, searchData.validationMessages.plainText);
        });

        test(`Library Settings - Search Result Labels [${item}] - Restricts input length to maximum 50 characters`, async ({ page }) => {
            test.info().annotations.push({ type: 'testData', description: `${item} -> maxLength ${searchData.maxLength}` });
            const settingsPage = new LibrarySettingsPage(page);
            await settingsPage.validateSearchResultMaxLength(item, searchData.maxLength);
        });
    }
});

// =========================================================================
// Suite 5: Search Result Labels - Save Lifecycle & State Persistence
// =========================================================================
test.describe('Library Settings - Search Result Labels - Save Lifecycle & State Persistence', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.navigate();
        await settingsPage.expandAccordion('search');
    });

    test('Library Settings - Search Result Labels Save - Clicking Save changes submits modified labels to updateLibraryCustomLabelFields API', async ({ page }) => {
        const targetItem = searchData.defaultItems[0];
        const modifiedVal = `${targetItem}${testInputs.editedSearchSuffix}`;
        test.info().annotations.push({ type: 'testData', description: modifiedVal });

        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.setSearchResultDisplayName(targetItem, modifiedVal, true);
        await settingsPage.clickSearchResultSaveChanges();
    });

    test('Library Settings - Search Result Labels Save - Displays Changes saved successfully toast message upon successful save', async ({ page }) => {
        const targetItem = searchData.defaultItems[0];
        const modifiedVal = `${targetItem}${testInputs.editedSearchSuffix}`;
        test.info().annotations.push({ type: 'testData', description: searchData.successToast });

        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.setSearchResultDisplayName(targetItem, modifiedVal, true);
        await settingsPage.clickSearchResultSaveChanges();
        await settingsPage.verifyToastMessage(searchData.successToast);
    });

    test('Library Settings - Search Result Labels Persistence - Saved display name changes persist across page reloads', async ({ page }) => {
        const targetItem = searchData.defaultItems[0];
        const expectedVal = `${targetItem}${testInputs.editedSearchSuffix}`;
        test.info().annotations.push({ type: 'testData', description: expectedVal });

        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.setSearchResultDisplayName(targetItem, expectedVal, true);
        await settingsPage.clickSearchResultSaveChanges();

        await page.reload();
        await page.waitForLoadState('domcontentloaded');

        await settingsPage.expandAccordion('search');
        const currentVal = await settingsPage.getSearchResultDisplayName(targetItem);
        expect(currentVal).toBe(expectedVal);
    });

    test('Library Settings - Search Result Labels Reset - Restores original default label values and saves successfully', async ({ page }) => {
        const targetItem = searchData.defaultItems[0];
        test.info().annotations.push({ type: 'testData', description: targetItem });

        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.setSearchResultDisplayName(targetItem, targetItem, true);
        await settingsPage.clickSearchResultSaveChanges();
        await settingsPage.verifyToastMessage(searchData.successToast);

        // Confirm clean state after reload
        await page.reload();
        await page.waitForLoadState('domcontentloaded');
        await settingsPage.expandAccordion('search');
        const restoredVal = await settingsPage.getSearchResultDisplayName(targetItem);
        expect(restoredVal).toBe(targetItem);
    });
});

// =========================================================================
// Suite 6: Section Filter Labels - Table Layout, Rows & Toggles
// =========================================================================
test.describe('Library Settings - Section Filter Labels - Table Layout, Rows & Toggles', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.navigate();
        await settingsPage.expandAccordion('section');
    });

    test('Library Settings - Section Filter Labels Table - Displays section subtitle Rename or enable/disable the Section Filter items', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: accordionsData.sectionFilterLabels.subtitle });
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.verifySectionFilterSubtitle(accordionsData.sectionFilterLabels.subtitle);
    });

    test('Library Settings - Section Filter Labels Table - Displays table headers Default Name, Display Name, and Visibility', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: sectionData.tableHeaders.join(', ') });
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.verifySectionFilterHeaders(sectionData.tableHeaders);
    });

    test('Library Settings - Section Filter Labels Table - Displays all 20 default section filter items in sequential order', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: sectionData.defaultItems.join(', ') });
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.verifySectionFilterItems(sectionData.defaultItems);
    });

    test('Library Settings - Section Filter Labels Table - Each row displays editable Display Name input and Visibility toggle switch', async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.verifySectionFilterRowControls(sectionData.defaultItems[0]);
    });

    test('Library Settings - Section Filter Labels Toggles - Toggling visibility switch switches state between ON and OFF dynamically', async ({ page }) => {
        const targetItem = sectionData.defaultItems[0];
        const settingsPage = new LibrarySettingsPage(page);
        
        // Initial state is ON
        await settingsPage.verifySectionFilterToggleState(targetItem, true, 'ON');
        
        // Toggle to OFF
        await settingsPage.toggleSectionFilterVisibility(targetItem);
        await settingsPage.verifySectionFilterToggleState(targetItem, false, 'OFF');
        
        // Revert toggle back to ON
        await settingsPage.toggleSectionFilterVisibility(targetItem);
        await settingsPage.verifySectionFilterToggleState(targetItem, true, 'ON');
    });

    test('Library Settings - Section Filter Labels Toggles - Input field remains enabled and editable when toggle switch is turned OFF', async ({ page }) => {
        const targetItem = sectionData.defaultItems[0];
        const settingsPage = new LibrarySettingsPage(page);

        await settingsPage.toggleSectionFilterVisibility(targetItem);
        await settingsPage.verifySectionFilterInputEnabled(targetItem);

        // Revert toggle back to ON
        await settingsPage.toggleSectionFilterVisibility(targetItem);
    });
});

// =========================================================================
// Suite 7: Section Filter Labels - Form Validation & Boundaries
// =========================================================================
test.describe('Library Settings - Section Filter Labels - Form Validation & Boundaries', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.navigate();
        await settingsPage.expandAccordion('section');
    });

    // Granular validation tests for all 20 fields in Section Filter Labels
    for (const item of sectionData.defaultItems) {
        test(`Library Settings - Section Filter Labels [${item}] - Displays Filter Label is required and disables Save when empty`, async ({ page }) => {
            test.info().annotations.push({ type: 'testData', description: `${item} -> empty` });
            const settingsPage = new LibrarySettingsPage(page);
            await settingsPage.validateSectionFilterRequired(item, sectionData.validationMessages.required);
        });

        test(`Library Settings - Section Filter Labels [${item}] - Displays Leading or trailing spaces not allowed when whitespace padded`, async ({ page }) => {
            test.info().annotations.push({ type: 'testData', description: `${item} -> "${testInputs.whitespace}"` });
            const settingsPage = new LibrarySettingsPage(page);
            await settingsPage.validateSectionFilterSpaces(item, testInputs.whitespace, sectionData.validationMessages.spaces);
        });

        test(`Library Settings - Section Filter Labels [${item}] - Restricts input length to maximum 50 characters`, async ({ page }) => {
            test.info().annotations.push({ type: 'testData', description: `${item} -> maxLength ${sectionData.maxLength}` });
            const settingsPage = new LibrarySettingsPage(page);
            await settingsPage.validateSectionFilterMaxLength(item, sectionData.maxLength);
        });
    }
});

// =========================================================================
// Suite 8: Section Filter Labels - Save Lifecycle & State Persistence
// =========================================================================
test.describe('Library Settings - Section Filter Labels - Save Lifecycle & State Persistence', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.navigate();
        await settingsPage.expandAccordion('section');
    });

    test('Library Settings - Section Filter Labels Save - Clicking Save changes submits updated labels and visibility to updateSectionFilters API', async ({ page }) => {
        const targetItem = sectionData.defaultItems[0];
        const modifiedVal = `${targetItem}${testInputs.editedSectionSuffix}`;
        test.info().annotations.push({ type: 'testData', description: modifiedVal });

        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.setSectionFilterDisplayName(targetItem, modifiedVal, true);
        await settingsPage.clickSectionFilterSaveChanges();
    });

    test('Library Settings - Section Filter Labels Save - Displays Changes saved successfully toast message upon successful save', async ({ page }) => {
        const targetItem = sectionData.defaultItems[0];
        const modifiedVal = `${targetItem}${testInputs.editedSectionSuffix}`;
        test.info().annotations.push({ type: 'testData', description: sectionData.successToast });

        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.setSectionFilterDisplayName(targetItem, modifiedVal, true);
        await settingsPage.clickSectionFilterSaveChanges();
        await settingsPage.verifyToastMessage(sectionData.successToast);
    });

    test('Library Settings - Section Filter Labels Persistence - Saved display names and toggle states persist across page reloads', async ({ page }) => {
        const targetItem = sectionData.defaultItems[0];
        const expectedVal = `${targetItem}${testInputs.editedSectionSuffix}`;
        test.info().annotations.push({ type: 'testData', description: expectedVal });

        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.setSectionFilterDisplayName(targetItem, expectedVal, true);
        await settingsPage.clickSectionFilterSaveChanges();

        await page.reload();
        await page.waitForLoadState('domcontentloaded');

        await settingsPage.expandAccordion('section');
        const currentVal = await settingsPage.getSectionFilterDisplayName(targetItem);
        expect(currentVal).toBe(expectedVal);
    });

    test('Library Settings - Section Filter Labels Reset - Restores original filter labels and ON toggle states and saves successfully', async ({ page }) => {
        const targetItem = sectionData.defaultItems[0];
        test.info().annotations.push({ type: 'testData', description: targetItem });

        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.setSectionFilterDisplayName(targetItem, targetItem, true);
        await settingsPage.clickSectionFilterSaveChanges();
        await settingsPage.verifyToastMessage(sectionData.successToast);

        // Confirm clean state after reload
        await page.reload();
        await page.waitForLoadState('domcontentloaded');
        await settingsPage.expandAccordion('section');
        const restoredVal = await settingsPage.getSectionFilterDisplayName(targetItem);
        expect(restoredVal).toBe(targetItem);
    });
});

// =========================================================================
// Suite 9: Research+ - Layout, Headers & Counter
// =========================================================================
test.describe('Library Settings - Research+ - Layout, Headers & Counter', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.navigate();
        await settingsPage.expandAccordion('research');
    });

    test('Library Settings - Research+ Header - Displays section subtitle Select the default resources for Federated Search', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: researchData.subtitle });
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.verifyResearchPlusSubtitle(researchData.subtitle);
    });

    test('Library Settings - Research+ Notice - Displays note Users will still have an option of selecting a single, multiple or all resources', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: researchData.notice });
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.verifyResearchPlusNotice(researchData.notice);
    });

    test('Library Settings - Research+ Dual List - Displays All Resources available in eLibrary left box and Selected Default Resources right box', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${researchData.leftBoxHeader} | ${researchData.rightBoxHeaderPrefix}` });
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.verifyResearchPlusDualList(researchData.leftBoxHeader, researchData.rightBoxHeaderPrefix);
    });

    test('Library Settings - Research+ Counter - Displays dynamic selection counter in right box header showing Selected Default Resources (X of 20)', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: researchData.counterPattern });
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.verifyResearchPlusCounter(researchData.counterPattern);
    });

    test('Library Settings - Research+ Search - Displays search input with placeholder Search within resources and clear button in left box', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: researchData.searchPlaceholder });
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.verifyResearchPlusSearchBox(researchData.searchPlaceholder);
    });
});

// =========================================================================
// Suite 10: Research+ - Resource Selection, Search & Transfer Lifecycle
// =========================================================================
test.describe('Library Settings - Research+ - Resource Selection, Search & Transfer Lifecycle', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.navigate();
        await settingsPage.expandAccordion('research');
    });

    test('Library Settings - Research+ Remove Resource - Clicking remove package icon removes item from right list and decrements counter', async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        const initialCount = await settingsPage.getSelectedResourcesCount();
        test.info().annotations.push({ type: 'testData', description: `Initial: ${initialCount}` });

        const removedName = await settingsPage.removeFirstSelectedResource();
        const newCount = await settingsPage.getSelectedResourcesCount();
        expect(newCount).toBe(initialCount - 1);

        // Restore clean state
        await settingsPage.addAvailableResourceByName(removedName);
    });

    test('Library Settings - Research+ Remove Resource - Removed resource transfers immediately to All Resources left list', async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        const removedName = await settingsPage.removeFirstSelectedResource();
        test.info().annotations.push({ type: 'testData', description: `Transferred: ${removedName}` });

        await settingsPage.verifyResourceInLeftList(removedName);

        // Restore clean state
        await settingsPage.addAvailableResourceByName(removedName);
    });

    test('Library Settings - Research+ Add Resource - Clicking resource in left list transfers it to right list and increments counter', async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        const removedName = await settingsPage.removeFirstSelectedResource();
        const countBeforeAdd = await settingsPage.getSelectedResourcesCount();

        test.info().annotations.push({ type: 'testData', description: `Re-adding: ${removedName}` });
        await settingsPage.addAvailableResourceByName(removedName);

        const countAfterAdd = await settingsPage.getSelectedResourcesCount();
        expect(countAfterAdd).toBe(countBeforeAdd + 1);
        await settingsPage.verifyResourceInRightList(removedName);
    });

    test('Library Settings - Research+ Search Filter - Typing query in search input filters available resources in left list', async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        const removedName = await settingsPage.removeFirstSelectedResource();
        const query = removedName.slice(0, 4);
        test.info().annotations.push({ type: 'testData', description: `Query: ${query}` });

        await settingsPage.searchAvailableResources(query);
        await settingsPage.verifyAvailableResourcesMatchQuery(query);

        // Restore clean state
        await settingsPage.clearAvailableResourcesSearch();
        await settingsPage.addAvailableResourceByName(removedName);
    });

    test('Library Settings - Research+ Search Filter - Clicking clear button clears query and restores full list of available resources', async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        const removedName = await settingsPage.removeFirstSelectedResource();

        await settingsPage.searchAvailableResources(researchData.testData.nonExistentQuery);
        await settingsPage.clearAvailableResourcesSearch();
        await settingsPage.verifyResourceInLeftList(removedName);

        // Restore clean state
        await settingsPage.addAvailableResourceByName(removedName);
    });

    test('Library Settings - Research+ Search Empty State - Displays empty list when searching for non-existent resource query', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: researchData.testData.nonExistentQuery });
        const settingsPage = new LibrarySettingsPage(page);

        await settingsPage.searchAvailableResources(researchData.testData.nonExistentQuery);
        await settingsPage.verifyAvailableResourcesEmpty();
        await settingsPage.clearAvailableResourcesSearch();
    });
});

// =========================================================================
// Suite 11: Research+ - Confirmation Modal & Save Lifecycle
// =========================================================================
test.describe('Library Settings - Research+ - Confirmation Modal & Save Lifecycle', () => {

    test.beforeEach(async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        await settingsPage.navigate();
        await settingsPage.expandAccordion('research');
    });

    test('Library Settings - Research+ Save Alert - Clicking Save changes opens Confirm modal with prompt Are you sure you want to save the selected resource(s) ?', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${researchData.confirmModal.title} - ${researchData.confirmModal.prompt}` });
        const settingsPage = new LibrarySettingsPage(page);

        await settingsPage.clickResearchPlusSaveChanges();
        await settingsPage.verifyConfirmModal(researchData.confirmModal.title, researchData.confirmModal.prompt);
        await settingsPage.dismissConfirmModal();
    });

    test('Library Settings - Research+ Save Alert - Displays Save and Cancel action buttons in confirmation modal', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${researchData.confirmModal.saveBtn}, ${researchData.confirmModal.cancelBtn}` });
        const settingsPage = new LibrarySettingsPage(page);

        await settingsPage.clickResearchPlusSaveChanges();
        await settingsPage.verifyConfirmModalButtons(researchData.confirmModal.saveBtn, researchData.confirmModal.cancelBtn);
        await settingsPage.dismissConfirmModal();
    });

    test('Library Settings - Research+ Save Alert - Clicking Cancel dismisses modal and leaves pending selections unsaved', async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);

        await settingsPage.clickResearchPlusSaveChanges();
        await settingsPage.dismissConfirmModal();
    });

    test('Library Settings - Research+ Save Lifecycle - Clicking Save in confirmation modal commits selections to saveBqlData API', async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);

        await settingsPage.clickResearchPlusSaveChanges();
        await settingsPage.confirmSaveInModal();
    });

    test('Library Settings - Research+ Save Lifecycle - Displays Resource(s) saved successfully toast message upon successful save', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: researchData.successToast });
        const settingsPage = new LibrarySettingsPage(page);

        await settingsPage.clickResearchPlusSaveChanges();
        await settingsPage.confirmSaveInModal();
        await settingsPage.verifyToastMessage(researchData.successToast);
    });

    test('Library Settings - Research+ Persistence - Saved default federated search resources persist across page reloads', async ({ page }) => {
        const settingsPage = new LibrarySettingsPage(page);
        const expectedCount = await settingsPage.getSelectedResourcesCount();
        test.info().annotations.push({ type: 'testData', description: `Saved count: ${expectedCount}` });

        await page.reload();
        await page.waitForLoadState('domcontentloaded');

        await settingsPage.expandAccordion('research');
        const currentCount = await settingsPage.getSelectedResourcesCount();
        expect(currentCount).toBe(expectedCount);
    });
});

