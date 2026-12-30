import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../BasePage';

export class AtoZResultPage extends BasePage {
  readonly atozNavLink: Locator;
  readonly breadcrumbAtoZ: Locator;
  readonly pageSubtitle: Locator;
  readonly ecatalogTab: Locator;
  readonly multimediaTab: Locator;
  readonly searchWithinInput: Locator;
  readonly viewSwitcher: Locator;
  readonly sortDropdown: Locator;
  readonly resultsCountText: Locator;
  readonly noResultsMessage: Locator;
  readonly filtersHeader: Locator;
  readonly filterCollapseToggle: Locator;
  readonly clearAllFiltersLink: Locator;
  readonly removeFilterButton: Locator;
  readonly resultCards: Locator;
  readonly paginationContainer: Locator;
  readonly nextPageButton: Locator;

  constructor(page: Page) {
    super(page);

    this.atozNavLink = page.getByRole('link', { name: 'A-Z List', exact: true });
    this.breadcrumbAtoZ = page.getByRole('listitem', { name: 'A-Z List' });
    this.pageSubtitle = page.getByText(
      "An exhaustive catalog of your organization's digital assets, allowing you to browse titles alphabetically, with or without specific predefined search criteria.",
      { exact: true }
    );

    this.ecatalogTab = page.getByRole('button', { name: 'eCatalog', exact: true });
    this.multimediaTab = page.getByRole('button', { name: 'Multimedia', exact: true });
    this.searchWithinInput = page.getByPlaceholder('Search within results');

    this.viewSwitcher = page.getByRole('button', { name: /Grid View|List View/i });
    this.sortDropdown = page.getByRole('button', { name: 'Alphabetically', exact: true });

    this.resultsCountText = page.getByText(/Showing [\d,]+ for/i).first();
    this.noResultsMessage = page.locator('.title').filter({ hasText: 'Uh oh! No result found.' });
    this.resultCards = page.locator('div:has(> .detail-container):has(> .actions)');

    this.filtersHeader = page.locator('.filter-block-heading.web-view');
    this.filterCollapseToggle = page.locator('.filter-toggle-web button');
    this.clearAllFiltersLink = page.locator('a.clearAll');
    this.removeFilterButton = page.getByRole('link', { name: /Remove Filter/i }).first();

    this.paginationContainer = page.locator('ul.pagination');
    this.nextPageButton = this.paginationContainer.locator('[title="Next"]');
  }

  private async waitForCatalogSettled(timeoutMs = 25000): Promise<void> {
    await expect
      .poll(
        async () => {
          const hasCount = await this.resultsCountText.isVisible().catch(() => false);
          const hasEmpty = await this.noResultsMessage.isVisible().catch(() => false);
          return hasCount || hasEmpty;
        },
        { timeout: timeoutMs }
      )
      .toBe(true);
  }

  async goto(): Promise<void> {
    const portalUrl = process.env.PORTAL_URL;
    if (!portalUrl) throw new Error('PORTAL_URL is not defined in .env');

    await this.page.goto(`${portalUrl}/portal/v2/default/results/a2z`, { waitUntil: 'domcontentloaded' });
    await this.verifyPageLoaded();
    await this.waitForCatalogSettled(25000);
  }

  async verifyPageLoaded(): Promise<void> {
    await expect(this.pageSubtitle).toBeVisible({ timeout: 20000 });
  }

  async verifyBreadcrumbs(): Promise<void> {
    await expect(this.breadcrumbAtoZ).toBeVisible({ timeout: 15000 });
  }

  getLetterLocator(letter: string): Locator {
    return this.page.getByRole('link', { name: letter, exact: true });
  }

  async verifyAllAlphabetLetters(expectedLetters: string[]): Promise<void> {
    for (const letter of expectedLetters) {
      await expect(this.getLetterLocator(letter), `Expected letter "${letter}" to be visible`).toBeVisible();
    }
  }

  async clickAlphabetLetter(letter: string): Promise<void> {
    const prevCountText = (await this.resultsCountText.innerText().catch(() => '')).trim();
    await this.clickElement(this.getLetterLocator(letter), `Alphabet Letter ${letter}`);
    await this.waitForCatalogSettled(25000);
    await expect
      .poll(async () => (await this.resultsCountText.innerText().catch(() => '')).trim(), { timeout: 10000 })
      .not.toBe(prevCountText)
      .catch(() => {});
  }

  async verifyTabsVisible(): Promise<void> {
    await expect(this.ecatalogTab).toBeVisible({ timeout: 10000 });
    await expect(this.multimediaTab).toBeVisible({ timeout: 10000 });
  }

  async switchTab(tabName: 'eCatalog' | 'Multimedia'): Promise<void> {
    const targetTab = tabName === 'eCatalog' ? this.ecatalogTab : this.multimediaTab;
    await this.clickElement(targetTab, `${tabName} Tab`);
    await this.waitForCatalogSettled(25000);
  }

  getFilterFacet(facetName: string): Locator {
    return this.page
      .locator('#filterCustomAccordian .accordion-button')
      .filter({ hasText: new RegExp(`^\\s*${facetName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\s|\\d|$)`, 'i') })
      .first();
  }

  async verifyFilterFacets(expectedFacets: string[]): Promise<void> {
    await expect(this.filtersHeader).toBeVisible({ timeout: 10000 });
    for (const facet of expectedFacets) {
      await expect(this.getFilterFacet(facet), `Expected facet "${facet}" to be visible`).toBeVisible({ timeout: 5000 });
    }
  }

  async expandFilterFacet(facetName: string): Promise<void> {
    const facetLocator = this.getFilterFacet(facetName);
    await expect(facetLocator).toBeVisible({ timeout: 10000 });
    const accordionItem = facetLocator.locator('xpath=ancestor::*[contains(@class, "accordion-item")]');
    const accordionBody = accordionItem.locator('.accordion-collapse, .accordion-body').first();
    if (!(await accordionBody.isVisible().catch(() => false))) {
      await this.clickElement(facetLocator, `Facet ${facetName}`);
    }
    await expect(accordionBody).toBeVisible({ timeout: 5000 });
  }

  async toggleFilterSidebar(): Promise<void> {
    await expect(this.filterCollapseToggle).toBeVisible({ timeout: 10000 });
    await this.clickElement(this.filterCollapseToggle, 'Filter Collapse Toggle');
    await expect(this.page.locator('.filter-toggle-web button')).toBeVisible({ timeout: 5000 });
  }

  async searchWithinResults(query: string): Promise<void> {
    await this.waitForCatalogSettled(25000);
    await expect(this.searchWithinInput).toBeVisible({ timeout: 10000 });
    const prevCountText = (await this.resultsCountText.innerText().catch(() => '')).trim();
    await this.searchWithinInput.fill(query);
    await this.searchWithinInput.press('Enter');
    await this.waitForCatalogSettled(25000);

    if (query.trim().length > 0 && prevCountText) {
      await expect
        .poll(
          async () => {
            const hasEmpty = await this.noResultsMessage.isVisible().catch(() => false);
            if (hasEmpty) return true;
            const nextText = (await this.resultsCountText.innerText().catch(() => '')).trim();
            return nextText !== '' && nextText !== prevCountText;
          },
          { timeout: 15000 }
        )
        .toBe(true)
        .catch(() => {});
    }
  }

  async clearSearchWithin(): Promise<void> {
    await this.searchWithinInput.fill('');
    await this.searchWithinInput.press('Enter');
    await this.waitForCatalogSettled(25000);
  }

  async verifyResultsDisplayed(): Promise<void> {
    await expect(this.resultsCountText).toBeVisible({ timeout: 25000 });
    await expect(this.resultCards.first()).toBeVisible({ timeout: 25000 });
  }

  async verifyFirstCardMetadata(): Promise<void> {
    const firstCard = this.resultCards.first();
    await expect(firstCard).toBeVisible({ timeout: 10000 });
    const text = (await firstCard.innerText()).trim();
    expect(text.length, 'Expected first result card to have non-empty metadata').toBeGreaterThan(0);
  }

  async verifyFirstCardActionButtons(): Promise<void> {
    const firstCard = this.resultCards.first();
    await expect(firstCard.getByRole('button', { name: 'Read', exact: true })).toBeVisible({ timeout: 10000 });
    await expect(firstCard.getByRole('link', { name: 'View details', exact: true })).toBeVisible({ timeout: 10000 });
    await expect(firstCard.getByRole('link', { name: 'Add to favourites', exact: true })).toBeVisible({ timeout: 10000 });
    await expect(firstCard.getByRole('link', { name: 'Share', exact: true })).toBeVisible({ timeout: 10000 });
  }

  async clickFirstCardReadButton(): Promise<void> {
    const firstCard = this.resultCards.first();
    const readBtn = firstCard.getByRole('button', { name: 'Read', exact: true });
    await this.clickElement(readBtn, 'Card Read Button');
    await this.page.waitForTimeout(1500);
    const pages = this.page.context().pages();
    if (pages.length > 1) {
      await pages[pages.length - 1].close();
      await this.page.bringToFront();
    }
  }

  async verifyViewAndSortControls(): Promise<void> {
    await expect(this.viewSwitcher).toBeVisible();
    await expect(this.sortDropdown).toBeVisible();
  }

  getPageNumberButton(pageNumber: string): Locator {
    return this.paginationContainer.getByRole('button', { name: pageNumber, exact: true });
  }

  async verifyPaginationControls(): Promise<void> {
    await this.paginationContainer.scrollIntoViewIfNeeded();
    await expect(this.paginationContainer).toBeVisible({ timeout: 10000 });
    await expect(this.getPageNumberButton('1')).toBeVisible({ timeout: 10000 });
    await expect(this.nextPageButton).toBeVisible({ timeout: 10000 });
  }

  async goToNextPage(): Promise<void> {
    await this.paginationContainer.scrollIntoViewIfNeeded();
    await expect(this.nextPageButton).toBeVisible({ timeout: 10000 });
    await this.clickElement(this.nextPageButton, 'Next Page Button');
    await this.waitForCatalogSettled(25000);
    await expect(this.getPageNumberButton('2')).toBeVisible({ timeout: 10000 });
    await this.verifyResultsDisplayed();
  }

  async returnToFirstPage(): Promise<void> {
    await this.paginationContainer.scrollIntoViewIfNeeded();
    const page1Btn = this.getPageNumberButton('1');
    await expect(page1Btn).toBeVisible({ timeout: 10000 });
    await this.clickElement(page1Btn, 'Page 1 Button');
    await this.waitForCatalogSettled(25000);
    await this.verifyResultsDisplayed();
  }

  async selectFirstFacetOption(facetName: string): Promise<void> {
    const prevCountText = (await this.resultsCountText.innerText().catch(() => '')).trim();
    const facetLocator = this.getFilterFacet(facetName);
    const accordionItem = facetLocator.locator('xpath=ancestor::*[contains(@class, "accordion-item")]');
    const firstOptionLabel = accordionItem.locator('.filter-item-box, label.filter-chk-box-label, input.filter-chk-box').first();
    await expect(firstOptionLabel).toBeVisible({ timeout: 5000 });
    await this.clickElement(firstOptionLabel, `First option in ${facetName}`);

    await expect(this.clearAllFiltersLink).toBeVisible({ timeout: 10000 });
    await this.waitForCatalogSettled(25000);
    if (prevCountText) {
      await expect
        .poll(async () => (await this.resultsCountText.innerText().catch(() => '')).trim(), { timeout: 12000 })
        .not.toBe(prevCountText)
        .catch(() => {});
    }
  }

  async clearAllFilters(): Promise<void> {
    await expect(this.clearAllFiltersLink).toBeVisible({ timeout: 5000 });
    await this.clickElement(this.clearAllFiltersLink, 'Clear All Filters Link');
    await expect(this.clearAllFiltersLink).toBeHidden({ timeout: 10000 });
    await this.waitForCatalogSettled(25000);
    await this.verifyResultsDisplayed();
  }

  async verifyAppliedFilterTag(expectedText: string): Promise<void> {
    const escapedText = expectedText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const filterTag = this.page.locator('.filter-block').getByText(new RegExp(escapedText, 'i')).first();
    await expect(filterTag, `Expected applied filter tag "${expectedText}"`).toBeVisible({ timeout: 10000 });
  }

  async getTotalResultsCount(): Promise<number> {
    await expect(this.resultsCountText).toBeVisible({ timeout: 15000 });
    const text = await this.resultsCountText.innerText();
    const match = text.match(/Showing\s+([\d,]+)/i);
    expect(match, `Unexpected results count format: "${text}"`).not.toBeNull();
    return parseInt(match![1].replace(/,/g, ''), 10);
  }

  async verifySearchWithinValidFlow(query: string): Promise<void> {
    const initialCount = await this.getTotalResultsCount();
    await this.searchWithinResults(query);
    await this.verifyAppliedFilterTag(query);
    await this.verifyResultsDisplayed();
    const filteredCount = await this.getTotalResultsCount();
    expect(filteredCount).toBeGreaterThan(0);
    expect(filteredCount).toBeLessThanOrEqual(initialCount);
  }

  async verifySearchWithinNoResultsFlow(query: string): Promise<void> {
    await this.searchWithinResults(query);
    await this.verifyAppliedFilterTag(query);
    await this.verifyNoResultsFound();
    await this.clearAllFilters();
  }

  async verifyFilteredSearchWithinValid(facetName: string): Promise<void> {
    await this.expandFilterFacet(facetName);
    await this.selectFirstFacetOption(facetName);
    await this.verifyResultsDisplayed();

    const firstCardTitle = (await this.resultCards.first().locator('.title, h5, h4, button').first().innerText()).trim();
    const keywordMatch = firstCardTitle.match(/[A-Za-z0-9]{4,}/);
    const keyword = keywordMatch ? keywordMatch[0] : firstCardTitle.split(/\s+/)[0];
    expect(keyword).toBeTruthy();

    await this.searchWithinResults(keyword);
    await this.verifyAppliedFilterTag(keyword);
    await this.verifyResultsDisplayed();
    await this.clearAllFilters();
  }

  async verifyFilteredSearchWithinNegative(facetName: string, invalidQuery: string): Promise<void> {
    await this.expandFilterFacet(facetName);
    await this.selectFirstFacetOption(facetName);
    await this.verifyResultsDisplayed();
    await this.verifySearchWithinNoResultsFlow(invalidQuery);
  }

  async verifyAlphabetFilteredSearchWithinNegative(letter: string, invalidQuery: string): Promise<void> {
    await this.clickAlphabetLetter(letter);
    await this.verifyResultsDisplayed();
    await this.verifySearchWithinNoResultsFlow(invalidQuery);
  }

  async verifyNoResultsFound(): Promise<void> {
    await expect(this.resultCards).toHaveCount(0, { timeout: 30000 });
    await expect(this.noResultsMessage).toBeVisible({ timeout: 15000 });
  }

  async verifyEmptySearchIgnored(): Promise<void> {
    const initialCount = await this.getTotalResultsCount();
    await this.searchWithinResults('');
    await expect(this.clearAllFiltersLink).toBeHidden({ timeout: 5000 });
    await this.verifyResultsDisplayed();
    const afterCount = await this.getTotalResultsCount();
    expect(afterCount).toBe(initialCount);
  }

  async verifyMultimediaSearchWithinNegative(invalidQuery: string): Promise<void> {
    await this.switchTab('Multimedia');
    await this.searchWithinResults(invalidQuery);
    await this.verifyAppliedFilterTag(invalidQuery);
    await this.verifyNoResultsFound();
    await this.clickElement(this.clearAllFiltersLink, 'Clear All Filters Link');
    await expect(this.clearAllFiltersLink).toBeHidden({ timeout: 10000 });
  }

  async verifyRemoveIndividualFilterRestoresCatalog(invalidQuery: string): Promise<void> {
    await this.searchWithinResults(invalidQuery);
    await this.verifyAppliedFilterTag(invalidQuery);
    await this.verifyNoResultsFound();
    await expect(this.removeFilterButton).toBeVisible({ timeout: 10000 });
    await this.clickElement(this.removeFilterButton, 'Remove Filter Button');
    await expect(this.clearAllFiltersLink).toBeHidden({ timeout: 10000 });
    await this.waitForCatalogSettled(25000);
    await this.verifyResultsDisplayed();
  }

  async verifyCombinedAlphabetFacetAndNegativeSearch(
    letter: string,
    facetName: string,
    invalidQuery: string
  ): Promise<void> {
    await this.clickAlphabetLetter(letter);
    await this.verifyResultsDisplayed();
    await this.expandFilterFacet(facetName);
    await this.selectFirstFacetOption(facetName);
    await this.verifyResultsDisplayed();
    await this.verifySearchWithinNoResultsFlow(invalidQuery);
  }

  async verifyNegativeSearchPersistsAcrossSidebarToggle(invalidQuery: string): Promise<void> {
    await this.searchWithinResults(invalidQuery);
    await this.verifyNoResultsFound();
    await this.toggleFilterSidebar();
    await this.verifyNoResultsFound();
    await this.toggleFilterSidebar();
    await this.clearAllFilters();
  }
}
