import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../BasePage';

export class SubMenuPage extends BasePage {
  readonly subMenuTrigger: Locator;
  readonly subMenuDropdown: Locator;
  readonly breadcrumbItems: Locator;

  constructor(page: Page) {
    super(page);
    this.subMenuTrigger = page.locator('.head-menu .menu-btn').filter({ hasText: 'Sub Menus' }).first();
    this.subMenuDropdown = page.locator('.head-menu .cnav-dropdown').first();
    this.breadcrumbItems = page.locator('li.breadcrumb-item');
  }

  private getPortalBaseUrl(): string {
    const portalUrl = process.env.PORTAL_URL;
    if (!portalUrl) throw new Error('PORTAL_URL is not defined in .env');
    return portalUrl.replace(/\/+$/, '');
  }

  async gotoHome(): Promise<void> {
    await this.page.goto(`${this.getPortalBaseUrl()}/portal/v2/default/home`, { waitUntil: 'domcontentloaded' });
    await expect(this.subMenuTrigger).toBeVisible({ timeout: 20000 });
  }

  async verifyTriggerVisible(label: string): Promise<void> {
    await expect(this.subMenuTrigger).toBeVisible({ timeout: 15000 });
    await expect(this.subMenuTrigger).toContainText(label);
  }

  async hoverTrigger(): Promise<void> {
    await expect(this.subMenuTrigger).toBeVisible({ timeout: 15000 });
    await this.subMenuTrigger.hover();
    await expect(this.subMenuDropdown).toBeVisible({ timeout: 10000 });
  }

  async verifySubMenuItemVisible(itemName: string): Promise<void> {
    const item = this.subMenuDropdown.locator('a.menu-btn').filter({ hasText: itemName }).first();
    await expect(item).toBeVisible({ timeout: 10000 });
  }

  async verifyDropdownClosesOnOutsideClick(): Promise<void> {
    await this.page.locator('body').click({ position: { x: 10, y: 300 } });
    await expect(this.subMenuDropdown).not.toBeVisible({ timeout: 10000 });
  }

  async navigateViaSubMenu(itemName: string, expectedPath: string): Promise<void> {
    await this.hoverTrigger();
    const item = this.subMenuDropdown.locator('a.menu-btn').filter({ hasText: itemName }).first();
    await item.click();
    await this.page.waitForURL(new RegExp(expectedPath), { timeout: 15000 });
    expect(this.page.url()).toContain(expectedPath);
  }

  async navigateDirectly(route: string): Promise<void> {
    await this.page.goto(`${this.getPortalBaseUrl()}${route}`, { waitUntil: 'domcontentloaded' });
    await expect(this.breadcrumbItems.first()).toBeVisible({ timeout: 15000 });
  }

  async verifyBreadcrumbs(expectedItems: string[]): Promise<void> {
    for (const label of expectedItems) {
      await expect(this.breadcrumbItems.filter({ hasText: label }).first()).toBeVisible({ timeout: 10000 });
    }
  }

  async verifySectionHeadings(headings: string[]): Promise<void> {
    for (const heading of headings) {
      await expect(this.page.locator('h1, h2, h3').filter({ hasText: heading }).first()).toBeVisible({
        timeout: 15000,
      });
    }
  }

  async verifyInterMenuNavigation(
    subMenuItemName: string,
    subMenuPath: string,
    secondaryNavLabel: string,
    secondaryPattern: string
  ): Promise<void> {
    await this.navigateViaSubMenu(subMenuItemName, subMenuPath);
    const secondaryLink = this.page.locator('.head-menu a.menu-btn').filter({ hasText: secondaryNavLabel }).first();
    await secondaryLink.click();
    await this.page.waitForURL(new RegExp(secondaryPattern), { timeout: 15000 });
    await this.navigateViaSubMenu(subMenuItemName, subMenuPath);
  }
}
