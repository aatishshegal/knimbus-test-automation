import { Locator, Page, expect } from '@playwright/test';
import { AdminBasePage } from '../AdminBasePage';

export class InstituteSubscriptionsPage extends AdminBasePage {
    // Header & Guidance
    readonly breadcrumb: Locator;
    readonly pageTitle: Locator;
    readonly subtitle: Locator;
    readonly saveChangesBtn: Locator;

    // Subscriber Management Panes
    readonly paneHeaders: Locator;
    readonly columnHeaders: Locator;
    readonly sourcesHeader: Locator;
    readonly packagesHeader: Locator;
    readonly selectedPackagesHeader: Locator;

    // Sources Pane
    readonly sourcesSearchInput: Locator;
    readonly sourcesClearBtn: Locator;
    readonly sourcesIcon: Locator;
    readonly sourcesList: Locator;
    readonly activeSourceItem: Locator;

    // Packages Pane
    readonly packagesIcon: Locator;
    readonly packagesSearchInput: Locator;
    readonly packagesClearBtn: Locator;
    readonly packagesList: Locator;
    readonly unselectedPackages: Locator;
    readonly selectedPackagesInPackagesList: Locator;
    readonly selectedPackagesInCol2: Locator;

    // Selected Packages Pane
    readonly selectedPackagesIcon: Locator;
    readonly selectedPackagesList: Locator;
    readonly removePackageBtns: Locator;

    // Info Confirmation Modal
    readonly infoModal: Locator;
    readonly infoModalTitle: Locator;
    readonly infoModalProceedBtn: Locator;
    readonly infoModalCancelBtn: Locator;

    // Feedback & Toast
    readonly swalPopup: Locator;
    readonly swalMessage: Locator;
    readonly progressBanner: Locator;

    constructor(page: Page) {
        super(page);

        // Header & Guidance
        this.breadcrumb = page.locator('.menu-label-breadcrumb');
        this.pageTitle = page.locator('.menu-label-name');
        this.subtitle = page.locator('.db-info-heading');
        this.saveChangesBtn = page.locator('button.btn-primary').filter({ hasText: /^Save changes$/i });

        // Pane Headers
        this.paneHeaders = page.locator('.custom-table-header');
        this.columnHeaders = this.paneHeaders;
        this.sourcesHeader = this.paneHeaders.nth(0);
        this.packagesHeader = this.paneHeaders.nth(1);
        this.selectedPackagesHeader = this.paneHeaders.nth(2);

        // Sources Pane
        this.sourcesSearchInput = page.locator('input[name="sourceQuery"]');
        this.sourcesClearBtn = page.locator('.col-lg-4').nth(0).locator('.content-filter span').filter({ hasText: /^×$/ });
        this.sourcesIcon = this.sourcesHeader.locator('svg[data-icon="box-open"]');
        this.sourcesList = page.locator('.col-lg-4').nth(0).locator('ul li a');
        this.activeSourceItem = page.locator('.col-lg-4').nth(0).locator('ul li a.active');

        // Packages Pane
        this.packagesIcon = this.packagesHeader.locator('svg[data-icon="folder-open"]');
        this.packagesSearchInput = page.locator('input[name="packageQuery"]');
        this.packagesClearBtn = page.locator('.col-lg-4').nth(1).locator('.content-filter span').filter({ hasText: /^×$/ });
        this.packagesList = page.locator('li.pckg-listing');
        this.unselectedPackages = page.locator('li.pckg-listing a:not(.click-disable)');
        this.selectedPackagesInPackagesList = page.locator('li.pckg-listing a.click-disable');
        this.selectedPackagesInCol2 = this.selectedPackagesInPackagesList;

        // Selected Packages Pane
        this.selectedPackagesIcon = this.selectedPackagesHeader.locator('svg[data-icon="check-to-slot"]');
        this.selectedPackagesList = page.locator('.selected-pkg-name');
        this.removePackageBtns = page.locator('.package-de-selection-icon');

        // Info Confirmation Modal
        this.infoModal = page.locator('.custom-modal');
        this.infoModalTitle = this.infoModal.locator('h4');
        this.infoModalProceedBtn = this.infoModal.getByRole('button', { name: 'Proceed' });
        this.infoModalCancelBtn = this.infoModal.getByRole('button', { name: 'Cancel' });

        // Feedback
        this.swalPopup = page.locator('.swal2-popup');
        this.swalMessage = page.locator('.swal2-html-container, .swal2-title');
        this.progressBanner = page.locator('span').filter({ hasText: /Your eLibrary content modification is already in progress/i });
    }

    // ==========================================
    // Navigation & Modal Dismissal
    // ==========================================

    async navigate(expectedSubUrl: string) {
        await this.navigateIfNotCurrent(expectedSubUrl);
    }

    async dismissAnyModals() {
        await this.page.keyboard.press('Escape').catch(() => {});
        const modal = this.page.locator('.modal.show, dialog[open]');
        if (await modal.isVisible().catch(() => false)) {
            const closeBtn = modal.locator('.custom-modal-close, button.btn-outline-danger, button[aria-label="Close"]');
            if (await closeBtn.isVisible().catch(() => false)) {
                await closeBtn.first().click().catch(() => {});
            }
        }
    }

    // ==========================================
    // Page Header & Layout Verifications
    // ==========================================

    async verifyBreadcrumb(expectedBreadcrumb: string) {
        await expect(this.breadcrumb).toBeVisible();
        const text = (await this.breadcrumb.innerText()).replace(/\s+/g, ' ').trim();
        const normalizedExpected = expectedBreadcrumb.replace(/\s+/g, ' ').trim();
        expect(text).toBe(normalizedExpected);
    }

    async verifyPageTitle(expectedTitle: string) {
        await expect(this.pageTitle).toBeVisible();
        await expect(this.pageTitle).toHaveText(expectedTitle);
    }

    async verifySubtitle(expectedSubtitle: string) {
        await expect(this.subtitle).toBeVisible();
        await expect(this.subtitle).toHaveText(expectedSubtitle);
    }

    async verifySaveChangesButtonInitialState() {
        await expect(this.saveChangesBtn).toBeVisible();
        await expect(this.saveChangesBtn).toBeEnabled();
    }

    /**
     * Verifies that all 3 management panes (Sources, Packages, Selected Packages)
     * are rendered with dynamic count patterns without hardcoding static numbers.
     */
    async verifySubscriberManagementPanes() {
        await expect(this.sourcesHeader).toBeVisible();
        await expect(this.packagesHeader).toBeVisible();
        await expect(this.selectedPackagesHeader).toBeVisible();

        // Use auto-retrying toHaveText to allow dynamic counts to load asynchronously from backend
        await expect(this.sourcesHeader).toHaveText(/Sources\s*\(\d+\s*available\)/i, { timeout: 10000 });
        await expect(this.packagesHeader).toHaveText(/Packages\s*\(\d+\s*available in the selected source\)/i, { timeout: 10000 });
        await expect(this.selectedPackagesHeader).toHaveText(/Selected Packages\s*\(Total of \d+\s*across all the sources\)/i, { timeout: 10000 });
    }

    // ==========================================
    // Sources Pane Methods
    // ==========================================

    async verifySourcesHeader() {
        await expect(this.sourcesHeader).toBeVisible();
        await expect(this.sourcesIcon).toBeVisible();
        await expect(this.sourcesHeader).toHaveText(/Sources\s*\(\d+\s*available\)/i, { timeout: 10000 });
    }

    async verifySourcesSearchInput(expectedPlaceholder: string) {
        await expect(this.sourcesSearchInput).toBeVisible();
        await expect(this.sourcesSearchInput).toHaveAttribute('placeholder', expectedPlaceholder);
    }

    async verifyDefaultActiveSource(expectedSourceName: string) {
        await expect(this.activeSourceItem).toBeVisible({ timeout: 10000 });
        await expect(this.activeSourceItem).toHaveText(expectedSourceName);
        await expect(this.activeSourceItem).toHaveClass(/active/);
        const count = await this.activeSourceItem.count();
        expect(count).toBe(1);
    }

    async getSourcesCountFromHeader(): Promise<number> {
        await expect(this.sourcesHeader).toHaveText(/Sources\s*\(\d+\s*available\)/i, { timeout: 10000 });
        const text = await this.sourcesHeader.innerText();
        const match = text.match(/\((\d+)\s*available\)/i);
        return match ? parseInt(match[1], 10) : 0;
    }

    async verifySourcesCountMatchesList() {
        const expectedCount = await this.getSourcesCountFromHeader();
        expect(expectedCount).toBeGreaterThan(0);
        await expect(this.sourcesList).toHaveCount(expectedCount);
    }

    async filterSources(query: string) {
        await this.sourcesSearchInput.fill(query);
        await this.page.waitForTimeout(300);
    }

    async verifyFilteredSources(query: string) {
        await expect(this.sourcesList.first()).toBeVisible({ timeout: 5000 });
        const count = await this.sourcesList.count();
        expect(count).toBeGreaterThan(0);
        const allTexts = await this.sourcesList.allInnerTexts();
        for (const itemText of allTexts) {
            expect(itemText.toLowerCase()).toContain(query.toLowerCase());
        }
    }

    async clearSourcesSearch() {
        if (await this.sourcesClearBtn.isVisible().catch(() => false)) {
            await this.sourcesClearBtn.click();
        } else {
            await this.sourcesSearchInput.fill('');
        }
        await this.page.waitForTimeout(300);
    }

    async verifyEmptySourcesState(nonExistentQuery: string) {
        await this.filterSources(nonExistentQuery);
        await expect(this.sourcesList).toHaveCount(0);
    }

    async selectSource(sourceName: string) {
        await this.sourcesList.first().waitFor({ state: 'visible', timeout: 10000 });
        const targetSource = this.sourcesList.filter({ hasText: sourceName }).first();
        await targetSource.scrollIntoViewIfNeeded();
        await expect(targetSource).toBeVisible({ timeout: 10000 });
        await targetSource.click();
        await expect(targetSource).toHaveClass(/active/, { timeout: 5000 });
    }

    async verifyPackagesUpdatedForSelectedSource() {
        await expect(this.packagesHeader).toHaveText(/Packages\s*\(\d+\s*available in the selected source\)/i, { timeout: 10000 });
        await expect(this.packagesList.first()).toBeVisible({ timeout: 10000 });
        const count = await this.packagesList.count();
        expect(count).toBeGreaterThan(0);
    }

    // ==========================================
    // Packages Pane Methods
    // ==========================================

    async verifyPackagesHeader() {
        await expect(this.packagesHeader).toBeVisible();
        await expect(this.packagesIcon).toBeVisible();
        await expect(this.packagesHeader).toHaveText(/Packages\s*\(\d+\s*available in the selected source\)/i, { timeout: 10000 });
    }

    async getPackagesCountFromHeader(): Promise<number> {
        await expect(this.packagesHeader).toHaveText(/Packages\s*\(\d+\s*available in the selected source\)/i, { timeout: 10000 });
        const text = await this.packagesHeader.innerText();
        const match = text.match(/\((\d+)\s*available/i);
        return match ? parseInt(match[1], 10) : 0;
    }

    async verifyPackagesCountUpdated(initialCount: number) {
        await expect(async () => {
            const currentCount = await this.getPackagesCountFromHeader();
            expect(currentCount).not.toBe(initialCount);
        }).toPass({ timeout: 10000 });
    }

    async verifyPackagesCountMatchesList() {
        const expectedCount = await this.getPackagesCountFromHeader();
        expect(expectedCount).toBeGreaterThan(0);
        await expect(this.packagesList).toHaveCount(expectedCount);
    }

    async verifyPackagesSearchInput(expectedPlaceholder: string) {
        await expect(this.packagesSearchInput).toBeVisible();
        await expect(this.packagesSearchInput).toHaveAttribute('placeholder', expectedPlaceholder);
    }

    async filterPackages(query: string) {
        await this.packagesSearchInput.fill(query);
        await this.page.waitForTimeout(300);
    }

    async verifyFilteredPackages(query: string) {
        await expect(this.packagesList.first()).toBeVisible({ timeout: 5000 });
        const count = await this.packagesList.count();
        expect(count).toBeGreaterThan(0);
        const allTexts = await this.packagesList.allInnerTexts();
        for (const itemText of allTexts) {
            expect(itemText.toLowerCase()).toContain(query.toLowerCase());
        }
    }

    async clearPackagesSearch() {
        if (await this.packagesClearBtn.isVisible().catch(() => false)) {
            await this.packagesClearBtn.click();
        } else {
            await this.packagesSearchInput.fill('');
        }
        await this.page.waitForTimeout(300);
    }

    async verifyEmptyPackagesState(nonExistentQuery: string) {
        await this.filterPackages(nonExistentQuery);
        await expect(this.packagesList).toHaveCount(0);
    }

    async verifyPackageItemDetails(packageName: string) {
        const pkgItem = this.packagesList.filter({ hasText: packageName }).first();
        await expect(pkgItem).toBeVisible({ timeout: 10000 });
        const titleCountBadge = pkgItem.locator('span').filter({ hasText: /Available titles:/i });
        await expect(titleCountBadge).toBeVisible();
    }

    async verifyFirstPackageItemDetails() {
        const pkgItem = this.packagesList.first();
        await expect(pkgItem).toBeVisible({ timeout: 10000 });
        const titleCountBadge = pkgItem.locator('span').filter({ hasText: /Available titles:/i });
        await expect(titleCountBadge).toBeVisible();
    }

    async verifyUnselectedPackageState(packageName: string) {
        const pkgItem = this.packagesList.filter({ hasText: packageName }).first();
        await expect(pkgItem).toBeVisible({ timeout: 10000 });
        const link = pkgItem.locator('a');
        const isClickDisabled = (await link.getAttribute('class')) || '';
        expect(isClickDisabled).not.toContain('click-disable');
        const circleIcon = link.locator('svg[data-icon="circle"]');
        await expect(circleIcon).toBeVisible();
    }

    async verifyUnselectedPackageStateDynamic() {
        const unselectedLink = this.packagesList.locator('a:not(.click-disable)').first();
        await expect(unselectedLink).toBeVisible({ timeout: 10000 });
        const circleIcon = unselectedLink.locator('svg[data-icon="circle"]');
        await expect(circleIcon).toBeVisible();
    }

    async verifyAlreadySelectedPackageState(packageName: string) {
        const pkgItem = this.packagesList.filter({ hasText: packageName }).first();
        await expect(pkgItem).toBeVisible({ timeout: 10000 });
        const link = pkgItem.locator('a');
        await expect(link).toHaveClass(/click-disable/);
        const checkIcon = link.locator('svg[data-icon="circle-check"]');
        await expect(checkIcon).toBeVisible();
    }

    async verifyAlreadySelectedPackageStateDynamic() {
        const selectedLink = this.packagesList.locator('a.click-disable').first();
        await expect(selectedLink).toBeVisible({ timeout: 10000 });
        const checkIcon = selectedLink.locator('svg[data-icon="circle-check"]');
        await expect(checkIcon).toBeVisible();
    }

    async verifyAlreadySelectedPackageNonClickable(packageName: string) {
        const pkgItem = this.packagesList.filter({ hasText: packageName }).first();
        await expect(pkgItem).toBeVisible({ timeout: 10000 });
        const countBefore = await this.selectedPackagesList.count();
        await pkgItem.locator('a').click({ force: true });
        await this.page.waitForTimeout(300);
        const countAfter = await this.selectedPackagesList.count();
        expect(countAfter).toBe(countBefore);
    }

    async verifyAlreadySelectedPackageNonClickableDynamic() {
        const selectedLink = this.packagesList.locator('a.click-disable').first();
        await expect(selectedLink).toBeVisible({ timeout: 10000 });
        const countBefore = await this.selectedPackagesList.count();
        await selectedLink.click({ force: true });
        await this.page.waitForTimeout(300);
        const countAfter = await this.selectedPackagesList.count();
        expect(countAfter).toBe(countBefore);
    }

    // ==========================================
    // Selected Packages Pane Methods
    // ==========================================

    async verifySelectedPackagesHeader() {
        await expect(this.selectedPackagesHeader).toBeVisible();
        await expect(this.selectedPackagesIcon).toBeVisible();
        await expect(this.selectedPackagesHeader).toHaveText(/Selected Packages\s*\(Total of \d+\s*across all the sources\)/i, { timeout: 10000 });
    }

    async getSelectedPackagesCountFromHeader(): Promise<number> {
        await expect(this.selectedPackagesHeader).toHaveText(/Selected Packages\s*\(Total of \d+\s*across all the sources\)/i, { timeout: 10000 });
        const text = await this.selectedPackagesHeader.innerText();
        const match = text.match(/Total of (\d+)/i);
        return match ? parseInt(match[1], 10) : 0;
    }

    async verifySelectedPackagesCountMatchesList() {
        const expectedCount = await this.getSelectedPackagesCountFromHeader();
        expect(expectedCount).toBeGreaterThan(0);
        await expect(this.selectedPackagesList).toHaveCount(expectedCount);
    }

    async verifySelectedPackageCardDetails() {
        const firstCard = this.selectedPackagesList.first();
        await expect(firstCard).toBeVisible({ timeout: 10000 });
        const titleSpan = firstCard.locator('.selected-pkg-font');
        const pubNameDiv = firstCard.locator('.selected-pkg-pub-name');
        await expect(titleSpan).toBeVisible();
        await expect(pubNameDiv).toBeVisible();
        expect((await titleSpan.innerText()).trim().length).toBeGreaterThan(0);
        expect((await pubNameDiv.innerText()).trim().length).toBeGreaterThan(0);
    }

    async verifyRemovePackageIcon(expectedTooltip: string) {
        const firstCard = this.selectedPackagesList.first();
        await expect(firstCard).toBeVisible({ timeout: 10000 });
        const removeBtn = firstCard.locator('.package-de-selection-icon');
        await expect(removeBtn).toBeVisible();
        await expect(removeBtn).toHaveAttribute('title', expectedTooltip);
        const icon = removeBtn.locator('svg[data-icon="circle-xmark"]');
        await expect(icon).toBeVisible();
    }

    async removePackage(packageName: string) {
        const targetCard = this.selectedPackagesList.filter({ hasText: packageName }).first();
        await expect(targetCard).toBeVisible({ timeout: 10000 });
        const removeBtn = targetCard.locator('.package-de-selection-icon');
        await removeBtn.click();
        await expect(this.selectedPackagesList.filter({ hasText: packageName })).toHaveCount(0, { timeout: 5000 });
    }

    async removeFirstSelectedPackage() {
        const firstCard = this.selectedPackagesList.first();
        await expect(firstCard).toBeVisible({ timeout: 10000 });
        const pkgName = (await firstCard.locator('.selected-pkg-font').innerText()).trim();
        const removeBtn = firstCard.locator('.package-de-selection-icon');
        await removeBtn.click();
        await expect(this.selectedPackagesList.filter({ hasText: pkgName })).toHaveCount(0, { timeout: 5000 });
    }

    async verifySelectedPackagesCountDecremented(initialCount: number) {
        await expect(async () => {
            const newCount = await this.getSelectedPackagesCountFromHeader();
            expect(newCount).toBe(initialCount - 1);
        }).toPass({ timeout: 10000 });
    }

    async verifySelectedPackagesCountDecrementsOnRemoval() {
        const countBefore = await this.getSelectedPackagesCountFromHeader();
        const firstCard = this.selectedPackagesList.first();
        await expect(firstCard).toBeVisible({ timeout: 10000 });
        const removeBtn = firstCard.locator('.package-de-selection-icon');
        await removeBtn.click();
        await expect(async () => {
            const newCount = await this.getSelectedPackagesCountFromHeader();
            expect(newCount).toBe(countBefore - 1);
        }).toPass({ timeout: 10000 });
    }

    async verifyPackageRevertedToUnselectedInPackagesPane(packageName: string) {
        const pkgItem = this.packagesList.filter({ hasText: packageName }).first();
        await expect(pkgItem).toBeVisible({ timeout: 10000 });
        const link = pkgItem.locator('a');
        const isClickDisabled = (await link.getAttribute('class')) || '';
        expect(isClickDisabled).not.toContain('click-disable');
        const circleIcon = link.locator('svg[data-icon="circle"]');
        await expect(circleIcon).toBeVisible();
    }

    async verifyRemovedPackageRevertsInPackagesPane() {
        const selectedInPackages = this.packagesList.locator('a.click-disable').first();
        await expect(selectedInPackages).toBeVisible({ timeout: 10000 });
        const rawText = await selectedInPackages.innerText();
        const pkgName = rawText.split('\n')[0].trim();

        const targetCard = this.selectedPackagesList.filter({ hasText: pkgName }).first();
        await expect(targetCard).toBeVisible({ timeout: 10000 });
        await targetCard.locator('.package-de-selection-icon').click();

        // Target the specific package by its name in the Packages pane after removal
        const revertedItemLink = this.packagesList.filter({ hasText: pkgName }).locator('a').first();
        await expect(revertedItemLink).not.toHaveClass(/click-disable/, { timeout: 5000 });
        await expect(revertedItemLink.locator('svg[data-icon="circle"]')).toBeVisible();
    }

    async verifySaveButtonRemainsInteractiveOnRemoval() {
        const firstCard = this.selectedPackagesList.first();
        await expect(firstCard).toBeVisible({ timeout: 10000 });
        await firstCard.locator('.package-de-selection-icon').click();
        await expect(this.saveChangesBtn).toBeVisible();
        await expect(this.saveChangesBtn).toBeEnabled();
    }

    async verifyPackageRevertedToUnselectedInCol2(packageName: string) {
        await this.verifyPackageRevertedToUnselectedInPackagesPane(packageName);
    }

    // ==========================================
    // Package Staging & Save Changes Methods
    // ==========================================

    async clickUnselectedPackage(packageName: string) {
        const pkgItem = this.packagesList.filter({ hasText: packageName }).first();
        await expect(pkgItem).toBeVisible({ timeout: 10000 });
        await pkgItem.locator('a').click();
        await expect(this.infoModal).toBeVisible({ timeout: 5000 });
    }

    async clickFirstUnselectedPackage() {
        const unselectedLink = this.packagesList.locator('a:not(.click-disable)').first();
        await expect(unselectedLink).toBeVisible({ timeout: 10000 });
        await unselectedLink.click();
        await expect(this.infoModal).toBeVisible({ timeout: 5000 });
    }

    async verifyInfoModalDetails(expectedTitle: string) {
        await expect(this.infoModal).toBeVisible({ timeout: 5000 });
        await expect(this.infoModalTitle).toHaveText(expectedTitle);
        await expect(this.infoModalProceedBtn).toBeVisible();
        await expect(this.infoModalCancelBtn).toBeVisible();
    }

    async cancelInfoModal() {
        await this.infoModalCancelBtn.click();
        await expect(this.infoModal).toHaveCount(0, { timeout: 5000 });
    }

    async verifyCancelInfoModalLeavesCountUnchanged() {
        const countBefore = await this.getSelectedPackagesCountFromHeader();
        await this.clickFirstUnselectedPackage();
        await this.cancelInfoModal();
        const countAfter = await this.getSelectedPackagesCountFromHeader();
        expect(countAfter).toBe(countBefore);
    }

    async proceedInfoModal() {
        await this.infoModalProceedBtn.click();
        await expect(this.infoModal).toHaveCount(0, { timeout: 5000 });
    }

    async verifyProceedInfoModalStagesPackage() {
        const unselectedLink = this.packagesList.locator('a:not(.click-disable)').first();
        await expect(unselectedLink).toBeVisible({ timeout: 10000 });
        const rawText = await unselectedLink.innerText();
        const pkgName = rawText.split('\n')[0].trim();

        await unselectedLink.click();
        await this.proceedInfoModal();
        await expect(this.selectedPackagesList.filter({ hasText: pkgName })).toHaveCount(1, { timeout: 5000 });
    }

    async verifyProceedInfoModalIncrementsCount() {
        const countBefore = await this.getSelectedPackagesCountFromHeader();
        await this.clickFirstUnselectedPackage();
        await this.proceedInfoModal();
        await expect(async () => {
            const newCount = await this.getSelectedPackagesCountFromHeader();
            expect(newCount).toBe(countBefore + 1);
        }).toPass({ timeout: 10000 });
    }

    async verifyProceedInfoModalDisablesPackageInList() {
        const unselectedLink = this.packagesList.locator('a:not(.click-disable)').first();
        await expect(unselectedLink).toBeVisible({ timeout: 10000 });
        const rawText = await unselectedLink.innerText();
        const pkgName = rawText.split('\n')[0].trim();

        await unselectedLink.click();
        await this.proceedInfoModal();

        const addedLink = this.packagesList.filter({ hasText: pkgName }).locator('a').first();
        await expect(addedLink).toHaveClass(/click-disable/, { timeout: 5000 });
        await expect(addedLink.locator('svg[data-icon="circle-check"]')).toBeVisible();
    }

    async verifyDiscardStagedChangesViaReload() {
        const countBefore = await this.getSelectedPackagesCountFromHeader();
        const unselectedLink = this.packagesList.locator('a:not(.click-disable)').first();
        await expect(unselectedLink).toBeVisible({ timeout: 10000 });
        const rawText = await unselectedLink.innerText();
        const pkgName = rawText.split('\n')[0].trim();

        await unselectedLink.click();
        await this.proceedInfoModal();
        await expect(this.selectedPackagesList.filter({ hasText: pkgName })).toHaveCount(1, { timeout: 5000 });

        await this.page.reload();
        await this.page.waitForLoadState('networkidle');
        await expect(this.selectedPackagesList.filter({ hasText: pkgName })).toHaveCount(0, { timeout: 5000 });
        const countAfter = await this.getSelectedPackagesCountFromHeader();
        expect(countAfter).toBe(countBefore);
    }

    async verifyPackageAddedToSelected(packageName: string) {
        await expect(this.selectedPackagesList.filter({ hasText: packageName })).toHaveCount(1, { timeout: 5000 });
    }

    async verifyPackageNotAddedToSelected(packageName: string) {
        await expect(this.selectedPackagesList.filter({ hasText: packageName })).toHaveCount(0);
    }

    async verifySelectedPackagesCountIncremented(initialCount: number) {
        await expect(async () => {
            const newCount = await this.getSelectedPackagesCountFromHeader();
            expect(newCount).toBe(initialCount + 1);
        }).toPass({ timeout: 10000 });
    }

    async clickSaveChanges() {
        await expect(this.saveChangesBtn).toBeVisible({ timeout: 5000 });
        await this.saveChangesBtn.click();
    }

    async verifyModificationProgressAlert(expectedMessage: string) {
        await expect(this.swalPopup).toBeVisible({ timeout: 10000 });
        await expect(this.swalPopup).toHaveText(new RegExp(expectedMessage, 'i'));
    }

    async verifySaveButtonLockedOrProgressActive() {
        const isSwalVisible = await this.swalPopup.isVisible().catch(() => false);
        const isBannerVisible = await this.progressBanner.isVisible().catch(() => false);
        const isDisabled = await this.saveChangesBtn.isDisabled().catch(() => false);
        expect(isSwalVisible || isBannerVisible || isDisabled).toBeTruthy();
    }
}

