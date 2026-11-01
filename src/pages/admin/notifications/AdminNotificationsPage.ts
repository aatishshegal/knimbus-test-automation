import { Locator, Page, expect } from '@playwright/test';
import { AdminBasePage } from '../AdminBasePage';
import { NotificationDetailModal } from './NotificationDetailModal';

export class AdminNotificationsPage extends AdminBasePage {
    // Header & Navigation
    readonly breadcrumb: Locator;
    readonly pageTitle: Locator;
    readonly createNotificationBtn: Locator;

    // Sent Notifications Table
    readonly table: Locator;
    readonly tableHeaders: Locator;
    readonly sortLink: Locator;
    readonly sortIcon: Locator;
    readonly tableRows: Locator;
    readonly firstRowTitle: Locator;
    readonly firstRowDate: Locator;
    readonly loadMoreBtn: Locator;

    // Search Controls
    readonly searchInput: Locator;
    readonly searchBtn: Locator;
    readonly clearBtn: Locator;
    readonly tableBody: Locator;

    // Create Notification View
    readonly createForm: Locator;
    readonly webRadio: Locator;
    readonly mobileRadio: Locator;
    readonly bothRadio: Locator;
    readonly titleInput: Locator;
    readonly descriptionTextarea: Locator;
    readonly descErrorText: Locator;
    readonly charCounter: Locator;
    readonly recipientDropdown: Locator;
    readonly anyUsersBtn: Locator;
    readonly selectUsersBtn: Locator;
    readonly selectAllUsersBtn: Locator;
    readonly firstUserCheckboxBtn: Locator;
    readonly updateUsersBtn: Locator;
    readonly supportedHtmlNote: Locator;
    readonly sendBtn: Locator;
    readonly cancelBtn: Locator;

    constructor(page: Page) {
        super(page);

        // Header & Navigation
        this.breadcrumb = page.locator('.menu-label-breadcrumb');
        this.pageTitle = page.locator('.menu-label-name');
        this.createNotificationBtn = page.locator('button.create-notification-btn');

        // Table
        this.table = page.locator('table');
        this.tableHeaders = page.locator('th');
        this.sortLink = page.locator('th a.sorting-icons');
        this.sortIcon = this.sortLink.locator('svg');
        this.tableRows = page.locator('tbody tr');
        this.firstRowTitle = page.locator('tbody tr:first-child .custom-table-tr-title');
        this.firstRowDate = page.locator('tbody tr:first-child td').nth(4);
        this.loadMoreBtn = page.locator('button.show-more-btn');

        // Search
        this.searchInput = page.locator('#table-search');
        this.searchBtn = page.locator('button.table-search-btn');
        this.clearBtn = page.locator('a.table-search-clr-btn');
        this.tableBody = page.locator('tbody');

        // Create View
        this.createForm = page.locator('form').filter({ hasText: /Select notification type/i });
        this.webRadio = page.locator('#Notification-Type-Web');
        this.mobileRadio = page.locator('#Notification-Type-Mobile');
        this.bothRadio = page.locator('#Notification-Type-Both');
        this.titleInput = page.locator('input[name="title"]');
        this.descriptionTextarea = page.locator('textarea[name="description"]');
        this.descErrorText = page.locator('small.notification-form-errortxt, .notification-form-errortxt');
        this.charCounter = page.locator('text=/\\d+\\s*characters remaining/i');
        this.recipientDropdown = page.locator('select.create-notification-ra-list');
        this.anyUsersBtn = page.getByRole('button', { name: /^Any user\(s\)$/i });
        this.selectUsersBtn = page.getByRole('button', { name: /^Select user\(s\)$/i });
        this.selectAllUsersBtn = page.getByRole('button', { name: /Select all users/i });
        this.firstUserCheckboxBtn = page.getByRole('button', { name: /^Select user /i }).first();
        this.updateUsersBtn = page.getByRole('button', { name: /^Update$/i });
        this.supportedHtmlNote = page.locator('div, p').filter({ hasText: /Supported HTML tags:/i }).first();
        this.sendBtn = page.locator('button').filter({ hasText: /^Send notification$/i });
        this.cancelBtn = page.locator('button').filter({ hasText: /^Cancel$/i });
    }

    // ==========================================
    // Table & Pagination Methods
    // ==========================================

    async verifyTableHeaders(expectedHeaders: string[]) {
        for (const header of expectedHeaders) {
            await expect(this.tableHeaders.filter({ hasText: new RegExp(header, 'i') })).toBeVisible();
        }
    }

    /**
     * Verifies that if total records exceed 10, the initial batch displayed is exactly 10;
     * otherwise, displays up to 10 records.
     */
    async verifyBatchLimit(maxLimit: number) {
        await this.tableRows.first().waitFor({ state: 'visible', timeout: 10000 });
        const count = await this.tableRows.count();
        const hasLoadMore = await this.loadMoreBtn.isVisible().catch(() => false);
        if (hasLoadMore) {
            expect(count).toBe(maxLimit);
        } else {
            expect(count).toBeLessThanOrEqual(maxLimit);
        }
    }

    async cycleColumnSorting() {
        await this.sortLink.waitFor({ state: 'visible', timeout: 5000 });
        const icon = this.sortLink.locator('svg');
        const initialIcon = (await icon.getAttribute('data-icon')) || 'sort';

        // Clicking sort link updates sorting state
        await this.sortLink.click();
        await this.page.waitForTimeout(600);
        await this.sortLink.click();
        await this.page.waitForTimeout(600);

        const updatedIcon = (await icon.getAttribute('data-icon')) || '';
        expect(['caret-down', 'caret-up']).toContain(updatedIcon);

        // Click again to cycle to reverse order
        await this.sortLink.click();
        await this.page.waitForTimeout(600);
        const finalIcon = (await icon.getAttribute('data-icon')) || '';
        expect(finalIcon).not.toBe(updatedIcon);
    }

    async clickLoadMore() {
        await this.loadMoreBtn.waitFor({ state: 'visible', timeout: 5000 });
        const initialCount = await this.tableRows.count();
        await this.loadMoreBtn.click();
        await expect(async () => {
            const newCount = await this.tableRows.count();
            expect(newCount).toBeGreaterThan(initialCount);
        }).toPass({ timeout: 10000 });
    }

    async verifyFirstRowDateFormat() {
        await this.tableRows.first().waitFor({ state: 'visible', timeout: 10000 });
        await expect(async () => {
            const dateText = (await this.tableRows.first().locator('td').nth(4).innerText()).trim();
            expect(dateText).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        }).toPass({ timeout: 10000 });
    }

    async openFirstNotificationDetail(): Promise<NotificationDetailModal> {
        await this.firstRowTitle.waitFor({ state: 'visible', timeout: 10000 });
        await this.firstRowTitle.click();
        const modal = new NotificationDetailModal(this.page);
        await modal.modal.waitFor({ state: 'visible', timeout: 5000 });
        return modal;
    }

    // ==========================================
    // Search Methods
    // ==========================================

    async searchNotification(keyword: string) {
        await this.searchInput.fill(keyword);
        await this.searchBtn.click();
        await this.page.waitForTimeout(500);
    }

    async clearSearch() {
        await this.clearBtn.waitFor({ state: 'visible', timeout: 5000 });
        await this.clearBtn.click();
        await expect(this.clearBtn).not.toBeVisible({ timeout: 5000 });
    }

    async verifyEmptySearchMessage(expectedText: string) {
        await expect(this.tableBody).toContainText(expectedText, { timeout: 10000 });
    }

    // ==========================================
    // Create Notification Methods
    // ==========================================

    async openCreateNotification() {
        await this.createNotificationBtn.waitFor({ state: 'visible', timeout: 10000 });
        await this.createNotificationBtn.click();
        await expect(this.createForm).toBeVisible({ timeout: 5000 });
    }

    async selectPlatform(platform: 'Web' | 'Mobile' | 'Both') {
        if (platform === 'Web') {
            await this.webRadio.check();
        } else if (platform === 'Mobile') {
            await this.mobileRadio.check();
        } else {
            await this.bothRadio.check();
        }
        await this.page.waitForTimeout(300);
    }

    async verifyRemainingCharacters(expectedCount: number) {
        await expect(this.charCounter).toHaveText(new RegExp(`${expectedCount}\\s*characters remaining`, 'i'), { timeout: 5000 });
    }

    async verifyPlatformOptionsVisible() {
        await expect(this.webRadio).toBeVisible();
        await expect(this.mobileRadio).toBeVisible();
        await expect(this.bothRadio).toBeVisible();
    }

    async enterTitle(title: string) {
        await this.titleInput.fill(title);
    }

    async enterDescription(desc: string) {
        await this.descriptionTextarea.fill(desc);
    }

    async enterDescriptionAndBlur(desc: string) {
        await this.descriptionTextarea.fill(desc);
        await this.descriptionTextarea.blur();
    }

    async verifyDescMinLengthError(expectedText: string) {
        await expect(this.descErrorText).toBeVisible({ timeout: 5000 });
        await expect(this.descErrorText).toHaveText(expectedText);
    }

    async verifyCharacterCountDecrement(initialLimit: number, text: string) {
        await this.descriptionTextarea.fill(text);
        const expectedRemaining = initialLimit - text.length;
        await this.verifyRemainingCharacters(expectedRemaining);
    }

    async verifyServiceGroupOptionsPopulated() {
        await expect(this.recipientDropdown).toBeVisible({ timeout: 5000 });
        const optionsCount = await this.recipientDropdown.locator('option').count();
        expect(optionsCount).toBeGreaterThan(1);
    }

    async selectServiceGroupByIndex(index: number) {
        await this.recipientDropdown.selectOption({ index });
    }

    async verifySelectedServiceGroupNotEmpty() {
        const val = await this.recipientDropdown.inputValue();
        expect(val).not.toBe('');
        expect(val).not.toBe('Select service group');
    }

    async verifyAnyUsersButtonDisabled() {
        await expect(this.anyUsersBtn).toBeDisabled();
    }

    async verifyAnyUsersButtonEnabled() {
        await expect(this.anyUsersBtn).toBeEnabled();
    }

    async verifySelectUsersButtonEnabled() {
        await expect(this.selectUsersBtn).toBeEnabled();
    }

    async verifySelectUsersButtonDisabled() {
        await expect(this.selectUsersBtn).toBeDisabled();
    }

    async selectUserFromAnyUsersModal() {
        await this.anyUsersBtn.click();
        await expect(this.selectAllUsersBtn).toBeVisible({ timeout: 5000 });
        await this.firstUserCheckboxBtn.click();
        await expect(this.updateUsersBtn).toBeEnabled({ timeout: 5000 });
        await this.updateUsersBtn.click();
        await expect(this.selectAllUsersBtn).not.toBeVisible({ timeout: 5000 });
    }

    async verifyTitleMaxLength(expectedLength: number) {
        await expect(this.titleInput).toHaveAttribute('maxlength', String(expectedLength));
    }

    async verifySendButtonEnabled() {
        await expect(this.sendBtn).toBeEnabled();
    }

    async verifySendButtonDisabled() {
        await expect(this.sendBtn).toBeDisabled();
    }

    async submitNotification() {
        await this.sendBtn.click();
    }

    async verifySuccessAlertAndConfirm(expectedMessage: string) {
        const swal = this.page.locator('.swal2-popup').filter({ hasText: expectedMessage });
        await expect(swal).toBeVisible({ timeout: 10000 });
        const confirmBtn = swal.locator('.swal2-confirm');
        await confirmBtn.click({ timeout: 2000 }).catch(() => {});
        await expect(swal).not.toBeVisible({ timeout: 10000 }).catch(() => {});
    }

    async verifyTopNotificationRecord(
        expectedTitle: string,
        expectedPlatform: string,
        expectedGroup: string,
        expectedUserCount: string
    ) {
        await expect(this.tableRows.first()).toBeVisible({ timeout: 10000 });
        const firstRow = this.tableRows.first();
        await expect(firstRow.locator('td').nth(0)).toContainText(expectedTitle);
        await expect(firstRow.locator('td').nth(1)).toContainText(expectedPlatform);
        await expect(firstRow.locator('td').nth(2)).toContainText(expectedGroup);
        await expect(firstRow.locator('td').nth(3)).toContainText(expectedUserCount);
    }

    async cancelCreateNotification() {
        await this.cancelBtn.click();
        await expect(this.createNotificationBtn).toBeVisible({ timeout: 10000 });
        await expect(this.createForm).not.toBeVisible({ timeout: 10000 });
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
}
