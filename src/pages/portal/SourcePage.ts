import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../BasePage';

export class SourcePage extends BasePage {
  readonly sourceNavLink: Locator;

  constructor(page: Page) {
    super(page);
    this.sourceNavLink = page.getByRole('link', { name: 'Source', exact: true });
  }

  async goto(route = '/portal/v2/custom/source', heading = 'Publishers — Name & Logo'): Promise<void> {
    const portalUrl = process.env.PORTAL_URL;
    if (!portalUrl) throw new Error('PORTAL_URL is not defined in .env');
    await this.page.goto(`${portalUrl}${route}`, { waitUntil: 'domcontentloaded' });
    await this.verifySourcePageLoaded(heading);
  }

  async verifySourcePageLoaded(heading = 'Publishers — Name & Logo'): Promise<void> {
    await expect(this.page.getByText(heading, { exact: true }).first()).toBeVisible({ timeout: 20000 });
  }

  getWidgetContainer(widgetName: string): Locator {
    const heading = this.page.getByText(widgetName, { exact: true }).first();
    return this.page
      .locator('div')
      .filter({ has: heading })
      .filter({ has: this.page.locator('ul, ol, .accordion, .react-multi-carousel-list, .nav-tabs, .btn-group, .grp-widget-tabs') })
      .last();
  }

  async verifyWidgetVisible(widgetName: string): Promise<void> {
    await expect(this.page.getByText(widgetName, { exact: true }).first(), `Widget "${widgetName}" not found`).toBeVisible({
      timeout: 10000,
    });
    await expect(this.getWidgetContainer(widgetName)).toBeVisible({ timeout: 10000 });
  }

  getWidgetCardLinks(widgetName: string): Locator {
    const container = this.getWidgetContainer(widgetName);
    return container
      .locator('li a, a.card, a.publisher-card, div > a')
      .filter({ hasNot: this.page.locator('img[alt="View All"]') })
      .filter({ hasNotText: /^View All$/i });
  }

  async getWidgetCards(widgetName: string): Promise<Locator[]> {
    const links = this.getWidgetCardLinks(widgetName);
    await links.first().waitFor({ state: 'attached', timeout: 15000 }).catch(() => {});
    const count = await links.count();
    const cards: Locator[] = [];
    for (let i = 0; i < count; i++) {
      cards.push(links.nth(i));
    }
    return cards;
  }

  async verifyWidgetBaseAndCards(widgetName: string): Promise<void> {
    await this.verifyWidgetVisible(widgetName);
    const cards = await this.getWidgetCards(widgetName);
    expect(cards.length, `Expected cards in "${widgetName}"`).toBeGreaterThan(0);

    const cardTexts: string[] = [];
    for (const card of cards) {
      const text = ((await card.textContent()) || (await card.getAttribute('title')) || '').trim();
      expect(text).not.toBe('');
      cardTexts.push(text);
    }
    expect(new Set(cardTexts).size).toBeGreaterThan(0);
  }

  async verifyWidgetSearch(widgetName: string, hasSearch: boolean): Promise<void> {
    await this.verifyWidgetVisible(widgetName);
    const container = this.getWidgetContainer(widgetName);
    const searchInput = container.locator('input[placeholder*="Search" i]').first();

    if (!hasSearch) {
      await expect(searchInput).not.toBeVisible();
      return;
    }

    await expect(searchInput).toBeVisible();
    const cardsBefore = await this.getWidgetCards(widgetName);
    expect(cardsBefore.length).toBeGreaterThan(0);
    const firstCardText = ((await cardsBefore[0].innerText()) || (await cardsBefore[0].getAttribute('title')) || '').trim();

    await searchInput.fill(firstCardText);
    await expect
      .poll(async () => {
        const cards = await this.getWidgetCards(widgetName);
        if (cards.length === 0) return '';
        return ((await cards[0].innerText()) || (await cards[0].getAttribute('title')) || '').trim().toLowerCase();
      }, { timeout: 10000 })
      .toContain(firstCardText.toLowerCase());

    await searchInput.fill('');
  }

  async verifyWidgetViewAll(widgetName: string, hasViewAll: boolean): Promise<void> {
    await this.verifyWidgetVisible(widgetName);
    const container = this.getWidgetContainer(widgetName);
    const viewAllLinks = container.locator('a').filter({ hasText: /^View all$/i });

    if (!hasViewAll) {
      await expect(viewAllLinks.first()).not.toBeVisible();
      return;
    }

    await expect(viewAllLinks.first()).toBeVisible({ timeout: 10000 });
    const count = await viewAllLinks.count();
    const initialUrl = this.page.url();

    for (let i = 0; i < count; i++) {
      const link = viewAllLinks.nth(i);
      await expect(link).toBeVisible();
      await link.click();
      await this.page.waitForURL(/.*\/viewAll.*/, { timeout: 15000 });
      await this.page.goto(initialUrl, { waitUntil: 'domcontentloaded' });
      await this.verifyWidgetVisible(widgetName);
    }
  }

  async verifyWidgetTabsOrToggles(widgetName: string, hasTabs: boolean, hasToggles: boolean): Promise<void> {
    await this.verifyWidgetVisible(widgetName);
    const container = this.getWidgetContainer(widgetName);
    const tabs = container.locator('.btn-grp-widget-tabs, .nav-tabs a, [role="tab"]');
    const toggles = container.locator('.accordion-button');

    if (hasTabs) {
      await expect(tabs.first()).toBeVisible();
      if ((await tabs.count()) > 1) {
        const secondTab = tabs.nth(1);
        await secondTab.click();
        await expect(secondTab).toHaveClass(/active/);
        expect((await this.getWidgetCards(widgetName)).length).toBeGreaterThan(0);
      }
      return;
    }

    if (hasToggles) {
      await expect(toggles.first()).toBeVisible();
      const firstToggle = toggles.first();
      if ((await firstToggle.getAttribute('aria-expanded')) !== 'true') {
        await firstToggle.click();
      }
      await expect(firstToggle).toHaveAttribute('aria-expanded', 'true');
      expect((await this.getWidgetCards(widgetName)).length).toBeGreaterThan(0);
      return;
    }

    await expect(tabs.first()).not.toBeVisible();
    await expect(toggles.first()).not.toBeVisible();
  }

  async verifyWidgetCardClick(widgetName: string): Promise<void> {
    await this.verifyWidgetVisible(widgetName);
    const cards = await this.getWidgetCards(widgetName);
    expect(cards.length).toBeGreaterThan(0);

    const initialUrl = this.page.url();
    // Native DOM click handles off-screen cloned carousel items
    await cards[0].evaluate((node) => (node as HTMLElement).click());
    await this.page.waitForURL((url) => url.toString() !== initialUrl, { timeout: 8000 }).catch(() => {});

    if (this.page.url() !== initialUrl) {
      await this.page.goto(initialUrl, { waitUntil: 'domcontentloaded' });
    }
    await this.verifySourcePageLoaded();
  }

  async verifyWidgetCardStyle(widgetName: string, style: 'nameAndImage' | 'onlyName' | 'onlyImage'): Promise<void> {
    await this.verifyWidgetVisible(widgetName);
    const cards = await this.getWidgetCards(widgetName);
    expect(cards.length).toBeGreaterThan(0);

    const sampleSize = Math.min(cards.length, 5);
    for (let i = 0; i < sampleSize; i++) {
      const card = cards[i];
      const imgCount = await card.locator('img').count();
      const text = ((await card.textContent()) || '').trim();

      if (style === 'nameAndImage') {
        expect(imgCount).toBeGreaterThan(0);
        expect(text).not.toBe('');
      } else if (style === 'onlyName') {
        expect(imgCount).toBe(0);
        expect(text).not.toBe('');
      } else {
        expect(imgCount).toBeGreaterThan(0);
      }
    }
  }

  async verifyGroupedHeaders(widgetName: string): Promise<void> {
    await this.verifyWidgetVisible(widgetName);
    const container = this.getWidgetContainer(widgetName);
    const hasSubscribed = await container.getByText(/SUBSCRIBED/i).first().isVisible();
    const hasOpenAccess = await container.getByText(/OPEN ACCESS/i).first().isVisible();
    expect(hasSubscribed || hasOpenAccess).toBe(true);
  }

  async verifyReverseAlphabeticalSort(widgetName: string): Promise<void> {
    await this.verifyWidgetVisible(widgetName);
    const cards = await this.getWidgetCards(widgetName);
    expect(cards.length).toBeGreaterThan(0);

    const cardTexts: string[] = [];
    for (const card of cards) {
      const label = ((await card.textContent()) || (await card.getAttribute('title')) || '').trim().toLowerCase();
      if (label) cardTexts.push(label);
    }

    const expectedOrder = [...cardTexts].sort((a, b) => b.localeCompare(a));
    expect(cardTexts).toEqual(expectedOrder);
  }
}
