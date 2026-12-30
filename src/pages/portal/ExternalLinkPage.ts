import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../BasePage';

export class ExternalLinkPage extends BasePage {
  readonly externalLinkTopNav: Locator;
  readonly moreMenuButton: Locator;
  readonly externalLinkOverflowItem: Locator;

  constructor(page: Page) {
    super(page);
    this.externalLinkTopNav = page.locator('.head-menu a.menu-btn').filter({ hasText: 'External Link' }).first();
    this.moreMenuButton = page.locator('div[title="More"]').first();
    this.externalLinkOverflowItem = page.locator('a.side-menu-btn').filter({ hasText: 'External Link' }).first();
  }

  private getPortalBaseUrl(): string {
    const portalUrl = process.env.PORTAL_URL;
    if (!portalUrl) throw new Error('PORTAL_URL is not defined in .env');
    return portalUrl.replace(/\/+$/, '');
  }

  private async getVisibleExternalLink(): Promise<Locator> {
    if (await this.externalLinkTopNav.isVisible().catch(() => false)) {
      return this.externalLinkTopNav;
    }
    await expect(this.moreMenuButton).toBeVisible({ timeout: 15000 });
    await this.moreMenuButton.hover();
    if (!(await this.externalLinkOverflowItem.isVisible({ timeout: 3000 }).catch(() => false))) {
      await this.moreMenuButton.click();
    }
    await expect(this.externalLinkOverflowItem).toBeVisible({ timeout: 10000 });
    return this.externalLinkOverflowItem;
  }

  async gotoHome(): Promise<void> {
    await this.page.goto(`${this.getPortalBaseUrl()}/portal/v2/default/home`, { waitUntil: 'domcontentloaded' });
    await this.page.waitForLoadState('networkidle').catch(() => {});
  }

  async verifyMenuVisible(expectedLabel: string): Promise<void> {
    const link = await this.getVisibleExternalLink();
    await expect(link).toBeVisible({ timeout: 15000 });
    await expect(link).toContainText(expectedLabel);
  }

  async verifyMenuClickable(): Promise<void> {
    const link = await this.getVisibleExternalLink();
    await expect(link).toBeEnabled({ timeout: 10000 });
    const cursor = await link.evaluate((el) => window.getComputedStyle(el).cursor);
    expect(cursor).toBe('pointer');
  }

  async verifyOpensNewTabWithExpectedDomain(expectedDomainPattern: string): Promise<void> {
    const link = await this.getVisibleExternalLink();
    const [newTab] = await Promise.all([
      this.page.context().waitForEvent('page', { timeout: 15000 }),
      link.click(),
    ]);
    await newTab.waitForLoadState('domcontentloaded');
    expect(newTab.url().toLowerCase()).toContain(expectedDomainPattern.toLowerCase());
    await newTab.close();
    await this.page.bringToFront();
  }

  async verifyOriginalPortalTabUnchanged(): Promise<void> {
    const link = await this.getVisibleExternalLink();
    const urlBefore = this.page.url();
    const [newTab] = await Promise.all([
      this.page.context().waitForEvent('page', { timeout: 15000 }),
      link.click(),
    ]);
    await newTab.waitForLoadState('domcontentloaded');
    await newTab.close();
    await this.page.bringToFront();
    expect(this.page.url()).toBe(urlBefore);
  }

  async verifyMenuPersistsOnSubPage(subRoute: string, expectedLabel: string): Promise<void> {
    await this.page.goto(`${this.getPortalBaseUrl()}${subRoute}`, { waitUntil: 'domcontentloaded' });
    await this.page.waitForLoadState('networkidle').catch(() => {});
    await this.verifyMenuVisible(expectedLabel);
  }
}
