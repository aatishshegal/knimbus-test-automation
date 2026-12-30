import { test } from '../../../src/fixtures';
import { HomeExtendedPage } from '../../../src/pages/portal/HomeExtendedPage';
import homeData from '../../test-data/home-extended-data.json';

test.describe('Portal Home Page - Extended Coverage', () => {
  let homeExtended: HomeExtendedPage;

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    homeExtended = new HomeExtendedPage(page);
    await homeExtended.gotoHome(homeData.homeRoute);
  });

  test('Home Page - Banner - Displays hero banner image', async () => {
    await homeExtended.verifyBannerVisible();
  });

  test('Home Page - Layout - Displays configured widgets in expected order', async () => {
    await homeExtended.verifyWidgetsInOrder(homeData.widgetsInOrder);
  });

  test('Home Page - Browse by Section - Renders expected non-empty section cards', async () => {
    await homeExtended.verifyWidgetCardsPresentAndExpected(
      homeData.sectionWidget.title,
      homeData.sectionWidget.expectedCards
    );
  });

  test('Home Page - Browse by Section - Navigates when clicking first section card', async () => {
    await homeExtended.verifyWidgetCardNavigates(homeData.sectionWidget.title);
  });

  test('Home Page - Course Materials - Renders expected non-empty course cards', async () => {
    await homeExtended.verifyWidgetCardsPresentAndExpected(
      homeData.courseWidget.title,
      homeData.courseWidget.expectedCards
    );
  });

  test('Home Page - Course Materials - Navigates when clicking first course card', async () => {
    await homeExtended.verifyWidgetCardNavigates(homeData.courseWidget.title);
  });

  test('Home Page - Quick Links - Renders expected non-empty quick link cards', async () => {
    await homeExtended.verifyWidgetCardsPresentAndExpected(
      homeData.quickLinksWidget.title,
      homeData.quickLinksWidget.expectedCards
    );
  });

  test('Home Page - Quick Links - Opens destination in new tab on click', async () => {
    await homeExtended.verifyQuickLinkOpensNewTab(homeData.quickLinksWidget.title);
  });

  test('Home Page - Content Types - Renders numeric document counts on every card', async () => {
    await homeExtended.verifyContentTypesHaveNumericCounts(homeData.contentTypesWidget.title);
  });

  test('Home Page - Top 10 Custom Search - Renders custom search result items', async () => {
    await homeExtended.verifyTopSearchWidgetHasResults(homeData.topSearchWidget.title);
  });

  test('Home Page - Persistence - Retains widget order after visiting subpage and returning home', async () => {
    await homeExtended.verifyWidgetsPersistAfterReturn(homeData.widgetsInOrder, '/portal/v2/custom/source');
  });

  for (const widgetTitle of homeData.widgetsWithViewAll) {
    test(`Home Page - ${widgetTitle} - Contains no duplicate card titles`, async () => {
      await homeExtended.verifyNoDuplicateCardTitles(widgetTitle);
    });

    test(`Home Page - ${widgetTitle} - Navigates to View All listing`, async () => {
      await homeExtended.verifyWidgetViewAllNavigates(widgetTitle);
    });
  }
});
