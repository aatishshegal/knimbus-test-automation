import { test } from '../../../src/fixtures';
import { SourcePage } from '../../../src/pages/portal/SourcePage';
import sourceData from '../../test-data/source-data.json';

test.describe('Source Page - Publishers Widgets Coverage', () => {
  let sourcePage: SourcePage;

  test.beforeEach(async ({ page }) => {
    sourcePage = new SourcePage(page);
    await sourcePage.goto(sourceData.route, sourceData.pageHeading);
  });

  test('Source Page - Landing - Loads Source page with publisher widgets', async () => {
    await sourcePage.verifySourcePageLoaded(sourceData.pageHeading);
  });

  for (const widgetName of sourceData.allWidgets) {
    test(`Source Page - ${widgetName} - Displays widget heading and valid cards`, async () => {
      await sourcePage.verifyWidgetBaseAndCards(widgetName);
    });

    test(`Source Page - ${widgetName} - Validates search input behavior`, async () => {
      await sourcePage.verifyWidgetSearch(widgetName, sourceData.widgetsWithSearch.includes(widgetName));
    });

    test(`Source Page - ${widgetName} - Validates View All link navigation`, async () => {
      await sourcePage.verifyWidgetViewAll(widgetName, sourceData.widgetsWithViewAll.includes(widgetName));
    });

    test(`Source Page - ${widgetName} - Validates tabs and accordion toggle controls`, async () => {
      await sourcePage.verifyWidgetTabsOrToggles(
        widgetName,
        sourceData.widgetsWithTabs.includes(widgetName),
        sourceData.widgetsWithToggles.includes(widgetName)
      );
    });

    test(`Source Page - ${widgetName} - Handles card click and returns cleanly`, async () => {
      await sourcePage.verifyWidgetCardClick(widgetName);
    });
  }

  for (const widgetName of sourceData.nameAndImageWidgets) {
    test(`Source Page - Card Style - ${widgetName} renders both name and image`, async () => {
      await sourcePage.verifyWidgetCardStyle(widgetName, 'nameAndImage');
    });
  }

  for (const widgetName of sourceData.onlyNameWidgets) {
    test(`Source Page - Card Style - ${widgetName} renders name without image`, async () => {
      await sourcePage.verifyWidgetCardStyle(widgetName, 'onlyName');
    });
  }

  for (const widgetName of sourceData.onlyImageWidgets) {
    test(`Source Page - Card Style - ${widgetName} renders image`, async () => {
      await sourcePage.verifyWidgetCardStyle(widgetName, 'onlyImage');
    });
  }

  for (const widgetName of sourceData.groupedWidgets) {
    test(`Source Page - Grouping - ${widgetName} displays Subscribed or Open Access headers`, async () => {
      await sourcePage.verifyGroupedHeaders(widgetName);
    });
  }

  test('Source Page - Publisher Directory - Displays cards in reverse alphabetical order', async () => {
    await sourcePage.verifyReverseAlphabeticalSort(sourceData.directoryWidget);
  });
});
