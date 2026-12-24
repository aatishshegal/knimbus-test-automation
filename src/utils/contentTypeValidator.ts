import { expect } from '@playwright/test';
import { HomePage } from '@pages/portal/HomePage';
import { ResultsPage } from '@pages/portal/ResultsPage';

export interface ContentTypeCountComparison {
  'Content Type': string;
  'Home Count': number;
  'eCatalog Count': number;
  'Multimedia Count': number;
  'Results Total': number;
  Status: 'PASS' | 'FAIL';
}

/**
 * Validates that the first `maxItems` numeric Content Type card counts on the Home Page
 * match the sum of eCatalog + Multimedia tab counts on the Results Page.
 * Uses expect.soft so a mismatch on one content type does not halt checks for the rest,
 * and prints a summary table via console.table.
 */
export async function validateAllContentTypeCounts(
  homePage: HomePage,
  resultsPage: ResultsPage,
  maxItems: number = 2
): Promise<void> {
  await homePage.goToHome();
  const homeCounts = await homePage.getContentTypeCounts();
  const targetEntries = Object.entries(homeCounts).slice(0, maxItems);
  const summaryRows: ContentTypeCountComparison[] = [];

  try {
    for (const [contentType, homeCount] of targetEntries) {
      await homePage.goToHome();
      await homePage.openContentType(contentType);
      const { ecatalogCount, multimediaCount, totalCount } = await resultsPage.getTotalCountAcrossTabs();
      const passed = totalCount === homeCount;

      summaryRows.push({
        'Content Type': contentType,
        'Home Count': homeCount,
        'eCatalog Count': ecatalogCount,
        'Multimedia Count': multimediaCount,
        'Results Total': totalCount,
        Status: passed ? 'PASS' : 'FAIL'
      });

      expect
        .soft(
          totalCount,
          `Content Type "${contentType}": expected eCatalog (${ecatalogCount}) + Multimedia (${multimediaCount}) = ${totalCount} to equal Home count (${homeCount})`
        )
        .toBe(homeCount);
    }

    console.table(summaryRows);
  } finally {
    await homePage.goToHome().catch(() => {});
  }
}

/**
 * Validates a single configured Content Type card count against the combined
 * eCatalog + Multimedia counts on the Results Page.
 */
export async function validateSingleContentTypeCount(
  homePage: HomePage,
  resultsPage: ResultsPage,
  contentType: string
): Promise<void> {
  await homePage.goToHome();
  const homeCounts = await homePage.getContentTypeCounts();
  const homeCount = homeCounts[contentType];

  expect(homeCount, `Content Type "${contentType}" was not found with a numeric count on the Home Page`).toBeDefined();

  try {
    await homePage.openContentType(contentType);
    const { ecatalogCount, multimediaCount, totalCount } = await resultsPage.getTotalCountAcrossTabs();

    console.table([
      {
        'Content Type': contentType,
        'Home Count': homeCount,
        'eCatalog Count': ecatalogCount,
        'Multimedia Count': multimediaCount,
        'Results Total': totalCount,
        Status: totalCount === homeCount ? 'PASS' : 'FAIL'
      }
    ]);

    expect(
      totalCount,
      `Content Type "${contentType}": eCatalog (${ecatalogCount}) + Multimedia (${multimediaCount}) = ${totalCount} did not match Home count (${homeCount})`
    ).toBe(homeCount);
  } finally {
    await homePage.goToHome().catch(() => {});
  }
}
