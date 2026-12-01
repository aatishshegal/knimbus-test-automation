import { Page, Locator, expect } from '@playwright/test';
import { AdminBasePage } from '../AdminBasePage';
import { SectionsPage } from './SectionsPage';

export class SectionDetailPage extends AdminBasePage {
    readonly sectionsPage: SectionsPage;

    // Header & Navigation
    readonly backBtn: Locator;
    readonly breadcrumb: Locator;
    readonly pageTitle: Locator;

    // Accordions
    readonly basicDetailsAccordion: Locator;
    readonly basicDetailsHeaderBtn: Locator;
    readonly basicDetailsCollapse: Locator;
    readonly basicDetailsSubtitle: Locator;

    readonly sectionAccessAccordion: Locator;
    readonly sectionAccessHeaderBtn: Locator;
    readonly sectionAccessCollapse: Locator;
    readonly sectionAccessSubtitle: Locator;

    readonly sectionContentAccordion: Locator;
    readonly sectionContentHeaderBtn: Locator;
    readonly sectionContentSubtitle: Locator;

    // Basic Details Form Fields
    readonly thumbnailPreview: Locator;
    readonly editThumbnailBtn: Locator;
    readonly sectionNameInput: Locator;
    readonly primaryFieldSelect: Locator;
    readonly sectionDescTextarea: Locator;
    readonly saveChangesBtn: Locator;
    readonly sectionNameError: Locator;

    // Edit Thumbnail Modal
    readonly thumbnailModal: Locator;
    readonly thumbnailModalTitle: Locator;
    readonly thumbnailModalCloseBtn: Locator;
    readonly thumbnailModalPreviewImg: Locator;
    readonly thumbnailModalFormatGuidance: Locator;
    readonly thumbnailModalFilename: Locator;
    readonly thumbnailModalBrowseLabel: Locator;
    readonly thumbnailModalFileInput: Locator;
    readonly thumbnailModalUploadBtn: Locator;
    readonly thumbnailModalCancelBtn: Locator;
    readonly thumbnailModalErrorMsg: Locator;
    readonly thumbnailUploadSuccessToast: Locator;

    // Section Access Controls
    readonly accessTypeSelect: Locator;
    readonly sectionAccessWrapper: Locator;
    readonly contentGroupsHeading: Locator;
    readonly createGroupBtn: Locator;
    readonly groupPills: Locator;
    readonly activatedGroupPills: Locator;
    readonly saveAccessChangesBtn: Locator;
    readonly clearAllBtn: Locator;

    // Unrestricted Alert Modal
    readonly unrestrictedAlertModal: Locator;
    readonly unrestrictedAlertTitle: Locator;
    readonly unrestrictedAlertBody: Locator;
    readonly unrestrictedAlertYesBtn: Locator;
    readonly unrestrictedAlertCancelBtn: Locator;
    readonly unrestrictedAlertCloseBtn: Locator;

    // Create Group Modal
    readonly createGroupModal: Locator;
    readonly createGroupModalTitle: Locator;
    readonly createGroupModalCloseBtn: Locator;
    readonly groupNameInput: Locator;
    readonly groupDescTextarea: Locator;
    readonly createGroupSaveBtn: Locator;
    readonly createGroupCancelBtn: Locator;
    readonly groupNameError: Locator;
    readonly duplicateGroupAlertModal: Locator;
    readonly duplicateGroupAlertOkBtn: Locator;

    constructor(page: Page) {
        super(page);
        this.sectionsPage = new SectionsPage(page);

        // Header & Navigation
        this.breadcrumb = page.locator('.menu-label-breadcrumb');
        this.pageTitle = page.locator('.menu-label-name');
        this.backBtn = page.locator('.backIcon[title="Go to sections"], .backIcon');

        // Accordions
        this.basicDetailsAccordion = page.locator('.accordion-item').filter({ hasText: /Basic details/i });
        this.basicDetailsHeaderBtn = this.basicDetailsAccordion.locator('.accordion-button');
        this.basicDetailsCollapse = this.basicDetailsAccordion.locator('.accordion-collapse');
        this.basicDetailsSubtitle = this.basicDetailsAccordion.locator('.custom-accordion-sub-heading');

        this.sectionAccessAccordion = page.locator('.accordion-item').filter({ hasText: /Section access/i });
        this.sectionAccessHeaderBtn = this.sectionAccessAccordion.locator('.accordion-button');
        this.sectionAccessCollapse = this.sectionAccessAccordion.locator('.accordion-collapse');
        this.sectionAccessSubtitle = this.sectionAccessAccordion.locator('.custom-accordion-sub-heading');

        this.sectionContentAccordion = page.locator('.accordion-item').filter({ hasText: /Section content/i });
        this.sectionContentHeaderBtn = this.sectionContentAccordion.locator('.accordion-button');
        this.sectionContentSubtitle = this.sectionContentAccordion.locator('.custom-accordion-sub-heading');

        // Basic Details Form Controls
        this.thumbnailPreview = this.basicDetailsAccordion.locator('img').first();
        this.editThumbnailBtn = this.basicDetailsAccordion.locator('button').filter({ hasText: 'Edit thumbnail' });
        this.sectionNameInput = this.basicDetailsAccordion.locator('input[name="sectionName"]');
        this.primaryFieldSelect = this.basicDetailsAccordion.locator('select[name="primaryField"]');
        this.sectionDescTextarea = this.basicDetailsAccordion.locator('textarea[name="sectionDesc"]');
        this.saveChangesBtn = this.basicDetailsAccordion.locator('button[type="submit"], button:has-text("Save changes")').first();
        this.sectionNameError = this.basicDetailsAccordion.locator('.profile-form-errortxt, .text-danger, .invalid-feedback');

        // Edit Thumbnail Modal
        this.thumbnailModal = page.locator('.modal.show').filter({ has: page.locator('.custom-modal-header', { hasText: 'Edit thumbnail' }) });
        this.thumbnailModalTitle = this.thumbnailModal.locator('.custom-modal-header .title');
        this.thumbnailModalCloseBtn = this.thumbnailModal.locator('button.custom-modal-close');
        this.thumbnailModalPreviewImg = this.thumbnailModal.locator('img.preview-image');
        this.thumbnailModalFormatGuidance = this.thumbnailModal.locator('.format-info').filter({ hasText: /JPG, JPEG, PNG/i });
        this.thumbnailModalFilename = this.thumbnailModal.locator('.format-info.fst-italic');
        this.thumbnailModalBrowseLabel = this.thumbnailModal.locator('label.browse-button');
        this.thumbnailModalFileInput = this.thumbnailModal.locator('input[type="file"]#userFile');
        this.thumbnailModalUploadBtn = this.thumbnailModal.locator('.modal-footer button.btn-primary');
        this.thumbnailModalCancelBtn = this.thumbnailModal.locator('.modal-footer button.btn-outline-danger');
        this.thumbnailModalErrorMsg = this.thumbnailModal.locator('.text-danger.text-center');
        this.thumbnailUploadSuccessToast = page.locator('.toast, .swal2-popup').filter({ hasText: /Section Logo updated successfully/i });

        // Section Access Controls
        this.accessTypeSelect = this.sectionAccessAccordion.locator('select#Section\\ access, select.form-select').first();
        this.sectionAccessWrapper = this.sectionAccessAccordion.locator('.section-access-wrapper');
        this.contentGroupsHeading = this.sectionAccessAccordion.locator('h6.ft-15');
        this.createGroupBtn = this.sectionAccessAccordion.locator('button:has-text("Create group")');
        this.groupPills = this.sectionAccessAccordion.locator('.section-groups-pill');
        this.activatedGroupPills = this.sectionAccessAccordion.locator('.section-groups-pill-activated');
        this.saveAccessChangesBtn = this.sectionAccessAccordion.locator('button:has-text("Save changes")').first();
        this.clearAllBtn = this.sectionAccessAccordion.locator('button:has-text("Clear all")');

        // Unrestricted Alert Modal
        this.unrestrictedAlertModal = page.locator('.modal.show').filter({ has: page.locator('.custom-modal-header', { hasText: 'Alert' }) });
        this.unrestrictedAlertTitle = this.unrestrictedAlertModal.locator('.custom-modal-header .title, .modal-title, h5').first();
        this.unrestrictedAlertBody = this.unrestrictedAlertModal.locator('.modal-body');
        this.unrestrictedAlertYesBtn = this.unrestrictedAlertModal.locator('.modal-footer button.btn-primary, button:has-text("Yes")').first();
        this.unrestrictedAlertCancelBtn = this.unrestrictedAlertModal.locator('.modal-footer button.btn-outline-danger, button:has-text("Cancel")').first();
        this.unrestrictedAlertCloseBtn = this.unrestrictedAlertModal.locator('button.custom-modal-close');

        // Create Group Modal
        this.createGroupModal = page.locator('.modal.show').filter({ has: page.locator('.custom-modal-header', { hasText: 'Create group' }) });
        this.createGroupModalTitle = this.createGroupModal.locator('.custom-modal-header .title');
        this.createGroupModalCloseBtn = this.createGroupModal.locator('button.custom-modal-close');
        this.groupNameInput = this.createGroupModal.locator('input[name="groupName"]#group-name, input[name="groupName"]');
        this.groupDescTextarea = this.createGroupModal.locator('textarea[name="description"]#group-description, textarea[name="description"]');
        this.createGroupSaveBtn = this.createGroupModal.locator('button[type="submit"][form="createGroupForm"], button:has-text("Save")').first();
        this.createGroupCancelBtn = this.createGroupModal.locator('.modal-footer button.btn-outline-danger, button:has-text("Cancel")').first();
        this.groupNameError = this.createGroupModal.locator('.profile-form-errortxt, .text-danger, .invalid-feedback');
        this.duplicateGroupAlertModal = page.locator('.modal.show').filter({ hasText: /Group name already exists/i });
        this.duplicateGroupAlertOkBtn = this.duplicateGroupAlertModal.locator('button:has-text("OK")');
    }

    // ==========================================
    // Navigation & Accordion Control
    // ==========================================

    async navigateToFirstSectionDetail() {
        await this.sectionsPage.navigate();
        const firstCard = this.sectionsPage.activeSectionCards.first();
        await expect(firstCard).toBeVisible({ timeout: 10000 });
        const editBtn = firstCard.locator('button[title="Edit section"], button:has-text("Edit")').first();
        await editBtn.click();
        await expect(this.page).toHaveURL(/.*\/content\/sectionDetail\?sectionId=.*/, { timeout: 15000 });
        await expect(this.breadcrumb).toBeVisible({ timeout: 10000 });
    }

    async clickBackNavigationButton() {
        await expect(this.backBtn).toBeVisible({ timeout: 5000 });
        await this.backBtn.click();
        await expect(this.page).toHaveURL(/.*\/content\/sections.*/, { timeout: 10000 });
    }

    async expandBasicDetailsAccordion() {
        const isCollapsed = await this.basicDetailsHeaderBtn.getAttribute('class').then(cls => cls?.includes('collapsed'));
        if (isCollapsed) {
            await this.basicDetailsHeaderBtn.click();
            await expect(this.basicDetailsCollapse).toHaveClass(/show/, { timeout: 5000 });
        }
    }

    async collapseBasicDetailsAccordion() {
        const isCollapsed = await this.basicDetailsHeaderBtn.getAttribute('class').then(cls => cls?.includes('collapsed'));
        if (!isCollapsed) {
            await this.basicDetailsHeaderBtn.click();
            await expect(this.basicDetailsCollapse).not.toHaveClass(/show/, { timeout: 5000 });
        }
    }

    async verifyAccordionState(isExpanded: boolean) {
        if (isExpanded) {
            await expect(this.basicDetailsCollapse).toHaveClass(/show/);
        } else {
            await expect(this.basicDetailsCollapse).not.toHaveClass(/show/);
        }
    }

    // ==========================================
    // Header Verifications
    // ==========================================

    async verifyBreadcrumb(expectedText: string) {
        await expect(this.breadcrumb).toBeVisible();
        const text = await this.breadcrumb.innerText();
        expect(text.replace(/\s+/g, ' ').trim()).toBe(expectedText.replace(/\s+/g, ' ').trim());
    }

    async verifyPageTitleNotEmpty() {
        await expect(this.pageTitle).toBeVisible();
        const title = (await this.pageTitle.innerText()).trim();
        expect(title.length).toBeGreaterThan(0);
    }

    // ==========================================
    // Basic Details Form Verifications
    // ==========================================

    async verifyBasicDetailsFieldsVisible() {
        await expect(this.sectionNameInput).toBeVisible();
        await expect(this.primaryFieldSelect).toBeVisible();
        await expect(this.sectionDescTextarea).toBeVisible();
        await expect(this.saveChangesBtn).toBeVisible();
        await expect(this.editThumbnailBtn).toBeVisible();
        await expect(this.thumbnailPreview).toBeVisible();
    }

    async verifyPrimaryFieldOptions(expectedOptions: string[]) {
        const options = await this.primaryFieldSelect.locator('option').evaluateAll(opts =>
            opts.map(o => o.textContent?.trim()).filter(Boolean)
        );
        for (const opt of expectedOptions) {
            expect(options).toContain(opt);
        }
    }

    async verifySectionNameInputMaxLength(boundaryText: string, expectedMaxLength: number) {
        await this.sectionNameInput.fill(boundaryText);
        const val = await this.sectionNameInput.inputValue();
        expect(val.length).toBeLessThanOrEqual(expectedMaxLength);
        expect(val.length).toBe(expectedMaxLength);
    }

    async verifySectionDescTextareaMaxLength(boundaryText: string, expectedMaxLength: number) {
        await expect(this.sectionDescTextarea).toHaveAttribute('maxlength', String(expectedMaxLength));
        await this.sectionDescTextarea.fill(boundaryText.repeat(20));
        const val = await this.sectionDescTextarea.inputValue();
        expect(val.length).toBeLessThanOrEqual(expectedMaxLength);
    }

    async fillSectionName(name: string) {
        await this.sectionNameInput.fill(name);
    }

    async getSectionNameValue(): Promise<string> {
        return await this.sectionNameInput.inputValue();
    }

    async clickSaveChanges() {
        await expect(this.saveChangesBtn).toBeVisible();
        await this.saveChangesBtn.click();
    }

    async verifySectionNameRequiredError(expectedError: string) {
        await expect(this.sectionNameError).toBeVisible({ timeout: 5000 });
        const text = (await this.sectionNameError.innerText()).trim();
        expect(text).toBe(expectedError);
    }

    async verifyDuplicateSectionError(expectedError: string) {
        await expect(this.sectionNameError).toBeVisible({ timeout: 5000 });
        const text = (await this.sectionNameError.innerText()).trim();
        expect(text.replace(/\.$/, '')).toBe(expectedError.replace(/\.$/, ''));
    }

    // ==========================================
    // Edit Thumbnail Modal
    // ==========================================

    async openThumbnailModal() {
        await expect(this.editThumbnailBtn).toBeVisible();
        await this.editThumbnailBtn.click();
        await expect(this.thumbnailModal).toBeVisible({ timeout: 5000 });
    }

    async verifyThumbnailModalLayout(expectedTitle: string, expectedGuidance: string, expectedBrowseText: string, expectedUploadText: string, expectedCancelText: string) {
        await expect(this.thumbnailModal).toBeVisible();
        await expect(this.thumbnailModalTitle).toBeVisible();
        expect((await this.thumbnailModalTitle.innerText()).trim()).toBe(expectedTitle);

        await expect(this.thumbnailModalPreviewImg).toBeVisible();
        await expect(this.thumbnailModalFormatGuidance).toBeVisible();
        expect((await this.thumbnailModalFormatGuidance.innerText()).trim()).toContain(expectedGuidance);

        await expect(this.thumbnailModalBrowseLabel).toBeVisible();
        expect((await this.thumbnailModalBrowseLabel.innerText()).trim()).toBe(expectedBrowseText);

        await expect(this.thumbnailModalUploadBtn).toBeVisible();
        expect((await this.thumbnailModalUploadBtn.innerText()).trim()).toBe(expectedUploadText);

        await expect(this.thumbnailModalCancelBtn).toBeVisible();
        expect((await this.thumbnailModalCancelBtn.innerText()).trim()).toBe(expectedCancelText);

        await expect(this.thumbnailModalCloseBtn).toBeVisible();
    }

    async verifyThumbnailAcceptedFormats(expectedExtensions: string) {
        await expect(this.thumbnailModalFileInput).toBeAttached();
        const acceptAttr = await this.thumbnailModalFileInput.getAttribute('accept');
        expect(acceptAttr).toBe(expectedExtensions);
    }

    async closeThumbnailModalViaCancel() {
        await expect(this.thumbnailModalCancelBtn).toBeVisible();
        await this.thumbnailModalCancelBtn.click();
        await expect(this.thumbnailModal).toHaveCount(0, { timeout: 5000 });
    }

    async closeThumbnailModalViaCloseBtn() {
        await expect(this.thumbnailModalCloseBtn).toBeVisible();
        await this.thumbnailModalCloseBtn.click();
        await expect(this.thumbnailModal).toHaveCount(0, { timeout: 5000 });
    }

    async selectThumbnailFile(filePath: string) {
        await expect(this.thumbnailModalFileInput).toBeAttached();
        await this.thumbnailModalFileInput.setInputFiles(filePath);
    }

    async clickThumbnailUploadButton() {
        await expect(this.thumbnailModalUploadBtn).toBeVisible();
        await this.thumbnailModalUploadBtn.click();
    }

    async verifyThumbnailErrorMessage(expectedError: string) {
        await expect(this.thumbnailModalErrorMsg).toBeVisible({ timeout: 5000 });
        const text = (await this.thumbnailModalErrorMsg.innerText()).trim();
        expect(text).toBe(expectedError);
    }

    async verifyThumbnailSelectedFilename(expectedFilename: string) {
        await expect(this.thumbnailModalFilename).toBeVisible({ timeout: 5000 });
        const text = (await this.thumbnailModalFilename.innerText()).trim();
        expect(text).toBe(expectedFilename);
    }

    async verifyThumbnailUploadSuccess(expectedToast: string) {
        const toast = this.page.locator('.toast, .swal2-popup').filter({ hasText: expectedToast });
        await expect(toast).toBeVisible({ timeout: 10000 });
        await expect(this.thumbnailModal).toHaveCount(0, { timeout: 10000 });
    }

    // ==========================================
    // Section Access Accordion & Controls
    // ==========================================

    async expandSectionAccessAccordion() {
        const isCollapsed = await this.sectionAccessHeaderBtn.getAttribute('class').then(cls => cls?.includes('collapsed'));
        if (isCollapsed) {
            await this.sectionAccessHeaderBtn.click();
            await expect(this.sectionAccessCollapse).toHaveClass(/show/, { timeout: 5000 });
        }
    }

    async collapseSectionAccessAccordion() {
        const isCollapsed = await this.sectionAccessHeaderBtn.getAttribute('class').then(cls => cls?.includes('collapsed'));
        if (!isCollapsed) {
            await this.sectionAccessHeaderBtn.click();
            await expect(this.sectionAccessCollapse).not.toHaveClass(/show/, { timeout: 5000 });
        }
    }

    async verifySectionAccessAccordionState(isExpanded: boolean) {
        if (isExpanded) {
            await expect(this.sectionAccessCollapse).toHaveClass(/show/);
        } else {
            await expect(this.sectionAccessCollapse).not.toHaveClass(/show/);
        }
    }

    async verifySectionAccessSubtitle(expectedSubtitle: string) {
        await expect(this.sectionAccessSubtitle).toBeVisible();
        const text = (await this.sectionAccessSubtitle.innerText()).trim();
        expect(text).toBe(expectedSubtitle);
    }

    async verifyAccessTypeOptions(expectedOptions: string[]) {
        const options = await this.accessTypeSelect.locator('option').evaluateAll(opts =>
            opts.map(o => o.textContent?.trim()).filter(Boolean)
        );
        for (const opt of expectedOptions) {
            expect(options).toContain(opt);
        }
    }

    async getAccessTypeValue(): Promise<string> {
        return await this.accessTypeSelect.inputValue();
    }

    async selectAccessType(value: string) {
        await this.accessTypeSelect.selectOption(value);
    }

    async verifyUnrestrictedAlertDialog(expectedTitle: string, expectedMessageSnippet: string, confirmText: string, cancelText: string) {
        await expect(this.unrestrictedAlertModal).toBeVisible({ timeout: 5000 });
        await expect(this.unrestrictedAlertTitle).toBeVisible();
        expect((await this.unrestrictedAlertTitle.innerText()).trim()).toBe(expectedTitle);

        const bodyText = (await this.unrestrictedAlertBody.innerText()).trim();
        expect(bodyText).toContain(expectedMessageSnippet);

        await expect(this.unrestrictedAlertYesBtn).toBeVisible();
        expect((await this.unrestrictedAlertYesBtn.innerText()).trim()).toBe(confirmText);

        await expect(this.unrestrictedAlertCancelBtn).toBeVisible();
        expect((await this.unrestrictedAlertCancelBtn.innerText()).trim()).toBe(cancelText);
        await expect(this.unrestrictedAlertCloseBtn).toBeVisible();
    }

    async cancelUnrestrictedAlertViaCancel() {
        await expect(this.unrestrictedAlertCancelBtn).toBeVisible();
        await this.unrestrictedAlertCancelBtn.click();
        await expect(this.unrestrictedAlertModal).toHaveCount(0, { timeout: 5000 });
    }

    async cancelUnrestrictedAlertViaCloseBtn() {
        await expect(this.unrestrictedAlertCloseBtn).toBeVisible();
        await this.unrestrictedAlertCloseBtn.click();
        await expect(this.unrestrictedAlertModal).toHaveCount(0, { timeout: 5000 });
    }

    async confirmUnrestrictedAlert() {
        await expect(this.unrestrictedAlertYesBtn).toBeVisible();
        await this.unrestrictedAlertYesBtn.click();
        await expect(this.unrestrictedAlertModal).toHaveCount(0, { timeout: 5000 });
        await this.page.locator('.overlay').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
    }

    async verifyGroupsWrapperVisibility(isVisible: boolean) {
        if (isVisible) {
            await expect(this.sectionAccessWrapper).toBeVisible({ timeout: 5000 });
        } else {
            await expect(this.sectionAccessWrapper).toHaveCount(0, { timeout: 5000 });
        }
    }

    async ensureContentGroupBasedSelected() {
        await this.page.locator('.overlay').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
        const val = await this.accessTypeSelect.inputValue();
        if (val !== 'selectedUser') {
            await this.accessTypeSelect.selectOption('selectedUser');
            await expect(this.sectionAccessWrapper).toBeVisible({ timeout: 5000 });
            const firstPill = this.groupPills.first();
            const isChecked = await this.isGroupPillChecked(await firstPill.locator('span').innerText());
            if (!isChecked) {
                await firstPill.click();
            }
            await this.clickSaveAccessChanges();
            await expect(this.page.locator('.toast, .swal2-popup, [role="alert"]').first()).toBeVisible({ timeout: 10000 });
            await this.page.locator('.overlay').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
        }
    }

    async restoreContentGroupBasedState() {
        await this.page.locator('.overlay').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
        const val = await this.accessTypeSelect.inputValue();
        if (val !== 'selectedUser') {
            await this.accessTypeSelect.selectOption('selectedUser');
            await expect(this.sectionAccessWrapper).toBeVisible({ timeout: 5000 });
            const firstPill = this.groupPills.first();
            const isChecked = await this.isGroupPillChecked(await firstPill.locator('span').innerText());
            if (!isChecked) {
                await firstPill.click();
            }
            await this.clickSaveAccessChanges();
            await expect(this.page.locator('.toast, .swal2-popup, [role="alert"]').first()).toBeVisible({ timeout: 10000 });
        }
    }

    // ==========================================
    // Create Group Modal
    // ==========================================

    async openCreateGroupModal() {
        await expect(this.createGroupBtn).toBeVisible({ timeout: 5000 });
        await this.createGroupBtn.click();
        await expect(this.createGroupModal).toBeVisible({ timeout: 5000 });
    }

    async verifyCreateGroupModalLayout(expectedTitle: string, expectedSaveText: string, expectedCancelText: string) {
        await expect(this.createGroupModal).toBeVisible();
        await expect(this.createGroupModalTitle).toBeVisible();
        expect((await this.createGroupModalTitle.innerText()).trim()).toBe(expectedTitle);

        await expect(this.groupNameInput).toBeVisible();
        await expect(this.groupDescTextarea).toBeVisible();

        await expect(this.createGroupSaveBtn).toBeVisible();
        expect((await this.createGroupSaveBtn.innerText()).trim()).toBe(expectedSaveText);

        await expect(this.createGroupCancelBtn).toBeVisible();
        expect((await this.createGroupCancelBtn.innerText()).trim()).toBe(expectedCancelText);

        await expect(this.createGroupModalCloseBtn).toBeVisible();
    }

    async verifyGroupDescriptionMaxLength(boundaryText: string, expectedMaxLength: number) {
        await expect(this.groupDescTextarea).toHaveAttribute('maxlength', String(expectedMaxLength));
        await this.groupDescTextarea.fill(boundaryText.repeat(2));
        const val = await this.groupDescTextarea.inputValue();
        expect(val.length).toBeLessThanOrEqual(expectedMaxLength);
    }

    async fillGroupName(name: string) {
        await expect(this.groupNameInput).toBeVisible();
        await this.groupNameInput.fill(name);
    }

    async fillGroupDescription(desc: string) {
        await expect(this.groupDescTextarea).toBeVisible();
        await this.groupDescTextarea.fill(desc);
    }

    async submitCreateGroupForm() {
        await expect(this.createGroupSaveBtn).toBeVisible();
        await this.createGroupSaveBtn.click();
    }

    async closeCreateGroupModalViaCancel() {
        await expect(this.createGroupCancelBtn).toBeVisible();
        await this.createGroupCancelBtn.click();
        await expect(this.createGroupModal).toHaveCount(0, { timeout: 5000 });
    }

    async closeCreateGroupModalViaCloseBtn() {
        await expect(this.createGroupModalCloseBtn).toBeVisible();
        await this.createGroupModalCloseBtn.click();
        await expect(this.createGroupModal).toHaveCount(0, { timeout: 5000 });
    }

    async verifyGroupNameRequiredError(expectedError: string) {
        await expect(this.groupNameError).toBeVisible({ timeout: 5000 });
        const text = (await this.groupNameError.innerText()).trim();
        expect(text).toBe(expectedError);
    }

    async verifyDuplicateGroupAlert(expectedAlertSnippet: string) {
        await expect(this.duplicateGroupAlertModal).toBeVisible({ timeout: 5000 });
        const alertText = (await this.duplicateGroupAlertModal.innerText()).trim();
        expect(alertText).toContain(expectedAlertSnippet);
    }

    async dismissDuplicateGroupAlert() {
        await expect(this.duplicateGroupAlertOkBtn).toBeVisible({ timeout: 5000 });
        await this.duplicateGroupAlertOkBtn.click();
        await expect(this.duplicateGroupAlertModal).toHaveCount(0, { timeout: 5000 });
    }

    async verifyCreateGroupSuccessToast(expectedToast: string) {
        const toast = this.page.locator('.toast, .swal2-popup, [role="alert"]').filter({ hasText: expectedToast });
        await expect(toast).toBeVisible({ timeout: 10000 });
        await expect(this.createGroupModal).toHaveCount(0, { timeout: 10000 });
    }

    // ==========================================
    // Group Assignment / Deassignment
    // ==========================================

    async verifyGroupPillExists(groupName: string) {
        const pill = this.groupPills.filter({ hasText: groupName });
        await expect(pill).toBeVisible({ timeout: 10000 });
    }

    async verifyGroupPillChecked(groupName: string, isChecked: boolean) {
        const pill = this.groupPills.filter({ hasText: groupName }).first();
        await expect(pill).toBeVisible({ timeout: 5000 });
        if (isChecked) {
            await expect(pill).toHaveClass(/section-groups-pill-activated/);
            await expect(pill.locator('svg[data-icon="circle-check"]')).toBeVisible();
        } else {
            await expect(pill).not.toHaveClass(/section-groups-pill-activated/);
            await expect(pill.locator('svg[data-icon="circle"]')).toBeVisible();
        }
    }

    async toggleGroupPill(groupName: string) {
        const pill = this.groupPills.filter({ hasText: groupName }).first();
        await expect(pill).toBeVisible({ timeout: 5000 });
        await pill.click();
    }

    async ensureGroupPillUnchecked(groupName: string) {
        const isChecked = await this.isGroupPillChecked(groupName);
        if (isChecked) {
            await this.toggleGroupPill(groupName);
        }
    }

    async ensureGroupPillChecked(groupName: string) {
        const isChecked = await this.isGroupPillChecked(groupName);
        if (!isChecked) {
            await this.toggleGroupPill(groupName);
        }
    }

    async ensureAtLeastOneGroupPillChecked(): Promise<string> {
        const firstPill = await this.getFirstGroupPillName();
        await this.ensureGroupPillChecked(firstPill);
        return firstPill;
    }

    async getFirstGroupPillName(): Promise<string> {
        const firstPill = this.groupPills.first();
        await expect(firstPill).toBeVisible({ timeout: 5000 });
        return (await firstPill.locator('span').innerText()).trim();
    }

    async isGroupPillChecked(groupName: string): Promise<boolean> {
        const pill = this.groupPills.filter({ hasText: groupName }).first();
        const className = await pill.getAttribute('class');
        return Boolean(className?.includes('section-groups-pill-activated'));
    }

    async clickClearAllGroups() {
        await expect(this.clearAllBtn).toBeVisible({ timeout: 5000 });
        await this.clearAllBtn.click();
    }

    async verifyAllGroupsCleared() {
        await expect(this.activatedGroupPills).toHaveCount(0, { timeout: 5000 });
    }

    async clickSaveAccessChanges() {
        await this.page.locator('.overlay').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
        await expect(this.saveAccessChangesBtn).toBeVisible({ timeout: 5000 });
        await this.saveAccessChangesBtn.click();
    }

    async verifySaveAccessSuccessToast(expectedToast: string) {
        const toast = this.page.locator('.toast, .swal2-popup, [role="alert"]').filter({ hasText: expectedToast });
        await expect(toast).toBeVisible({ timeout: 10000 });
    }

    async dismissAnyOpenModals() {
        const openModal = this.page.locator('.modal.show').first();
        if (await openModal.isVisible().catch(() => false)) {
            const dismissBtn = openModal.locator('button:has-text("Cancel"), button:has-text("OK"), button.custom-modal-close, button.btn-outline-danger').first();
            if (await dismissBtn.isVisible().catch(() => false)) {
                await dismissBtn.click({ timeout: 2000 }).catch(() => {});
            }
            await this.page.keyboard.press('Escape').catch(() => {});
        }
    }
}
