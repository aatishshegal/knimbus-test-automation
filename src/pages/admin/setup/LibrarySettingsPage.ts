import { Page, Locator, expect } from '@playwright/test';
import { AdminBasePage } from '../AdminBasePage';

export class LibrarySettingsPage extends AdminBasePage {
    public readonly expectedSubUrl = '/librarySettings';

    // Page Level Locators
    public readonly pageHeading: Locator;
    public readonly sectionHeading: Locator;
    public readonly accordionHeaders: Locator;
    public readonly accordionItems: Locator;

    // Accordion 1: Search Result Labels Locators
    public readonly searchLabelsAccordionItem: Locator;
    public readonly searchLabelsAccordionBtn: Locator;
    public readonly searchLabelsCollapse: Locator;
    public readonly searchLabelsTable: Locator;
    public readonly searchLabelsHeaders: Locator;
    public readonly searchLabelsRows: Locator;
    public readonly searchLabelsSaveBtn: Locator;

    // Accordion 2: Section Filter Labels Locators
    public readonly sectionFiltersAccordionItem: Locator;
    public readonly sectionFiltersAccordionBtn: Locator;
    public readonly sectionFiltersCollapse: Locator;
    public readonly sectionFiltersTable: Locator;
    public readonly sectionFiltersHeaders: Locator;
    public readonly sectionFiltersRows: Locator;
    public readonly sectionFiltersSaveBtn: Locator;

    // Accordion 3: Research+ Locators
    public readonly researchPlusAccordionItem: Locator;
    public readonly researchPlusAccordionBtn: Locator;
    public readonly researchPlusCollapse: Locator;
    public readonly researchPlusNotice: Locator;
    public readonly researchPlusLeftBox: Locator;
    public readonly researchPlusRightBox: Locator;
    public readonly researchPlusLeftHeader: Locator;
    public readonly researchPlusRightHeader: Locator;
    public readonly researchPlusSearchInput: Locator;
    public readonly researchPlusClearSearchBtn: Locator;
    public readonly researchPlusLeftList: Locator;
    public readonly researchPlusLeftItems: Locator;
    public readonly researchPlusRightList: Locator;
    public readonly researchPlusRightItems: Locator;
    public readonly researchPlusSaveBtn: Locator;

    // Confirm Modal Locators
    public readonly confirmModal: Locator;
    public readonly confirmModalTitle: Locator;
    public readonly confirmModalBody: Locator;
    public readonly confirmModalSaveBtn: Locator;
    public readonly confirmModalCancelBtn: Locator;

    // Notification / Toast
    public readonly toastNotification: Locator;

    constructor(page: Page) {
        super(page);

        this.pageHeading = page.locator('text=Library Settings').first();
        this.sectionHeading = page.locator('text=Setup').first();
        this.accordionHeaders = page.locator('.accordion-header');
        this.accordionItems = page.locator('.accordion-item');

        // Accordion 0: Search Result Labels
        this.searchLabelsAccordionItem = this.accordionItems.nth(0);
        this.searchLabelsAccordionBtn = this.searchLabelsAccordionItem.locator('.accordion-button');
        this.searchLabelsCollapse = this.searchLabelsAccordionItem.locator('.accordion-collapse');
        this.searchLabelsTable = this.searchLabelsAccordionItem.locator('table.custom-table');
        this.searchLabelsHeaders = this.searchLabelsTable.locator('thead th');
        this.searchLabelsRows = this.searchLabelsTable.locator('tbody tr');
        this.searchLabelsSaveBtn = this.searchLabelsAccordionItem.locator('button:has-text("Save changes")');

        // Accordion 1: Section Filter Labels
        this.sectionFiltersAccordionItem = this.accordionItems.nth(1);
        this.sectionFiltersAccordionBtn = this.sectionFiltersAccordionItem.locator('.accordion-button');
        this.sectionFiltersCollapse = this.sectionFiltersAccordionItem.locator('.accordion-collapse');
        this.sectionFiltersTable = this.sectionFiltersAccordionItem.locator('table.custom-table');
        this.sectionFiltersHeaders = this.sectionFiltersTable.locator('thead th');
        this.sectionFiltersRows = this.sectionFiltersTable.locator('tbody tr');
        this.sectionFiltersSaveBtn = this.sectionFiltersAccordionItem.locator('button:has-text("Save changes")');

        // Accordion 2: Research+
        this.researchPlusAccordionItem = this.accordionItems.nth(2);
        this.researchPlusAccordionBtn = this.researchPlusAccordionItem.locator('.accordion-button');
        this.researchPlusCollapse = this.researchPlusAccordionItem.locator('.accordion-collapse');
        this.researchPlusNotice = this.researchPlusCollapse.locator('p').first();
        this.researchPlusLeftBox = this.researchPlusCollapse.locator('.col-lg-6').first();
        this.researchPlusRightBox = this.researchPlusCollapse.locator('.col-lg-6').last();
        this.researchPlusLeftHeader = this.researchPlusLeftBox.locator('h1');
        this.researchPlusRightHeader = this.researchPlusRightBox.locator('h1');
        this.researchPlusSearchInput = this.researchPlusLeftBox.locator('input[placeholder="Search within resources"]');
        this.researchPlusClearSearchBtn = this.researchPlusLeftBox.locator('.content-filter span:has-text("×")');
        this.researchPlusLeftList = this.researchPlusLeftBox.locator('ul.accordion--research-ul-list');
        this.researchPlusLeftItems = this.researchPlusLeftList.locator('li');
        this.researchPlusRightList = this.researchPlusRightBox.locator('ul.accordion--research-ul-list');
        this.researchPlusRightItems = this.researchPlusRightList.locator('li');
        this.researchPlusSaveBtn = this.researchPlusAccordionItem.locator('button:has-text("Save changes")');

        // Confirm Modal
        this.confirmModal = page.locator('.modal.show');
        this.confirmModalTitle = this.confirmModal.locator('.custom-modal-header .title');
        this.confirmModalBody = this.confirmModal.locator('.custom-modal-body');
        this.confirmModalSaveBtn = this.confirmModal.locator('.custom-modal-footer button:has-text("Save")');
        this.confirmModalCancelBtn = this.confirmModal.locator('.custom-modal-footer button:has-text("Cancel")');

        // Toast
        this.toastNotification = page.locator('.Toastify__toast, .toast, .alert').first();
    }

    /**
     * Navigates to Library Settings if not already on the page.
     */
    async navigate() {
        await this.navigateIfNotCurrent(this.expectedSubUrl);
        await this.page.waitForLoadState('domcontentloaded');
        await this.accordionItems.first().waitFor({ state: 'visible', timeout: 15000 });
    }

    /**
     * Verifies section header ("Setup") and title ("Library Settings") are visible.
     */
    async verifyPageHeader(expectedSection: string, expectedTitle: string) {
        await expect(this.page.locator(`text=${expectedSection}`).first()).toBeVisible();
        await expect(this.page.locator(`text=${expectedTitle}`).first()).toBeVisible();
    }

    /**
     * Verifies all 3 accordion section headers are visible.
     */
    async verifyAccordionSections(expectedTitles: string[]) {
        for (const title of expectedTitles) {
            await expect(this.page.locator(`.accordion-header:has-text("${title}")`).first()).toBeVisible();
        }
    }

    /**
     * Verifies all accordion panels are collapsed on initial page load.
     */
    async verifyAllAccordionsCollapsed() {
        const count = await this.accordionItems.count();
        for (let i = 0; i < count; i++) {
            const btn = this.accordionItems.nth(i).locator('.accordion-button');
            const isExpanded = await btn.getAttribute('aria-expanded');
            expect(isExpanded === 'false' || isExpanded === null).toBeTruthy();
        }
    }

    /**
     * Expands an accordion section if collapsed.
     */
    async expandAccordion(type: 'search' | 'section' | 'research') {
        const btn = type === 'search'
            ? this.searchLabelsAccordionBtn
            : type === 'section'
            ? this.sectionFiltersAccordionBtn
            : this.researchPlusAccordionBtn;

        const isExpanded = await btn.getAttribute('aria-expanded');
        if (isExpanded !== 'true') {
            await btn.click();
            await this.page.waitForTimeout(400);
        }
    }

    /**
     * Collapses an accordion section if expanded.
     */
    async collapseAccordion(type: 'search' | 'section' | 'research') {
        const btn = type === 'search'
            ? this.searchLabelsAccordionBtn
            : type === 'section'
            ? this.sectionFiltersAccordionBtn
            : this.researchPlusAccordionBtn;

        const isExpanded = await btn.getAttribute('aria-expanded');
        if (isExpanded === 'true') {
            await btn.click();
            await this.page.waitForTimeout(400);
        }
    }

    /**
     * Verifies an accordion panel is expanded and visible.
     */
    async verifyAccordionExpanded(type: 'search' | 'section' | 'research') {
        const collapse = type === 'search'
            ? this.searchLabelsCollapse
            : type === 'section'
            ? this.sectionFiltersCollapse
            : this.researchPlusCollapse;

        await expect(collapse).toBeVisible();
    }

    /**
     * Verifies an accordion panel is collapsed (hidden or not having show class).
     */
    async verifyAccordionCollapsed(type: 'search' | 'section' | 'research') {
        const collapse = type === 'search'
            ? this.searchLabelsCollapse
            : type === 'section'
            ? this.sectionFiltersCollapse
            : this.researchPlusCollapse;

        await expect(collapse).not.toHaveClass(/show/);
    }

    // ==========================================
    // Accordion 1: Search Result Labels Methods
    // ==========================================

    async verifySearchResultSubtitle(expectedSubtitle: string) {
        await expect(this.searchLabelsAccordionBtn.locator(`text=${expectedSubtitle}`)).toBeVisible();
    }

    async verifySearchResultHeaders(expectedHeaders: string[]) {
        const thCount = await this.searchLabelsHeaders.count();
        expect(thCount).toBeGreaterThanOrEqual(2);
        for (let i = 0; i < expectedHeaders.length; i++) {
            if (expectedHeaders[i]) {
                const headerText = await this.searchLabelsHeaders.nth(i).innerText();
                expect(headerText.trim()).toBe(expectedHeaders[i]);
            }
        }
    }

    async verifySearchResultItems(expectedItems: string[]) {
        const rowCount = await this.searchLabelsRows.count();
        expect(rowCount).toBe(expectedItems.length);
        for (let i = 0; i < expectedItems.length; i++) {
            const defaultName = await this.searchLabelsRows.nth(i).locator('td').first().innerText();
            expect(defaultName.trim()).toBe(expectedItems[i]);
        }
    }

    getSearchResultRow(defaultName: string): Locator {
        return this.searchLabelsRows.filter({
            has: this.page.locator('td:first-child', { hasText: defaultName })
        }).first();
    }

    async verifySearchResultInputPrefilled(defaultName: string) {
        const row = this.getSearchResultRow(defaultName);
        const input = row.locator('input[name="displayName"]');
        await expect(input).toBeVisible();
        const value = await input.inputValue();
        expect(value.trim().length).toBeGreaterThan(0);
    }

    async verifySearchResultSaveButtonVisibleAndPrimary() {
        await expect(this.searchLabelsSaveBtn).toBeVisible();
        await expect(this.searchLabelsSaveBtn).toHaveClass(/btn-primary/);
    }

    async setSearchResultDisplayName(defaultName: string, text: string, commitRow: boolean = false) {
        const row = this.getSearchResultRow(defaultName);
        const input = row.locator('input[name="displayName"]');
        await input.click();
        await input.selectText();
        await this.page.keyboard.press('Backspace');
        if (text) {
            await this.page.keyboard.type(text);
        }
        if (commitRow) {
            const inlineSaveBtn = row.locator('button[title="Save changes"]');
            if (await inlineSaveBtn.isVisible()) {
                await inlineSaveBtn.click();
                await this.page.waitForTimeout(300);
            }
        } else {
            await this.page.keyboard.press('Tab');
            await this.page.waitForTimeout(200);
        }
    }

    async commitSearchResultRow(defaultName: string) {
        const row = this.getSearchResultRow(defaultName);
        const inlineSaveBtn = row.locator('button[title="Save changes"]');
        if (await inlineSaveBtn.isVisible()) {
            await inlineSaveBtn.click();
            await this.page.waitForTimeout(300);
        }
    }

    async verifySearchResultInputError(defaultName: string, expectedError: string) {
        const row = this.getSearchResultRow(defaultName);
        const input = row.locator('input[name="displayName"]');
        await expect(input).toHaveClass(/is-invalid/);
        const error = row.locator('.invalid-feedback, .text-danger').first();
        await expect(error).toBeVisible();
        await expect(error).toHaveText(expectedError);
    }

    async verifySearchResultInputValid(defaultName: string) {
        const row = this.getSearchResultRow(defaultName);
        const input = row.locator('input[name="displayName"]');
        await expect(input).not.toHaveClass(/is-invalid/);
        const error = row.locator('.invalid-feedback, .text-danger').first();
        await expect(error).toHaveCount(0);
    }

    async verifySearchResultSaveButtonDisabled(expectedDisabled: boolean) {
        if (expectedDisabled) {
            await expect(this.searchLabelsSaveBtn).toBeDisabled();
        } else {
            await expect(this.searchLabelsSaveBtn).toBeEnabled();
        }
    }

    async verifySearchResultInputMaxLength(defaultName: string, expectedMax: string) {
        const row = this.getSearchResultRow(defaultName);
        const input = row.locator('input[name="displayName"]');
        await expect(input).toHaveAttribute('maxlength', expectedMax);
    }

    async getSearchResultDisplayName(defaultName: string): Promise<string> {
        const row = this.getSearchResultRow(defaultName);
        return await row.locator('input[name="displayName"]').inputValue();
    }

    async clickSearchResultSaveChanges() {
        const responsePromise = this.page.waitForResponse(
            res => res.url().includes('updateLibraryCustomLabelFields') && res.status() === 200,
            { timeout: 15000 }
        );
        await this.searchLabelsSaveBtn.click();
        await responsePromise;
    }

    // High-level POM validation helpers for Search Result Labels
    async validateSearchResultRequired(defaultName: string, expectedError: string) {
        const originalVal = await this.getSearchResultDisplayName(defaultName);
        await this.setSearchResultDisplayName(defaultName, '');
        await this.verifySearchResultInputError(defaultName, expectedError);
        await this.verifySearchResultSaveButtonDisabled(true);
        await this.setSearchResultDisplayName(defaultName, originalVal);
        await this.verifySearchResultInputValid(defaultName);
        await this.verifySearchResultSaveButtonDisabled(false);
    }

    async validateSearchResultMinLength(defaultName: string, singleChar: string, expectedError: string) {
        const originalVal = await this.getSearchResultDisplayName(defaultName);
        await this.setSearchResultDisplayName(defaultName, singleChar);
        await this.verifySearchResultInputError(defaultName, expectedError);
        await this.verifySearchResultSaveButtonDisabled(true);
        await this.setSearchResultDisplayName(defaultName, originalVal);
        await this.verifySearchResultInputValid(defaultName);
        await this.verifySearchResultSaveButtonDisabled(false);
    }

    async validateSearchResultSpaces(defaultName: string, spacedText: string, expectedError: string) {
        const originalVal = await this.getSearchResultDisplayName(defaultName);
        await this.setSearchResultDisplayName(defaultName, spacedText);
        await this.verifySearchResultInputError(defaultName, expectedError);
        await this.verifySearchResultSaveButtonDisabled(true);
        await this.setSearchResultDisplayName(defaultName, originalVal);
        await this.verifySearchResultInputValid(defaultName);
        await this.verifySearchResultSaveButtonDisabled(false);
    }

    async validateSearchResultPlainText(defaultName: string, htmlPayload: string, expectedError: string) {
        const originalVal = await this.getSearchResultDisplayName(defaultName);
        await this.setSearchResultDisplayName(defaultName, htmlPayload);
        await this.verifySearchResultInputError(defaultName, expectedError);
        await this.verifySearchResultSaveButtonDisabled(true);
        await this.setSearchResultDisplayName(defaultName, originalVal);
        await this.verifySearchResultInputValid(defaultName);
        await this.verifySearchResultSaveButtonDisabled(false);
    }

    async validateSearchResultMaxLength(defaultName: string, expectedMax: string) {
        await this.verifySearchResultInputMaxLength(defaultName, expectedMax);
    }

    // ==========================================
    // Accordion 2: Section Filter Labels Methods
    // ==========================================

    async verifySectionFilterSubtitle(expectedSubtitle: string) {
        await expect(this.sectionFiltersAccordionBtn.locator(`text=${expectedSubtitle}`)).toBeVisible();
    }

    async verifySectionFilterHeaders(expectedHeaders: string[]) {
        const thCount = await this.sectionFiltersHeaders.count();
        expect(thCount).toBe(expectedHeaders.length);
        for (let i = 0; i < expectedHeaders.length; i++) {
            const headerText = await this.sectionFiltersHeaders.nth(i).innerText();
            expect(headerText.trim()).toBe(expectedHeaders[i]);
        }
    }

    async verifySectionFilterItems(expectedItems: string[]) {
        const rowCount = await this.sectionFiltersRows.count();
        expect(rowCount).toBe(expectedItems.length);
        for (let i = 0; i < expectedItems.length; i++) {
            const defaultName = await this.sectionFiltersRows.nth(i).locator('td').first().innerText();
            expect(defaultName.trim()).toBe(expectedItems[i]);
        }
    }

    getSectionFilterRow(defaultName: string): Locator {
        return this.sectionFiltersRows.filter({
            has: this.page.locator('td:first-child', { hasText: defaultName })
        }).first();
    }

    async verifySectionFilterRowControls(defaultName: string) {
        const row = this.getSectionFilterRow(defaultName);
        await expect(row.locator('input[name="fieldDisplayName"]')).toBeVisible();
        await expect(row.locator('input[type="checkbox"]')).toBeVisible();
        await expect(row.locator('.form-check-label')).toBeVisible();
    }

    async toggleSectionFilterVisibility(defaultName: string) {
        const row = this.getSectionFilterRow(defaultName);
        const toggle = row.locator('input[type="checkbox"]');
        await toggle.click();
        await this.page.waitForTimeout(300);
    }

    async verifySectionFilterToggleState(defaultName: string, expectedChecked: boolean, expectedLabel: string) {
        const row = this.getSectionFilterRow(defaultName);
        const toggle = row.locator('input[type="checkbox"]');
        const label = row.locator('.form-check-label');
        if (expectedChecked) {
            await expect(toggle).toBeChecked();
        } else {
            await expect(toggle).not.toBeChecked();
        }
        await expect(label).toHaveText(expectedLabel);
    }

    async verifySectionFilterInputEnabled(defaultName: string) {
        const row = this.getSectionFilterRow(defaultName);
        const input = row.locator('input[name="fieldDisplayName"]');
        await expect(input).toBeEnabled();
    }

    async setSectionFilterDisplayName(defaultName: string, text: string, commitRow: boolean = false) {
        const row = this.getSectionFilterRow(defaultName);
        const input = row.locator('input[name="fieldDisplayName"]');
        await input.click();
        await input.selectText();
        await this.page.keyboard.press('Backspace');
        if (text) {
            await this.page.keyboard.type(text);
        }
        if (commitRow) {
            const inlineSaveBtn = row.locator('button[title="Save changes"]');
            if (await inlineSaveBtn.isVisible()) {
                await inlineSaveBtn.click();
                await this.page.waitForTimeout(300);
            }
        } else {
            await this.page.keyboard.press('Tab');
            await this.page.waitForTimeout(200);
        }
    }

    async commitSectionFilterRow(defaultName: string) {
        const row = this.getSectionFilterRow(defaultName);
        const inlineSaveBtn = row.locator('button[title="Save changes"]');
        if (await inlineSaveBtn.isVisible()) {
            await inlineSaveBtn.click();
            await this.page.waitForTimeout(300);
        }
    }

    async verifySectionFilterInputError(defaultName: string, expectedError: string) {
        const row = this.getSectionFilterRow(defaultName);
        const input = row.locator('input[name="fieldDisplayName"]');
        await expect(input).toHaveClass(/is-invalid/);
        const error = row.locator('.invalid-feedback, .text-danger').first();
        await expect(error).toBeVisible();
        await expect(error).toHaveText(expectedError);
    }

    async verifySectionFilterInputValid(defaultName: string) {
        const row = this.getSectionFilterRow(defaultName);
        const input = row.locator('input[name="fieldDisplayName"]');
        await expect(input).not.toHaveClass(/is-invalid/);
        const error = row.locator('.invalid-feedback, .text-danger').first();
        await expect(error).toHaveCount(0);
    }

    async verifySectionFilterSaveButtonDisabled(expectedDisabled: boolean) {
        if (expectedDisabled) {
            await expect(this.sectionFiltersSaveBtn).toBeDisabled();
        } else {
            await expect(this.sectionFiltersSaveBtn).toBeEnabled();
        }
    }

    async verifySectionFilterInputMaxLength(defaultName: string, expectedMax: string) {
        const row = this.getSectionFilterRow(defaultName);
        const input = row.locator('input[name="fieldDisplayName"]');
        await expect(input).toHaveAttribute('maxlength', expectedMax);
    }

    async getSectionFilterDisplayName(defaultName: string): Promise<string> {
        const row = this.getSectionFilterRow(defaultName);
        return await row.locator('input[name="fieldDisplayName"]').inputValue();
    }

    async clickSectionFilterSaveChanges() {
        const responsePromise = this.page.waitForResponse(
            res => res.url().includes('updateSectionFilters') && res.status() === 200,
            { timeout: 15000 }
        );
        await this.sectionFiltersSaveBtn.click();
        await responsePromise;
    }

    // High-level POM validation helpers for Section Filter Labels
    async validateSectionFilterRequired(defaultName: string, expectedError: string) {
        const originalVal = await this.getSectionFilterDisplayName(defaultName);
        await this.setSectionFilterDisplayName(defaultName, '');
        await this.verifySectionFilterInputError(defaultName, expectedError);
        await this.verifySectionFilterSaveButtonDisabled(true);
        await this.setSectionFilterDisplayName(defaultName, originalVal);
        await this.verifySectionFilterInputValid(defaultName);
        await this.verifySectionFilterSaveButtonDisabled(false);
    }

    async validateSectionFilterSpaces(defaultName: string, spacedText: string, expectedError: string) {
        const originalVal = await this.getSectionFilterDisplayName(defaultName);
        await this.setSectionFilterDisplayName(defaultName, spacedText);
        await this.verifySectionFilterInputError(defaultName, expectedError);
        await this.verifySectionFilterSaveButtonDisabled(true);
        await this.setSectionFilterDisplayName(defaultName, originalVal);
        await this.verifySectionFilterInputValid(defaultName);
        await this.verifySectionFilterSaveButtonDisabled(false);
    }

    async validateSectionFilterMaxLength(defaultName: string, expectedMax: string) {
        await this.verifySectionFilterInputMaxLength(defaultName, expectedMax);
    }

    // ==========================================
    // Accordion 3: Research+ Methods
    // ==========================================

    async verifyResearchPlusSubtitle(expectedSubtitle: string) {
        await expect(this.researchPlusAccordionBtn.locator(`text=${expectedSubtitle}`)).toBeVisible();
    }

    async verifyResearchPlusNotice(expectedNotice: string) {
        await expect(this.researchPlusNotice).toBeVisible();
        await expect(this.researchPlusNotice).toContainText(expectedNotice);
    }

    async verifyResearchPlusDualList(expectedLeftHeader: string, expectedRightPrefix: string) {
        await expect(this.researchPlusLeftHeader).toBeVisible();
        await expect(this.researchPlusLeftHeader).toContainText(expectedLeftHeader);
        await expect(this.researchPlusRightHeader).toBeVisible();
        await expect(this.researchPlusRightHeader).toContainText(expectedRightPrefix);
    }

    async verifyResearchPlusCounter(counterPattern: RegExp | string) {
        const regex = typeof counterPattern === 'string' ? new RegExp(counterPattern) : counterPattern;
        await expect(this.researchPlusRightHeader).toHaveText(regex);
    }

    async verifyResearchPlusSearchBox(expectedPlaceholder: string) {
        await expect(this.researchPlusSearchInput).toBeVisible();
        await expect(this.researchPlusSearchInput).toHaveAttribute('placeholder', expectedPlaceholder);
        await expect(this.researchPlusClearSearchBtn).toBeVisible();
    }

    async getSelectedResourcesCount(): Promise<number> {
        return await this.researchPlusRightItems.count();
    }

    async getAvailableResourcesCount(): Promise<number> {
        return await this.researchPlusLeftItems.count();
    }

    async removeFirstSelectedResource(): Promise<string> {
        const firstItem = this.researchPlusRightItems.first();
        const resourceName = (await firstItem.locator('.selected-pkg-font').innerText()).trim();
        const removeBtn = firstItem.locator('.package-de-select-icon');
        await removeBtn.click();
        await this.page.waitForTimeout(400);
        return resourceName;
    }

    async verifyResourceInLeftList(resourceName: string) {
        const item = this.researchPlusLeftItems.filter({ hasText: resourceName }).first();
        await expect(item).toBeVisible();
    }

    async verifyResourceInRightList(resourceName: string) {
        const item = this.researchPlusRightItems.filter({ hasText: resourceName }).first();
        await expect(item).toBeVisible();
    }

    async addAvailableResourceByName(resourceName: string) {
        const item = this.researchPlusLeftItems.filter({ hasText: resourceName }).first();
        await item.click();
        await this.page.waitForTimeout(400);
    }

    async addFirstAvailableResource(): Promise<string> {
        const firstItem = this.researchPlusLeftItems.first();
        const resourceName = (await firstItem.innerText()).trim();
        await firstItem.click();
        await this.page.waitForTimeout(400);
        return resourceName;
    }

    async searchAvailableResources(query: string) {
        await this.researchPlusSearchInput.click();
        await this.researchPlusSearchInput.fill(query);
        await this.page.waitForTimeout(300);
    }

    async clearAvailableResourcesSearch() {
        await this.researchPlusClearSearchBtn.click();
        await this.page.waitForTimeout(300);
    }

    async verifyAvailableResourcesEmpty() {
        await expect(this.researchPlusLeftItems).toHaveCount(0);
    }

    async verifyAvailableResourcesMatchQuery(query: string) {
        const count = await this.researchPlusLeftItems.count();
        expect(count).toBeGreaterThan(0);
        for (let i = 0; i < count; i++) {
            const text = await this.researchPlusLeftItems.nth(i).innerText();
            expect(text.toLowerCase()).toContain(query.toLowerCase());
        }
    }

    async clickResearchPlusSaveChanges() {
        await this.researchPlusSaveBtn.click();
        await this.confirmModal.waitFor({ state: 'visible', timeout: 5000 });
    }

    async verifyConfirmModal(expectedTitle: string, expectedPrompt: string) {
        await expect(this.confirmModalTitle).toHaveText(expectedTitle);
        await expect(this.confirmModalBody).toContainText(expectedPrompt);
    }

    async verifyConfirmModalButtons(saveBtnText: string, cancelBtnText: string) {
        await expect(this.confirmModalSaveBtn).toHaveText(saveBtnText);
        await expect(this.confirmModalCancelBtn).toHaveText(cancelBtnText);
    }

    async dismissConfirmModal() {
        await this.confirmModalCancelBtn.click();
        await expect(this.confirmModal).not.toBeVisible({ timeout: 5000 });
    }

    async confirmSaveInModal() {
        const responsePromise = this.page.waitForResponse(
            res => res.url().includes('saveBqlData') && res.status() === 200,
            { timeout: 15000 }
        );
        await this.confirmModalSaveBtn.click();
        await responsePromise;
    }

    // ==========================================
    // Common / Toast
    // ==========================================

    async verifyToastMessage(expectedToast: string) {
        const toast = this.page.locator(`text=${expectedToast}`).first();
        await expect(toast).toBeVisible({ timeout: 5000 });
    }
}
