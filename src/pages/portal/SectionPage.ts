import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../BasePage';

export interface SectionListWidgetConfig {
  heading: string;
  description: string;
  cardWrapper: string;
  titleSelector: string;
  hasImage: boolean;
  hasTitle: boolean;
  hasSearch: boolean;
  positiveQuery: string;
  hasViewAll: boolean;
  hasCarousel: boolean;
}

export interface SectionTabbedWidgetConfig {
  heading: string;
  description: string;
  titleSelector: string;
  tabs: string[];
  switchTab: string;
  hasCarousel: boolean;
}

export class SectionPage extends BasePage {
  readonly sectionNavLink: Locator;

  constructor(page: Page) {
    super(page);
    this.sectionNavLink = page.getByRole('link', { name: 'Section', exact: true });
  }

  private getPortalBaseUrl(): string {
    const portalUrl = process.env.PORTAL_URL;
    if (!portalUrl) throw new Error('PORTAL_URL is not defined in .env');
    return portalUrl.replace(/\/+$/, '');
  }

  async goto(route = '/portal/v2/custom/section', heading = 'Library Sections'): Promise<void> {
    await this.page.goto(`${this.getPortalBaseUrl()}${route}`, { waitUntil: 'domcontentloaded' });
    await this.verifySectionPageLoaded(heading);
  }

  async verifySectionPageLoaded(heading = 'Library Sections'): Promise<void> {
    await expect(this.getWidgetHeading(heading)).toBeVisible({ timeout: 20000 });
  }

  async verifySectionNavLinkVisible(): Promise<void> {
    await expect(this.sectionNavLink).toBeVisible({ timeout: 15000 });
  }

  getWidgetHeading(widgetName: string): Locator {
    return this.page.locator('.grp-widget-title').filter({ hasText: widgetName }).first();
  }

  getWidgetContainer(widgetName: string): Locator {
    return this.getWidgetHeading(widgetName).locator('xpath=ancestor::div[contains(@class,"var-padding")][1]');
  }

  private getListCards(widget: SectionListWidgetConfig): Locator {
    const container = this.getWidgetContainer(widget.heading);
    if (widget.hasCarousel) {
      return container.locator(`${widget.cardWrapper} .react-multi-carousel-item`);
    }
    return container
      .locator(`${widget.cardWrapper} ul li`)
      .filter({ hasNotText: /^View all$/i });
  }

  async verifyWidgetHeading(widgetName: string): Promise<void> {
    const heading = this.getWidgetHeading(widgetName);
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeVisible({ timeout: 10000 });
  }

  async verifyWidgetDescription(widgetName: string, expectedDescription: string): Promise<void> {
    const container = this.getWidgetContainer(widgetName);
    await container.scrollIntoViewIfNeeded();
    const desc = container.locator('.grp-widget-desc').first();
    await expect(desc).toBeVisible({ timeout: 10000 });
    await expect(desc).toContainText(expectedDescription);
  }

  async verifyListWidgetCards(widget: SectionListWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const cards = this.getListCards(widget);
    await expect(cards.first()).toBeVisible({ timeout: 10000 });
    expect(await cards.count()).toBeGreaterThan(0);
  }

  async verifyListWidgetCardMediaAndText(widget: SectionListWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const firstCard = this.getListCards(widget).first();
    await expect(firstCard).toBeVisible({ timeout: 10000 });

    if (widget.hasImage) {
      await expect(firstCard.locator('img').first()).toBeVisible({ timeout: 10000 });
    } else {
      await expect(firstCard.locator('img')).toHaveCount(0);
    }

    if (widget.hasTitle && widget.titleSelector) {
      const titleEl = firstCard.locator(widget.titleSelector).first();
      await expect(titleEl).toBeVisible({ timeout: 10000 });
      expect((await titleEl.innerText()).trim().length).toBeGreaterThan(0);
    }
  }

  async verifyListWidgetSearchPositive(widget: SectionListWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const searchInput = container.locator('input[placeholder*="Search" i]').first();
    await expect(searchInput).toBeVisible({ timeout: 10000 });
    await searchInput.fill(widget.positiveQuery);
    const cards = this.getListCards(widget);
    await expect(cards.first()).toBeVisible({ timeout: 10000 });
    const firstCardLink = cards.first().locator('a').first();
    const attrTitle = (await firstCardLink.getAttribute('title')) || '';
    const text = (await cards.first().innerText()) || '';
    expect(`${attrTitle} ${text}`.toLowerCase()).toContain(widget.positiveQuery.toLowerCase());
    await searchInput.fill('');
  }

  async verifyListWidgetSearchNegative(widget: SectionListWidgetConfig, invalidQuery: string): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const searchInput = container.locator('input[placeholder*="Search" i]').first();
    await expect(searchInput).toBeVisible({ timeout: 10000 });
    await searchInput.fill(invalidQuery);
    await expect(this.getListCards(widget)).toHaveCount(0, { timeout: 10000 });
    await searchInput.fill('');
  }

  async verifyListWidgetSearchReset(widget: SectionListWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const searchInput = container.locator('input[placeholder*="Search" i]').first();
    await expect(searchInput).toBeVisible({ timeout: 10000 });
    const initialCount = await this.getListCards(widget).count();
    expect(initialCount).toBeGreaterThan(1);

    await searchInput.fill(widget.positiveQuery);
    await expect.poll(() => this.getListCards(widget).count(), { timeout: 10000 }).toBeLessThan(initialCount);

    await searchInput.fill('');
    await expect.poll(() => this.getListCards(widget).count(), { timeout: 10000 }).toBe(initialCount);
  }

  async verifyListWidgetViewAll(widget: SectionListWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const viewAll = container.locator('a').filter({ hasText: /^View all$/i }).first();

    if (!widget.hasViewAll) {
      await expect(viewAll).not.toBeVisible();
      return;
    }

    await expect(viewAll).toBeVisible({ timeout: 10000 });
    await viewAll.click();
    await this.page.waitForURL(/\/viewAll/i, { timeout: 15000 });
  }

  async verifyListWidgetCarouselControls(widget: SectionListWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const nextBtn = container.locator('.react-multiple-carousel__arrow--right').first();
    await expect(nextBtn).toBeVisible({ timeout: 10000 });
    await nextBtn.click();
    const prevBtn = container.locator('.react-multiple-carousel__arrow--left').first();
    await expect(prevBtn).toBeVisible({ timeout: 10000 });
    await prevBtn.click();
  }

  async verifyListWidgetCardClick(widget: SectionListWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const initialUrl = this.page.url();
    const firstCardLink = this.getListCards(widget).first().locator('a').first();
    await firstCardLink.evaluate((el) => (el as HTMLElement).click());
    await this.page.waitForURL((url) => url.toString() !== initialUrl, { timeout: 15000 });
    expect(this.page.url()).not.toBe(initialUrl);
  }

  async verifyTabbedWidgetTabs(widget: SectionTabbedWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const tabButtons = container.locator('.btn-grp-widget-tabs');
    await expect(tabButtons.first()).toBeVisible({ timeout: 10000 });
    for (const tabName of widget.tabs) {
      await expect(tabButtons.filter({ hasText: tabName }).first()).toBeVisible({ timeout: 10000 });
    }
  }

  async verifyTabbedWidgetTabSwitch(widget: SectionTabbedWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const targetTab = container.locator('.btn-grp-widget-tabs').filter({ hasText: widget.switchTab }).first();
    await expect(targetTab).toBeVisible({ timeout: 10000 });
    const titles = container.locator(widget.titleSelector);
    const beforeTitle = (await titles.first().innerText().catch(() => '')).trim();
    const beforeClass = (await targetTab.getAttribute('class')) || '';
    await targetTab.click();
    await expect
      .poll(async () => (await targetTab.getAttribute('class')) || '', { timeout: 10000 })
      .not.toBe(beforeClass);
    await expect(titles.first()).toBeVisible({ timeout: 15000 });
    await expect
      .poll(async () => (await titles.first().innerText().catch(() => '')).trim(), { timeout: 10000 })
      .not.toBe(beforeTitle);
  }

  async verifyTargetSectionResults(sectionName: string): Promise<void> {
    const card = this.page.locator(`.widgetListNameWithImageCard a[title="${sectionName}"]`).first();
    await expect(card).toBeVisible({ timeout: 10000 });
    await card.click();
    await this.page.waitForURL(/\/results/i, { timeout: 15000 });
    expect(this.page.url()).toContain('/results');
  }

  async verifyResponsiveViewport(
    width: number,
    height: number,
    heading: string,
    restoreViewport: { width: number; height: number }
  ): Promise<void> {
    await this.page.setViewportSize({ width, height });
    await this.verifyWidgetHeading(heading);
    await this.page.setViewportSize(restoreViewport);
  }
}
