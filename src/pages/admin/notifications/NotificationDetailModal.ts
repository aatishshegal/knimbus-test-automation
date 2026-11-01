import { Locator, Page, expect } from '@playwright/test';

export class NotificationDetailModal {
    readonly page: Page;
    readonly modal: Locator;
    readonly modalTitle: Locator;
    readonly closeBtn: Locator;
    readonly titleInput: Locator;
    readonly descTextarea: Locator;
    readonly groupInput: Locator;

    constructor(page: Page) {
        this.page = page;
        this.modal = page.locator('.modal.show');
        this.modalTitle = this.modal.locator('h4');
        this.closeBtn = this.modal.locator('.custom-modal-close');
        this.titleInput = this.modal.locator('input[placeholder="Notification Title"]');
        this.descTextarea = this.modal.locator('textarea#notification-text-area');
        this.groupInput = this.modal.locator('input[placeholder="Group Names"]');
    }

    async verifyModalVisible(expectedTitle: string) {
        await expect(this.modal).toBeVisible({ timeout: 10000 });
        await expect(this.modalTitle).toHaveText(expectedTitle);
    }

    async verifyReadOnlyFields() {
        await expect(this.titleInput).toBeVisible();
        await expect(this.titleInput).toHaveAttribute('readonly', '');

        await expect(this.descTextarea).toBeVisible();
        await expect(this.descTextarea).toHaveAttribute('readonly', '');

        await expect(this.groupInput).toBeVisible();
        await expect(this.groupInput).toHaveAttribute('readonly', '');
    }

    async verifyNotificationContent(expectedTitle: string, expectedDesc: string) {
        await expect(this.titleInput).toHaveValue(expectedTitle);
        await expect(this.descTextarea).toHaveValue(expectedDesc);
    }

    async closeModal() {
        await this.closeBtn.click();
        await expect(this.modal).not.toBeVisible({ timeout: 5000 });
    }

    async closeViaEscape() {
        await this.page.keyboard.press('Escape');
        await expect(this.modal).not.toBeVisible({ timeout: 5000 });
    }
}

