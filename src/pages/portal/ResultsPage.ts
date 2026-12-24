import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../BasePage';

export interface ContentTabCounts {
  ecatalogCount: number;
  multimediaCount: number;
  totalCount: number;
}

/**
 * Page Object Model for the Content Types Results Page (/portal/v2/default/results/content).
 */
export class ResultsPage extends BasePage {
  readonly resultsCountText: Locator;
  readonly noResultsText: Locator;
  readonly ecatalogTab: Locator;
  readonly multimediaTab: Locator;

  constructor(page: Page) {
    super(page);
    this.resultsCountText = page.getByText(/Showing\s+[\d,]+\s+for/i).first();
    this.noResultsText = page
      .getByText(/No (records?|results?|data|documents?) found|Showing 0|No Document Found/i)
      .or(page.locator('.no-results, .no-data, .empty-state, [class*="no-result"]'))
      .first();
    this.ecatalogTab = page.getByRole('button', { name: /^eCatalog$/i }).first();
    this.multimediaTab = page.getByRole('button', { name: /^Multimedia$/i }).first();
  }

  /**
   * Checks whether a result tab button currently has the active class.
   */
  private async isTabActive(tab: Locator): Promise<boolean> {
    const className = (await tab.getAttribute('class').catch(() => '')) || '';
    return /\bactive-tab\b|\bactive\b/i.test(className);
  }

  /**
   * Waits for the results page URL and either the count banner or empty-state indicator.
   */
  async waitForLoaded(): Promise<void> {
    await this.page.waitForURL(/.*\/results\/content.*/i, { timeout: 20000 });
    const settled = this.resultsCountText.or(this.noResultsText).first();
    await expect(settled, 'Results count or empty-state indicator should be visible').toBeVisible({
      timeout: 25000
    });
  }

  /**
   * Clicks an inactive result tab and waits for its active state and content update.
   */
  private async switchToTab(targetTab: Locator): Promise<void> {
    const prevBanner = (await this.resultsCountText.innerText().catch(() => '')).trim();
    await expect(targetTab).toBeVisible({ timeout: 10000 });
    await targetTab.click();

    await expect
      .poll(async () => await this.isTabActive(targetTab), {
        message: 'Waiting for clicked result tab to become active',
        timeout: 10000
      })
      .toBe(true)
      .catch(() => {});

    await expect
      .poll(
        async () => {
          if (!(await this.resultsCountText.isVisible().catch(() => false))) {
            return await this.noResultsText.isVisible().catch(() => false);
          }
          const currentBanner = (await this.resultsCountText.innerText().catch(() => '')).trim();
          return currentBanner !== '' && currentBanner !== prevBanner;
        },
        { timeout: 15000 }
      )
      .toBe(true)
      .catch(() => {});
  }

  /**
   * Reads the numeric count from the currently active tab (returns 0 if an empty-state message is shown).
   */
  private async readCurrentTabCount(): Promise<number> {
    await this.waitForLoaded();
    if (!(await this.resultsCountText.isVisible().catch(() => false)) && (await this.noResultsText.isVisible().catch(() => false))) {
      return 0;
    }

    await expect(this.resultsCountText, 'Results count text ("Showing N for ...") should be visible').toBeVisible({
      timeout: 25000
    });
    const bannerText = (await this.resultsCountText.innerText()).trim();
    const match = bannerText.match(/Showing\s+([\d,]+)\s+for/i);
    expect(match, `Unexpected results count format: "${bannerText}"`).not.toBeNull();
    return Number(match![1].replace(/,/g, ''));
  }

  /**
   * Collects counts from both eCatalog and Multimedia tabs (regardless of which tab is initially active)
   * and returns their combined total.
   */
  async getTotalCountAcrossTabs(): Promise<ContentTabCounts> {
    await this.waitForLoaded();

    let ecatalogCount = 0;
    let multimediaCount = 0;

    const ecatalogVisible = await this.ecatalogTab.isVisible().catch(() => false);
    const multimediaVisible = await this.multimediaTab.isVisible().catch(() => false);
    const multimediaInitiallyActive = multimediaVisible && (await this.isTabActive(this.multimediaTab));

    if (multimediaInitiallyActive) {
      multimediaCount = await this.readCurrentTabCount();
      if (ecatalogVisible && !(await this.isTabActive(this.ecatalogTab))) {
        await this.switchToTab(this.ecatalogTab);
        ecatalogCount = await this.readCurrentTabCount();
      }
    } else {
      ecatalogCount = await this.readCurrentTabCount();
      if (multimediaVisible && !(await this.isTabActive(this.multimediaTab))) {
        await this.switchToTab(this.multimediaTab);
        multimediaCount = await this.readCurrentTabCount();
      }
    }

    return {
      ecatalogCount,
      multimediaCount,
      totalCount: ecatalogCount + multimediaCount
    };
  }

  /**
   * Returns the combined results count across eCatalog and Multimedia tabs.
   */
  async getResultsCount(): Promise<number> {
    const { totalCount } = await this.getTotalCountAcrossTabs();
    return totalCount;
  }
}
