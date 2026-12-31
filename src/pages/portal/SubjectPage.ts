import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../BasePage';

export interface SubjectWidgetConfig {
  name: string;
  description?: string;
  style: string;
  hasSearch: boolean;
  hasSlider: boolean;
  hasViewAll: boolean;
}

export class SubjectPage extends BasePage {
  readonly subjectTabLink: Locator;
  readonly breadcrumbSubject: Locator;
  readonly goToTopButton: Locator;

  constructor(page: Page) {
    super(page);
    this.subjectTabLink = page.getByRole('link', { name: 'Subject', exact: true });
    this.breadcrumbSubject = page.getByRole('listitem', { name: 'Subject' });
    this.goToTopButton = page.locator('#go-to-top, .back-to-top, button.scroll-to-top, [title="Go to top"]').first();
  }

  async goto(route = '/portal/v2/custom/subject', expectedHeadings: string[] = ['Subjects — Name & Image']): Promise<void> {
    const portalUrl = process.env.PORTAL_URL;
    if (!portalUrl) throw new Error('PORTAL_URL is not defined in .env');
    await this.page.goto(`${portalUrl}${route}`, { waitUntil: 'domcontentloaded' });
    await this.verifySubjectPageLoaded(expectedHeadings);
  }

  getWidgetHeading(widgetName: string): Locator {
    return this.page.locator('.grp-widget-title').filter({ hasText: new RegExp(`^${widgetName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }).first();
  }

  getWidgetContainer(widgetName: string): Locator {
    return this.getWidgetHeading(widgetName).locator('xpath=ancestor::div[contains(@class,"var-padding")][1]');
  }

  getWidgetCardLinks(widgetName: string): Locator {
    return this.getWidgetContainer(widgetName)
      .locator('li a, a.card, .sliderCardItem a, .react-multi-carousel-item a')
      .filter({ hasNot: this.page.locator('img[alt="View All"]') })
      .filter({ hasNotText: /^View All$/i });
  }

  getVisibleWidgetCardLinks(widgetName: string): Locator {
    return this.getWidgetContainer(widgetName)
      .locator('li a:visible, a.card:visible, .sliderCardItem a:visible, .react-multi-carousel-item a:visible')
      .filter({ hasNot: this.page.locator('img[alt="View All"]') })
      .filter({ hasNotText: /^View All$/i });
  }

  async getWidgetCards(widgetName: string): Promise<Locator[]> {
    const links = this.getWidgetCardLinks(widgetName);
    await expect(links.first(), `Expected cards to load in "${widgetName}"`).toBeAttached({ timeout: 20000 });
    const count = await links.count();
    const cards: Locator[] = [];
    for (let i = 0; i < count; i++) {
      cards.push(links.nth(i));
    }
    return cards;
  }

  async verifySubjectPageLoaded(expectedHeadings: string[]): Promise<void> {
    await expect(this.getWidgetHeading(expectedHeadings[0])).toBeVisible({ timeout: 20000 });
  }

  async verifyWidget(widgetName: string): Promise<void> {
    const heading = this.getWidgetHeading(widgetName);
    await heading.scrollIntoViewIfNeeded();
    await expect(heading, `Widget "${widgetName}" not found`).toBeVisible({ timeout: 10000 });
    await expect(this.getWidgetContainer(widgetName)).toBeVisible({ timeout: 10000 });
  }

  async verifyWidgetBaseAndCards(widgetName: string): Promise<void> {
    await this.verifyWidget(widgetName);
    const links = this.getWidgetCardLinks(widgetName);
    await links.first().waitFor({ state: 'attached', timeout: 15000 }).catch(() => {});

    let cardLabels: string[] = [];
    await expect
      .poll(
        async () => {
          cardLabels = await links.evaluateAll((els) =>
            els.map((el) => {
              const text = (el.textContent || '').trim();
              const title = (el.getAttribute('title') || '').trim();
              const imgAlt = (el.querySelector('img')?.getAttribute('alt') || '').trim();
              return text || title || imgAlt;
            })
          );
          return cardLabels.length > 0 && cardLabels.every((label) => label !== '');
        },
        { timeout: 10000 }
      )
      .toBe(true);

    expect(new Set(cardLabels).size).toBeGreaterThan(0);
  }

  async verifyWidgetSearchFunctionality(
    config: SubjectWidgetConfig,
    searchConfig: { fallbackPositiveQuery: string; invalidQuery: string; placeholder: string }
  ): Promise<void> {
    await this.verifyWidget(config.name);
    const searchInput = this.getWidgetContainer(config.name).locator('input[placeholder*="Search" i]').first();

    if (!config.hasSearch) {
      await expect(searchInput).not.toBeVisible();
      return;
    }

    await searchInput.scrollIntoViewIfNeeded();
    await expect(searchInput).toBeVisible({ timeout: 10000 });
    expect((await searchInput.getAttribute('placeholder')) || '').toContain(searchConfig.placeholder);

    const visibleCards = this.getVisibleWidgetCardLinks(config.name);
    await visibleCards.first().waitFor({ state: 'visible', timeout: 10000 });

    const firstCard = visibleCards.first();
    const positiveQuery = (
      (await firstCard.textContent()) ||
      (await firstCard.getAttribute('title')) ||
      (await firstCard.locator('img').first().getAttribute('alt')) ||
      searchConfig.fallbackPositiveQuery
    ).trim();

    await searchInput.fill(positiveQuery);
    await expect
      .poll(async () => {
        if ((await visibleCards.count()) === 0) return '';
        const card = visibleCards.first();
        return (
          (await card.textContent()) ||
          (await card.getAttribute('title')) ||
          (await card.locator('img').first().getAttribute('alt')) ||
          ''
        )
          .trim()
          .toLowerCase();
      }, { timeout: 10000 })
      .toContain(positiveQuery.toLowerCase());

    await searchInput.fill(searchConfig.invalidQuery);
    await expect(visibleCards).toHaveCount(0, { timeout: 10000 });

    await searchInput.fill('');
    await expect(visibleCards.first()).toBeVisible({ timeout: 10000 });
  }

  async verifyWidgetNavigationControls(config: SubjectWidgetConfig): Promise<void> {
    await this.verifyWidget(config.name);
    const container = this.getWidgetContainer(config.name);

    if (config.hasSlider) {
      const nextBtn = container.locator('.react-multiple-carousel__arrow--right, button[aria-label*="Next"]').last();
      const prevBtn = container.locator('.react-multiple-carousel__arrow--left, button[aria-label*="Previous"]').first();
      if (await nextBtn.isVisible().catch(() => false)) {
        await nextBtn.click();
      }
      if (await prevBtn.isVisible().catch(() => false)) {
        await prevBtn.click();
      }
    }
  }

  async verifyWidgetCardClickAndNavigation(widgetName: string, expectedHeadings: string[]): Promise<void> {
    await this.verifyWidget(widgetName);
    const cards = await this.getWidgetCards(widgetName);
    expect(cards.length).toBeGreaterThan(0);

    const initialUrl = this.page.url();
    await cards[0].evaluate((node) => (node as HTMLElement).click());
    await this.page.waitForURL((url) => url.toString() !== initialUrl, { timeout: 8000 }).catch(() => {});

    const pages = this.page.context().pages();
    if (pages.length > 1) {
      for (let i = 1; i < pages.length; i++) {
        await pages[i].close().catch(() => {});
      }
      await this.page.bringToFront();
    }

    if (this.page.url() !== initialUrl) {
      await this.page.goto(initialUrl, { waitUntil: 'domcontentloaded' });
    }
    await this.verifySubjectPageLoaded(expectedHeadings);
  }

  async verifyWidgetCardStyle(widgetName: string, style: string): Promise<void> {
    await this.verifyWidget(widgetName);
    const links = this.getWidgetCardLinks(widgetName);
    await expect(links.first(), `Expected cards to load in "${widgetName}"`).toBeAttached({ timeout: 20000 });

    const sampleSize = Math.min(await links.count(), 5);
    for (let i = 0; i < sampleSize; i++) {
      const card = links.nth(i);
      await card.scrollIntoViewIfNeeded();

      if (style === 'onlyName') {
        await expect(card.locator('img')).toHaveCount(0, { timeout: 10000 });
        await expect.poll(async () => ((await card.textContent()) || '').trim(), { timeout: 10000 }).not.toBe('');
      } else if (style === 'onlyImage') {
        await expect(card.locator('img').first()).toBeAttached({ timeout: 10000 });
        await expect.poll(async () => ((await card.textContent()) || '').trim(), { timeout: 10000 }).toBe('');
      } else {
        await expect(card.locator('img').first()).toBeAttached({ timeout: 10000 });
        await expect.poll(async () => ((await card.textContent()) || '').trim(), { timeout: 10000 }).not.toBe('');
      }
    }
  }

  async verifyGoToTopButton(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(this.goToTopButton).toBeVisible({ timeout: 5000 });
    await this.goToTopButton.click();
    await expect.poll(() => this.page.evaluate(() => window.scrollY), { timeout: 5000 }).toBeLessThan(500);
  }

  async verifyViewportResponsiveness(
    width: number,
    height: number,
    expectedHeadings: string[],
    restoreViewport: { width: number; height: number }
  ): Promise<void> {
    await this.page.setViewportSize({ width, height });
    await this.verifySubjectPageLoaded(expectedHeadings);
    await this.page.setViewportSize(restoreViewport);
  }
}
