import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../BasePage';

export class HomeExtendedPage extends BasePage {
  readonly bannerImage: Locator;

  constructor(page: Page) {
    super(page);
    this.bannerImage = page.locator('.banner-img, .carousel img, .home-banner img, [class*="banner" i] img').first();
  }

  private getPortalBaseUrl(): string {
    const portalUrl = process.env.PORTAL_URL;
    if (!portalUrl) throw new Error('PORTAL_URL is not defined in .env');
    return portalUrl.replace(/\/+$/, '');
  }

  async gotoHome(route = '/portal/v2/default/home'): Promise<void> {
    await this.page.goto(`${this.getPortalBaseUrl()}${route}`, { waitUntil: 'domcontentloaded' });
    await expect(this.page.locator('.grp-widget-title').first()).toBeVisible({ timeout: 20000 });
  }

  getWidgetContainer(widgetTitle: string): Locator {
    return this.page
      .locator('.grp-widget-title')
      .filter({ hasText: widgetTitle })
      .first()
      .locator('xpath=ancestor::div[contains(@class,"var-padding")][1]');
  }

  private getWidgetCards(widgetTitle: string): Locator {
    return this.getWidgetContainer(widgetTitle)
      .locator('li a, .react-multi-carousel-item a')
      .filter({ hasNotText: /^View all$/i });
  }

  async verifyBannerVisible(): Promise<void> {
    await expect(this.bannerImage).toBeVisible({ timeout: 15000 });
  }

  async verifyWidgetsInOrder(expectedOrder: string[]): Promise<void> {
    await expect
      .poll(
        async () => (await this.page.locator('.grp-widget-title').allInnerTexts()).map((t) => t.trim()),
        { timeout: 15000 }
      )
      .toEqual(expectedOrder);
  }

  async verifyWidgetCardsPresentAndExpected(widgetTitle: string, expectedCards: string[]): Promise<void> {
    const container = this.getWidgetContainer(widgetTitle);
    await container.scrollIntoViewIfNeeded();
    const cards = this.getWidgetCards(widgetTitle);
    await expect(cards.first()).toBeVisible({ timeout: 10000 });

    const count = await cards.count();
    const actualTitles: string[] = [];
    for (let i = 0; i < count; i++) {
      const card = cards.nth(i);
      const label = ((await card.getAttribute('title')) || (await card.innerText())).trim();
      expect(label.length).toBeGreaterThan(0);
      actualTitles.push(label);
    }

    for (const expected of expectedCards) {
      expect(actualTitles).toContain(expected);
    }
  }

  async verifyNoDuplicateCardTitles(widgetTitle: string): Promise<void> {
    const container = this.getWidgetContainer(widgetTitle);
    await container.scrollIntoViewIfNeeded();
    const cards = this.getWidgetCards(widgetTitle);
    await expect(cards.first()).toBeVisible({ timeout: 10000 });
    const count = await cards.count();
    const titles: string[] = [];
    for (let i = 0; i < count; i++) {
      const label = ((await cards.nth(i).getAttribute('title')) || (await cards.nth(i).innerText())).trim();
      titles.push(label);
    }
    expect(new Set(titles).size).toBe(titles.length);
  }

  async verifyContentTypesHaveNumericCounts(widgetTitle: string): Promise<void> {
    const container = this.getWidgetContainer(widgetTitle);
    await container.scrollIntoViewIfNeeded();
    const cards = this.getWidgetCards(widgetTitle);
    await expect(cards.first()).toBeVisible({ timeout: 10000 });
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const text = (await cards.nth(i).innerText()).trim();
      expect(text).toMatch(/\d+/);
    }
  }

  async verifyWidgetCardNavigates(widgetTitle: string): Promise<void> {
    const container = this.getWidgetContainer(widgetTitle);
    await container.scrollIntoViewIfNeeded();
    const initialUrl = this.page.url();
    const firstCard = this.getWidgetCards(widgetTitle).first();
    const [newTab] = await Promise.all([
      this.page.context().waitForEvent('page', { timeout: 10000 }).catch(() => null),
      firstCard.evaluate((el) => (el as HTMLElement).click()),
    ]);

    if (newTab) {
      await newTab.waitForLoadState('domcontentloaded').catch(() => {});
      expect(newTab.url()).not.toBe('about:blank');
      await newTab.close();
      await this.page.bringToFront();
      return;
    }

    await this.page.waitForURL((url) => url.toString() !== initialUrl, { timeout: 15000 });
    expect(this.page.url()).not.toBe(initialUrl);
  }

  async verifyQuickLinkOpensNewTab(widgetTitle: string): Promise<void> {
    const container = this.getWidgetContainer(widgetTitle);
    await container.scrollIntoViewIfNeeded();
    const firstCard = this.getWidgetCards(widgetTitle).first();
    await expect(firstCard).toBeVisible({ timeout: 10000 });
    const [newTab] = await Promise.all([
      this.page.context().waitForEvent('page', { timeout: 15000 }),
      firstCard.click(),
    ]);
    await newTab.waitForLoadState('domcontentloaded');
    expect(newTab.url()).not.toBe('about:blank');
    await newTab.close();
    await this.page.bringToFront();
  }

  async verifyWidgetViewAllNavigates(widgetTitle: string): Promise<void> {
    const container = this.getWidgetContainer(widgetTitle);
    await container.scrollIntoViewIfNeeded();
    const viewAll = container.locator('a').filter({ hasText: /^View all$/i }).first();
    await expect(viewAll).toBeVisible({ timeout: 10000 });
    await viewAll.click();
    await this.page.waitForURL(/\/(viewAll|results\/course)/i, { timeout: 15000 });
    expect(this.page.url()).toMatch(/\/(viewAll|results\/course)/i);
  }

  async verifyTopSearchWidgetHasResults(widgetTitle: string): Promise<void> {
    const container = this.getWidgetContainer(widgetTitle);
    await container.scrollIntoViewIfNeeded();
    const cards = container.locator('.grid-view-card');
    await expect(cards.first()).toBeVisible({ timeout: 15000 });
    expect(await cards.count()).toBeGreaterThan(0);
    await expect(container).toContainText(/Showing results for/i);
  }

  async verifyWidgetsPersistAfterReturn(expectedOrder: string[], targetRoute: string): Promise<void> {
    await this.page.goto(`${this.getPortalBaseUrl()}${targetRoute}`, { waitUntil: 'domcontentloaded' });
    await this.gotoHome();
    await this.verifyWidgetsInOrder(expectedOrder);
  }
}
