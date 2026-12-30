import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../BasePage';

export interface CourseWidgetConfig {
  heading: string;
  description: string;
  cardStyle: string;
  hasViewAll: boolean;
  hasCarousel: boolean;
  expectedCards: string[];
}

export class CoursePage extends BasePage {
  readonly courseNavLink: Locator;

  constructor(page: Page) {
    super(page);
    this.courseNavLink = page.getByRole('link', { name: 'Course', exact: true });
  }

  private getPortalBaseUrl(): string {
    const portalUrl = process.env.PORTAL_URL;
    if (!portalUrl) throw new Error('PORTAL_URL is not defined in .env');
    return portalUrl.replace(/\/+$/, '');
  }

  async goto(route = '/portal/v2/custom/course', heading = 'Course Directory'): Promise<void> {
    await this.page.goto(`${this.getPortalBaseUrl()}${route}`, { waitUntil: 'domcontentloaded' });
    await this.verifyCoursePageLoaded(heading);
  }

  async verifyCoursePageLoaded(heading = 'Course Directory'): Promise<void> {
    await expect(this.getWidgetHeading(heading)).toBeVisible({ timeout: 20000 });
  }

  async verifyCourseNavLinkVisible(): Promise<void> {
    await expect(this.courseNavLink).toBeVisible({ timeout: 15000 });
  }

  getWidgetHeading(widgetName: string): Locator {
    return this.page.locator('.grp-widget-title').filter({ hasText: widgetName }).first();
  }

  getWidgetContainer(widgetName: string): Locator {
    return this.getWidgetHeading(widgetName).locator('xpath=ancestor::div[contains(@class,"var-padding")][1]');
  }

  private getWidgetCards(widget: CourseWidgetConfig): Locator {
    const container = this.getWidgetContainer(widget.heading);
    const scope = widget.hasCarousel ? container.locator('.react-multi-carousel-item a') : container.locator('li a');
    return scope.filter({ hasNotText: /^View all$/i });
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

  async verifyWidgetValidCards(widget: CourseWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const cards = this.getWidgetCards(widget);
    await expect(cards.first()).toBeAttached({ timeout: 15000 });
    expect(await cards.count()).toBeGreaterThan(0);

    const firstTitle = ((await cards.first().getAttribute('title')) || (await cards.first().innerText())).trim();
    expect(firstTitle.length).toBeGreaterThan(0);
  }

  async verifyWidgetExpectedCards(widget: CourseWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const cards = this.getWidgetCards(widget);
    await expect(cards.first()).toBeAttached({ timeout: 15000 });
    const count = await cards.count();
    const titles: string[] = [];
    for (let i = 0; i < count; i++) {
      const card = cards.nth(i);
      const label = ((await card.getAttribute('title')) || (await card.innerText())).trim();
      if (label) titles.push(label);
    }
    for (const expected of widget.expectedCards) {
      expect(titles).toContain(expected);
    }
  }

  async verifyWidgetCardStyle(widget: CourseWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const firstCard = this.getWidgetCards(widget).first();
    await expect(firstCard).toBeAttached({ timeout: 15000 });
    const imgCount = await firstCard.locator('img').count();
    const text = (await firstCard.innerText()).trim();

    if (widget.cardStyle === 'onlyImage') {
      expect(imgCount).toBeGreaterThan(0);
      expect(text).toBe('');
    } else if (widget.cardStyle === 'onlyName') {
      expect(imgCount).toBe(0);
      expect(text.length).toBeGreaterThan(0);
    } else {
      expect(imgCount).toBeGreaterThan(0);
      expect(text.length).toBeGreaterThan(0);
    }
  }

  async verifyWidgetViewAllBehavior(widget: CourseWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const viewAll = container.locator('a').filter({ hasText: /^View all$/i }).first();

    if (!widget.hasViewAll) {
      await expect(viewAll).not.toBeVisible();
      return;
    }

    await expect(viewAll).toBeVisible({ timeout: 10000 });
    await viewAll.click();
    await this.page.waitForURL(/\/(viewAll|results\/course)/i, { timeout: 15000 });
    expect(this.page.url()).toMatch(/\/(viewAll|results\/course)/i);
  }

  async verifyWidgetCarouselControls(widget: CourseWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const nextBtn = container.locator('.react-multiple-carousel__arrow--right').first();
    await expect(nextBtn).toBeVisible({ timeout: 10000 });
    await nextBtn.click();
    const prevBtn = container.locator('.react-multiple-carousel__arrow--left').first();
    await expect(prevBtn).toBeVisible({ timeout: 10000 });
    await prevBtn.click();
  }

  async verifyWidgetCardNavigation(widget: CourseWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const initialUrl = this.page.url();
    const firstCard = this.getWidgetCards(widget).first();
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
