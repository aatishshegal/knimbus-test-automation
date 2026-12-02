import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from '../../BasePage';
import { AdminSidebar } from '../../../components/admin/AdminSidebar';

export class UsefulLinksPage extends BasePage {
    readonly sidebar: AdminSidebar;

    // Header
    readonly breadcrumb: Locator;
    readonly pageTitle: Locator;
    readonly pageTitleIcon: Locator;

    // Action Cards & Notice
    readonly addLinkCard: Locator;
    readonly addLinkCardTitle: Locator;
    readonly addLinkCardDesc: Locator;
    readonly uploadDocCard: Locator;
    readonly uploadDocCardTitle: Locator;
    readonly uploadDocCardDesc: Locator;
    readonly noticeContainer: Locator;
    readonly noticeRefreshBtn: Locator;

    // Table Controls & Search
    readonly resultsCounter: Locator;
    readonly searchInput: Locator;
    readonly searchBtn: Locator;
    readonly searchClearBtn: Locator;

    // Table
    readonly table: Locator;
    readonly tableHeaders: Locator;
    readonly titleHeader: Locator;
    readonly titleSortBtn: Locator;
    readonly typeHeader: Locator;
    readonly actionsHeader: Locator;
    readonly actionsTooltipBtn: Locator;
    readonly actionsTooltip: Locator;
    readonly tableRows: Locator;
    readonly emptyStateRow: Locator;

    // Add Useful Link Modal
    readonly addLinkModal: Locator;
    readonly addLinkModalTitle: Locator;
    readonly addLinkWebUrlInput: Locator;
    readonly addLinkTitleInput: Locator;
    readonly addLinkDescTextarea: Locator;
    readonly addLinkCoverImageHeading: Locator;
    readonly addLinkCustomImageInput: Locator;
    readonly addLinkThumbnails: Locator;
    readonly addLinkSaveBtn: Locator;
    readonly addLinkCancelBtn: Locator;
    readonly addLinkCloseBtn: Locator;
    readonly addLinkUrlError: Locator;

    // Upload Document or Video Modal
    readonly uploadDocModal: Locator;
    readonly uploadDocModalTitle: Locator;
    readonly uploadDocDropZone: Locator;
    readonly uploadDocFileInput: Locator;
    readonly uploadDocTitleInput: Locator;
    readonly uploadDocDescTextarea: Locator;
    readonly uploadDocCoverImageHeading: Locator;
    readonly uploadDocCustomImageInput: Locator;
    readonly uploadDocThumbnails: Locator;
    readonly uploadDocUploadBtn: Locator;
    readonly uploadDocCancelBtn: Locator;
    readonly uploadDocCloseBtn: Locator;
    readonly uploadDocTitleError: Locator;
    readonly uploadDocFileError: Locator;

    // Edit Useful Link Modal
    readonly editModal: Locator;
    readonly editModalTitle: Locator;
    readonly editWebUrlInput: Locator;
    readonly editImagePreview: Locator;
    readonly editCustomImageInput: Locator;
    readonly editTitleInput: Locator;
    readonly editDescTextarea: Locator;
    readonly editSaveBtn: Locator;
    readonly editCancelBtn: Locator;
    readonly editCloseBtn: Locator;

    // Delete Modal
    readonly deleteModal: Locator;
    readonly deleteModalTitle: Locator;
    readonly deleteModalPrompt: Locator;
    readonly deleteConfirmBtn: Locator;
    readonly deleteCancelBtn: Locator;
    readonly deleteCloseBtn: Locator;

    constructor(page: Page) {
        super(page);
        this.sidebar = new AdminSidebar(page);

        // Header
        this.breadcrumb = page.locator('.menu-label-breadcrumb');
        this.pageTitle = page.locator('.menu-label-name');
        this.pageTitleIcon = page.locator('.menu-label-name').locator('../..').locator('img, svg').first();

        // Action Cards & Notice
        this.addLinkCard = page.locator('button, .card, div').filter({ hasText: 'Add a useful link' }).last();
        this.addLinkCardTitle = page.locator('h6').filter({ hasText: 'Add a useful link' });
        this.addLinkCardDesc = page.locator('div').filter({ hasText: 'It can be any important/useful link' }).first();
        this.uploadDocCard = page.locator('button, .card, div').filter({ hasText: 'Upload a document or video' }).last();
        this.uploadDocCardTitle = page.locator('h6').filter({ hasText: 'Upload a document or video' });
        this.uploadDocCardDesc = page.locator('div').filter({ hasText: 'Any document or video such as a schedule' }).first();
        this.noticeContainer = page.locator('.alert, div').filter({ hasText: 'Changes to the data in Useful Links' }).first();
        this.noticeRefreshBtn = page.locator('button').filter({ hasText: 'Refresh' });

        // Table Controls & Search
        this.resultsCounter = page.locator('.show-more-text, .custom-table-show-more-row-top').first();
        this.searchInput = page.locator('input[placeholder="Find useful link"]');
        this.searchBtn = page.locator('button.table-search-btn, button:has(img[src*="search"])');
        this.searchClearBtn = page.locator('.table-search-clr-btn, a[title="Clear"], button[title="Clear"]');

        // Table
        this.table = page.locator('table');
        this.tableHeaders = this.table.locator('thead th');
        this.titleHeader = this.tableHeaders.nth(0);
        this.titleSortBtn = this.titleHeader.locator('a.sorting-icons');
        this.typeHeader = this.tableHeaders.nth(1);
        this.actionsHeader = this.tableHeaders.nth(2);
        this.actionsTooltipBtn = this.actionsHeader.locator('button, [data-icon="circle-info"], img').first();
        this.actionsTooltip = page.locator('.tooltip, [role="tooltip"]');
        this.tableRows = this.table.locator('tbody tr');
        this.emptyStateRow = this.table.locator('tbody tr td div');

        // Add Useful Link Modal
        this.addLinkModal = page.locator('.modal.show').filter({ has: page.locator('.custom-modal-header', { hasText: 'Add a useful link' }) });
        this.addLinkModalTitle = this.addLinkModal.locator('.custom-modal-header .title');
        this.addLinkWebUrlInput = this.addLinkModal.locator('input[name="webUrl"]');
        this.addLinkTitleInput = this.addLinkModal.locator('input[name="title"]');
        this.addLinkDescTextarea = this.addLinkModal.locator('textarea[name="description"]');
        this.addLinkCoverImageHeading = this.addLinkModal.locator('h6').filter({ hasText: 'Choose a cover image' });
        this.addLinkCustomImageInput = this.addLinkModal.locator('input[name="customWebImg"]');
        this.addLinkThumbnails = this.addLinkModal.locator('.custom-weblinks-thumbnail');
        this.addLinkSaveBtn = this.addLinkModal.locator('.custom-modal-footer button[type="submit"]');
        this.addLinkCancelBtn = this.addLinkModal.locator('.custom-modal-footer button.btn-outline-danger');
        this.addLinkCloseBtn = this.addLinkModal.locator('button.custom-modal-close');
        this.addLinkUrlError = this.addLinkModal.locator('small.form-error-txt, small.text-danger, .invalid-feedback, span.text-danger');

        // Upload Document or Video Modal
        this.uploadDocModal = page.locator('.modal.show').filter({ has: page.locator('.custom-modal-header', { hasText: 'Upload a document or video' }) });
        this.uploadDocModalTitle = this.uploadDocModal.locator('.custom-modal-header .title');
        this.uploadDocDropZone = this.uploadDocModal.locator('.custom-file-upload-input');
        this.uploadDocFileInput = this.uploadDocModal.locator('input[name="userFile"]');
        this.uploadDocTitleInput = this.uploadDocModal.locator('input[name="docTitle"]');
        this.uploadDocDescTextarea = this.uploadDocModal.locator('textarea[name="docDesc"]');
        this.uploadDocCoverImageHeading = this.uploadDocModal.locator('h6').filter({ hasText: 'Choose a cover image' });
        this.uploadDocCustomImageInput = this.uploadDocModal.locator('input[name="docCustomWebImg"]');
        this.uploadDocThumbnails = this.uploadDocModal.locator('.custom-weblinks-thumbnail');
        this.uploadDocUploadBtn = this.uploadDocModal.locator('.custom-modal-footer button[type="submit"]');
        this.uploadDocCancelBtn = this.uploadDocModal.locator('.custom-modal-footer button.btn-outline-danger');
        this.uploadDocCloseBtn = this.uploadDocModal.locator('button.custom-modal-close');
        this.uploadDocTitleError = this.uploadDocModal.locator('small.form-error-txt, small.text-danger, .invalid-feedback, span.text-danger');
        this.uploadDocFileError = this.uploadDocModal.locator('.custom-file-upload-input small, .custom-file-upload-input .text-danger, .alert');

        // Edit Useful Link Modal
        this.editModal = page.locator('.modal.show').filter({ has: page.locator('.custom-modal-header', { hasText: 'Edit details' }) });
        this.editModalTitle = this.editModal.locator('.custom-modal-header .title');
        this.editWebUrlInput = this.editModal.locator('input[name="webUrl"]');
        this.editImagePreview = this.editModal.locator('.edit-web-klip-img-preview img');
        this.editCustomImageInput = this.editModal.locator('input[name="customWebImg"]');
        this.editTitleInput = this.editModal.locator('input[name="editTitle"]');
        this.editDescTextarea = this.editModal.locator('textarea[name="editDesc"]');
        this.editSaveBtn = this.editModal.locator('.custom-modal-footer button[type="submit"]');
        this.editCancelBtn = this.editModal.locator('.custom-modal-footer button.btn-outline-danger');
        this.editCloseBtn = this.editModal.locator('button.custom-modal-close');

        // Delete Modal
        this.deleteModal = page.locator('.modal.show').filter({ has: page.locator('.custom-modal-header', { hasText: 'Alert' }) });
        this.deleteModalTitle = this.deleteModal.locator('.custom-modal-header .title');
        this.deleteModalPrompt = this.deleteModal.locator('.custom-modal-body');
        this.deleteConfirmBtn = this.deleteModal.locator('.custom-modal-footer button.btn-danger, .modal-footer button:has-text("Yes, Delete")');
        this.deleteCancelBtn = this.deleteModal.locator('.custom-modal-footer button.btn-outline-danger, button.custom-modal-close');
        this.deleteCloseBtn = this.deleteModal.locator('button.custom-modal-close');
    }

    // ==========================================
    // Navigation & Modal Dismissal
    // ==========================================

    async navigate(expectedSubUrl: string = '/content/usefulLinks') {
        const fullUrl = `${process.env.ADMIN_TEST_URL}/librarian/v2/elibrarySetup${expectedSubUrl}`;
        await this.page.goto(fullUrl);
        await this.page.waitForLoadState('networkidle');
        await expect(this.searchInput).toBeEnabled({ timeout: 15000 }).catch(() => {});
        await expect(this.tableRows.first()).toBeVisible({ timeout: 15000 }).catch(() => {});
    }

    async dismissAnyModals() {
        const infoModal = this.page.locator('.modal.show').filter({ hasText: 'Info' });
        if (await infoModal.isVisible().catch(() => false)) {
            const okBtn = infoModal.locator('button:has-text("Ok")');
            if (await okBtn.isVisible().catch(() => false)) {
                await okBtn.click({ timeout: 2000 }).catch(() => {});
            }
        }
        const openModal = this.page.locator('.modal.show').first();
        if (await openModal.isVisible().catch(() => false)) {
            const dismissBtn = openModal.locator('button:has-text("Cancel"), button.custom-modal-close, button.btn-outline-danger').first();
            if (await dismissBtn.isVisible().catch(() => false)) {
                await dismissBtn.click({ timeout: 3000 }).catch(() => {});
            }
            await this.page.keyboard.press('Escape').catch(() => {});
            await expect(this.page.locator('.modal.show')).toHaveCount(0, { timeout: 10000 }).catch(() => {});
            await expect(this.page.locator('.modal-backdrop')).toHaveCount(0, { timeout: 5000 }).catch(() => {});
        }
    }

    // ==========================================
    // Suite 1: Header, Layout & Navigation
    // ==========================================

    async verifyBreadcrumb(expectedText: string) {
        await expect(this.breadcrumb).toBeVisible();
        const text = await this.breadcrumb.innerText();
        expect(text.replace(/\s+/g, ' ').trim()).toBe(expectedText.replace(/\s+/g, ' ').trim());
    }

    async verifyPageTitle(expectedTitle: string) {
        await expect(this.pageTitle).toBeVisible();
        await expect(this.pageTitle).toHaveText(expectedTitle);
        await expect(this.pageTitleIcon).toBeVisible();
    }

    async navigateViaSidebar() {
        await this.sidebar.navigateToUsefulLinks();
        await this.page.waitForURL(/.*\/content\/usefulLinks/);
        await expect(this.pageTitle).toBeVisible();
    }

    async verifyActionCards(expectedAddTitle: string, expectedAddDesc: string, expectedUploadTitle: string, expectedUploadDesc: string) {
        await expect(this.addLinkCard).toBeVisible();
        await expect(this.addLinkCardTitle).toHaveText(expectedAddTitle);
        await expect(this.addLinkCardDesc).toContainText(expectedAddDesc);

        await expect(this.uploadDocCard).toBeVisible();
        await expect(this.uploadDocCardTitle).toHaveText(expectedUploadTitle);
        await expect(this.uploadDocCardDesc).toContainText(expectedUploadDesc);
    }

    async verifyUploadDocCard(expectedUploadTitle: string, expectedUploadDesc: string) {
        await expect(this.uploadDocCard).toBeVisible();
        await expect(this.uploadDocCardTitle).toHaveText(expectedUploadTitle);
        await expect(this.uploadDocCardDesc).toContainText(expectedUploadDesc);
    }

    async verifyNoticeCallout(expectedNoticeText: string, expectedRefreshBtnText: string) {
        await expect(this.noticeContainer).toBeVisible();
        await expect(this.noticeContainer).toContainText(expectedNoticeText);
        await expect(this.noticeRefreshBtn).toBeVisible();
        await expect(this.noticeRefreshBtn).toHaveText(expectedRefreshBtnText);
    }

    async clickRefreshAndVerifyReload() {
        await expect(this.noticeRefreshBtn).toBeVisible();
        await this.noticeRefreshBtn.click();
        await this.page.waitForLoadState('networkidle');
        await expect(this.resultsCounter).toBeVisible();
    }

    // ==========================================
    // Suite 2: Table Layout, Columns & Sorting
    // ==========================================

    async verifyResultsCounter(prefix: string, suffix: string) {
        await expect(this.resultsCounter).toBeVisible();
        const text = await this.resultsCounter.innerText();
        expect(text).toContain(prefix);
        expect(text).toContain(suffix);
    }

    async verifyTableHeaders(expectedTitle: string, expectedType: string, expectedActions: string) {
        await expect(this.table).toBeVisible();
        await expect(this.titleHeader).toContainText(expectedTitle);
        await expect(this.typeHeader).toContainText(expectedType);
        await expect(this.actionsHeader).toContainText(expectedActions);
    }

    async verifyActionsTooltip(expectedTooltipText: string) {
        await expect(this.actionsTooltipBtn).toBeVisible();
        await this.actionsTooltipBtn.hover();
        await this.page.waitForTimeout(500);
        await expect(this.actionsTooltip).toBeVisible();
        await expect(this.actionsTooltip).toHaveText(expectedTooltipText);
    }

    async verifyTableRowsDisplayData() {
        await expect(this.tableRows.first()).toBeVisible({ timeout: 10000 });
        const count = await this.tableRows.count();
        expect(count).toBeGreaterThan(0);

        const firstRow = this.tableRows.first();
        const titleCell = firstRow.locator('td').nth(0);
        const typeCell = firstRow.locator('td').nth(1);
        const actionsCell = firstRow.locator('td').nth(2);

        await expect(titleCell.locator('.user-list-item-name')).toBeVisible();
        await expect(typeCell).not.toBeEmpty();
        await expect(actionsCell.locator('a[title="Edit Useful Link"]')).toBeVisible();
        await expect(actionsCell.locator('a[title="Delete Useful Link"]')).toBeVisible();
    }

    async verifyTitleColumnSorting() {
        await expect(this.titleSortBtn).toBeVisible();
        await expect(this.tableRows.first()).toBeVisible({ timeout: 10000 });

        // First click -> A-Z (Ascending)
        await this.titleSortBtn.click();
        await this.page.waitForTimeout(500);
        await expect(this.titleSortBtn.locator('title')).toHaveText(/Sorting:\s*A-Z/i);

        const titlesAsc = (await this.tableRows.locator('.user-list-item-name').allInnerTexts()).map(t => t.trim().toLowerCase());
        const sortedAsc = [...titlesAsc].sort((a, b) => a.localeCompare(b));
        expect(titlesAsc).toEqual(sortedAsc);

        // Second click -> Z-A (Descending)
        await this.titleSortBtn.click();
        await this.page.waitForTimeout(500);
        await expect(this.titleSortBtn.locator('title')).toHaveText(/Sorting:\s*Z-A/i);

        const titlesDesc = (await this.tableRows.locator('.user-list-item-name').allInnerTexts()).map(t => t.trim().toLowerCase());
        const sortedDesc = [...titlesAsc].sort((a, b) => b.localeCompare(a));
        expect(titlesDesc).toEqual(sortedDesc);
    }

    // ==========================================
    // Suite 3: Search & Filtering
    // ==========================================

    async verifySearchElements(expectedPlaceholder: string) {
        await expect(this.searchInput).toBeVisible();
        await expect(this.searchInput).toHaveAttribute('placeholder', expectedPlaceholder);
        await expect(this.searchBtn).toBeVisible();
    }

    async searchUsefulLinks(query: string) {
        await this.searchInput.fill(query);
        await this.searchBtn.click();
        await this.page.waitForTimeout(500);
    }

    async verifySearchFiltersResults(query: string) {
        await this.searchUsefulLinks(query);
        await expect(this.tableRows.first()).toBeVisible({ timeout: 5000 });
        const titles = await this.tableRows.locator('td:first-child').allInnerTexts();
        for (const title of titles) {
            expect(title.toLowerCase()).toContain(query.toLowerCase());
        }
    }

    async verifyClearSearchRestoresFullList(query: string) {
        const initialCount = await this.tableRows.count();
        await this.searchUsefulLinks(query);
        await expect(this.searchClearBtn).toBeVisible();
        await this.searchClearBtn.click();
        await this.page.waitForTimeout(500);
        const restoredCount = await this.tableRows.count();
        expect(restoredCount).toBe(initialCount);
    }

    async verifySearchNonExistentQuery(nonExistentQuery: string, expectedEmptyText: string) {
        await this.searchUsefulLinks(nonExistentQuery);
        await expect(this.emptyStateRow).toBeVisible({ timeout: 5000 });
        await expect(this.emptyStateRow).toContainText(expectedEmptyText);
        // Clear
        if (await this.searchClearBtn.isVisible().catch(() => false)) {
            await this.searchClearBtn.click();
            await this.page.waitForTimeout(500);
        }
    }

    // ==========================================
    // Suite 4: Add a Useful Link Modal Methods
    // ==========================================

    async openAddLinkModal() {
        await expect(this.addLinkCard).toBeVisible();
        await this.addLinkCard.click();
        await expect(this.addLinkModal).toBeVisible({ timeout: 5000 });
        await expect(this.addLinkWebUrlInput).toBeVisible({ timeout: 5000 });
    }

    async dismissAddLinkModalViaCancel() {
        await expect(this.addLinkCancelBtn).toBeVisible();
        await this.addLinkCancelBtn.click();
        await expect(this.addLinkModal).not.toBeVisible({ timeout: 5000 });
        await expect(this.page.locator('.modal-backdrop')).toHaveCount(0, { timeout: 5000 }).catch(() => {});
    }

    async dismissAddLinkModalViaClose() {
        await expect(this.addLinkCloseBtn).toBeVisible();
        await this.addLinkCloseBtn.click();
        await expect(this.addLinkModal).not.toBeVisible({ timeout: 5000 });
    }

    async verifyAddLinkInitialLayout(expectedTitle: string, expectedUrlLabel: string) {
        await expect(this.addLinkModalTitle).toHaveText(expectedTitle);
        await expect(this.addLinkWebUrlInput).toBeVisible();
        await expect(this.addLinkModal.locator('label[for="webUrl"]')).toHaveText(expectedUrlLabel);
        await expect(this.addLinkSaveBtn).toBeDisabled();
    }

    async verifyAddLinkUrlValidationError(input: string, expectedError: string) {
        if (input === '') {
            await this.addLinkWebUrlInput.focus();
            await this.addLinkWebUrlInput.blur();
            await this.addLinkModalTitle.click();
        } else {
            await this.addLinkWebUrlInput.fill(input);
            await this.addLinkWebUrlInput.blur();
            await this.addLinkModalTitle.click();
        }

        await expect(this.addLinkUrlError).toBeVisible({ timeout: 5000 });
        await expect(this.addLinkUrlError).toHaveText(expectedError);
        await expect(this.addLinkSaveBtn).toBeDisabled();
    }

    async verifyAddLinkUrlLabel(expectedLabel: string) {
        await expect(this.addLinkModal.locator('label[for="webUrl"]')).toHaveText(expectedLabel);
    }

    async verifyAddLinkTitleLabel(expectedLabel: string) {
        await expect(this.addLinkModal.locator('label[for="title"]')).toHaveText(expectedLabel);
    }

    async verifyAddLinkDescMaxLength(expectedMax: string) {
        await expect(this.addLinkDescTextarea).toHaveAttribute('maxlength', expectedMax);
    }

    async verifyAddLinkValidUrlEntry(validUrl: string) {
        await this.addLinkWebUrlInput.fill(validUrl);
        await this.addLinkWebUrlInput.blur();
        await this.addLinkModalTitle.click();

        // Wait for search/loader to resolve and form fields to render
        await this.page.waitForTimeout(3000);
        await expect(this.addLinkWebUrlInput).toBeDisabled();
        await expect(this.addLinkTitleInput).toBeVisible({ timeout: 5000 });
        await expect(this.addLinkDescTextarea).toBeVisible();
        await expect(this.addLinkCoverImageHeading).toBeVisible();
        await expect(this.addLinkThumbnails.first()).toBeVisible();
        await expect(this.addLinkSaveBtn).toBeEnabled();
    }

    async verifyAddLinkDuplicateUrlError(existingUrl: string, expectedError: string) {
        await this.addLinkWebUrlInput.fill(existingUrl);
        await this.addLinkWebUrlInput.blur();
        await this.addLinkModalTitle.click();

        // Wait for duplicate detection query to resolve
        await expect(this.addLinkUrlError).toBeVisible({ timeout: 15000 });
        await expect(this.addLinkUrlError).toContainText(expectedError.replace(/\.$/, ''));
        await expect(this.addLinkSaveBtn).toBeDisabled();
    }

    async verifyAddLinkThumbnailSelection() {
        await expect(this.addLinkThumbnails.first()).toBeVisible();
        const count = await this.addLinkThumbnails.count();
        expect(count).toBe(12);

        // First thumbnail selected by default
        await expect(this.addLinkThumbnails.first()).toHaveClass(/selected/);

        // Select second thumbnail
        await this.addLinkThumbnails.nth(1).click();
        await expect(this.addLinkThumbnails.nth(1)).toHaveClass(/selected/);
        await expect(this.addLinkThumbnails.first()).not.toHaveClass(/selected/);
    }

    async verifyAddLinkCustomImageInput(expectedAccept: string) {
        await expect(this.addLinkCustomImageInput).toBeVisible();
        await expect(this.addLinkCustomImageInput).toHaveAttribute('accept', expectedAccept);
    }

    async createUsefulLink(url: string, title: string, desc?: string) {
        // Ensure clean state before adding
        await this.deleteUsefulLinkByTitle(title);

        await this.openAddLinkModal();
        await this.addLinkWebUrlInput.fill(url);
        await this.addLinkWebUrlInput.blur();
        await this.addLinkModalTitle.click();

        await expect(this.addLinkTitleInput).toBeVisible({ timeout: 10000 });
        await this.addLinkTitleInput.fill(title);
        if (desc) {
            await this.addLinkDescTextarea.fill(desc);
        }
        await expect(this.addLinkSaveBtn).toBeEnabled({ timeout: 5000 });
        await this.addLinkSaveBtn.click();

        // Wait for backend save to complete
        await this.page.waitForResponse(res => res.url().includes('saveWebLinkData') && res.status() === 200, { timeout: 30000 }).catch(() => {});

        // Handle Info success popup
        const infoModal = this.page.locator('.modal.show').filter({ hasText: 'Info' });
        const infoOkBtn = infoModal.locator('button:has-text("Ok")');
        await expect(infoOkBtn).toBeVisible({ timeout: 30000 });
        await infoOkBtn.click();
        await expect(infoModal).not.toBeVisible({ timeout: 10000 });
        await expect(this.page.locator('.modal.show')).toHaveCount(0, { timeout: 10000 }).catch(() => {});
        await expect(this.page.locator('.modal-backdrop')).toHaveCount(0, { timeout: 5000 }).catch(() => {});

        // Ensure row appears in table
        const targetRow = this.tableRows.filter({ hasText: title }).first();
        if (!(await targetRow.isVisible().catch(() => false))) {
            if (await this.noticeRefreshBtn.isVisible().catch(() => false)) {
                await this.noticeRefreshBtn.click();
                await this.page.waitForTimeout(2000);
            }
        }
        await expect(targetRow).toBeVisible({ timeout: 15000 });
    }

    // ==========================================
    // Suite 5: Upload Document or Video Modal Methods
    // ==========================================

    async openUploadDocModal() {
        await expect(this.uploadDocCard).toBeVisible();
        await this.uploadDocCard.click();
        await expect(this.uploadDocModal).toBeVisible({ timeout: 5000 });
        await expect(this.uploadDocTitleInput).toBeVisible({ timeout: 5000 });
    }

    async dismissUploadDocModalViaCancel() {
        await expect(this.uploadDocCancelBtn).toBeVisible();
        await this.uploadDocCancelBtn.click();
        await expect(this.uploadDocModal).not.toBeVisible({ timeout: 5000 });
        await expect(this.page.locator('.modal-backdrop')).toHaveCount(0, { timeout: 5000 }).catch(() => {});
    }

    async dismissUploadDocModalViaClose() {
        await expect(this.uploadDocCloseBtn).toBeVisible();
        await this.uploadDocCloseBtn.click();
        await expect(this.uploadDocModal).not.toBeVisible({ timeout: 5000 });
    }

    async verifyUploadDocInitialLayout(expectedTitle: string, expectedFormats: string, expectedSizeLimit: string) {
        await expect(this.uploadDocModalTitle).toHaveText(expectedTitle);
        await expect(this.uploadDocDropZone).toBeVisible();
        await expect(this.uploadDocDropZone).toContainText(expectedFormats);
        await expect(this.uploadDocDropZone).toContainText(expectedSizeLimit);
        await expect(this.uploadDocUploadBtn).toBeDisabled();
    }

    async verifyUploadDocTitleValidationError(input: string, expectedError: string) {
        if (input === '') {
            await this.uploadDocTitleInput.focus();
            await this.uploadDocTitleInput.blur();
            await this.uploadDocModalTitle.click();
        } else {
            await this.uploadDocTitleInput.fill(input);
            await this.uploadDocTitleInput.blur();
            await this.uploadDocModalTitle.click();
        }

        await expect(this.uploadDocTitleError).toBeVisible({ timeout: 5000 });
        await expect(this.uploadDocTitleError).toHaveText(expectedError);
        await expect(this.uploadDocUploadBtn).toBeDisabled();
    }

    async verifyUploadDocAcceptFormats(expectedFormats: string) {
        await expect(this.uploadDocFileInput).toHaveAttribute('accept', expectedFormats);
    }

    async verifyUploadDocDescMaxLength(expectedMax: string) {
        await expect(this.uploadDocDescTextarea).toHaveAttribute('maxlength', expectedMax);
    }

    async verifyUploadDocUnsupportedFile(filePath: string, expectedError: string) {
        await this.uploadDocFileInput.setInputFiles(filePath);
        await this.page.waitForTimeout(500);
        await expect(this.uploadDocFileError).toBeVisible({ timeout: 5000 });
        await expect(this.uploadDocFileError).toContainText(expectedError);
        await expect(this.uploadDocUploadBtn).toBeDisabled();
    }

    async verifyUploadDocCoverImageAndCustomUpload(imageFilePath: string) {
        await expect(this.uploadDocThumbnails.first()).toBeVisible();
        const count = await this.uploadDocThumbnails.count();
        expect(count).toBe(12);

        // Click second thumbnail
        await this.uploadDocThumbnails.nth(1).click();
        await expect(this.uploadDocThumbnails.nth(1)).toHaveClass(/selected/);

        // Upload custom image
        await this.uploadDocCustomImageInput.setInputFiles(imageFilePath);
        await this.page.waitForTimeout(500);
    }

    async createUsefulDocument(filePath: string, title: string, desc?: string) {
        // Ensure clean state before uploading
        await this.deleteUsefulLinkByTitle(title);

        await this.openUploadDocModal();
        await this.uploadDocFileInput.setInputFiles(filePath);
        await expect(this.uploadDocTitleInput).toBeVisible({ timeout: 5000 });
        await this.uploadDocTitleInput.fill(title);
        if (desc) {
            await this.uploadDocDescTextarea.fill(desc);
        }
        await expect(this.uploadDocUploadBtn).toBeEnabled({ timeout: 5000 });
        await this.uploadDocUploadBtn.click();

        // Wait for upload request to complete and handle Info popup dismissal
        await this.page.waitForResponse(res => res.url().includes('uploadDocumentOnS3') && res.status() === 200, { timeout: 30000 }).catch(() => {});
        await this.page.waitForTimeout(2000);
        const infoModal = this.page.locator('.modal.show').filter({ hasText: 'Info' });
        const okBtn = infoModal.locator('button:has-text("Ok")');
        await expect(okBtn).toBeVisible({ timeout: 15000 });
        await okBtn.click();
        await expect(infoModal).not.toBeVisible({ timeout: 10000 });
        await expect(this.page.locator('.modal.show')).toHaveCount(0, { timeout: 10000 }).catch(() => {});
        await expect(this.page.locator('.modal-backdrop')).toHaveCount(0, { timeout: 5000 }).catch(() => {});

        // Ensure row appears in table
        const targetRow = this.tableRows.filter({ hasText: title }).first();
        if (!(await targetRow.isVisible().catch(() => false))) {
            if (await this.noticeRefreshBtn.isVisible().catch(() => false)) {
                await this.noticeRefreshBtn.click();
                await this.page.waitForTimeout(2000);
            }
        }
        await expect(targetRow).toBeVisible({ timeout: 15000 });
    }

    // ==========================================
    // Suite 6: Edit Useful Link Modal Methods
    // ==========================================

    async openEditModalFirstRow() {
        await expect(this.tableRows.first()).toBeVisible({ timeout: 10000 });
        const editBtn = this.tableRows.first().locator('a[title="Edit Useful Link"]');
        await expect(editBtn).toBeVisible();
        await editBtn.click();
        await expect(this.editModal).toBeVisible({ timeout: 5000 });
        await expect(this.editTitleInput).toBeVisible({ timeout: 5000 });
    }

    async openEditModalFirstLinkRow() {
        const linkRow = this.tableRows.filter({ has: this.page.locator('td', { hasText: 'Link' }) }).first();
        await expect(linkRow).toBeVisible({ timeout: 10000 });
        const editBtn = linkRow.locator('a[title="Edit Useful Link"]');
        await expect(editBtn).toBeVisible();
        await editBtn.click();
        await expect(this.editModal).toBeVisible({ timeout: 5000 });
        await expect(this.editTitleInput).toBeVisible({ timeout: 5000 });
    }

    async dismissEditModalViaCancel() {
        await expect(this.editCancelBtn).toBeVisible();
        await this.editCancelBtn.click();
        await this.page.waitForTimeout(500);
        if (await this.editModal.isVisible().catch(() => false)) {
            await this.editCloseBtn.click();
        }
        await expect(this.editModal).not.toBeVisible({ timeout: 5000 });
    }

    async dismissEditModalViaClose() {
        await expect(this.editCloseBtn).toBeVisible();
        await this.editCloseBtn.click();
        await expect(this.editModal).not.toBeVisible({ timeout: 5000 });
    }

    async verifyEditDescMaxLength(expectedMax: string) {
        await expect(this.editDescTextarea).toHaveAttribute('maxlength', expectedMax);
    }

    async verifyEditModalPrefill(expectedTitle: string) {
        await expect(this.editModalTitle).toHaveText(expectedTitle);
        await expect(this.editWebUrlInput).toBeDisabled();
        await expect(this.editTitleInput).not.toBeEmpty();
        await expect(this.editSaveBtn).toBeVisible();
        await expect(this.editCancelBtn).toBeVisible();
    }

    // ==========================================
    // Suite 7: Delete Useful Link Alert Methods
    // ==========================================

    async openDeleteModalFirstRow() {
        await expect(this.tableRows.first()).toBeVisible({ timeout: 10000 });
        const deleteBtn = this.tableRows.first().locator('a[title="Delete Useful Link"]');
        await expect(deleteBtn).toBeVisible();
        await deleteBtn.click();
        await expect(this.deleteModal).toBeVisible({ timeout: 5000 });
    }

    async dismissDeleteModalViaCancel() {
        await expect(this.deleteCancelBtn).toBeVisible();
        await this.deleteCancelBtn.click();
        await expect(this.deleteModal).not.toBeVisible({ timeout: 5000 });
    }

    async verifyDeleteModalLayout(expectedTitle: string, expectedPrompt: string, expectedConfirmBtn: string, expectedCancelBtn: string) {
        await expect(this.deleteModalTitle).toHaveText(expectedTitle);
        await expect(this.deleteModalPrompt).toContainText(expectedPrompt);
        await expect(this.deleteConfirmBtn).toHaveText(expectedConfirmBtn);
        await expect(this.deleteCancelBtn).toBeVisible();
    }

    async deleteUsefulLinkByTitle(title: string) {
        await this.dismissAnyModals();
        await expect(this.page.locator('.modal-backdrop')).toHaveCount(0, { timeout: 5000 }).catch(() => {});
        let targetRow = this.tableRows.filter({ hasText: title }).first();
        if (!(await targetRow.isVisible().catch(() => false))) {
            if (await this.noticeRefreshBtn.isVisible().catch(() => false)) {
                await this.noticeRefreshBtn.click();
                await this.page.waitForTimeout(2000);
            }
        }
        if (await targetRow.isVisible().catch(() => false)) {
            const deleteBtn = targetRow.locator('a[title="Delete Useful Link"]');
            await expect(deleteBtn).toBeVisible({ timeout: 5000 });
            await deleteBtn.click();
            await expect(this.deleteModal).toBeVisible({ timeout: 5000 });
            await expect(this.deleteConfirmBtn).toBeVisible();
            await this.deleteConfirmBtn.click();
            await expect(this.deleteModal).not.toBeVisible({ timeout: 30000 });

            // Dismiss Info deletion confirmation popup if displayed
            const infoModal = this.page.locator('.modal.show').filter({ hasText: 'Info' });
            const infoOkBtn = infoModal.locator('button:has-text("Ok")');
            if (await infoOkBtn.isVisible({ timeout: 10000 }).catch(() => false)) {
                await infoOkBtn.click();
                await expect(infoModal).not.toBeVisible({ timeout: 10000 });
                await expect(this.page.locator('.modal.show')).toHaveCount(0, { timeout: 10000 }).catch(() => {});
                await expect(this.page.locator('.modal-backdrop')).toHaveCount(0, { timeout: 5000 }).catch(() => {});
            }

            // Refresh table state and verify deletion
            await this.page.waitForTimeout(1000);
            if (await this.noticeRefreshBtn.isVisible().catch(() => false)) {
                await this.noticeRefreshBtn.click();
                await this.page.waitForTimeout(2000);
            }
            await expect(this.tableRows.filter({ hasText: title })).toHaveCount(0, { timeout: 10000 });
        }
    }
}

