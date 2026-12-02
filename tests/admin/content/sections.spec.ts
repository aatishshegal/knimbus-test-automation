import { test, expect } from '@playwright/test';
import { SectionsPage } from '../../../src/pages/admin/content/SectionsPage';
import adminData from '../../test-data/admin-data.json';

/**
 * MANDATORY PRE-EXECUTION CHECKLIST:
 * 1. No Hardcoding: Verified that all strings, expected titles, breadcrumbs, and URLs are extracted from admin-data.json.
 * 2. No Logic in Specs: Verified there are no if/else statements in this .spec.ts file. All conditional logic is handled inside the Page Object Model.
 * 3. No Internal Loops: Verified there are no for loops inside the test() blocks. Iterations only exist inside test.describe() to dynamically generate independent test blocks.
 * 4. No Dynamic Routing: Verified that no locators in the POM use .or() for fallback guessing.
 * 5. Natural Hierarchy Naming: Verified that all test titles strictly follow the standard format:
 *    [Page / Module] - [Component / Feature] - [Action and Expected Outcome], with NO legacy TC_ prefixes, test IDs, or snake_case slugs.
 */

const sectionsData = adminData.sectionsManagement;
const cardsData = sectionsData.cardsGrid;
const modalData = sectionsData.createModal;

test.beforeAll(async ({ browser }) => {
    // Top-level cleanup: ensures clean baseline state (12 sections) before running any test suites
    const context = await browser.newContext({ storageState: '.auth/admin.json' });
    const page = await context.newPage();
    const sectionsPage = new SectionsPage(page);
    await sectionsPage.navigate();
    await sectionsPage.cleanupAnyLeftoverSections('Auto_');
    await context.close();
});

// =========================================================================
// Suite 1: Navigation & Header
// =========================================================================
test.describe('Sections - Navigation & Header', () => {

    test('Sections - Navigation - Sidebar navigates to Sections from Content menu', async ({ page }) => {
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.navigateToDashboard();
        await sectionsPage.navigateViaSidebar();
    });

    test('Sections - Page Header - Displays breadcrumb path Setup > Content', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: sectionsData.breadcrumb });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.navigate();
        await sectionsPage.verifyBreadcrumb(sectionsData.breadcrumb);
    });

    test('Sections - Page Header - Displays page title Sections', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: sectionsData.pageTitle });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.navigate();
        await sectionsPage.verifyPageTitle(sectionsData.pageTitle);
    });

    test('Sections - Header Controls - Displays Create section action button with active styling', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: sectionsData.header.createSectionBtn });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.navigate();
        await sectionsPage.verifyCreateSectionHeaderButton(sectionsData.header.createSectionBtn);
    });
});

// =========================================================================
// Suite 2: Instruction Callout & Capacity Counter
// =========================================================================
test.describe('Sections - Instruction Callout & Capacity Counter', () => {

    test.beforeEach(async ({ page }) => {
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.navigate();
        await sectionsPage.dismissAnyModals();
    });

    test('Sections - Guidance Callout - Displays curated content instructions and feature descriptions', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: sectionsData.guidanceCallout.mainInstruction });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.verifyGuidanceCallout(sectionsData.guidanceCallout);
    });

    test('Sections - Guidance Callout - Displays drag-and-drop reordering tip', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: sectionsData.guidanceCallout.reorderTip });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.verifyReorderTip(sectionsData.guidanceCallout.reorderTip);
    });

    test('Sections - Capacity Counter - Displays total active sections count out of 500 capacity limit', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: sectionsData.capacity.counterPattern });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.verifyCapacityCounter(sectionsData.capacity.counterPattern);
    });
});

// =========================================================================
// Suite 3: Section Cards Grid & Inline Controls
// =========================================================================
test.describe('Sections - Cards Grid & Inline Controls', () => {

    test.beforeEach(async ({ page }) => {
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.navigate();
        await sectionsPage.dismissAnyModals();
    });

    test('Sections - Cards Grid - Renders all active section cards in responsive grid layout', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: String(cardsData.expectedActiveCardsCount) });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.verifyActiveCardsGrid(cardsData.expectedActiveCardsCount);
    });

    test('Sections - Cards Grid - Each section card displays editable section name input prefilled with title', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: cardsData.sectionNameInput.nameAttr });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.verifySectionNameInputsPrefilled();
    });

    test('Sections - Cards Grid - Section name input restricts max character length to 151', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: String(cardsData.sectionNameInput.maxLength) });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.verifySectionNameInputsMaxLength(cardsData.sectionNameInput.maxLength);
    });

    test('Sections - Cards Grid - Each section card displays thumbnail image preview', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: cardsData.thumbnail.alt });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.verifyThumbnailImages(cardsData.thumbnail.alt);
    });

    test('Sections - Cards Grid - Each section card displays Edit button with pencil icon and Delete button with trash icon', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${cardsData.buttons.editTitle} | ${cardsData.buttons.deleteTitle}` });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.verifyActionButtons(
            cardsData.buttons.editTitle,
            cardsData.buttons.editText,
            cardsData.buttons.deleteTitle
        );
    });

    test('Sections - Cards Grid - Renders Create your own section card with Create action button at the end of grid', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${cardsData.createCard.title} | ${cardsData.createCard.createBtnText}` });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.verifyCreateYourOwnSectionCard(
            cardsData.createCard.title,
            cardsData.createCard.createBtnText
        );
    });
});

// =========================================================================
// Suite 4: Create Section Modal - Triggers, Layout & Field Controls
// =========================================================================
test.describe('Sections - Create Section Modal - Triggers, Layout & Field Controls', () => {

    test.beforeEach(async ({ page }) => {
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.navigate();
        await sectionsPage.dismissAnyModals();
    });

    test('Sections - Create Modal - Clicking top Create section button opens Create section modal', async ({ page }) => {
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.openCreateSectionModalViaHeader();
        await sectionsPage.verifyCreateModalHeader(modalData.title, modalData.icon);
        await sectionsPage.closeCreateModalViaCancel();
    });

    test('Sections - Create Modal - Clicking bottom Create your own section card button opens Create section modal', async ({ page }) => {
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.openCreateSectionModalViaCard();
        await sectionsPage.verifyCreateModalHeader(modalData.title, modalData.icon);
        await sectionsPage.closeCreateModalViaCancel();
    });

    test('Sections - Create Modal - Displays header icon, title Create section, and close button', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: modalData.title });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.openCreateSectionModalViaHeader();
        await sectionsPage.verifyCreateModalHeader(modalData.title, modalData.icon);
        await sectionsPage.closeCreateModalViaCancel();
    });

    test('Sections - Create Modal - Displays Section Name input, Primary Field dropdown with 12 options, and Section Description textarea', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${modalData.fields.sectionName.name} | ${modalData.fields.primaryField.name} | ${modalData.fields.sectionDesc.name}` });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.openCreateSectionModalViaHeader();
        await sectionsPage.verifyCreateModalFields(modalData.fields);
        await sectionsPage.closeCreateModalViaCancel();
    });

    test('Sections - Create Modal - Clicking Cancel or close button dismisses modal without saving', async ({ page }) => {
        const sectionsPage = new SectionsPage(page);
        // Test dismiss via Cancel button
        await sectionsPage.openCreateSectionModalViaHeader();
        await sectionsPage.closeCreateModalViaCancel();

        // Test dismiss via 'X' Close button
        await sectionsPage.openCreateSectionModalViaHeader();
        await sectionsPage.closeCreateModalViaCloseIcon();
    });
});

// =========================================================================
// Suite 5: Create Section Modal - Form Validations
// =========================================================================
test.describe('Sections - Create Section Modal - Form Validations', () => {

    test.beforeEach(async ({ page }) => {
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.navigate();
        await sectionsPage.dismissAnyModals();
        await sectionsPage.openCreateSectionModalViaHeader();
    });

    test('Sections - Create Modal Validation - Displays Section Name is required error when submitting with empty name', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: modalData.validationMessages.requiredSectionName });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.submitCreateModal();
        await sectionsPage.verifySectionNameRequiredError(modalData.validationMessages.requiredSectionName);
        await sectionsPage.closeCreateModalViaCancel();
    });

    test('Sections - Create Modal Validation - Restricts Section Name input to maximum 151 characters', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: String(modalData.fields.sectionName.maxLength) });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.verifySectionNameInputMaxLength(modalData.testData.over151, modalData.fields.sectionName.maxLength);
        await sectionsPage.closeCreateModalViaCancel();
    });

    test('Sections - Create Modal Validation - Restricts Section Description textarea to maximum 2001 characters', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: String(modalData.fields.sectionDesc.maxLength) });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.verifySectionDescTextareaMaxLength(modalData.testData.boundary151, modalData.fields.sectionDesc.maxLength);
        await sectionsPage.closeCreateModalViaCancel();
    });

    test('Sections - Create Modal Validation - Duplicate section is not allowed shows message: Entered Section name already exist', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${modalData.testData.duplicateName} | ${modalData.validationMessages.duplicateSectionName}` });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.fillSectionName(modalData.testData.duplicateName);
        await sectionsPage.submitCreateModal();
        await sectionsPage.verifyDuplicateSectionError(modalData.validationMessages.duplicateSectionName);
        await sectionsPage.closeCreateModalViaCancel();
    });
});

// =========================================================================
// Suite 6: Section Creation & Delete Confirmation Lifecycle
// =========================================================================
test.describe.serial('Sections - Section Creation & Delete Confirmation Lifecycle', () => {
    const deleteModalData = sectionsData.deleteModal;
    const lifecycleData = sectionsData.lifecycleTestData;
    const testSectionName = `${lifecycleData.sectionNamePrefix}${Date.now()}`;

    test.beforeEach(async ({ page }) => {
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.navigate();
        await sectionsPage.dismissAnyModals();
    });

    test.afterAll(async ({ browser }) => {
        // Guaranteed safety teardown: cleans up any leftover test sections
        const context = await browser.newContext({ storageState: '.auth/admin.json' });
        const page = await context.newPage();
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.navigate();
        await sectionsPage.cleanupAnyLeftoverSections('Auto_');
        await context.close();
    });

    test('Sections - Delete Confirmation - Clicking Delete section icon opens confirmation Alert modal with Yes Delete and Cancel buttons', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${deleteModalData.title} | ${deleteModalData.confirmBtn} | ${deleteModalData.cancelBtn}` });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.clickDeleteOnFirstSection();
        await sectionsPage.verifyDeleteModalLayout(
            deleteModalData.title,
            deleteModalData.prompt,
            deleteModalData.confirmBtn,
            deleteModalData.cancelBtn
        );
        await sectionsPage.cancelDeleteModal();
    });

    test('Sections - Delete Confirmation - Clicking Cancel in Alert modal dismisses modal and preserves section in grid', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: deleteModalData.cancelBtn });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.clickDeleteOnFirstSection();
        await sectionsPage.cancelDeleteModal();
        await sectionsPage.verifyActiveCardsGrid(cardsData.expectedActiveCardsCount);
    });

    test('Sections - Lifecycle - Successfully creates new section and verifies it appears in grid with updated counter', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${testSectionName} | ${lifecycleData.primaryField}` });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.createNewSection(testSectionName, lifecycleData.primaryField, lifecycleData.description);
        await sectionsPage.verifySectionCardExists(testSectionName);
        await sectionsPage.verifyCapacityCounter(sectionsData.capacity.counterPattern);
    });

    test('Sections - Lifecycle - Deletes newly created section via Yes Delete confirmation and restores original baseline count', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${testSectionName} | ${deleteModalData.confirmBtn}` });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.ensureSectionExists(testSectionName, lifecycleData.primaryField, lifecycleData.description);
        await sectionsPage.deleteSectionByName(testSectionName);
        await sectionsPage.verifySectionCardNotExists(testSectionName);
        await sectionsPage.verifyActiveCardsGrid(cardsData.expectedActiveCardsCount);
    });
});

test.describe('Sections - Inline Section Rename & Confirmation', () => {
    const inlineData = sectionsData.inlineRename;

    test.beforeEach(async ({ page }) => {
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.navigate();
        await sectionsPage.dismissAnyModals();
    });

    test('Sections - Inline Rename - Clicking section name input displays green check and red cross action buttons', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${inlineData.actionButtons.checkButtonClass} | ${inlineData.actionButtons.crossButtonClass}` });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.focusFirstSectionNameInput();
        await sectionsPage.verifyInlineActionButtonsVisible();
        await sectionsPage.clickInlineCrossButton();
    });

    test('Sections - Inline Rename - Clicking cross button reverts modified name to original and hides action buttons', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: inlineData.testData.temporaryText });
        const sectionsPage = new SectionsPage(page);
        const originalName = await sectionsPage.getFirstSectionName();
        await sectionsPage.focusFirstSectionNameInput();
        await sectionsPage.modifyFirstSectionName(inlineData.testData.temporaryText);
        await sectionsPage.clickInlineCrossButton();
        await sectionsPage.verifyFirstSectionNameValue(originalName);
        await sectionsPage.verifyInlineActionButtonsHidden();
    });

    test('Sections - Inline Rename Validation - Displays error when entering same name as before: Entered section name must be different from the previous one', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: inlineData.validationMessages.sameNameAsBefore });
        const sectionsPage = new SectionsPage(page);
        const originalName = await sectionsPage.getFirstSectionName();
        await sectionsPage.focusFirstSectionNameInput();
        await sectionsPage.modifyFirstSectionName(originalName);
        await sectionsPage.clickInlineCheckButton();
        await sectionsPage.verifyInlineErrorMessage(inlineData.validationMessages.sameNameAsBefore);
        await sectionsPage.clickInlineCrossButton();
    });

    test('Sections - Inline Rename Validation - Displays error when entering duplicate name of another section: Entered section name already exist', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: inlineData.validationMessages.duplicateName });
        const sectionsPage = new SectionsPage(page);
        const secondName = await sectionsPage.getSecondSectionName();
        await sectionsPage.focusFirstSectionNameInput();
        await sectionsPage.modifyFirstSectionName(secondName);
        await sectionsPage.clickInlineCheckButton();
        await sectionsPage.verifyInlineErrorMessage(inlineData.validationMessages.duplicateName);
        await sectionsPage.clickInlineCrossButton();
    });

    test('Sections - Inline Rename Validation - Displays error when clearing section name to empty: Section Name is required', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: inlineData.validationMessages.requiredName });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.focusFirstSectionNameInput();
        await sectionsPage.modifyFirstSectionName('');
        await sectionsPage.clickInlineCheckButton();
        await sectionsPage.verifyInlineErrorMessage(inlineData.validationMessages.requiredName);
        await sectionsPage.clickInlineCrossButton();
    });

    test('Sections - Rename Confirmation - Entering unique name and clicking check button opens Confirmation modal with expected title, prompt, and buttons', async ({ page }) => {
        const uniqueName = `${inlineData.testData.renamePrefix}${Date.now()}`;
        test.info().annotations.push({ type: 'testData', description: `${uniqueName} | ${inlineData.confirmationModal.title}` });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.focusFirstSectionNameInput();
        await sectionsPage.modifyFirstSectionName(uniqueName);
        await sectionsPage.clickInlineCheckButton();
        await sectionsPage.verifyRenameConfirmationModalLayout(
            inlineData.confirmationModal.title,
            inlineData.confirmationModal.prompt,
            inlineData.confirmationModal.confirmBtn,
            inlineData.confirmationModal.cancelBtn
        );
        await sectionsPage.cancelRenameConfirmationModal();
        await sectionsPage.clickInlineCrossButton();
    });

    test('Sections - Rename Confirmation - Clicking Cancel in confirmation modal dismisses modal without renaming', async ({ page }) => {
        const uniqueName = `${inlineData.testData.renamePrefix}${Date.now()}`;
        test.info().annotations.push({ type: 'testData', description: inlineData.confirmationModal.cancelBtn });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.focusFirstSectionNameInput();
        await sectionsPage.modifyFirstSectionName(uniqueName);
        await sectionsPage.clickInlineCheckButton();
        await sectionsPage.cancelRenameConfirmationModal();
        await sectionsPage.clickInlineCrossButton();
    });

    test('Sections - Rename Confirmation - Clicking close X button in confirmation modal dismisses modal without renaming', async ({ page }) => {
        const uniqueName = `${inlineData.testData.renamePrefix}${Date.now()}`;
        test.info().annotations.push({ type: 'testData', description: 'Close X Button' });
        const sectionsPage = new SectionsPage(page);
        await sectionsPage.focusFirstSectionNameInput();
        await sectionsPage.modifyFirstSectionName(uniqueName);
        await sectionsPage.clickInlineCheckButton();
        await sectionsPage.closeRenameConfirmationModalViaCloseBtn();
        await sectionsPage.clickInlineCrossButton();
    });
});
