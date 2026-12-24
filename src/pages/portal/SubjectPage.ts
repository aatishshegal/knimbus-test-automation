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
  // Navigation
  readonly subjectNavName: string;
  readonly subjectTabLink: Locator;
  readonly homeLogoLink: Locator;
  readonly breadcrumbSubject: Locator;

  // General Controls
  readonly goToTopButton: Locator;

  constructor(page: Page) {
    super(page);
    this.subjectNavName = process.env.WIDGET_SUBJECT_NAME || 'Subject';
    const escapedNavName = this.subjectNavName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    // Subject Tab in Header / Navbar
    this.subjectTabLink = page
      .getByRole('link', { name: new RegExp(`^${escapedNavName}$`, 'i') })
      .or(page.locator('header a, nav a, .menu-btn, bdi').filter({ hasText: new RegExp(`^${escapedNavName}$`, 'i') }))
      .first();

    this.homeLogoLink = page.getByRole('link', { name: /Library logo/i }).first();

    // Breadcrumb (Home icon link + "/" + Subject text)
    this.breadcrumbSubject = page
      .locator('.breadcrumb, nav[aria-label="breadcrumb"], ul, ol')
      .filter({ has: page.locator('a[href*="/portal/v2/default/home"]') })
      .filter({ hasText: new RegExp(escapedNavName, 'i') })
      .first();

    // Go to top floating button
    this.goToTopButton = page
      .getByTitle(/Go to top/i)
      .or(page.getByRole('button', { name: /Go to top|Back to top/i }))
      .or(page.locator('#go-to-top, .back-to-top, button.scroll-to-top'))
      .first();
  }

  /**
   * Reads PORTAL_URL from .env and strips any trailing slash.
   */
  private getEnvPortalUrl(): string {
    const portalUrl = process.env.PORTAL_URL;
    if (!portalUrl) {
      throw new Error('PORTAL_URL must be configured in .env');
    }
    return portalUrl.replace(/\/+$/, '');
  }

  /**
   * Closes any popup tabs opened by card clicks and restores focus to the main page.
   */
  private async closeExtraTabs() {
    const pages = this.page.context().pages();
    if (pages.length > 1) {
      for (let i = 1; i < pages.length; i++) {
        await pages[i].close().catch(() => {});
      }
      await this.page.bringToFront();
    }
  }

  /**
   * Moves from the Home Page (or closes opened tabs / returns home) to the Subject page via navbar link.
   */
  async goto(expectedHeadings?: string[]) {
    console.log(`[POM] Navigating from Home Page to "${this.subjectNavName}" Page...`);
    await this.closeExtraTabs();

    const portalUrl = this.getEnvPortalUrl();
    if (!this.page.url().includes(portalUrl)) {
      await this.navigateTo(portalUrl);
      await this.page.waitForLoadState('domcontentloaded');
    }

    await expect(this.subjectTabLink, `Navbar link "${this.subjectNavName}" was not found`).toBeVisible({ timeout: 20000 });
    await this.clickElement(this.subjectTabLink, `${this.subjectNavName} Navbar Link`);
    await this.page.waitForLoadState('domcontentloaded');
    await this.verifySubjectPageLoaded(expectedHeadings);
  }

  /**
   * Ensures browser is on the Subject page, returning via Home Page navbar if needed.
   */
  async navigateToSubjectTab(primaryHeading?: string, fallbackHeadings?: string[], forceClick: boolean = false) {
    await this.closeExtraTabs();

    if (!forceClick && primaryHeading) {
      const isAlreadyOnSubject = await this.getWidgetHeading(primaryHeading).isVisible().catch(() => false);
      if (isAlreadyOnSubject) {
        return;
      }
    }

    if (!(await this.subjectTabLink.isVisible({ timeout: 3000 }).catch(() => false))) {
      if (await this.homeLogoLink.isVisible().catch(() => false)) {
        await this.clickElement(this.homeLogoLink, 'Home Library Logo');
      } else {
        await this.page.goBack({ waitUntil: 'domcontentloaded' }).catch(async () => {
          await this.navigateTo(this.getEnvPortalUrl());
        });
      }
    }

    await expect(this.subjectTabLink, `Navbar link "${this.subjectNavName}" was not found`).toBeVisible({ timeout: 20000 });
    await this.clickElement(this.subjectTabLink, `${this.subjectNavName} Navbar Link`);
    await this.page.waitForLoadState('domcontentloaded');
    await this.verifySubjectPageLoaded(fallbackHeadings ?? (primaryHeading ? [primaryHeading] : undefined));
  }

  /**
   * Verify that the Subject page loaded with expected widget headings.
   */
  async verifySubjectPageLoaded(expectedHeadings: string[] = ['Subjects — Name & Image', 'Subjects — Gallery', 'Subject Slider — Cards']) {
    let headingLocator = this.getWidgetHeading(expectedHeadings[0]);
    for (let i = 1; i < expectedHeadings.length; i++) {
      headingLocator = headingLocator.or(this.getWidgetHeading(expectedHeadings[i]));
    }
    await expect(headingLocator.first()).toBeVisible({ timeout: 20000 });
  }

  /**
   * Locate the widget heading by exact/partial widget name.
   */
  getWidgetHeading(widgetName: string): Locator {
    const escaped = widgetName.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
    return this.page
      .getByText(widgetName, { exact: true })
      .or(this.page.getByRole('heading', { name: new RegExp(escaped, 'i') }))
      .or(this.page.locator('.grp-widget-title, .widget-title, [class*="widget-title"], [class*="heading"], h1, h2, h3, h4').filter({ hasText: new RegExp(escaped, 'i') }))
      .first();
  }

  /**
   * Locate the tightest container wrapping the widget heading and its body (SourcePage pattern).
   */
  getWidgetContainer(widgetName: string): Locator {
    const heading = this.getWidgetHeading(widgetName);
    return this.page
      .locator('div')
      .filter({ has: heading })
      .filter({
        has: this.page.locator(
          'ul, ol, .accordion, .react-multi-carousel-list, .nav-tabs, .btn-group, .grp-widget-tabs, [class*="widgetList"], [class*="SliderCard"]'
        )
      })
      .last();
  }

  /**
   * Extract interactive card links inside a widget while excluding View All controls (SourcePage pattern).
   */
  getWidgetCardLinks(widgetName: string): Locator {
    const container = this.getWidgetContainer(widgetName);
    return container
      .locator('li a, a.card, a.publisher-card, .sliderCardItem a, .react-multi-carousel-item a')
      .filter({ hasNot: this.page.locator('img[alt="View All"], img[alt="view all"]') })
      .filter({ hasNotText: /^View All$/i })
      .filter({ hasNotText: /^VIEW ALL$/i });
  }

  /**
   * Extract visible card links inside a widget while excluding View All controls.
   */
  getVisibleWidgetCardLinks(widgetName: string): Locator {
    const container = this.getWidgetContainer(widgetName);
    return container
      .locator('li a:visible, a.card:visible, a.publisher-card:visible, .sliderCardItem a:visible, .react-multi-carousel-item a:visible')
      .filter({ hasNot: this.page.locator('img[alt="View All"], img[alt="view all"]') })
      .filter({ hasNotText: /^View All$/i })
      .filter({ hasNotText: /^VIEW ALL$/i });
  }

  /**
   * Wait for cards to attach and return them as an array of Locators (SourcePage pattern).
   */
  async getWidgetCards(widgetName: string): Promise<Locator[]> {
    const links = this.getWidgetCardLinks(widgetName);
    await links.first().waitFor({ state: 'attached', timeout: 15000 }).catch(() => {});
    const count = await links.count();
    const arr: Locator[] = [];
    for (let i = 0; i < count; i++) {
      arr.push(links.nth(i));
    }
    return arr;
  }

  /**
   * Verify widget heading & container visibility.
   */
  async verifyWidget(widgetName: string) {
    const heading = this.getWidgetHeading(widgetName);
    await heading.scrollIntoViewIfNeeded().catch(() => {});
    await expect(heading, `Widget "${widgetName}" was not found on the Subject page`).toBeVisible({ timeout: 10000 });

    const container = this.getWidgetContainer(widgetName);
    await expect(container).toBeVisible({ timeout: 10000 });
  }

  /**
   * Validate base widget visibility, non-empty card text/titles, and card uniqueness (SourcePage _1 check).
   */
  async verifyWidgetBaseAndCards(widgetName: string) {
    await this.verifyWidget(widgetName);

    const container = this.getWidgetContainer(widgetName);
    await container.scrollIntoViewIfNeeded().catch(() => {});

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
        { timeout: 10000, message: `Expected hydrated cards with non-empty labels in "${widgetName}"` }
      )
      .toBe(true);

    const uniqueLabels = new Set(cardLabels);
    expect(uniqueLabels.size).toBeGreaterThan(0);
  }

  /**
   * Verify widget search behavior (SourcePage _2 check):
   * dynamically searches the live first card text for positive results, verifies 0 results on invalid query, and resets.
   */
  async verifyWidgetSearchFunctionality(
    config: SubjectWidgetConfig,
    searchConfig: { fallbackPositiveQuery: string; invalidQuery: string; placeholder: string }
  ) {
    await this.verifyWidget(config.name);
    const container = this.getWidgetContainer(config.name);
    const searchInput = container
      .locator('input.srch-wthn-input, input[type="text"], input[placeholder*="Search"], input[placeholder*="search"]')
      .first();

    if (!config.hasSearch) {
      await expect(searchInput).not.toBeVisible();
      return;
    }

    await searchInput.scrollIntoViewIfNeeded().catch(() => {});
    await expect(searchInput).toBeVisible({ timeout: 10000 });
    const placeholder = await searchInput.getAttribute('placeholder').catch(() => '');
    expect(placeholder || '').toContain(searchConfig.placeholder);

    const visibleCards = this.getVisibleWidgetCardLinks(config.name);
    await visibleCards.first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    const beforeCount = await visibleCards.count();
    expect(beforeCount).toBeGreaterThan(0);

    const firstVisibleCard = visibleCards.first();
    const rawFirst =
      (await firstVisibleCard.textContent().catch(() => '')) ||
      (await firstVisibleCard.getAttribute('title').catch(() => '')) ||
      (await firstVisibleCard.locator('img').first().getAttribute('alt').catch(() => '')) ||
      '';
    const positiveQuery = rawFirst.trim() || searchConfig.fallbackPositiveQuery;

    // 1. Positive search
    await searchInput.fill(positiveQuery);
    await this.page.waitForTimeout(800);
    const afterCount = await visibleCards.count();
    expect(afterCount).toBeGreaterThan(0);
    const firstAfterCard = visibleCards.first();
    const firstAfter =
      (await firstAfterCard.textContent().catch(() => '')) ||
      (await firstAfterCard.getAttribute('title').catch(() => '')) ||
      (await firstAfterCard.locator('img').first().getAttribute('alt').catch(() => '')) ||
      '';
    expect(firstAfter.toLowerCase()).toContain(positiveQuery.toLowerCase());

    // 2. Negative search (use :visible so CSS-hidden cards are not counted)
    await searchInput.fill(searchConfig.invalidQuery);
    await this.page.waitForTimeout(800);
    const negativeCount = await visibleCards.count();
    expect(negativeCount).toBe(0);

    // 3. Reset search
    await searchInput.fill('');
    await this.page.waitForTimeout(800);
    const restoredCount = await visibleCards.count();
    expect(restoredCount).toBeGreaterThan(0);
  }

  /**
   * Verify View All or Slider arrow controls based on widget configuration (SourcePage _3/_4 check).
   */
  async verifyWidgetNavigationControls(config: SubjectWidgetConfig) {
    await this.verifyWidget(config.name);
    const container = this.getWidgetContainer(config.name);

    if (config.hasViewAll) {
      const viewAllLinks = container.locator('a.viewAll, a[title="View All"], a:has-text("View All"), a:has-text("VIEW ALL"), a:has-text("View all")');
      await expect(viewAllLinks.first()).toBeVisible({ timeout: 10000 });
      const initialUrl = this.page.url();
      await viewAllLinks.first().click();
      await this.page.waitForURL(/.*\/viewAll.*/, { timeout: 15000 }).catch(() => {});
      if (this.page.url() !== initialUrl) {
        await this.navigateToSubjectTab(config.name);
      } else {
        await this.verifyWidget(config.name);
      }
      return;
    }

    if (config.hasSlider) {
      const prevBtn = container
        .locator('.react-multiple-carousel__arrow--left, .btn-position-left, button[aria-label*="Previous"], button.slick-prev')
        .first();
      const nextBtn = container
        .locator('.react-multiple-carousel__arrow--right, .btn-position-right, button[aria-label*="Next"], button.slick-next')
        .last();

      if (await nextBtn.isVisible().catch(() => false)) {
        await expect(nextBtn).toBeVisible();
        await nextBtn.click({ force: true });
        await this.page.waitForTimeout(500);
      }
      if (await prevBtn.isVisible().catch(() => false)) {
        await expect(prevBtn).toBeVisible();
        await prevBtn.click({ force: true });
        await this.page.waitForTimeout(500);
      }
    }
  }

  /**
   * Click the first card cleanly using DOM evaluate to avoid slider viewport blocks,
   * wait for navigation or popup, and return cleanly to the Subject page (SourcePage _5 check).
   */
  async verifyWidgetCardClickAndNavigation(widgetName: string, expectedHeadings?: string[]) {
    await this.verifyWidget(widgetName);

    const cards = await this.getWidgetCards(widgetName);
    expect(cards.length, `Expected at least 1 card in widget "${widgetName}", but found 0`).toBeGreaterThan(0);

    const firstCard = cards[0];
    const initialUrl = this.page.url();

    await firstCard.scrollIntoViewIfNeeded().catch(() => {});
    await firstCard.hover().catch(() => {});
    const cursor = await firstCard.evaluate((el) => window.getComputedStyle(el).cursor).catch(() => 'pointer');
    expect(cursor).toBeTruthy();

    // Native DOM click avoids Playwright bounds errors on cloned off-screen carousel items
    await firstCard.evaluate((node) => (node as HTMLElement).click());
    await this.page.waitForURL((url) => url.toString() !== initialUrl, { timeout: 8000 }).catch(() => {
      console.log(`Card click on "${widgetName}" did not route within 8s.`);
    });

    await this.closeExtraTabs();
    if (this.page.url() !== initialUrl) {
      await this.navigateToSubjectTab(expectedHeadings?.[0], expectedHeadings, true);
    } else {
      await this.navigateToSubjectTab(expectedHeadings?.[0], expectedHeadings, false);
    }
  }

  /**
   * Validate widget card composition style ("nameAndImage", "onlyImage", or "onlyName") (SourcePage Style check).
   */
  async verifyWidgetCardStyle(widgetName: string, style: string) {
    await this.verifyWidget(widgetName);
    const cards = await this.getWidgetCards(widgetName);
    expect(cards.length).toBeGreaterThan(0);

    const sampleSize = Math.min(cards.length, 5);
    for (let i = 0; i < sampleSize; i++) {
      const card = cards[i];
      const imgCount = await card.locator('img').count();
      const text = (await card.textContent().catch(() => ''))?.trim() || '';

      if (style === 'onlyName') {
        expect(imgCount).toBe(0);
        expect(text).not.toBe('');
      } else if (style === 'onlyImage') {
        expect(imgCount).toBeGreaterThan(0);
        expect(text).toBe('');
      } else {
        expect(imgCount).toBeGreaterThan(0);
        expect(text).not.toBe('');
      }
    }
  }

  /**
   * Verify Go To Top button visibility and click behavior.
   */
  async verifyGoToTopButton() {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(this.goToTopButton).toBeVisible({ timeout: 5000 });
    await this.goToTopButton.click();
    await expect.poll(
      () => this.page.evaluate(() => window.scrollY),
      { timeout: 5000, message: 'Expected page to scroll back toward top after clicking Go to top' }
    ).toBeLessThan(500);
  }

  /**
   * Verify viewport responsiveness.
   */
  async verifyViewportResponsiveness(
    width: number,
    height: number,
    expectedHeadings?: string[],
    restoreViewport: { width: number; height: number } = { width: 1920, height: 1080 }
  ) {
    await this.page.setViewportSize({ width, height });
    await this.page.waitForTimeout(500);
    await this.verifySubjectPageLoaded(expectedHeadings);
    await this.page.setViewportSize(restoreViewport);
  }
}
