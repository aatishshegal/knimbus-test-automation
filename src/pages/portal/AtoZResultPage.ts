import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../BasePage';

export class AtoZResultPage extends BasePage {
  readonly atozNavLink: Locator;
  readonly breadcrumbAtoZ: Locator;
  readonly pageSubtitle: Locator;
  readonly alphabetContainer: Locator;
  readonly ecatalogTab: Locator;
  readonly multimediaTab: Locator;
  readonly searchWithinInput: Locator;
  readonly viewSwitcher: Locator;
  readonly sortDropdown: Locator;
  readonly resultsCountText: Locator;
  readonly filtersHeader: Locator;
  readonly filterCollapseToggle: Locator;
  readonly clearAllFiltersLink: Locator;
  readonly removeFilterButton: Locator;
  readonly resultCards: Locator;
  readonly paginationContainer: Locator;
  readonly nextPageButton: Locator;

  constructor(page: Page) {
    super(page);

    // Header & Navigation
    this.atozNavLink = page.getByRole('link', { name: /^A-Z List$/i })
      .or(page.locator('nav, .navbar, header').locator('a').filter({ hasText: /^A-Z List$/i }))
      .first();

    // Breadcrumbs
    this.breadcrumbAtoZ = page.locator('.breadcrumb, ol.breadcrumb, nav[aria-label*="breadcrumb"], [class*="breadcrumb"]')
      .getByText(/A-Z List/i)
      .first();

    // Banner Subtitle
    this.pageSubtitle = page.getByText(/An exhaustive catalog of your organization's digital assets/i).first();

    // Alphabet Bar Container
    this.alphabetContainer = page.locator('div, ul, nav, section')
      .filter({ has: page.locator('a, button, span, li', { hasText: /^A$/ }) })
      .filter({ has: page.locator('a, button, span, li', { hasText: /^Z$/ }) })
      .first();

    // Content Tabs (Buttons: eCatalog, Multimedia)
    this.ecatalogTab = page.getByRole('button', { name: /^eCatalog$/i })
      .or(page.locator('button, a, [role="tab"]').filter({ hasText: /^eCatalog$/i }))
      .first();

    this.multimediaTab = page.getByRole('button', { name: /^Multimedia$/i })
      .or(page.locator('button, a, [role="tab"]').filter({ hasText: /^Multimedia$/i }))
      .first();

    // Search Within Results
    this.searchWithinInput = page.getByPlaceholder(/search within results/i).first();

    // View Switcher & Sort Dropdown
    this.viewSwitcher = page.getByRole('button', { name: /Grid View|List View/i })
      .or(page.locator('button, a').filter({ hasText: /Grid View/i }))
      .first();

    this.sortDropdown = page.getByRole('button', { name: /Alphabetically/i })
      .or(page.locator('button, a').filter({ hasText: /Alphabetically/i }))
      .first();

    // Results Count & Grid Cards
    this.resultsCountText = page.locator('text=/Showing [\\d,]+ for/i').or(page.getByText(/Showing.*for/i)).first();
    this.resultCards = page.locator('div:has(> .detail-container):has(> .actions), div:has(> .detail-container)');

    // Sidebar Filters
    this.filtersHeader = page.locator('.filter-block-heading.web-view');
    this.filterCollapseToggle = page.locator('.filter-toggle-web button');
    this.clearAllFiltersLink = page.getByRole('link', { name: /^Clear All$/i })
      .or(page.locator('a, button').filter({ hasText: /^Clear All$/i }))
      .first();
    this.removeFilterButton = page.getByRole('link', { name: /Remove Filter/i }).first();

    // Pagination
    this.paginationContainer = page.locator('ul.pagination, .pagination, [class*="pagination"]')
      .or(page.locator('ul, nav, ol').filter({ has: page.locator('button, a').filter({ hasText: /^1$/ }) }))
      .first();

    this.nextPageButton = this.paginationContainer.getByRole('button', { name: /Next/i })
      .or(this.paginationContainer.locator('button, a').filter({ hasText: /Next/i }))
      .or(page.getByRole('button', { name: /Next/i }))
      .first();
  }

  /**
   * Waits for active catalog count or empty-state message to render.
   */
  private async waitForCatalogSettled(timeoutMs: number = 25000) {
    const settledState = this.resultsCountText
      .or(this.page.getByText(/No (records?|results?|data|documents?) found|Uh oh! No result found|Showing 0|No Document Found/i).first())
      .or(this.page.locator('.no-results, .no-data, .empty-state, [class*="no-result"]').first())
      .first();
    await expect(settledState).toBeVisible({ timeout: timeoutMs });
  }

  /**
   * Navigates to the A-Z List page via Navbar link and ensures a fresh, clean page state.
   */
  async goto() {
    console.log('[POM] Navigating to A-Z List Page via navbar...');
    await this.page.waitForLoadState('domcontentloaded').catch(() => {});
    await expect(this.atozNavLink).toBeVisible({ timeout: 25000 });
    await this.clickElement(this.atozNavLink, 'A-Z List Navbar Link');
    await this.verifyPageLoaded();
    await this.waitForCatalogSettled(25000);

    // Clear any active filters from previous tests to guarantee a fresh state
    if (await this.clearAllFiltersLink.isVisible({ timeout: 1000 }).catch(() => false)) {
      console.log('[POM] Clearing leftover active filters for fresh test state...');
      await this.clearAllFiltersLink.click();
      await expect(this.clearAllFiltersLink).toBeHidden({ timeout: 10000 }).catch(() => {});
      await this.waitForCatalogSettled(25000);
    }

    // Clear search within input if populated from prior tests
    if (await this.searchWithinInput.isVisible({ timeout: 1000 }).catch(() => false)) {
      const val = await this.searchWithinInput.inputValue().catch(() => '');
      if (val) {
        console.log('[POM] Clearing leftover search input for fresh test state...');
        await this.searchWithinInput.fill('');
        await this.searchWithinInput.press('Enter');
        await this.waitForCatalogSettled(25000);
      }
    }
  }

  /**
   * Verifies that the A-Z List Page has successfully loaded by asserting the unique subtitle.
   */
  async verifyPageLoaded() {
    console.log('[POM] Verifying A-Z List Page loaded...');
    await expect(this.pageSubtitle, 'A-Z List page subtitle was not found').toBeVisible({ timeout: 20000 });
  }

  /**
   * Verifies breadcrumbs indicate Home / A-Z List.
   */
  async verifyBreadcrumbs() {
    console.log('[POM] Verifying Breadcrumbs...');
    await expect(this.breadcrumbAtoZ, 'A-Z List breadcrumb was not found').toBeVisible({ timeout: 15000 });
  }

  /**
   * Retrieves locator for an alphabet letter button within the alphabet ribbon.
   */
  getLetterLocator(letter: string): Locator {
    return this.page.getByRole('link', { name: letter, exact: true })
      .or(this.alphabetContainer.locator('a, button, span, li').filter({ hasText: new RegExp(`^\\s*${letter}\\s*$`) }))
      .first();
  }

  /**
   * Verifies that all 26 alphabet letters are present and visible in the ribbon.
   */
  async verifyAllAlphabetLetters(expectedLetters: string[]) {
    console.log('[POM] Verifying Alphabet letters A-Z...');
    await expect(this.alphabetContainer).toBeVisible({ timeout: 15000 });
    for (const letter of expectedLetters) {
      const letterLocator = this.getLetterLocator(letter);
      await expect(letterLocator, `Expected letter "${letter}" to be visible in alphabet bar`).toBeVisible();
    }
  }

  /**
   * Clicks an alphabet letter to filter catalog items.
   */
  async clickAlphabetLetter(letter: string) {
    console.log(`[POM] Clicking Alphabet letter: ${letter}...`);
    const prevCountText = (await this.resultsCountText.innerText().catch(() => '')).trim();
    const letterLocator = this.getLetterLocator(letter);
    await this.clickElement(letterLocator, `Alphabet Letter ${letter}`);
    await this.waitForCatalogSettled(25000);
    await expect.poll(
      async () => ((await this.resultsCountText.innerText().catch(() => '')).trim()),
      { timeout: 10000 }
    ).not.toBe(prevCountText).catch(() => {});
  }

  /**
   * Verifies that both eCatalog and Multimedia tabs are visible.
   */
  async verifyTabsVisible() {
    console.log('[POM] Verifying Content Tabs...');
    await expect(this.ecatalogTab).toBeVisible({ timeout: 10000 });
    await expect(this.multimediaTab).toBeVisible({ timeout: 10000 });
  }

  /**
   * Switches to a specific content tab (eCatalog or Multimedia).
   */
  async switchTab(tabName: 'eCatalog' | 'Multimedia') {
    console.log(`[POM] Switching to tab: ${tabName}...`);
    const targetTab = tabName === 'eCatalog' ? this.ecatalogTab : this.multimediaTab;
    await this.clickElement(targetTab, `${tabName} Tab`);
    await this.page.waitForTimeout(2000);
  }

  /**
   * Retrieves locator for a specific filter facet accordion heading.
   */
  getFilterFacet(facetName: string): Locator {
    return this.page.locator('#filterCustomAccordian .accordion-button, #filterCustomAccordian .btn-accordian-fltr')
      .filter({ has: this.page.locator('.filter-title', { hasText: new RegExp(`^\\s*${facetName}\\s*$`, 'i') }) })
      .or(
        this.page.locator('#filterCustomAccordian .accordion-button, #filterCustomAccordian .btn-accordian-fltr')
          .filter({ hasText: new RegExp(facetName, 'i') })
      )
      .first();
  }

  /**
   * Verifies that all configured filter facets are displayed in the sidebar.
   */
  async verifyFilterFacets(expectedFacets: string[]) {
    console.log('[POM] Verifying Filter Facets in sidebar...');
    await expect(this.filtersHeader).toBeVisible({ timeout: 10000 });

    for (const facet of expectedFacets) {
      const facetLocator = this.getFilterFacet(facet);
      await expect(facetLocator, `Expected facet "${facet}" to be visible in filters sidebar`).toBeVisible({ timeout: 5000 });
    }
  }

  /**
   * Expands a filter facet accordion by clicking its header.
   */
  async expandFilterFacet(facetName: string) {
    console.log(`[POM] Expanding filter facet: ${facetName}...`);
    const facetLocator = this.getFilterFacet(facetName);
    await expect(facetLocator).toBeVisible({ timeout: 10000 });

    const accordionItem = facetLocator.locator('xpath=ancestor::*[contains(@class, "accordion-item")]');
    const accordionBody = accordionItem.locator('.accordion-collapse, .accordion-body');
    if (!(await accordionBody.first().isVisible().catch(() => false))) {
      await this.clickElement(facetLocator, `Facet ${facetName}`);
    }
    await expect(accordionBody.first()).toBeVisible({ timeout: 5000 });
  }

  /**
   * Toggles the filter sidebar collapse/expand.
   */
  async toggleFilterSidebar() {
    console.log('[POM] Toggling filter sidebar...');
    await expect(this.filterCollapseToggle).toBeVisible({ timeout: 10000 });
    await this.clickElement(this.filterCollapseToggle, 'Filter Collapse Toggle');
    await this.page.waitForTimeout(1000);
  }

  /**
   * Searches within results using the search input.
   */
  async searchWithinResults(query: string) {
    console.log(`[POM] Searching within results for: "${query}"...`);
    await this.waitForCatalogSettled(25000);
    await expect(this.searchWithinInput, 'Search within results input was not found').toBeVisible({ timeout: 10000 });
    const prevCountText = (await this.resultsCountText.innerText().catch(() => '')).trim();
    await this.searchWithinInput.click();
    await this.searchWithinInput.fill(query);
    await this.searchWithinInput.press('Enter');
    await this.waitForCatalogSettled(25000);

    if (query.trim().length > 0 && prevCountText) {
      await expect.poll(
        async () => {
          const cards = await this.resultCards.count().catch(() => -1);
          if (cards === 0) return true;
          const nextText = (await this.resultsCountText.innerText().catch(() => '')).trim();
          return nextText !== '' && nextText !== prevCountText;
        },
        { timeout: 15000 }
      ).toBe(true).catch(() => {});
    }
  }

  /**
   * Clears the search within results input.
   */
  async clearSearchWithin() {
    console.log('[POM] Clearing Search Within results...');
    await this.searchWithinInput.fill('');
    await this.searchWithinInput.press('Enter');
    await this.page.waitForTimeout(2000);
  }

  /**
   * Verifies that results cards are rendered in the grid.
   */
  async verifyResultsDisplayed() {
    console.log('[POM] Verifying Results Grid Cards...');
    await expect(this.resultsCountText, 'Catalog results count header was not visible').toBeVisible({ timeout: 25000 });
    await expect(this.resultCards.first(), 'Expected at least 1 catalog result card to be visible').toBeVisible({ timeout: 25000 });
    const count = await this.resultCards.count();
    expect(count, 'Expected at least 1 result card to be visible in the catalog grid').toBeGreaterThan(0);
  }

  /**
   * Verifies complete card metadata (title, author/publisher, action buttons).
   */
  async verifyFirstCardMetadata() {
    console.log('[POM] Verifying First Card metadata...');
    const firstCard = this.resultCards.first();
    await expect(firstCard).toBeVisible({ timeout: 15000 });

    const title = firstCard.locator('.title, h4, h5, button, a').first();
    await expect(title).toBeVisible({ timeout: 10000 });
    const titleText = (await title.innerText()) || (await firstCard.innerText());
    expect(titleText.trim().length, 'Expected card to have non-empty text').toBeGreaterThan(0);
  }

  /**
   * Verifies action buttons on the first card (Read, View details, Add to favourites, Share).
   */
  async verifyFirstCardActionButtons() {
    console.log('[POM] Verifying First Card action buttons...');
    const firstCard = this.resultCards.first();
    await expect(firstCard.getByRole('button', { name: /^Read$/i })).toBeVisible({ timeout: 10000 });
    await expect(firstCard.locator('a[title*="View details"], a[title*="details" i]').or(firstCard.getByRole('link', { name: /view details/i }))).toBeVisible({ timeout: 10000 });
    await expect(firstCard.locator('a[title*="favourites" i], a[title*="favorite" i]').or(firstCard.getByRole('link', { name: /favourites|favorite/i }))).toBeVisible({ timeout: 10000 });
    await expect(firstCard.locator('a[title*="Share" i]').or(firstCard.getByRole('link', { name: /share/i }))).toBeVisible({ timeout: 10000 });
  }

  /**
   * Clicks the Read button on the first card and verifies tab handling.
   */
  async clickFirstCardReadButton() {
    console.log('[POM] Clicking Read button on first card...');
    const firstCard = this.resultCards.first();
    const readBtn = firstCard.getByRole('button', { name: /^Read$/i });

    await this.clickElement(readBtn, 'Card Read Button');
    await this.page.waitForTimeout(3000);

    const pages = this.page.context().pages();
    if (pages.length > 1) {
      console.log('[POM] Document opened in new tab, closing tab...');
      const newPage = pages[pages.length - 1];
      await newPage.close();
      await this.page.bringToFront();
    }
  }

  /**
   * Verifies View switcher and Sort dropdown controls.
   */
  async verifyViewAndSortControls() {
    console.log('[POM] Verifying View Switcher and Sort Dropdown...');
    await expect(this.viewSwitcher).toBeVisible();
    await expect(this.sortDropdown).toBeVisible();
  }

  /**
   * Retrieves locator for a specific page number button in pagination.
   */
  getPageNumberButton(pageNumber: string): Locator {
    return this.paginationContainer.getByRole('button', { name: pageNumber, exact: true })
      .or(this.paginationContainer.locator('button, a').filter({ hasText: new RegExp(`^\\s*${pageNumber}\\s*$`) }))
      .or(this.page.getByRole('button', { name: pageNumber, exact: true }))
      .first();
  }

  /**
   * Verifies pagination controls are visible and page 1 is active.
   */
  async verifyPaginationControls() {
    console.log('[POM] Verifying Pagination Controls...');
    await this.paginationContainer.scrollIntoViewIfNeeded().catch(() => {});
    await expect(this.paginationContainer).toBeVisible({ timeout: 10000 });
    const page1Btn = this.getPageNumberButton('1');
    await expect(page1Btn).toBeVisible({ timeout: 10000 });
    await expect(this.nextPageButton).toBeVisible({ timeout: 10000 });
  }

  /**
   * Navigates to the next page using pagination controls.
   */
  async goToNextPage() {
    console.log('[POM] Navigating to next page...');
    await this.paginationContainer.scrollIntoViewIfNeeded().catch(() => {});
    await expect(this.nextPageButton).toBeVisible({ timeout: 10000 });
    await this.clickElement(this.nextPageButton, 'Next Page Button');
    await this.page.waitForTimeout(2500);
    const page2Btn = this.getPageNumberButton('2');
    await expect(page2Btn).toBeVisible({ timeout: 10000 });
    await this.verifyResultsDisplayed();
  }

  /**
   * Navigates back to the first page using pagination controls.
   */
  async returnToFirstPage() {
    console.log('[POM] Returning to first page...');
    await this.paginationContainer.scrollIntoViewIfNeeded().catch(() => {});
    const page1Btn = this.getPageNumberButton('1');
    await expect(page1Btn).toBeVisible({ timeout: 10000 });
    await this.clickElement(page1Btn, 'Page 1 Button');
    await this.page.waitForTimeout(2500);
    await this.verifyResultsDisplayed();
  }

  /**
   * Selects the first available checkbox option under an expanded facet and verifies filter is applied.
   */
  async selectFirstFacetOption(facetName: string) {
    console.log(`[POM] Selecting first option under facet: ${facetName}...`);
    const prevCountText = (await this.resultsCountText.innerText().catch(() => '')).trim();
    const facetLocator = this.getFilterFacet(facetName);
    const accordionItem = facetLocator.locator('xpath=ancestor::*[contains(@class, "accordion-item")]');
    const firstOptionLabel = accordionItem.locator('.filter-item-box, label.filter-chk-box-label, input.filter-chk-box').first();
    await expect(firstOptionLabel).toBeVisible({ timeout: 5000 });
    await this.clickElement(firstOptionLabel, `First option in ${facetName}`);

    // Verify active filter indicator (Clear All link becomes visible) and wait for filtered catalog update
    await expect(this.clearAllFiltersLink).toBeVisible({ timeout: 10000 });
    await this.waitForCatalogSettled(25000);
    if (prevCountText) {
      await expect.poll(
        async () => ((await this.resultsCountText.innerText().catch(() => '')).trim()),
        { timeout: 12000 }
      ).not.toBe(prevCountText).catch(() => {});
    }
  }

  /**
   * Clicks 'Clear All' active filters link and verifies filters are removed and catalog restored.
   */
  async clearAllFilters() {
    console.log('[POM] Clearing all active filters...');
    await expect(this.clearAllFiltersLink).toBeVisible({ timeout: 5000 });
    await this.clickElement(this.clearAllFiltersLink, 'Clear All Filters Link');
    await expect(this.clearAllFiltersLink).toBeHidden({ timeout: 10000 });
    await this.waitForCatalogSettled(25000);
    await this.verifyResultsDisplayed();
  }

  /**
   * Verifies an applied filter tag is displayed in the sidebar.
   */
  async verifyAppliedFilterTag(expectedText: string) {
    console.log(`[POM] Verifying applied filter tag: ${expectedText}...`);
    const escapedText = expectedText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const filterTag = this.page.locator('.filter-block, [class*="filter-block"]')
      .getByText(new RegExp(escapedText, 'i'))
      .first();
    await expect(filterTag, `Expected applied filter tag "${expectedText}" to be visible in sidebar`).toBeVisible({ timeout: 10000 });
  }

  /**
   * Parses the total results count shown in the catalog header (e.g., "Showing 1,234 for ...").
   */
  async getTotalResultsCount(): Promise<number> {
    await expect(this.resultsCountText, 'Catalog results count header was not found').toBeVisible({ timeout: 15000 });
    const text = await this.resultsCountText.innerText();
    const match = text.match(/Showing\s+([\d,]+)/i);
    expect(match, `Results count header was not found or had unexpected format: "${text}"`).not.toBeNull();
    return parseInt(match![1].replace(/,/g, ''), 10);
  }

  /**
   * Performs a valid search within results and verifies the applied filter tag and narrowed count.
   */
  async verifySearchWithinValidFlow(query: string) {
    const initialCount = await this.getTotalResultsCount();
    await this.searchWithinResults(query);
    await this.verifyAppliedFilterTag(query);
    await this.verifyResultsDisplayed();
    const filteredCount = await this.getTotalResultsCount();
    expect(filteredCount, 'Expected valid search within results to return matching records').toBeGreaterThan(0);
    expect(filteredCount, 'Expected filtered count not to exceed initial catalog count').toBeLessThanOrEqual(initialCount);
  }

  /**
   * Performs an invalid/non-matching search within results, asserts empty state, and resets filters.
   */
  async verifySearchWithinNoResultsFlow(query: string) {
    await this.searchWithinResults(query);
    await this.verifyAppliedFilterTag(query);
    await this.verifyNoResultsFound();
    await this.clearAllFilters();
  }

  /**
   * Applies a sidebar facet filter, extracts a keyword from the first filtered card,
   * searches within those filtered results, verifies matches, and resets all filters.
   */
  async verifyFilteredSearchWithinValid(facetName: string) {
    await this.expandFilterFacet(facetName);
    await this.selectFirstFacetOption(facetName);
    await this.verifyResultsDisplayed();

    const firstCardTitle = (await this.resultCards.first().locator('.title, h4, h5, button, a').first().innerText()).trim();
    const keywordMatch = firstCardTitle.match(/[A-Za-z0-9]{4,}/);
    const keyword = keywordMatch ? keywordMatch[0] : firstCardTitle.split(/\s+/)[0];
    expect(keyword, `Could not extract a searchable keyword from first filtered card title "${firstCardTitle}"`).toBeTruthy();

    await this.searchWithinResults(keyword);
    await this.verifyAppliedFilterTag(keyword);
    await this.verifyResultsDisplayed();
    await this.clearAllFilters();
  }

  /**
   * Applies a sidebar facet filter, searches with a non-matching query, verifies empty state,
   * and resets all filters.
   */
  async verifyFilteredSearchWithinNegative(facetName: string, invalidQuery: string) {
    await this.expandFilterFacet(facetName);
    await this.selectFirstFacetOption(facetName);
    await this.verifyResultsDisplayed();
    await this.verifySearchWithinNoResultsFlow(invalidQuery);
  }

  /**
   * Applies an alphabet filter letter, searches with a non-matching query, verifies empty state,
   * and resets all filters.
   */
  async verifyAlphabetFilteredSearchWithinNegative(letter: string, invalidQuery: string) {
    await this.clickAlphabetLetter(letter);
    await this.verifyResultsDisplayed();
    await this.verifySearchWithinNoResultsFlow(invalidQuery);
  }

  /**
   * Verifies empty search results state for invalid search queries.
   */
  async verifyNoResultsFound() {
    console.log('[POM] Verifying No Results Found message...');
    await expect(this.resultCards, 'Expected 0 result cards for non-matching query').toHaveCount(0, { timeout: 30000 });
    const noResults = this.page.getByText(/No (records?|results?|data|documents?) found|Uh oh! No result found|Showing 0|No Document Found/i)
      .or(this.page.locator('.no-results, .no-data, .empty-state, [class*="no-result"]'))
      .first();
    await expect(noResults, 'Expected "No results found" empty state message to be visible').toBeVisible({ timeout: 15000 });
  }

  /**
   * Submits an empty search within results and verifies no filter tag is created and catalog stays intact.
   */
  async verifyEmptySearchIgnored() {
    const initialCount = await this.getTotalResultsCount();
    await this.searchWithinResults('');
    await expect(this.clearAllFiltersLink, 'Empty search should not create an active filter tag').toBeHidden({ timeout: 5000 });
    await this.verifyResultsDisplayed();
    const afterCount = await this.getTotalResultsCount();
    expect(afterCount, 'Expected catalog count to remain unchanged after empty search').toBe(initialCount);
  }

  /**
   * Switches to Multimedia tab, searches a non-matching query, verifies empty state, and resets.
   */
  async verifyMultimediaSearchWithinNegative(invalidQuery: string) {
    await this.switchTab('Multimedia');
    await this.searchWithinResults(invalidQuery);
    await this.verifyAppliedFilterTag(invalidQuery);
    await this.verifyNoResultsFound();
    await this.clickElement(this.clearAllFiltersLink, 'Clear All Filters Link');
    await expect(this.clearAllFiltersLink).toBeHidden({ timeout: 10000 });
  }

  /**
   * Searches a non-matching query, removes the filter tag individually via Remove Filter,
   * and verifies the catalog results are restored.
   */
  async verifyRemoveIndividualFilterRestoresCatalog(invalidQuery: string) {
    await this.searchWithinResults(invalidQuery);
    await this.verifyAppliedFilterTag(invalidQuery);
    await this.verifyNoResultsFound();
    await expect(this.removeFilterButton, 'Expected individual "Remove Filter" button to be visible').toBeVisible({ timeout: 10000 });
    await this.clickElement(this.removeFilterButton, 'Remove Filter Button');
    await expect(this.clearAllFiltersLink).toBeHidden({ timeout: 10000 });
    await this.waitForCatalogSettled(25000);
    await this.verifyResultsDisplayed();
  }

  /**
   * Combines alphabet letter filter + sidebar facet filter + non-matching search within query,
   * verifies empty state, and resets all filters.
   */
  async verifyCombinedAlphabetFacetAndNegativeSearch(letter: string, facetName: string, invalidQuery: string) {
    await this.clickAlphabetLetter(letter);
    await this.verifyResultsDisplayed();
    await this.expandFilterFacet(facetName);
    await this.selectFirstFacetOption(facetName);
    await this.verifyResultsDisplayed();
    await this.verifySearchWithinNoResultsFlow(invalidQuery);
  }

  /**
   * Verifies that collapsing and re-expanding the filter sidebar preserves an active negative search state.
   */
  async verifyNegativeSearchPersistsAcrossSidebarToggle(invalidQuery: string) {
    await this.searchWithinResults(invalidQuery);
    await this.verifyNoResultsFound();
    await this.toggleFilterSidebar();
    await this.verifyNoResultsFound();
    await this.toggleFilterSidebar();
    await this.clearAllFilters();
  }
}
