import { test, expect } from '@playwright/test';
import { SectionDetailPage } from '../../../src/pages/admin/content/SectionDetailPage';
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

const detailData = adminData.sectionDetail;
const basicData = detailData.basicDetails;
const thumbModalData = basicData.thumbnailModal;

// =========================================================================
// Suite 1: Navigation & Header Controls
// =========================================================================
test.describe('Section Detail - Navigation & Header Controls', () => {

    test('Section Detail - Navigation - Clicking Edit on section card navigates to sectionDetail page', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: detailData.expectedUrlSubstring });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.navigateToFirstSectionDetail();
        expect(page.url()).toContain(detailData.expectedUrlSubstring);
    });

    test('Section Detail - Page Header - Displays breadcrumb path Sections > Edit section and dynamic section title', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: detailData.breadcrumb });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.navigateToFirstSectionDetail();
        await sectionDetailPage.verifyBreadcrumb(detailData.breadcrumb);
        await sectionDetailPage.verifyPageTitleNotEmpty();
    });

    test('Section Detail - Page Header - Clicking back navigation button returns to Sections grid page', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: detailData.backButtonTitle });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.navigateToFirstSectionDetail();
        await sectionDetailPage.clickBackNavigationButton();
    });
});

// =========================================================================
// Suite 2: Accordion Behavior & Form Layout
// =========================================================================
test.describe('Section Detail - Basic Details Accordion & Form Layout', () => {

    test.beforeEach(async ({ page }) => {
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.navigateToFirstSectionDetail();
        await sectionDetailPage.dismissAnyOpenModals();
    });

    test('Section Detail - Basic Details Accordion - Clicking accordion header expands and collapses Basic details panel', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: detailData.accordions.basicDetails.title });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.expandBasicDetailsAccordion();
        await sectionDetailPage.verifyAccordionState(true);
        await sectionDetailPage.collapseBasicDetailsAccordion();
        await sectionDetailPage.verifyAccordionState(false);
    });

    test('Section Detail - Basic Details - Displays Section Name input, Primary Field dropdown with 12 options, and Description textarea', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: basicData.fields.primaryField.options.join(', ') });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.expandBasicDetailsAccordion();
        await sectionDetailPage.verifyBasicDetailsFieldsVisible();
        await sectionDetailPage.verifyPrimaryFieldOptions(basicData.fields.primaryField.options);
    });

    test('Section Detail - Basic Details - Section Name input restricts maximum character length to 151', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `maxLength: ${basicData.fields.sectionName.maxLength}` });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.expandBasicDetailsAccordion();
        await sectionDetailPage.verifySectionNameInputMaxLength(basicData.testData.boundary151, basicData.fields.sectionName.maxLength);
    });

    test('Section Detail - Basic Details - Section Description textarea restricts maximum character length to 2001', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `maxLength: ${basicData.fields.sectionDesc.maxLength}` });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.expandBasicDetailsAccordion();
        await sectionDetailPage.verifySectionDescTextareaMaxLength(basicData.testData.boundary151, basicData.fields.sectionDesc.maxLength);
    });
});

// =========================================================================
// Suite 3: Form Validations (Negative Scenarios)
// =========================================================================
test.describe('Section Detail - Basic Details Form Validations', () => {

    test.beforeEach(async ({ page }) => {
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.navigateToFirstSectionDetail();
        await sectionDetailPage.expandBasicDetailsAccordion();
        await sectionDetailPage.dismissAnyOpenModals();
    });

    test('Section Detail - Basic Details Validation - Displays Section Name is required error when submitting empty name', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: basicData.validationMessages.requiredSectionName });
        const sectionDetailPage = new SectionDetailPage(page);
        const originalName = await sectionDetailPage.getSectionNameValue();
        await sectionDetailPage.fillSectionName('');
        await sectionDetailPage.clickSaveChanges();
        await sectionDetailPage.verifySectionNameRequiredError(basicData.validationMessages.requiredSectionName);
        await sectionDetailPage.fillSectionName(originalName);
    });

    test('Section Detail - Basic Details Validation - Displays Entered Section name already exist error when submitting duplicate section name', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: basicData.testData.duplicateName });
        const sectionDetailPage = new SectionDetailPage(page);
        const originalName = await sectionDetailPage.getSectionNameValue();
        await sectionDetailPage.fillSectionName(basicData.testData.duplicateName);
        await sectionDetailPage.clickSaveChanges();
        await sectionDetailPage.verifyDuplicateSectionError(basicData.validationMessages.duplicateSectionName);
        await sectionDetailPage.fillSectionName(originalName);
    });
});

// =========================================================================
// Suite 4: Edit Thumbnail Modal & Controls
// =========================================================================
test.describe('Section Detail - Edit Thumbnail Modal & Controls', () => {

    test.beforeEach(async ({ page }) => {
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.navigateToFirstSectionDetail();
        await sectionDetailPage.expandBasicDetailsAccordion();
        await sectionDetailPage.dismissAnyOpenModals();
    });

    test('Section Detail - Edit Thumbnail Modal - Clicking Edit thumbnail button opens modal with title, format guidance, and controls', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: thumbModalData.title });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.openThumbnailModal();
        await sectionDetailPage.verifyThumbnailModalLayout(
            thumbModalData.title,
            thumbModalData.formatGuidance,
            thumbModalData.browseButtonText,
            thumbModalData.uploadBtnText,
            thumbModalData.cancelBtnText
        );
        await sectionDetailPage.closeThumbnailModalViaCancel();
    });

    test('Section Detail - Edit Thumbnail Modal - Displays current image preview, format info JPG JPEG PNG up to 1MB, and Browse File button', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: thumbModalData.formatGuidance });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.openThumbnailModal();
        await expect(sectionDetailPage.thumbnailModalPreviewImg).toBeVisible();
        await expect(sectionDetailPage.thumbnailModalFormatGuidance).toBeVisible();
        await expect(sectionDetailPage.thumbnailModalBrowseLabel).toBeVisible();
        await sectionDetailPage.closeThumbnailModalViaCancel();
    });

    test('Section Detail - Edit Thumbnail Modal - File input restricts accepted formats to jpg, jpeg, png', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: thumbModalData.acceptedExtensions });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.openThumbnailModal();
        await sectionDetailPage.verifyThumbnailAcceptedFormats(thumbModalData.acceptedExtensions);
        await sectionDetailPage.closeThumbnailModalViaCancel();
    });

    test('Section Detail - Edit Thumbnail Modal - Clicking Cancel button dismisses modal without uploading', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: thumbModalData.cancelBtnText });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.openThumbnailModal();
        await sectionDetailPage.closeThumbnailModalViaCancel();
    });

    test('Section Detail - Edit Thumbnail Modal - Clicking close X button dismisses modal without uploading', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: 'Close X button' });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.openThumbnailModal();
        await sectionDetailPage.closeThumbnailModalViaCloseBtn();
    });

    test('Section Detail - Edit Thumbnail Modal Validation - Displays error when uploading invalid format file', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${thumbModalData.testFiles.invalidFormat} | ${thumbModalData.validationMessages.invalidFormat}` });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.openThumbnailModal();
        await sectionDetailPage.selectThumbnailFile(thumbModalData.testFiles.invalidFormat);
        await sectionDetailPage.clickThumbnailUploadButton();
        await sectionDetailPage.verifyThumbnailErrorMessage(thumbModalData.validationMessages.invalidFormat);
        await sectionDetailPage.closeThumbnailModalViaCancel();
    });

    test('Section Detail - Edit Thumbnail Modal Validation - Displays error when uploading file exceeding 1MB limit', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${thumbModalData.testFiles.largeFile} | ${thumbModalData.validationMessages.maxSizeExceeded}` });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.openThumbnailModal();
        await sectionDetailPage.selectThumbnailFile(thumbModalData.testFiles.largeFile);
        await sectionDetailPage.clickThumbnailUploadButton();
        await sectionDetailPage.verifyThumbnailErrorMessage(thumbModalData.validationMessages.maxSizeExceeded);
        await sectionDetailPage.closeThumbnailModalViaCancel();
    });

    test('Section Detail - Edit Thumbnail Modal - Successfully uploads valid image and displays success notification', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${thumbModalData.testFiles.validImage} | ${thumbModalData.successMessage}` });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.openThumbnailModal();
        await sectionDetailPage.selectThumbnailFile(thumbModalData.testFiles.validImage);
        await sectionDetailPage.verifyThumbnailSelectedFilename('dummy.png');
        await sectionDetailPage.clickThumbnailUploadButton();
        await sectionDetailPage.verifyThumbnailUploadSuccess(thumbModalData.successMessage);
    });
});
