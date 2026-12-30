import { test } from '../../../src/fixtures';
import { AtoZResultPage } from '../../../src/pages/portal/AtoZResultPage';
import atozPageData from '../../test-data/atozPageData.json';

test.describe('A-Z Result Page - Functional & UI Validation', () => {
  let atozResultPage: AtoZResultPage;

  test.beforeEach(async ({ page }) => {
    atozResultPage = new AtoZResultPage(page);
    await atozResultPage.goto();
  });

  test('A-Z Result Page - Page Header - Loads page elements and breadcrumb hierarchy', async () => {
    await atozResultPage.verifyPageLoaded();
    await atozResultPage.verifyBreadcrumbs();
  });

  test('A-Z Result Page - Alphabet Ribbon - Displays all 26 letters from A to Z', async () => {
    await atozResultPage.verifyAllAlphabetLetters(atozPageData.alphabetLetters);
  });

  test('A-Z Result Page - Alphabet Ribbon - Filters catalog results when clicking a letter', async () => {
    await atozResultPage.clickAlphabetLetter(atozPageData.sampleFilterLetter);
    await atozResultPage.verifyResultsDisplayed();
  });

  test('A-Z Result Page - Content Tabs - Displays and switches between eCatalog and Multimedia tabs', async () => {
    await atozResultPage.verifyTabsVisible();
    await atozResultPage.switchTab('Multimedia');
    await atozResultPage.switchTab('eCatalog');
    await atozResultPage.verifyResultsDisplayed();
  });

  test('A-Z Result Page - Sidebar Filters - Displays all primary filter facet accordions', async () => {
    await atozResultPage.verifyFilterFacets(atozPageData.filterFacets);
  });

  test('A-Z Result Page - Sidebar Filters - Expands filter facet accordion to display options', async () => {
    await atozResultPage.expandFilterFacet(atozPageData.sampleFacetToExpand);
  });

  test('A-Z Result Page - Sidebar Filters - Collapses and expands filter sidebar', async () => {
    await atozResultPage.toggleFilterSidebar();
    await atozResultPage.toggleFilterSidebar();
  });

  test('A-Z Result Page - Search Within Results - Filters catalog with valid query', async () => {
    await atozResultPage.verifySearchWithinValidFlow(atozPageData.searchWithinValidQuery);
  });

  test('A-Z Result Page - Search Within Results - Clears query and restores catalog results', async () => {
    await atozResultPage.searchWithinResults(atozPageData.searchWithinValidQuery);
    await atozResultPage.verifyResultsDisplayed();
    await atozResultPage.clearSearchWithin();
    await atozResultPage.verifyResultsDisplayed();
  });

  test('A-Z Result Page - Result Cards - Displays catalog cards with metadata', async () => {
    await atozResultPage.verifyResultsDisplayed();
    await atozResultPage.verifyFirstCardMetadata();
  });

  test('A-Z Result Page - Result Cards - Displays Read, View details, Add to favourites, and Share controls', async () => {
    await atozResultPage.verifyFirstCardActionButtons();
  });

  test('A-Z Result Page - Result Cards - Handles Read button interaction and keeps catalog intact', async () => {
    await atozResultPage.clickFirstCardReadButton();
    await atozResultPage.verifyResultsDisplayed();
  });

  test('A-Z Result Page - Toolbar Controls - Displays view mode switcher and sort dropdown', async () => {
    await atozResultPage.verifyViewAndSortControls();
  });

  test('A-Z Result Page - Pagination - Navigates to next page and returns to page 1', async () => {
    await atozResultPage.verifyPaginationControls();
    await atozResultPage.goToNextPage();
    await atozResultPage.returnToFirstPage();
  });

  test('A-Z Result Page - Active Filters - Creates drilldown filter tag and resets with Clear All', async () => {
    await atozResultPage.searchWithinResults(atozPageData.searchWithinInvalidQuery);
    await atozResultPage.verifyAppliedFilterTag(atozPageData.searchWithinInvalidQuery);
    await atozResultPage.clearAllFilters();
  });

  test('A-Z Result Page - Active Filters - Applies sidebar facet filter option and resets with Clear All', async () => {
    await atozResultPage.expandFilterFacet(atozPageData.sampleFacetToExpand);
    await atozResultPage.selectFirstFacetOption(atozPageData.sampleFacetToExpand);
    await atozResultPage.clearAllFilters();
  });

  test('A-Z Result Page - Search Within Results - Shows empty state for non-existent query', async () => {
    await atozResultPage.verifySearchWithinNoResultsFlow(atozPageData.searchWithinInvalidQuery);
  });

  test('A-Z Result Page - Search Within Results - Shows empty state for special-character query', async () => {
    await atozResultPage.verifySearchWithinNoResultsFlow(atozPageData.searchWithinInvalidSpecialQuery);
  });

  test('A-Z Result Page - Filtered Search - Applies facet filter and searches within filtered results', async () => {
    await atozResultPage.verifyFilteredSearchWithinValid(atozPageData.sampleFacetToExpand);
  });

  test('A-Z Result Page - Filtered Search - Shows empty state for non-matching query after facet filter', async () => {
    await atozResultPage.verifyFilteredSearchWithinNegative(
      atozPageData.sampleFacetToExpand,
      atozPageData.searchWithinInvalidQuery
    );
  });

  test('A-Z Result Page - Filtered Search - Shows empty state for non-matching query after alphabet filter', async () => {
    await atozResultPage.verifyAlphabetFilteredSearchWithinNegative(
      atozPageData.sampleFilterLetter,
      atozPageData.searchWithinInvalidQuery
    );
  });

  test('A-Z Result Page - Search Within Results - Ignores empty search submission and preserves catalog count', async () => {
    await atozResultPage.verifyEmptySearchIgnored();
  });

  test('A-Z Result Page - Search Within Results - Handles HTML script input safely and shows empty state', async () => {
    await atozResultPage.verifySearchWithinNoResultsFlow(atozPageData.searchWithinXssQuery);
  });

  test('A-Z Result Page - Search Within Results - Handles SQL injection input safely and shows empty state', async () => {
    await atozResultPage.verifySearchWithinNoResultsFlow(atozPageData.searchWithinSqlQuery);
  });

  test('A-Z Result Page - Search Within Results - Handles excessively long non-matching query without crashing', async () => {
    await atozResultPage.verifySearchWithinNoResultsFlow(atozPageData.searchWithinLongInvalidQuery);
  });

  test('A-Z Result Page - Multimedia Tab - Shows empty state for non-matching search query', async () => {
    await atozResultPage.verifyMultimediaSearchWithinNegative(atozPageData.searchWithinInvalidQuery);
  });

  test('A-Z Result Page - Active Filters - Removes individual filter tag and restores catalog results', async () => {
    await atozResultPage.verifyRemoveIndividualFilterRestoresCatalog(atozPageData.searchWithinInvalidQuery);
  });

  test('A-Z Result Page - Combined Filters - Shows empty state when combining alphabet, facet, and non-matching search', async () => {
    await atozResultPage.verifyCombinedAlphabetFacetAndNegativeSearch(
      atozPageData.sampleFilterLetter,
      atozPageData.sampleFacetToExpand,
      atozPageData.searchWithinInvalidQuery
    );
  });

  test('A-Z Result Page - Sidebar Toggle - Preserves empty search state across collapse and expand', async () => {
    await atozResultPage.verifyNegativeSearchPersistsAcrossSidebarToggle(atozPageData.searchWithinInvalidQuery);
  });
});
