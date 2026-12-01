import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from '../../BasePage';
import { AdminSidebar } from '../../../components/admin/AdminSidebar';

export class SectionsPage extends BasePage {
    readonly sidebar: AdminSidebar;

    // Header Elements
    readonly breadcrumb: Locator;
    readonly pageTitle: Locator;
    readonly pageTitleIcon: Locator;
    readonly createSectionHeaderBtn: Locator;

    // Guidance Callout & Instructions
    readonly guidanceContainer: Locator;
    readonly guidanceMainText: Locator;
    readonly guidanceInfoIcon: Locator;
    readonly guidanceListItems: Locator;
    readonly reorderTip: Locator;

    // Capacity Counter
    readonly capacityCounter: Locator;

    // Section Cards Grid
    readonly sectionCards: Locator;
    readonly activeSectionCards: Locator;
    readonly sectionNameInputs: Locator;
    readonly sectionThumbnails: Locator;
    readonly editSectionButtons: Locator;
    readonly deleteSectionButtons: Locator;

    // Bottom "Create your own section" Card
    readonly lastCreateCard: Locator;
    readonly createCardTitle: Locator;
    readonly createCardBtn: Locator;

    // Create Section Modal
    readonly createModal: Locator;
    readonly createModalHeaderIcon: Locator;
    readonly createModalTitle: Locator;
    readonly createModalCloseBtn: Locator;
    readonly createModalForm: Locator;
    readonly createModalSectionNameInput: Locator;
    readonly createModalSectionNameLabel: Locator;
    readonly createModalPrimaryFieldSelect: Locator;
    readonly createModalPrimaryFieldLabel: Locator;
    readonly createModalSectionDescTextarea: Locator;
    readonly createModalSectionDescLabel: Locator;
    readonly createModalSubmitBtn: Locator;
    readonly createModalCancelBtn: Locator;
    readonly createModalSectionNameError: Locator;
    readonly duplicateAlertModal: Locator;
    readonly duplicateAlertMessage: Locator;
    readonly duplicateAlertOkBtn: Locator;

    // Delete Confirmation Modal
    readonly deleteModal: Locator;
    readonly deleteModalTitle: Locator;
    readonly deleteModalPrompt: Locator;
    readonly deleteModalConfirmBtn: Locator;
    readonly deleteModalCancelBtn: Locator;
    readonly deleteModalCloseBtn: Locator;

    // Inline Rename Controls
    readonly firstCardCheckBtn: Locator;
    readonly firstCardCrossBtn: Locator;
    readonly firstCardErrorMsg: Locator;

    // Rename Confirmation Modal
    readonly renameConfirmModal: Locator;
    readonly renameConfirmTitle: Locator;
    readonly renameConfirmPrompt: Locator;
    readonly renameConfirmYesBtn: Locator;
    readonly renameConfirmCancelBtn: Locator;
    readonly renameConfirmCloseBtn: Locator;

    constructor(page: Page) {
        super(page);
        this.sidebar = new AdminSidebar(page);

        // Header Elements
        this.breadcrumb = page.locator('.menu-label-breadcrumb');
        this.pageTitle = page.locator('.menu-label-name');
        this.pageTitleIcon = page.locator('.menu-label-icon svg');
        this.createSectionHeaderBtn = page.locator('button[title="Create section"]').first();

        // Guidance Callout
        this.guidanceContainer = page.locator('.db-table-wrapper').first();
        this.guidanceMainText = this.guidanceContainer.locator('> div > div').first();
        this.guidanceInfoIcon = this.guidanceContainer.locator('.oca-info-icon img');
        this.guidanceListItems = this.guidanceContainer.locator('.oca-ul-li-list');
        this.reorderTip = this.guidanceContainer.locator('.info-note');

        // Cards & Capacity Counter
        this.sectionCards = page.locator('.section-card');
        this.activeSectionCards = page.locator('.section-card').filter({ has: page.locator('input[name="sectionName"]') });
        this.sectionNameInputs = page.locator('input[name="sectionName"]');
        this.sectionThumbnails = page.locator('.section-card .section-img-wrapper img');
        this.editSectionButtons = page.locator('button[title="Edit section"]');
        this.deleteSectionButtons = page.locator('button[title="Delete section"]');

        // Bottom CTA Card
        this.lastCreateCard = page.locator('.section-card').last();
        this.createCardTitle = this.lastCreateCard.locator('.card-title');
        this.createCardBtn = this.lastCreateCard.locator('button').filter({ hasText: 'Create' });
        this.capacityCounter = this.lastCreateCard.getByText(/^\d+\/500$/);

        // Create Section Modal
        this.createModal = page.locator('.modal.show').filter({ has: page.locator('.custom-modal-header', { hasText: 'Create section' }) });
        this.createModalHeaderIcon = this.createModal.locator('.custom-modal-header .icon img');
        this.createModalTitle = this.createModal.locator('.custom-modal-header .title');
        this.createModalCloseBtn = this.createModal.locator('button.custom-modal-close');
        this.createModalForm = this.createModal.locator('form#createSectionForm');
        this.createModalSectionNameInput = this.createModal.locator('input[name="sectionName"]');
        this.createModalSectionNameLabel = this.createModal.locator('.form-floating label').filter({ hasText: 'Section Name' });
        this.createModalPrimaryFieldSelect = this.createModal.locator('select[name="primaryField"]');
        this.createModalPrimaryFieldLabel = this.createModal.locator('.form-floating label').filter({ hasText: 'Primary Field' });
        this.createModalSectionDescTextarea = this.createModal.locator('textarea[name="sectionDesc"]');
        this.createModalSectionDescLabel = this.createModal.locator('label[for="sectionDesc"]');
        this.createModalSubmitBtn = this.createModal.locator('button.btn-primary').filter({ hasText: 'Create' });
        this.createModalCancelBtn = this.createModal.locator('button.btn-outline-danger').filter({ hasText: 'Cancel' });
        this.createModalSectionNameError = this.createModal.locator('.profile-form-errortxt, .text-danger, .invalid-feedback');

        // Duplicate Alert
        this.duplicateAlertModal = page.locator('.modal.show, .swal2-popup, .toast').filter({ hasText: /already exist/i });
        this.duplicateAlertMessage = this.duplicateAlertModal.locator('.modal-body, .swal2-html-container, .toast-message, p, span, div').filter({ hasText: /already exist/i }).first();
        this.duplicateAlertOkBtn = this.duplicateAlertModal.locator('button.swal2-confirm, button:has-text("OK"), button:has-text("Ok"), button:has-text("Close")');

        // Delete Confirmation Modal
        this.deleteModal = page.locator('.modal.show').filter({ has: page.locator('.custom-modal-header', { hasText: 'Alert!' }) });
        this.deleteModalTitle = this.deleteModal.locator('.custom-modal-header .title');
        this.deleteModalPrompt = this.deleteModal.locator('.modal-body');
        this.deleteModalConfirmBtn = this.deleteModal.locator('button.btn-danger').filter({ hasText: 'Yes, Delete' });
        this.deleteModalCancelBtn = this.deleteModal.locator('button.btn-outline-danger').filter({ hasText: 'Cancel' });
        this.deleteModalCloseBtn = this.deleteModal.locator('button.custom-modal-close');

        // Inline Rename Controls
        this.firstCardCheckBtn = this.activeSectionCards.first().locator('button.sectionname-action-btn.btn-success');
        this.firstCardCrossBtn = this.activeSectionCards.first().locator('button.sectionname-action-btn.btn-outline-danger');
        this.firstCardErrorMsg = this.activeSectionCards.first().locator('.profile-form-errortxt, .text-danger');

        // Rename Confirmation Modal
        this.renameConfirmModal = page.locator('.modal.show').filter({ has: page.locator('.custom-modal-header h4', { hasText: 'Confirmation!' }) });
        this.renameConfirmTitle = this.renameConfirmModal.locator('.custom-modal-header h4');
        this.renameConfirmPrompt = this.renameConfirmModal.locator('.modal-body .container-fluid');
        this.renameConfirmYesBtn = this.renameConfirmModal.locator('.modal-footer button.btn-primary');
        this.renameConfirmCancelBtn = this.renameConfirmModal.locator('.modal-footer button.btn-outline-danger');
        this.renameConfirmCloseBtn = this.renameConfirmModal.locator('button.custom-modal-close');
    }

    // ==========================================
    // Navigation & Modal Dismissal
    // ==========================================

    /**
     * Navigates to the Dashboard first to ensure the latest SPA state is fetched,
     * then uses the sidebar navigation to transition to the Sections page.
     */
    async navigate() {
        const dashboardUrl = `${process.env.ADMIN_TEST_URL}/librarian/v2/elibrarySetup/dashboard`;
        await this.page.goto(dashboardUrl);
        await this.page.waitForLoadState('domcontentloaded');
        await this.sidebar.navigateToSections();
        await expect(this.pageTitle).toBeVisible({ timeout: 15000 });
        await expect(this.activeSectionCards.first()).toBeVisible({ timeout: 15000 }).catch(() => {});
    }

    async navigateToDashboard() {
        const dashboardUrl = `${process.env.ADMIN_TEST_URL}/librarian/v2/elibrarySetup/dashboard`;
        await this.page.goto(dashboardUrl);
        await this.page.waitForLoadState('domcontentloaded');
    }

    async navigateViaSidebar() {
        await this.sidebar.navigateToSections();
        await expect(this.page).toHaveURL(/.*\/content\/sections.*/, { timeout: 10000 });
        await expect(this.pageTitle).toBeVisible({ timeout: 10000 });
    }

    async dismissAnyModals() {
        await this.dismissInlineEditIfActive();
        const openModal = this.page.locator('.modal.show').first();
        if (await openModal.isVisible().catch(() => false)) {
            const cancelBtn = openModal.locator('button:has-text("Cancel"), button.custom-modal-close, button.btn-outline-danger').first();
            if (await cancelBtn.isVisible().catch(() => false)) {
                await cancelBtn.click({ timeout: 3000 }).catch(() => {});
            }
            await this.page.keyboard.press('Escape').catch(() => {});
            await expect(this.page.locator('.modal.show')).toHaveCount(0, { timeout: 10000 }).catch(() => {});
            await expect(this.page.locator('.modal-backdrop')).toHaveCount(0, { timeout: 5000 }).catch(() => {});
        }
    }

    // ==========================================
    // Suite 1: Navigation & Header Verifications
    // ==========================================

    async verifyBreadcrumb(expectedText: string) {
        await expect(this.breadcrumb).toBeVisible();
        const text = await this.breadcrumb.innerText();
        expect(text.replace(/\s+/g, ' ').trim()).toBe(expectedText.replace(/\s+/g, ' ').trim());
    }

    async verifyPageTitle(expectedText: string) {
        await expect(this.pageTitle).toBeVisible();
        const text = await this.pageTitle.innerText();
        expect(text.replace(/\s+/g, ' ').trim()).toBe(expectedText.replace(/\s+/g, ' ').trim());
        await expect(this.pageTitleIcon).toBeVisible();
    }

    async verifyCreateSectionHeaderButton(expectedTitle: string) {
        await expect(this.createSectionHeaderBtn).toBeVisible();
        await expect(this.createSectionHeaderBtn).toBeEnabled();
        await expect(this.createSectionHeaderBtn).toHaveAttribute('title', expectedTitle);
        await expect(this.createSectionHeaderBtn).toHaveClass(/btn-success/);
    }

    // ==========================================
    // Suite 2: Guidance Callout & Counter Verifications
    // ==========================================

    async verifyGuidanceCallout(guidanceData: {
        mainInstruction: string;
        curriculaSupport: string;
        beyondText: string;
        searchAndAdd: string;
        institutionalRepository: string;
        secureContent: string;
    }) {
        await expect(this.guidanceContainer).toBeVisible();
        await expect(this.guidanceInfoIcon).toBeVisible();

        const mainText = (await this.guidanceMainText.innerText()).replace(/\s+/g, ' ').trim();
        expect(mainText).toContain(guidanceData.mainInstruction.replace(/\s+/g, ' ').trim());

        const itemsCount = await this.guidanceListItems.count();
        expect(itemsCount).toBe(5);

        const listTexts: string[] = [];
        for (let i = 0; i < itemsCount; i++) {
            listTexts.push((await this.guidanceListItems.nth(i).innerText()).replace(/\s+/g, ' ').trim());
        }

        expect(listTexts[0]).toBe(guidanceData.curriculaSupport.replace(/\s+/g, ' ').trim());
        expect(listTexts[1]).toBe(guidanceData.beyondText.replace(/\s+/g, ' ').trim());
        expect(listTexts[2]).toBe(guidanceData.searchAndAdd.replace(/\s+/g, ' ').trim());
        expect(listTexts[3]).toBe(guidanceData.institutionalRepository.replace(/\s+/g, ' ').trim());
        expect(listTexts[4]).toContain(guidanceData.secureContent.replace(/\s+/g, ' ').trim().slice(0, 50));
    }

    async verifyReorderTip(expectedTip: string) {
        await expect(this.reorderTip).toBeVisible();
        const tipText = (await this.reorderTip.innerText()).replace(/\s+/g, ' ').trim();
        expect(tipText).toContain(expectedTip.replace(/\s+/g, ' ').trim());
    }

    async verifyCapacityCounter(counterPattern: string) {
        await this.capacityCounter.scrollIntoViewIfNeeded();
        await expect(this.capacityCounter).toBeVisible();
        const counterText = (await this.capacityCounter.innerText()).trim();
        const regex = new RegExp(counterPattern);
        expect(regex.test(counterText)).toBe(true);
    }

    // ==========================================
    // Suite 3: Section Cards Grid & Inline Controls
    // ==========================================

    async verifyActiveCardsGrid(expectedCount: number) {
        await expect(this.activeSectionCards.first()).toBeVisible({ timeout: 15000 });
        const count = await this.activeSectionCards.count();
        expect(count).toBe(expectedCount);
    }

    async verifySectionNameInputsPrefilled() {
        await expect(this.sectionNameInputs.first()).toBeVisible({ timeout: 15000 });
        const count = await this.sectionNameInputs.count();
        expect(count).toBeGreaterThan(0);
        for (let i = 0; i < count; i++) {
            const input = this.sectionNameInputs.nth(i);
            await expect(input).toBeVisible();
            await expect(input).toBeEnabled();
            const val = await input.inputValue();
            expect(val.trim().length).toBeGreaterThan(0);
        }
    }

    async verifySectionNameInputsMaxLength(expectedMaxLength: number) {
        await expect(this.sectionNameInputs.first()).toBeVisible({ timeout: 15000 });
        const count = await this.sectionNameInputs.count();
        expect(count).toBeGreaterThan(0);
        for (let i = 0; i < count; i++) {
            const input = this.sectionNameInputs.nth(i);
            await expect(input).toHaveAttribute('maxlength', String(expectedMaxLength));
        }
    }

    async verifyThumbnailImages(expectedAlt: string) {
        await expect(this.sectionThumbnails.first()).toBeVisible({ timeout: 15000 });
        const count = await this.sectionThumbnails.count();
        expect(count).toBeGreaterThan(0);
        for (let i = 0; i < count; i++) {
            const img = this.sectionThumbnails.nth(i);
            await expect(img).toBeVisible();
            await expect(img).toHaveAttribute('alt', expectedAlt);
            const src = await img.getAttribute('src');
            expect(src).toBeTruthy();
        }
    }

    async verifyActionButtons(expectedEditTitle: string, expectedEditText: string, expectedDeleteTitle: string) {
        await expect(this.editSectionButtons.first()).toBeVisible({ timeout: 15000 });
        await expect(this.deleteSectionButtons.first()).toBeVisible({ timeout: 15000 });
        const editCount = await this.editSectionButtons.count();
        const deleteCount = await this.deleteSectionButtons.count();
        expect(editCount).toBeGreaterThan(0);
        expect(deleteCount).toBe(editCount);

        for (let i = 0; i < editCount; i++) {
            const editBtn = this.editSectionButtons.nth(i);
            const deleteBtn = this.deleteSectionButtons.nth(i);

            await expect(editBtn).toBeVisible();
            await expect(editBtn).toHaveAttribute('title', expectedEditTitle);
            expect((await editBtn.innerText()).trim()).toBe(expectedEditText);

            await expect(deleteBtn).toBeVisible();
            await expect(deleteBtn).toHaveAttribute('title', expectedDeleteTitle);
        }
    }

    async verifyCreateYourOwnSectionCard(expectedTitle: string, expectedBtnText: string) {
        await this.lastCreateCard.scrollIntoViewIfNeeded();
        await expect(this.lastCreateCard).toBeVisible();
        await expect(this.createCardTitle).toBeVisible();
        expect((await this.createCardTitle.innerText()).trim()).toBe(expectedTitle);
        await expect(this.createCardBtn).toBeVisible();
        expect((await this.createCardBtn.innerText()).trim()).toBe(expectedBtnText);
        await expect(this.capacityCounter).toBeVisible();
    }

    // ==========================================
    // Suite 4 & 5: Create Section Modal & Validations
    // ==========================================

    async openCreateSectionModalViaHeader() {
        await this.createSectionHeaderBtn.click();
        await expect(this.createModal).toBeVisible({ timeout: 10000 });
    }

    async openCreateSectionModalViaCard() {
        await this.lastCreateCard.scrollIntoViewIfNeeded();
        await this.createCardBtn.click();
        await expect(this.createModal).toBeVisible({ timeout: 10000 });
    }

    async verifyCreateModalHeader(expectedTitle: string, expectedIconSrcPart: string) {
        await expect(this.createModal).toBeVisible();
        await expect(this.createModalTitle).toBeVisible();
        expect((await this.createModalTitle.innerText()).trim()).toBe(expectedTitle);
        await expect(this.createModalHeaderIcon).toBeVisible();
        const src = await this.createModalHeaderIcon.getAttribute('src');
        expect(src).toContain(expectedIconSrcPart);
        await expect(this.createModalCloseBtn).toBeVisible();
    }

    async verifyCreateModalFields(fieldsData: {
        sectionName: { label: string; name: string; maxLength: number };
        primaryField: { label: string; name: string; defaultOption: string; options: string[] };
        sectionDesc: { label: string; name: string; maxLength: number };
    }) {
        // Section Name
        await expect(this.createModalSectionNameInput).toBeVisible();
        await expect(this.createModalSectionNameInput).toBeEnabled();
        await expect(this.createModalSectionNameInput).toHaveAttribute('name', fieldsData.sectionName.name);
        await expect(this.createModalSectionNameInput).toHaveAttribute('maxlength', String(fieldsData.sectionName.maxLength));
        expect((await this.createModalSectionNameLabel.innerText()).trim()).toBe(fieldsData.sectionName.label);

        // Primary Field
        await expect(this.createModalPrimaryFieldSelect).toBeVisible();
        await expect(this.createModalPrimaryFieldSelect).toBeEnabled();
        await expect(this.createModalPrimaryFieldSelect).toHaveAttribute('name', fieldsData.primaryField.name);
        expect((await this.createModalPrimaryFieldLabel.innerText()).trim()).toBe(fieldsData.primaryField.label);

        const options = await this.createModalPrimaryFieldSelect.locator('option').allInnerTexts();
        const trimmedOptions = options.map(o => o.trim());
        expect(trimmedOptions[0]).toBe(fieldsData.primaryField.defaultOption);
        expect(trimmedOptions.length).toBe(fieldsData.primaryField.options.length + 1);
        for (const expectedOpt of fieldsData.primaryField.options) {
            expect(trimmedOptions).toContain(expectedOpt);
        }

        // Section Description
        await expect(this.createModalSectionDescTextarea).toBeVisible();
        await expect(this.createModalSectionDescTextarea).toBeEnabled();
        await expect(this.createModalSectionDescTextarea).toHaveAttribute('name', fieldsData.sectionDesc.name);
        await expect(this.createModalSectionDescTextarea).toHaveAttribute('maxlength', String(fieldsData.sectionDesc.maxLength));
        expect((await this.createModalSectionDescLabel.innerText()).trim()).toBe(fieldsData.sectionDesc.label);
    }

    async closeCreateModalViaCancel() {
        await expect(this.createModalCancelBtn).toBeVisible();
        await this.createModalCancelBtn.click();
        await expect(this.createModal).toHaveCount(0, { timeout: 10000 });
    }

    async closeCreateModalViaCloseIcon() {
        await expect(this.createModalCloseBtn).toBeVisible();
        await this.createModalCloseBtn.click();
        await expect(this.createModal).toHaveCount(0, { timeout: 10000 });
    }

    async submitCreateModal() {
        await expect(this.createModalSubmitBtn).toBeVisible();
        await this.createModalSubmitBtn.click();
    }

    async verifySectionNameRequiredError(expectedError: string) {
        await expect(this.createModalSectionNameError).toBeVisible({ timeout: 5000 });
        const errorText = (await this.createModalSectionNameError.innerText()).trim();
        expect(errorText).toBe(expectedError);
        await expect(this.createModalSectionNameInput).toHaveClass(/is-invalid/);
    }

    async verifySectionNameInputMaxLength(boundaryText: string, expectedMaxLength: number) {
        await this.createModalSectionNameInput.fill(boundaryText);
        const val = await this.createModalSectionNameInput.inputValue();
        expect(val.length).toBeLessThanOrEqual(expectedMaxLength);
        expect(val.length).toBe(expectedMaxLength);
    }

    async verifySectionDescTextareaMaxLength(boundaryText: string, expectedMaxLength: number) {
        await expect(this.createModalSectionDescTextarea).toHaveAttribute('maxlength', String(expectedMaxLength));
        await this.createModalSectionDescTextarea.fill(boundaryText.repeat(20));
        const val = await this.createModalSectionDescTextarea.inputValue();
        expect(val.length).toBeLessThanOrEqual(expectedMaxLength);
    }

    async fillSectionName(name: string) {
        await this.createModalSectionNameInput.fill(name);
    }

    async verifyDuplicateSectionError(expectedMessage: string) {
        await expect(this.createModalSectionNameError).toBeVisible({ timeout: 10000 });
        const errorText = (await this.createModalSectionNameError.innerText()).trim();
        expect(errorText.replace(/\.$/, '')).toBe(expectedMessage.replace(/\.$/, ''));
        await expect(this.createModalSectionNameInput).toHaveClass(/is-invalid/);
    }

    // ==========================================
    // Suite 6: Section Creation & Delete Confirmation Lifecycle
    // ==========================================

    async clickDeleteOnFirstSection() {
        await expect(this.deleteSectionButtons.first()).toBeVisible({ timeout: 10000 });
        await this.deleteSectionButtons.first().click();
        await expect(this.deleteModal).toBeVisible({ timeout: 10000 });
    }

    async verifyDeleteModalLayout(expectedTitle: string, expectedPrompt: string, expectedConfirmText: string, expectedCancelText: string) {
        await expect(this.deleteModal).toBeVisible();
        await expect(this.deleteModalTitle).toBeVisible();
        expect((await this.deleteModalTitle.innerText()).trim()).toBe(expectedTitle);

        const promptText = (await this.deleteModalPrompt.innerText()).replace(/\s+/g, ' ').trim();
        expect(promptText).toContain(expectedPrompt.replace(/\s+/g, ' ').trim());

        await expect(this.deleteModalConfirmBtn).toBeVisible();
        expect((await this.deleteModalConfirmBtn.innerText()).trim()).toBe(expectedConfirmText);

        await expect(this.deleteModalCancelBtn).toBeVisible();
        expect((await this.deleteModalCancelBtn.innerText()).trim()).toBe(expectedCancelText);

        await expect(this.deleteModalCloseBtn).toBeVisible();
    }

    async cancelDeleteModal() {
        await expect(this.deleteModalCancelBtn).toBeVisible();
        await this.deleteModalCancelBtn.click();
        await expect(this.deleteModal).toHaveCount(0, { timeout: 10000 });
    }

    async createNewSection(name: string, primaryField: string, description?: string) {
        await this.createSectionHeaderBtn.click();
        await expect(this.createModal).toBeVisible({ timeout: 10000 });

        await this.createModalSectionNameInput.fill(name);
        await this.createModalPrimaryFieldSelect.selectOption({ label: primaryField });

        if (description) {
            await this.createModalSectionDescTextarea.fill(description);
        }

        await this.createModalSubmitBtn.click();
        await expect(this.createModal).toHaveCount(0, { timeout: 15000 });

        // Wait for the new section card to appear in the grid
        const newCard = this.page.locator('.section-card').filter({ has: this.page.locator(`input[value="${name}"]`) });
        await expect(newCard).toBeVisible({ timeout: 15000 });
    }

    async verifySectionCardExists(name: string) {
        const targetCard = this.page.locator('.section-card').filter({ has: this.page.locator(`input[value="${name}"]`) });
        await expect(targetCard).toBeVisible({ timeout: 10000 });
    }

    async ensureSectionExists(name: string, primaryField: string, description?: string) {
        const targetCard = this.page.locator('.section-card').filter({ has: this.page.locator(`input[value="${name}"]`) });
        const exists = await targetCard.isVisible().catch(() => false);
        if (!exists) {
            await this.createNewSection(name, primaryField, description);
        }
    }

    async deleteSectionByName(name: string) {
        const targetCard = this.page.locator('.section-card').filter({ has: this.page.locator(`input[value="${name}"]`) });
        await expect(targetCard).toBeVisible({ timeout: 15000 });
        const deleteBtn = targetCard.locator('button[title="Delete section"]');
        await deleteBtn.click();

        await expect(this.deleteModal).toBeVisible({ timeout: 10000 });
        
        await Promise.all([
            this.page.waitForResponse(resp => resp.url().includes('/ws/deleteSection') && resp.status() === 200, { timeout: 45000 }).catch(() => null),
            this.deleteModalConfirmBtn.click(),
        ]);

        await expect(this.deleteModal).toHaveCount(0, { timeout: 30000 });

        // Verify card is removed from DOM
        await expect(targetCard).toHaveCount(0, { timeout: 30000 });
    }

    async verifySectionCardNotExists(name: string) {
        const targetCard = this.page.locator('.section-card').filter({ has: this.page.locator(`input[value="${name}"]`) });
        await expect(targetCard).toHaveCount(0);
    }

    async cleanupAnyLeftoverSections(prefix: string) {
        const leftoverCards = this.page.locator('.section-card').filter({ has: this.page.locator(`input[value^="${prefix}"]`) });
        const count = await leftoverCards.count();
        for (let i = count - 1; i >= 0; i--) {
            const card = leftoverCards.nth(i);
            if (await card.isVisible().catch(() => false)) {
                const deleteBtn = card.locator('button[title="Delete section"]');
                await deleteBtn.click().catch(() => {});
                if (await this.deleteModal.isVisible({ timeout: 5000 }).catch(() => false)) {
                    await Promise.all([
                        this.page.waitForResponse(resp => resp.url().includes('/ws/deleteSection'), { timeout: 45000 }).catch(() => null),
                        this.deleteModalConfirmBtn.click().catch(() => {}),
                    ]);
                    await expect(this.deleteModal).toHaveCount(0, { timeout: 30000 }).catch(() => {});
                }
            }
        }
    }

    // ==========================================
    // Suite 7: Inline Section Rename & Confirmation
    // ==========================================

    async focusFirstSectionNameInput() {
        const firstInput = this.sectionNameInputs.first();
        await expect(firstInput).toBeVisible({ timeout: 10000 });
        await firstInput.click();
        await expect(this.firstCardCheckBtn).toBeVisible({ timeout: 5000 });
        await expect(this.firstCardCrossBtn).toBeVisible({ timeout: 5000 });
    }

    async verifyInlineActionButtonsVisible() {
        await expect(this.firstCardCheckBtn).toBeVisible();
        await expect(this.firstCardCrossBtn).toBeVisible();
    }

    async verifyInlineActionButtonsHidden() {
        await expect(this.firstCardCheckBtn).toHaveCount(0);
        await expect(this.firstCardCrossBtn).toHaveCount(0);
    }

    async modifyFirstSectionName(newName: string) {
        const firstInput = this.sectionNameInputs.first();
        await firstInput.fill(newName);
    }

    async clickInlineCrossButton() {
        await expect(this.firstCardCrossBtn).toBeVisible();
        await this.firstCardCrossBtn.click();
        await this.verifyInlineActionButtonsHidden();
    }

    async clickInlineCheckButton() {
        await expect(this.firstCardCheckBtn).toBeVisible();
        await this.firstCardCheckBtn.click();
    }

    async verifyFirstSectionNameValue(expectedValue: string) {
        const firstInput = this.sectionNameInputs.first();
        expect(await firstInput.inputValue()).toBe(expectedValue);
    }

    async getFirstSectionName(): Promise<string> {
        const firstInput = this.sectionNameInputs.first();
        return await firstInput.inputValue();
    }

    async getSecondSectionName(): Promise<string> {
        const secondInput = this.sectionNameInputs.nth(1);
        return await secondInput.inputValue();
    }

    async verifyInlineErrorMessage(expectedError: string) {
        await expect(this.firstCardErrorMsg).toBeVisible({ timeout: 5000 });
        const text = (await this.firstCardErrorMsg.innerText()).trim();
        expect(text).toBe(expectedError);
    }

    async verifyRenameConfirmationModalLayout(expectedTitle: string, expectedPrompt: string, expectedYesBtn: string, expectedCancelBtn: string) {
        await expect(this.renameConfirmModal).toBeVisible({ timeout: 10000 });
        await expect(this.renameConfirmTitle).toBeVisible();
        expect((await this.renameConfirmTitle.innerText()).trim()).toBe(expectedTitle);

        const promptText = (await this.renameConfirmPrompt.innerText()).replace(/\s+/g, ' ').trim();
        expect(promptText).toBe(expectedPrompt.replace(/\s+/g, ' ').trim());

        await expect(this.renameConfirmYesBtn).toBeVisible();
        expect((await this.renameConfirmYesBtn.innerText()).trim()).toBe(expectedYesBtn);

        await expect(this.renameConfirmCancelBtn).toBeVisible();
        expect((await this.renameConfirmCancelBtn.innerText()).trim()).toBe(expectedCancelBtn);

        await expect(this.renameConfirmCloseBtn).toBeVisible();
    }

    async cancelRenameConfirmationModal() {
        await expect(this.renameConfirmCancelBtn).toBeVisible();
        await this.renameConfirmCancelBtn.click();
        await expect(this.renameConfirmModal).toHaveCount(0, { timeout: 5000 });
    }

    async closeRenameConfirmationModalViaCloseBtn() {
        await expect(this.renameConfirmCloseBtn).toBeVisible();
        await this.renameConfirmCloseBtn.click();
        await expect(this.renameConfirmModal).toHaveCount(0, { timeout: 5000 });
    }

    async dismissInlineEditIfActive() {
        if (await this.firstCardCrossBtn.isVisible().catch(() => false)) {
            await this.firstCardCrossBtn.click().catch(() => {});
        }
    }
}
