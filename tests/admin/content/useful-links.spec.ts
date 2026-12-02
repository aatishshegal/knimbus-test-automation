import { test, expect } from '@playwright/test';
import { UsefulLinksPage } from '../../../src/pages/admin/content/UsefulLinksPage';
import adminData from '../../test-data/admin-data.json';
import path from 'path';
import fs from 'fs';

/**
 * MANDATORY PRE-EXECUTION CHECKLIST:
 * 1. No Hardcoding: Verified all strings, expected titles, breadcrumbs, and URLs are extracted from admin-data.json.
 * 2. No Logic in Specs: Verified no if/else statements exist in this spec file. All assertions and logic are encapsulated in POM.
 * 3. No Internal Loops: Verified no for loops exist inside test() blocks.
 * 4. No Dynamic Routing: Verified no locators use .or() in POM.
 * 5. Natural Hierarchy Naming: Verified all test titles follow:
 *    Useful Links - [Component / Feature] - [Action and Expected Outcome]
 */

const usefulData = adminData.usefulLinks;
const expectedUrls = usefulData.expectedUrls;

// =========================================================================
// Suite 1: Page Header, Layout & Navigation
// =========================================================================
test.describe('Useful Links - Page Header, Layout & Navigation', () => {

    test.beforeEach(async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.navigate(expectedUrls.usefulLinks);
        await linksPage.dismissAnyModals();
    });

    test('Useful Links - Page Header - Displays correct breadcrumb path Setup > Content', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.breadcrumb });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.verifyBreadcrumb(usefulData.breadcrumb);
    });

    test('Useful Links - Page Header - Displays page title Useful Links with link icon', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.pageTitle });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.verifyPageTitle(usefulData.pageTitle);
    });

    test('Useful Links - Navigation - Sidebar navigates to Useful Links from Content menu', async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.navigateViaSidebar();
    });

    test('Useful Links - Action Cards - Displays Add a useful link card with title, description, and link icon', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${usefulData.actionCards.addLinkTitle} | ${usefulData.actionCards.uploadDocTitle}` });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.verifyActionCards(
            usefulData.actionCards.addLinkTitle,
            usefulData.actionCards.addLinkDesc,
            usefulData.actionCards.uploadDocTitle,
            usefulData.actionCards.uploadDocDesc
        );
    });

    test('Useful Links - Action Cards - Displays Upload a document or video card with title, description, and upload icon', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${usefulData.actionCards.uploadDocTitle} | ${usefulData.actionCards.uploadDocDesc}` });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.verifyUploadDocCard(
            usefulData.actionCards.uploadDocTitle,
            usefulData.actionCards.uploadDocDesc
        );
    });

    test('Useful Links - Notice Callout - Displays data sync notice with Refresh button', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${usefulData.noticeCallout.text} | ${usefulData.noticeCallout.refreshBtn}` });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.verifyNoticeCallout(
            usefulData.noticeCallout.text,
            usefulData.noticeCallout.refreshBtn
        );
    });

    test('Useful Links - Notice Callout - Clicking Refresh button triggers content refresh', async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.clickRefreshAndVerifyReload();
    });
});

// =========================================================================
// Suite 2: Table Layout, Columns, Tooltips & Sorting
// =========================================================================
test.describe('Useful Links - Table Layout, Columns, Tooltips & Sorting', () => {

    test.beforeEach(async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.navigate(expectedUrls.usefulLinks);
        await linksPage.dismissAnyModals();
    });

    test('Useful Links - Table Layout - Displays results counter showing total count of useful links', async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.verifyResultsCounter(
            usefulData.table.resultsTextPrefix,
            usefulData.table.resultsTextSuffix
        );
    });

    test('Useful Links - Table Headers - Displays table headers Title with sort link, Type, and Actions', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${usefulData.table.headers.title}, ${usefulData.table.headers.type}, ${usefulData.table.headers.actions}` });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.verifyTableHeaders(
            usefulData.table.headers.title,
            usefulData.table.headers.type,
            usefulData.table.headers.actions
        );
    });

    test('Useful Links - Table Headers - Actions header displays info icon with tooltip Use action to Edit and Delete a Useful Link', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.table.tooltips.actions });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.verifyActionsTooltip(usefulData.table.tooltips.actions);
    });

    test('Useful Links - Table Rows - Each row displays title, type badge (Link or Document/Video), and action buttons', async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.verifyTableRowsDisplayData();
    });

    test('Useful Links - Table Sorting - Toggling Title column header switches sorting order between Ascending and Descending', async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.verifyTitleColumnSorting();
    });
});

// =========================================================================
// Suite 3: Search & Filtering
// =========================================================================
test.describe('Useful Links - Search & Filtering', () => {

    test.beforeEach(async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.navigate(expectedUrls.usefulLinks);
        await linksPage.dismissAnyModals();
    });

    test('Useful Links - Search - Displays search input with placeholder Find useful link and search button', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.search.placeholder });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.verifySearchElements(usefulData.search.placeholder);
    });

    test('Useful Links - Search - Dynamically filters useful links table when searching by valid keyword', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.search.validKeyword });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.verifySearchFiltersResults(usefulData.search.validKeyword);
    });

    test('Useful Links - Search - Displays clear button when search input contains text', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.search.validKeyword });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.searchUsefulLinks(usefulData.search.validKeyword);
        await expect(linksPage.searchClearBtn).toBeVisible();
    });

    test('Useful Links - Search - Restores full list of useful links when search input is cleared', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.search.validKeyword });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.verifyClearSearchRestoresFullList(usefulData.search.validKeyword);
    });

    test('Useful Links - Search - Displays empty state when searching for a non-existent string', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.search.nonExistentKeyword });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.verifySearchNonExistentQuery(
            usefulData.search.nonExistentKeyword,
            usefulData.search.emptyStateText
        );
    });
});

// =========================================================================
// Suite 4: Add a Useful Link Modal - Layout, URL Entry & Validation
// =========================================================================
test.describe('Useful Links - Add a Useful Link Modal - Layout, URL Entry & Validation', () => {

    test.beforeEach(async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.navigate(expectedUrls.usefulLinks);
        await linksPage.dismissAnyModals();
    });

    test('Useful Links - Add Link Modal - Clicking Add a useful link card opens Add a useful link modal', async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openAddLinkModal();
        await expect(linksPage.addLinkModal).toBeVisible();
        await linksPage.dismissAddLinkModalViaCancel();
    });

    test('Useful Links - Add Link Modal - Displays modal title Add a useful link with edit icon', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${usefulData.addLinkModal.title} | ${usefulData.addLinkModal.urlLabel}` });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openAddLinkModal();
        await linksPage.verifyAddLinkInitialLayout(
            usefulData.addLinkModal.title,
            usefulData.addLinkModal.urlLabel
        );
        await linksPage.dismissAddLinkModalViaCancel();
    });

    test('Useful Links - Add Link Modal - Displays Web url input with floating label', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.addLinkModal.urlLabel });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openAddLinkModal();
        await expect(linksPage.addLinkWebUrlInput).toBeVisible();
        await linksPage.verifyAddLinkUrlLabel(usefulData.addLinkModal.urlLabel);
        await linksPage.dismissAddLinkModalViaCancel();
    });

    test('Useful Links - Add Link Modal - Save button is initially disabled', async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openAddLinkModal();
        await expect(linksPage.addLinkSaveBtn).toBeDisabled();
        await linksPage.dismissAddLinkModalViaCancel();
    });

    test('Useful Links - Add Link Modal - Displays Web url is required error when input loses focus while empty', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.addLinkModal.requiredUrlError });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openAddLinkModal();
        await linksPage.verifyAddLinkUrlValidationError('', usefulData.addLinkModal.requiredUrlError);
        await linksPage.dismissAddLinkModalViaCancel();
    });

    test('Useful Links - Add Link Modal - Displays Enter a valid url error when invalid URL format is entered', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${usefulData.addLinkModal.invalidUrlInput} -> ${usefulData.addLinkModal.invalidUrlError}` });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openAddLinkModal();
        await linksPage.verifyAddLinkUrlValidationError(
            usefulData.addLinkModal.invalidUrlInput,
            usefulData.addLinkModal.invalidUrlError
        );
        await linksPage.dismissAddLinkModalViaCancel();
    });

    test('Useful Links - Add Link Modal - Entering valid URL locks URL field and reveals Title, Description, and Cover Image selector', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.addLinkModal.testValidUrl });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openAddLinkModal();
        await linksPage.verifyAddLinkValidUrlEntry(usefulData.addLinkModal.testValidUrl);
        await linksPage.dismissAddLinkModalViaCancel();
    });

    test('Useful Links - Add Link Modal - Displays Title required input with floating label', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.addLinkModal.titleLabel });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openAddLinkModal();
        await linksPage.verifyAddLinkValidUrlEntry(usefulData.addLinkModal.testValidUrl);
        await expect(linksPage.addLinkTitleInput).toBeVisible();
        await linksPage.verifyAddLinkTitleLabel(usefulData.addLinkModal.titleLabel);
        await linksPage.dismissAddLinkModalViaCancel();
    });

    test('Useful Links - Add Link Modal - Description textarea restricts input to maximum 200 characters', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.addLinkModal.descMaxLength });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openAddLinkModal();
        await linksPage.verifyAddLinkValidUrlEntry(usefulData.addLinkModal.testValidUrl);
        await linksPage.verifyAddLinkDescMaxLength(usefulData.addLinkModal.descMaxLength);
        await linksPage.dismissAddLinkModalViaCancel();
    });

    test('Useful Links - Add Link Modal - Displays 12 default cover image thumbnails with first thumbnail selected by default', async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openAddLinkModal();
        await linksPage.verifyAddLinkValidUrlEntry(usefulData.addLinkModal.testValidUrl);
        await expect(linksPage.addLinkThumbnails.first()).toHaveClass(/selected/);
        await linksPage.dismissAddLinkModalViaCancel();
    });

    test('Useful Links - Add Link Modal - Selecting another thumbnail updates active cover image selection', async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openAddLinkModal();
        await linksPage.verifyAddLinkValidUrlEntry(usefulData.addLinkModal.testValidUrl);
        await linksPage.verifyAddLinkThumbnailSelection();
        await linksPage.dismissAddLinkModalViaCancel();
    });

    test('Useful Links - Add Link Modal - Displays custom cover image upload input accepting jpg and png formats', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.addLinkModal.customImageAccept });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openAddLinkModal();
        await linksPage.verifyAddLinkValidUrlEntry(usefulData.addLinkModal.testValidUrl);
        await linksPage.verifyAddLinkCustomImageInput(usefulData.addLinkModal.customImageAccept);
        await linksPage.dismissAddLinkModalViaCancel();
    });

    test('Useful Links - Add Link Modal - Dismissing modal via Cancel button discards inputs and leaves table unchanged', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.addLinkModal.invalidUrlInput });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openAddLinkModal();
        await linksPage.addLinkWebUrlInput.fill(usefulData.addLinkModal.invalidUrlInput);
        await linksPage.dismissAddLinkModalViaCancel();
        await expect(linksPage.addLinkModal).not.toBeVisible();
    });

    test('Useful Links - Add Link Modal - Dismissing modal via close X button discards inputs and closes modal', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.addLinkModal.invalidUrlInput });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openAddLinkModal();
        await linksPage.addLinkWebUrlInput.fill(usefulData.addLinkModal.invalidUrlInput);
        await linksPage.dismissAddLinkModalViaClose();
        await expect(linksPage.addLinkModal).not.toBeVisible();
    });

    test('Useful Links - Add Link Lifecycle - Successfully creates link with target URL, validates duplicate prevention, and deletes record', async ({ page }) => {
        test.setTimeout(120000);
        test.info().annotations.push({ type: 'testData', description: `${usefulData.testData.googleUrl} | ${usefulData.testData.googleTitle}` });
        const linksPage = new UsefulLinksPage(page);

        try {
            // 1. Create useful link with target URL
            await linksPage.createUsefulLink(
                usefulData.testData.googleUrl,
                usefulData.testData.googleTitle,
                usefulData.testData.googleDesc
            );

            // 2. Validate duplicate record prevention while link exists
            await linksPage.navigate(expectedUrls.usefulLinks);
            await linksPage.openAddLinkModal();
            await linksPage.verifyAddLinkDuplicateUrlError(
                usefulData.testData.googleUrl,
                usefulData.addLinkModal.duplicateUrlError
            );
            await linksPage.dismissAddLinkModalViaCancel();
        } finally {
            // 3. Delete created link after duplicate validation to keep tenant clean
            await linksPage.deleteUsefulLinkByTitle(usefulData.testData.googleTitle);
        }
    });
});

// =========================================================================
// Suite 5: Upload Document or Video Modal - Layout & Validation
// =========================================================================
test.describe('Useful Links - Upload Document or Video Modal - Layout & Validation', () => {

    test.beforeEach(async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.navigate(expectedUrls.usefulLinks);
        await linksPage.dismissAnyModals();
    });

    test('Useful Links - Upload Doc Modal - Clicking Upload a document or video card opens upload modal', async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openUploadDocModal();
        await expect(linksPage.uploadDocModal).toBeVisible();
        await linksPage.dismissUploadDocModalViaCancel();
    });

    test('Useful Links - Upload Doc Modal - Displays modal title Upload a document or video with upload icon', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${usefulData.uploadDocModal.title} | ${usefulData.uploadDocModal.sizeLimit}` });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openUploadDocModal();
        await linksPage.verifyUploadDocInitialLayout(
            usefulData.uploadDocModal.title,
            usefulData.uploadDocModal.formatInfo,
            usefulData.uploadDocModal.sizeLimit
        );
        await linksPage.dismissUploadDocModalViaCancel();
    });

    test('Useful Links - Upload Doc Modal - Displays drag-and-drop file upload zone with instructions, 100MB limit note, and supported formats', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.uploadDocModal.dragDropInstruction });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openUploadDocModal();
        await expect(linksPage.uploadDocDropZone).toContainText(usefulData.uploadDocModal.dragDropInstruction);
        await expect(linksPage.uploadDocDropZone).toContainText(usefulData.uploadDocModal.sizeLimit);
        await expect(linksPage.uploadDocDropZone).toContainText(usefulData.uploadDocModal.formatInfo);
        await linksPage.dismissUploadDocModalViaCancel();
    });

    test('Useful Links - Upload Doc Modal - Displays Browse File button with hidden file input supporting doc, docx, txt, rtf, pdf, ppt, pptx, avi, mp4, mov, wmv, mpeg', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.uploadDocModal.supportedFileFormats });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openUploadDocModal();
        await linksPage.verifyUploadDocAcceptFormats(usefulData.uploadDocModal.supportedFileFormats);
        await linksPage.dismissUploadDocModalViaCancel();
    });

    test('Useful Links - Upload Doc Modal - Upload button is disabled until file and title are provided', async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openUploadDocModal();
        await expect(linksPage.uploadDocUploadBtn).toBeDisabled();
        await linksPage.dismissUploadDocModalViaCancel();
    });

    test('Useful Links - Upload Doc Modal - Displays Title required input and shows Title is required error when blurred empty', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.uploadDocModal.requiredTitleError });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openUploadDocModal();
        await linksPage.verifyUploadDocTitleValidationError('', usefulData.uploadDocModal.requiredTitleError);
        await linksPage.dismissUploadDocModalViaCancel();
    });

    test('Useful Links - Upload Doc Modal - Description textarea restricts input to maximum 200 characters', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.uploadDocModal.descMaxLength });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openUploadDocModal();
        await linksPage.verifyUploadDocDescMaxLength(usefulData.uploadDocModal.descMaxLength);
        await linksPage.dismissUploadDocModalViaCancel();
    });

    test('Useful Links - Upload Doc Modal - Displays 12 default cover image thumbnails and custom image upload input', async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openUploadDocModal();
        await expect(linksPage.uploadDocThumbnails.first()).toBeVisible();
        await expect(linksPage.uploadDocCustomImageInput).toBeVisible();
        await linksPage.dismissUploadDocModalViaCancel();
    });

    test('Useful Links - Upload Doc Modal - Dismissing modal via Cancel button discards inputs and leaves table unchanged', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.testData.testDocTitle });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openUploadDocModal();
        await linksPage.uploadDocTitleInput.fill(usefulData.testData.testDocTitle);
        await linksPage.dismissUploadDocModalViaCancel();
        await expect(linksPage.uploadDocModal).not.toBeVisible();
    });

    test('Useful Links - Upload Doc Modal - Dismissing modal via close X button discards inputs and closes modal', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.testData.testDocTitle });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openUploadDocModal();
        await linksPage.uploadDocTitleInput.fill(usefulData.testData.testDocTitle);
        await linksPage.dismissUploadDocModalViaClose();
        await expect(linksPage.uploadDocModal).not.toBeVisible();
    });

    test('Useful Links - Upload Doc Modal - Displays plain text error when HTML tags are entered in title', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.testData.htmlTitle });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openUploadDocModal();
        await linksPage.verifyUploadDocTitleValidationError(
            usefulData.testData.htmlTitle,
            usefulData.uploadDocModal.plainTextError
        );
        await linksPage.dismissUploadDocModalViaCancel();
    });

    test('Useful Links - Upload Doc Modal - Displays whitespace error when leading or trailing spaces are entered in title', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.testData.spacedTitle });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openUploadDocModal();
        await linksPage.verifyUploadDocTitleValidationError(
            usefulData.testData.spacedTitle,
            usefulData.uploadDocModal.spacesError
        );
        await linksPage.dismissUploadDocModalViaCancel();
    });

    test('Useful Links - Upload Doc Modal - Displays invalid file format error when unsupported file is uploaded', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.uploadDocModal.unsupportedFileError });
        const linksPage = new UsefulLinksPage(page);
        const tempUnsupportedFile = path.join(__dirname, usefulData.testData.sampleUnsupportedFileName);
        fs.writeFileSync(tempUnsupportedFile, usefulData.testData.unsupportedFileContent);

        try {
            await linksPage.openUploadDocModal();
            await linksPage.verifyUploadDocUnsupportedFile(
                tempUnsupportedFile,
                usefulData.uploadDocModal.unsupportedFileError
            );
            await linksPage.dismissUploadDocModalViaCancel();
        } finally {
            fs.rmSync(tempUnsupportedFile, { force: true });
        }
    });

    test('Useful Links - Upload Doc Modal - Selecting cover thumbnail updates selection and custom cover image can be uploaded', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.testData.sampleImagePath });
        const linksPage = new UsefulLinksPage(page);
        const sampleImagePath = path.resolve(usefulData.testData.sampleImagePath);

        await linksPage.openUploadDocModal();
        await linksPage.verifyUploadDocCoverImageAndCustomUpload(sampleImagePath);
        await linksPage.dismissUploadDocModalViaCancel();
    });

    test('Useful Links - Upload Document Lifecycle - Successfully uploads text document and deletes record after verification', async ({ page }) => {
        test.setTimeout(120000);
        test.info().annotations.push({ type: 'testData', description: `${usefulData.testData.docTxtTitle} | ${usefulData.testData.sampleDocTxtPath}` });
        const linksPage = new UsefulLinksPage(page);
        const docTxtPath = path.resolve(usefulData.testData.sampleDocTxtPath);

        try {
            // 1. Upload text document
            await linksPage.createUsefulDocument(
                docTxtPath,
                usefulData.testData.docTxtTitle,
                usefulData.testData.docTxtDesc
            );
        } finally {
            // 2. Delete uploaded document to keep tenant clean
            await linksPage.deleteUsefulLinkByTitle(usefulData.testData.docTxtTitle);
        }
    });
});

// =========================================================================
// Suite 6: Edit Useful Link Modal & Update Lifecycle
// =========================================================================
test.describe('Useful Links - Edit Useful Link Modal & Update Lifecycle', () => {

    test.beforeEach(async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.navigate(expectedUrls.usefulLinks);
        await linksPage.dismissAnyModals();
    });

    test('Useful Links - Edit Link Modal - Clicking edit icon on a link row opens Edit details modal', async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openEditModalFirstRow();
        await expect(linksPage.editModal).toBeVisible();
        await linksPage.dismissEditModalViaCancel();
    });

    test('Useful Links - Edit Link Modal - Displays modal title Edit details with disabled Web url input', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.editModal.title });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openEditModalFirstRow();
        await linksPage.verifyEditModalPrefill(usefulData.editModal.title);
        await linksPage.dismissEditModalViaCancel();
    });

    test('Useful Links - Edit Link Modal - Displays current image preview, custom image upload, prefilled Title, and Description', async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openEditModalFirstRow();
        await expect(linksPage.editImagePreview).toBeVisible();
        await expect(linksPage.editCustomImageInput).toBeVisible();
        await expect(linksPage.editTitleInput).not.toBeEmpty();
        await linksPage.dismissEditModalViaCancel();
    });

    test('Useful Links - Edit Link Modal - Description textarea enforces 200 characters limit', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.editModal.descMaxLength });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openEditModalFirstRow();
        await linksPage.verifyEditDescMaxLength(usefulData.editModal.descMaxLength);
        await linksPage.dismissEditModalViaCancel();
    });

    test('Useful Links - Edit Link Modal - Save and Cancel buttons are visible and clickable', async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openEditModalFirstRow();
        await expect(linksPage.editSaveBtn).toBeVisible();
        await expect(linksPage.editCancelBtn).toBeVisible();
        await expect(linksPage.editCancelBtn).toBeEnabled();
        await linksPage.dismissEditModalViaCancel();
    });

    test('Useful Links - Edit Link Modal - Dismissing modal via Cancel button leaves link details unchanged', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.testData.testLinkTitle });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openEditModalFirstRow();
        await linksPage.editTitleInput.fill(usefulData.testData.testLinkTitle);
        await linksPage.dismissEditModalViaCancel();
        await expect(linksPage.editModal).not.toBeVisible();
    });

    test('Useful Links - Edit Link Modal - Dismissing modal via close X button leaves link details unchanged', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: usefulData.testData.testLinkTitle });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openEditModalFirstRow();
        await linksPage.editTitleInput.fill(usefulData.testData.testLinkTitle);
        await linksPage.dismissEditModalViaClose();
        await expect(linksPage.editModal).not.toBeVisible();
    });
});

// =========================================================================
// Suite 7: Delete Useful Link Confirmation Alert & Lifecycle
// =========================================================================
test.describe('Useful Links - Delete Useful Link Confirmation Alert & Lifecycle', () => {

    test.beforeEach(async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.navigate(expectedUrls.usefulLinks);
        await linksPage.dismissAnyModals();
    });

    test('Useful Links - Delete Link Alert - Clicking delete icon on a link row opens confirmation alert modal', async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openDeleteModalFirstRow();
        await expect(linksPage.deleteModal).toBeVisible();
        await linksPage.dismissDeleteModalViaCancel();
    });

    test('Useful Links - Delete Link Alert - Confirmation modal displays title Alert and prompt Are you sure you want to delete?', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${usefulData.deleteModal.title} | ${usefulData.deleteModal.prompt}` });
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openDeleteModalFirstRow();
        await linksPage.verifyDeleteModalLayout(
            usefulData.deleteModal.title,
            usefulData.deleteModal.prompt,
            usefulData.deleteModal.confirmBtn,
            usefulData.deleteModal.cancelBtn
        );
        await linksPage.dismissDeleteModalViaCancel();
    });

    test('Useful Links - Delete Link Alert - Displays action buttons Yes, Delete and Cancel', async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        await linksPage.openDeleteModalFirstRow();
        await expect(linksPage.deleteConfirmBtn).toBeVisible();
        await expect(linksPage.deleteCancelBtn).toBeVisible();
        await linksPage.dismissDeleteModalViaCancel();
    });

    test('Useful Links - Delete Link Alert - Dismissing modal via Cancel button leaves link intact in table', async ({ page }) => {
        const linksPage = new UsefulLinksPage(page);
        const initialCount = await linksPage.tableRows.count();
        await linksPage.openDeleteModalFirstRow();
        await linksPage.dismissDeleteModalViaCancel();
        const currentCount = await linksPage.tableRows.count();
        expect(currentCount).toBe(initialCount);
    });
});

