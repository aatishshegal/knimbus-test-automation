import { Page } from '@playwright/test';

export class AdminSidebar {
    protected page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    /**
     * Helper to navigate to a sub-menu item while safely handling the animated SPA accordion toggle.
     * @param groupTitle The title of the parent expandable menu (e.g. 'User Management')
     * @param itemName The text of the target link to click (e.g. 'Security Settings')
     */
    private async navigateToSubMenu(groupTitle: string, itemName: string) {
        // Step 1: Find the parent container (list item or div) that contains the group title.
        // This prevents strict mode violations when multiple submenus share the same name (e.g. "Overview")
        const groupContainer = this.page.locator('li, .ps-menuitem-root, .menu-group').filter({ hasText: groupTitle }).first();
        
        // Step 2: Look for the specific link strictly INSIDE that group container
        const targetLink = groupContainer.getByRole('link', { name: itemName, exact: true });
        
        let isVisible = false;
        try {
            isVisible = await targetLink.isVisible({ timeout: 1000 });
        } catch(e) {
            isVisible = false;
        }

        if (!isVisible) {
            // Click the title to expand the accordion
            await this.page.getByTitle(groupTitle, { exact: true }).click();
            await targetLink.waitFor({ state: 'visible', timeout: 5000 });
        }
        
        try {
            await targetLink.click({ timeout: 2000 });
        } catch (e) {
            await targetLink.evaluate((node) => (node as HTMLElement).click());
        }
    }

    // ==========================================
    // UTILITIES > User Management
    // ==========================================

    async navigateToOverview() {
        await this.navigateToSubMenu('User Management', 'Overview');
    }

    async navigateToAddSingleUser() {
        await this.navigateToSubMenu('User Management', 'Add Single User');
    }

    async navigateToAddMultipleUsers() {
        await this.navigateToSubMenu('User Management', 'Add Multiple Users');
    }

    async navigateToUserProfileSettings() {
        await this.navigateToSubMenu('User Management', 'User Profile Settings');
    }

    async navigateToSecuritySettings() {
        await this.navigateToSubMenu('User Management', 'Security Settings');
    }

    async navigateToManageUsers() {
        await this.navigateToSubMenu('User Management', 'Manage Users');
    }

    async navigateToContentGroups() {
        await this.navigateToSubMenu('User Management', 'Content Groups');
    }

    async navigateToServiceGroups() {
        await this.navigateToSubMenu('User Management', 'Service Groups');
    }

    // ==========================================
    // UTILITIES > Notifications
    // ==========================================

    async navigateToNotifications() {
        const link = this.page.locator('a[title="Notifications"], a[label="Notifications"]').first();
        await link.click();
    }

    // ==========================================
    // SETUP > Content
    // ==========================================
    
    async navigateToInstituteSubscriptions() {
        const contentSubmenu = this.page.locator('li.ps-submenu-root').filter({ hasText: 'Institute Subscriptions' });
        const targetLink = contentSubmenu.getByRole('link', { name: 'Institute Subscriptions', exact: true });
        
        let isVisible = false;
        try {
            isVisible = await targetLink.isVisible({ timeout: 1000 });
        } catch(e) {
            isVisible = false;
        }

        if (!isVisible) {
            await contentSubmenu.locator('a.ps-menu-button').first().click();
            await targetLink.waitFor({ state: 'visible', timeout: 5000 });
        }
        
        try {
            await targetLink.click({ timeout: 2000 });
        } catch (e) {
            await targetLink.evaluate((node) => (node as HTMLElement).click());
        }
    }

    async navigateToOffCampusAccess() {
        const contentSubmenu = this.page.locator('li.ps-submenu-root').filter({ hasText: 'Off-Campus Access' });
        const targetLink = contentSubmenu.getByRole('link', { name: 'Off-Campus Access', exact: true });
        
        let isVisible = false;
        try {
            isVisible = await targetLink.isVisible({ timeout: 1000 });
        } catch(e) {
            isVisible = false;
        }

        if (!isVisible) {
            await contentSubmenu.locator('a.ps-menu-button').first().click();
            await targetLink.waitFor({ state: 'visible', timeout: 5000 });
        }
        
        try {
            await targetLink.click({ timeout: 2000 });
        } catch (e) {
            await targetLink.evaluate((node) => (node as HTMLElement).click());
        }
    }

    async navigateToSections() {
        const contentSubmenu = this.page.locator('li.ps-submenu-root').filter({ hasText: 'Content' });
        const targetLink = this.page.locator('a[href="/librarian/v2/elibrarySetup/content/sections"], a[label="Sections"], a[title="Sections"]').first();
        
        let isVisible = false;
        try {
            isVisible = await targetLink.isVisible({ timeout: 1000 });
        } catch(e) {
            isVisible = false;
        }

        if (!isVisible) {
            await contentSubmenu.locator('a.ps-menu-button').first().click();
            await targetLink.waitFor({ state: 'visible', timeout: 5000 });
        }
        
        try {
            await targetLink.click({ timeout: 2000 });
        } catch (e) {
            await targetLink.evaluate((node) => (node as HTMLElement).click());
        }
    }

    async navigateToUsefulLinks() {
        const contentSubmenu = this.page.locator('li.ps-submenu-root').filter({ hasText: 'Content' });
        const targetLink = this.page.locator('a[href="/librarian/v2/elibrarySetup/content/usefulLinks"], a[label="Useful Links"]').first();
        
        let isVisible = false;
        try {
            isVisible = await targetLink.isVisible({ timeout: 1000 });
        } catch(e) {
            isVisible = false;
        }

        if (!isVisible) {
            await contentSubmenu.locator('a.ps-menu-button').first().click();
            await targetLink.waitFor({ state: 'visible', timeout: 5000 });
        }
        
        try {
            await targetLink.click({ timeout: 2000 });
        } catch (e) {
            await targetLink.evaluate((node) => (node as HTMLElement).click());
        }
    }

    // ==========================================
    // SETUP > Library Settings
    // ==========================================

    async navigateToLibrarySettings() {
        const targetLink = this.page.locator('a[href="/librarian/v2/elibrarySetup/librarySettings"], a[title="Library Settings"]').first();
        try {
            await targetLink.click({ timeout: 2000 });
        } catch (e) {
            await targetLink.evaluate((node) => (node as HTMLElement).click());
        }
    }

    // (We will add more methods here as needed for specific test cases)
}
