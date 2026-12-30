import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../BasePage';

export interface OcaCategory {
  name: string;
  count: number;
  fullText: string;
}

export interface OcaWidgetConfig {
  title: string;
  description: string;
  isTabbed: boolean;
  expectedCategoryCount: number;
  expectedViewAllCount: number;
  searchQuery: string;
  expectedResource: string;
  postSearchCounts: string[];
}

export class OcaPage extends BasePage {
  readonly ocaNavLink: Locator;

  constructor(page: Page) {
    super(page);
    this.ocaNavLink = page.getByRole('link', { name: 'Off-Campus Access', exact: true });
  }

  private getPortalBaseUrl(): string {
    const portalUrl = process.env.PORTAL_URL;
    if (!portalUrl) throw new Error('PORTAL_URL is not defined in .env');
    return portalUrl.replace(/\/+$/, '');
  }

  async goto(route = '/portal/v2/custom/oca', heading = 'Remote Access — Toggle View'): Promise<void> {
    await this.page.goto(`${this.getPortalBaseUrl()}${route}`, { waitUntil: 'domcontentloaded' });
    await this.verifyOcaPageLoaded(heading);
  }

  async verifyOcaNavLinkAndNavigate(heading: string, expectedRoute: string): Promise<void> {
    await this.page.goto(`${this.getPortalBaseUrl()}/portal/v2/default/home`, { waitUntil: 'domcontentloaded' });
    await expect(this.ocaNavLink).toBeVisible({ timeout: 20000 });
    await this.ocaNavLink.click();
    await this.page.waitForURL(new RegExp(expectedRoute), { timeout: 15000 });
    await this.verifyOcaPageLoaded(heading);
  }

  async verifyOcaPageLoaded(heading = 'Remote Access — Toggle View'): Promise<void> {
    await expect(this.getWidgetHeading(heading)).toBeVisible({ timeout: 20000 });
  }

  getWidgetHeading(widgetTitle: string): Locator {
    return this.page.locator('.grp-widget-title').filter({ hasText: widgetTitle }).first();
  }

  getWidgetContainer(widgetTitle: string): Locator {
    return this.getWidgetHeading(widgetTitle).locator('xpath=ancestor::div[contains(@class,"var-padding")][1]');
  }

  private getResourceCards(widgetTitle: string): Locator {
    return this.getWidgetContainer(widgetTitle).locator('li a').filter({ hasNotText: /^View all$/i });
  }

  async verifyWidgetHeaderAndDescription(widget: OcaWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.title);
    await container.scrollIntoViewIfNeeded();
    await expect(this.getWidgetHeading(widget.title)).toBeVisible({ timeout: 10000 });
    const desc = container.locator('.grp-widget-desc').first();
    await expect(desc).toBeVisible({ timeout: 10000 });
    await expect(desc).toContainText(widget.description);
  }

  async verifyWidgetCategoriesAndCounts(widget: OcaWidgetConfig, categories: OcaCategory[]): Promise<void> {
    const container = this.getWidgetContainer(widget.title);
    await container.scrollIntoViewIfNeeded();

    const categoryLocator = widget.isTabbed ? container.locator('button') : container.locator('strong');
    await expect(categoryLocator.first()).toBeVisible({ timeout: 10000 });
    await expect(categoryLocator).toHaveCount(widget.expectedCategoryCount);

    for (const cat of categories) {
      await expect(categoryLocator.filter({ hasText: cat.fullText }).first()).toBeVisible({ timeout: 10000 });
    }

    const viewAllLinks = container.locator('a.viewAll');
    await expect(viewAllLinks).toHaveCount(widget.expectedViewAllCount);
  }

  async verifyTabbedWidgetSwitching(widget: OcaWidgetConfig, categories: OcaCategory[]): Promise<void> {
    const container = this.getWidgetContainer(widget.title);
    await container.scrollIntoViewIfNeeded();

    for (const cat of categories) {
      const tab = container.getByRole('button', { name: cat.fullText }).first();
      await tab.click();
      await expect(this.getResourceCards(widget.title).first()).toBeVisible({ timeout: 10000 });
      expect(await this.getResourceCards(widget.title).count()).toBeGreaterThan(0);
    }
  }

  async verifyWidgetSearchAndReset(widget: OcaWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.title);
    await container.scrollIntoViewIfNeeded();
    const searchInput = container.locator('input.srch-wthn-input').first();
    await expect(searchInput).toBeVisible({ timeout: 10000 });

    const initialCount = await this.getResourceCards(widget.title).count();
    expect(initialCount).toBeGreaterThan(1);

    await searchInput.fill(widget.searchQuery);
    await expect(
      container.locator(`li a[title="${widget.expectedResource}"]`).first()
    ).toBeVisible({ timeout: 10000 });

    for (const postCountText of widget.postSearchCounts) {
      await expect(container.locator('strong').filter({ hasText: postCountText }).first()).toBeVisible({
        timeout: 10000,
      });
    }

    await searchInput.fill('');
    await expect
      .poll(() => this.getResourceCards(widget.title).count(), { timeout: 10000 })
      .toBe(initialCount);
  }

  async verifyResourceOpensNewTab(
    widgetTitle: string,
    resourceTitle: string,
    expectedDomainPattern: string
  ): Promise<void> {
    const container = this.getWidgetContainer(widgetTitle);
    await container.scrollIntoViewIfNeeded();
    const resourceLink = container.locator(`li a[title="${resourceTitle}"]`).first();
    await expect(resourceLink).toBeVisible({ timeout: 10000 });

    const initialUrl = this.page.url();
    const [newTab] = await Promise.all([
      this.page.context().waitForEvent('page', { timeout: 15000 }),
      resourceLink.click(),
    ]);
    await newTab.waitForLoadState('domcontentloaded').catch(() => {});
    expect(newTab.url().toLowerCase()).toContain(expectedDomainPattern.toLowerCase());
    await newTab.close();
    await this.page.bringToFront();
    expect(this.page.url()).toBe(initialUrl);
  }

  async verifyViewAllNavigation(widgetTitle: string): Promise<void> {
    const container = this.getWidgetContainer(widgetTitle);
    await container.scrollIntoViewIfNeeded();
    const viewAll = container.locator('a.viewAll').first();
    await expect(viewAll).toBeVisible({ timeout: 10000 });
    await viewAll.click();
    await this.page.waitForURL(/\/viewAll/i, { timeout: 15000 });
    expect(this.page.url()).toContain('/viewAll');
  }

  async verifyResponsiveViewport(
    width: number,
    height: number,
    heading: string,
    restoreViewport: { width: number; height: number }
  ): Promise<void> {
    await this.page.setViewportSize({ width, height });
    await this.verifyOcaPageLoaded(heading);
    await this.page.setViewportSize(restoreViewport);
  }
}
