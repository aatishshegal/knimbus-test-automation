import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../BasePage';

export interface ContentWidgetConfig {
  heading: string;
  expectedDescription: string;
  cardWrapper: string;
  titleSelector: string;
  hasCounts: boolean;
  hasViewAll: boolean;
  hasSearch: boolean;
  targetCard: string;
}

export class ContentPage extends BasePage {
  readonly contentNavLink: Locator;
  readonly readButton: Locator;
  readonly detailPageButton: Locator;
  readonly favouriteButton: Locator;
  readonly shareButton: Locator;
  readonly shareTooltip: Locator;

  constructor(page: Page) {
    super(page);
    this.contentNavLink = page.getByRole('link', { name: 'Content', exact: true });
    this.readButton = page.locator('button[title="Read"]').first();
    this.detailPageButton = page.locator('a[title="View details"]').first();
    this.favouriteButton = page.locator('a[title="Add to favourites"]').first();
    this.shareButton = page.locator('a[title="Share"]').first();
    this.shareTooltip = page.locator('.popover .share-tooltip').first();
  }

  private getPortalBaseUrl(): string {
    const portalUrl = process.env.PORTAL_URL;
    if (!portalUrl) throw new Error('PORTAL_URL is not defined in .env');
    return portalUrl.replace(/\/+$/, '');
  }

  private async closeExtraTabs(): Promise<void> {
    const pages = this.page.context().pages();
    for (let i = 1; i < pages.length; i++) {
      await pages[i].close().catch(() => {});
    }
    if (pages.length > 1) {
      await this.page.bringToFront();
    }
  }

  async goto(route = '/portal/v2/custom/content_type', heading = 'All Content Types'): Promise<void> {
    await this.closeExtraTabs();
    await this.page.goto(`${this.getPortalBaseUrl()}${route}`, { waitUntil: 'domcontentloaded' });
    await this.verifyContentPageLoaded(heading);
  }

  async verifyContentPageLoaded(heading = 'All Content Types'): Promise<void> {
    await expect(this.getWidgetHeading(heading)).toBeVisible({ timeout: 20000 });
  }

  async verifyContentNavLinkVisible(): Promise<void> {
    await expect(this.contentNavLink).toBeVisible({ timeout: 15000 });
  }

  getWidgetHeading(widgetName: string): Locator {
    return this.page.locator('.grp-widget-title').filter({ hasText: widgetName }).first();
  }

  getWidgetContainer(widgetName: string): Locator {
    const heading = this.getWidgetHeading(widgetName);
    return heading.locator('xpath=ancestor::div[contains(@class,"var-padding")][1]');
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

  private getContentCards(widget: ContentWidgetConfig): Locator {
    const container = this.getWidgetContainer(widget.heading);
    return container
      .locator(`${widget.cardWrapper} ul li`)
      .filter({ hasNot: container.locator('a.viewAll') });
  }

  async verifyWidgetCardStructure(widget: ContentWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const cards = this.getContentCards(widget);
    await expect(cards.first()).toBeVisible({ timeout: 10000 });
    expect(await cards.count()).toBeGreaterThan(0);
  }

  async verifyWidgetCardImage(widget: ContentWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const img = this.getContentCards(widget).first().locator('img').first();
    await expect(img).toBeVisible({ timeout: 10000 });
  }

  async verifyWidgetCardTitle(widget: ContentWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const title = this.getContentCards(widget).first().locator(widget.titleSelector).first();
    await expect(title).toBeVisible({ timeout: 10000 });
    const text = (await title.innerText()).trim();
    expect(text.length).toBeGreaterThan(0);
  }

  async verifyWidgetCountBadges(widget: ContentWidgetConfig, badgeSelector: string): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const cards = this.getContentCards(widget);
    await expect(cards.first()).toBeVisible({ timeout: 10000 });

    if (!widget.hasCounts) {
      const nonEmptyBadges = cards.locator(badgeSelector).filter({ hasText: /\d+/ });
      await expect(nonEmptyBadges).toHaveCount(0);
      return;
    }

    const badges = cards.locator(badgeSelector).filter({ hasText: /\d+/ });
    expect(await badges.count()).toBeGreaterThan(0);
    const count = await badges.count();
    for (let i = 0; i < count; i++) {
      await expect(badges.nth(i)).toContainText(/\d+/);
    }
  }

  async verifyWidgetViewAllState(widget: ContentWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const viewAll = container.locator('a.viewAll').first();

    if (!widget.hasViewAll) {
      await expect(viewAll).not.toBeVisible();
      return;
    }

    await expect(viewAll).toBeVisible({ timeout: 10000 });
  }

  async verifyWidgetViewAllNavigation(widget: ContentWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const viewAll = container.locator('a.viewAll').first();
    await expect(viewAll).toBeVisible({ timeout: 10000 });
    await viewAll.click();
    await this.page.waitForURL(/\/viewAll/i, { timeout: 15000 });
  }

  async verifyWidgetCardHoverCursor(widget: ContentWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const cardLink = this.getContentCards(widget).first().locator('a').first();
    await expect(cardLink).toBeVisible({ timeout: 10000 });
    await cardLink.hover();
    const cursor = await cardLink.evaluate((el) => window.getComputedStyle(el).cursor);
    expect(cursor).toBe('pointer');
  }

  async verifyWidgetTargetCardNavigation(widget: ContentWidgetConfig): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const target = container.locator(`${widget.cardWrapper} a[title="${widget.targetCard}"]`).first();
    await expect(target).toBeVisible({ timeout: 10000 });
    await target.click();
    await this.page.waitForURL(/\/results\/content/i, { timeout: 15000 });
  }

  async verifyWidgetSearchPositive(widget: ContentWidgetConfig, query: string): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const searchInput = container.locator('input.srch-wthn-input').first();
    await expect(searchInput).toBeVisible({ timeout: 10000 });
    await searchInput.fill(query);
    const matchingCards = this.getContentCards(widget);
    await expect(matchingCards.first()).toBeVisible({ timeout: 10000 });
    await expect(matchingCards.first()).toContainText(query, { ignoreCase: true });
    await searchInput.fill('');
  }

  async verifyWidgetSearchNegative(widget: ContentWidgetConfig, invalidQuery: string): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const searchInput = container.locator('input.srch-wthn-input').first();
    await expect(searchInput).toBeVisible({ timeout: 10000 });
    await searchInput.fill(invalidQuery);
    await expect(this.getContentCards(widget)).toHaveCount(0, { timeout: 10000 });
    await searchInput.fill('');
  }

  async verifyWidgetSearchReset(widget: ContentWidgetConfig, query: string): Promise<void> {
    const container = this.getWidgetContainer(widget.heading);
    await container.scrollIntoViewIfNeeded();
    const searchInput = container.locator('input.srch-wthn-input').first();
    await expect(searchInput).toBeVisible({ timeout: 10000 });
    const initialCount = await this.getContentCards(widget).count();
    expect(initialCount).toBeGreaterThan(1);

    await searchInput.fill(query);
    await expect
      .poll(() => this.getContentCards(widget).count(), { timeout: 10000 })
      .toBeLessThan(initialCount);

    await searchInput.fill('');
    await expect
      .poll(() => this.getContentCards(widget).count(), { timeout: 10000 })
      .toBe(initialCount);
  }

  async openContentTypeResults(contentTypeName: string): Promise<void> {
    const card = this.page.locator(`.widgetListNameWithImageStyle1Card a[title="${contentTypeName}"]`).first();
    await expect(card).toBeVisible({ timeout: 15000 });
    await card.click();
    await this.page.waitForURL(/\/results\/content/i, { timeout: 20000 });
    await expect(this.readButton).toBeVisible({ timeout: 20000 });
  }

  async verifyReadOpensNewTab(): Promise<void> {
    await expect(this.readButton).toBeVisible({ timeout: 15000 });
    const [newTab] = await Promise.all([
      this.page.context().waitForEvent('page', { timeout: 15000 }),
      this.readButton.click(),
    ]);
    await newTab.waitForLoadState('domcontentloaded');
    expect(newTab.url()).not.toBe('about:blank');
    await newTab.close();
    await this.page.bringToFront();
  }

  async verifyDetailPageOpens(): Promise<void> {
    await expect(this.detailPageButton).toBeVisible({ timeout: 15000 });
    await this.detailPageButton.click();
    await this.page.waitForURL(/\/viewDetail/i, { timeout: 15000 });
    expect(this.page.url()).toContain('/viewDetail');
  }

  async verifyFavouriteToggle(): Promise<void> {
    await expect(this.favouriteButton).toBeVisible({ timeout: 15000 });
    await this.favouriteButton.click();
    const toast = this.page.locator('.Toastify__toast, .swal2-popup, [role="alert"]').first();
    await expect(toast).toBeVisible({ timeout: 10000 });
    const removeBtn = this.page.locator('a[title="Remove from favourites"]').first();
    if (await removeBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await removeBtn.click();
    }
  }

  async verifySharePopoverOptions(): Promise<void> {
    await expect(this.shareButton).toBeVisible({ timeout: 15000 });
    await this.shareButton.click();
    await expect(this.shareTooltip).toBeVisible({ timeout: 10000 });
    const shareButtons = this.shareTooltip.locator('button.react-share__ShareButton');
    expect(await shareButtons.count()).toBeGreaterThan(0);
    await this.page.keyboard.press('Escape');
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
