import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { AdminHeader } from '../../components/admin/AdminHeader';

export class AdminBasePage extends BasePage {
    public readonly sidebar: AdminSidebar;
    public readonly header: AdminHeader;

    constructor(page: Page) {
        super(page);
        this.sidebar = new AdminSidebar(page);
        this.header = new AdminHeader(page);
    }

    async navigateIfNotCurrent(expectedSubUrl: string) {
        const fullUrl = `${process.env.ADMIN_TEST_URL}/librarian/v2/elibrarySetup${expectedSubUrl}`;
        if (!this.page.url().includes(expectedSubUrl) || this.page.url().includes('sessionExpired') || this.page.url().includes('signIn')) {
            await this.page.goto(fullUrl);
            await this.page.waitForLoadState('domcontentloaded');
        }
        await this.page.keyboard.press('Escape').catch(() => {});
    }
}
