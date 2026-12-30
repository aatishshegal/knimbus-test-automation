import { test } from '../../../src/fixtures';
import { ContentPage } from '../../../src/pages/portal/ContentPage';
import contentData from '../../test-data/content-data.json';

test.describe('Portal Content Page', () => {
  let contentPage: ContentPage;

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(contentData.viewports.desktop);
    contentPage = new ContentPage(page);
    await contentPage.goto(contentData.route, contentData.pageHeading);
  });

  test('Content Page - Landing - Loads Content page with primary heading', async () => {
    await contentPage.verifyContentPageLoaded(contentData.pageHeading);
  });

  test('Content Page - Navigation - Displays Content navbar link', async () => {
    await contentPage.verifyContentNavLinkVisible();
  });

  for (const widget of contentData.widgets) {
    test(`Content Page - ${widget.heading} - Displays heading`, async () => {
      await contentPage.verifyWidgetHeading(widget.heading);
    });

    test(`Content Page - ${widget.heading} - Displays expected description`, async () => {
      await contentPage.verifyWidgetDescription(widget.heading, widget.expectedDescription);
    });

    test(`Content Page - ${widget.heading} - Renders content cards`, async () => {
      await contentPage.verifyWidgetCardStructure(widget);
    });

    test(`Content Page - ${widget.heading} - Renders cover image on first card`, async () => {
      await contentPage.verifyWidgetCardImage(widget);
    });

    test(`Content Page - ${widget.heading} - Renders title label on first card`, async () => {
      await contentPage.verifyWidgetCardTitle(widget);
    });

    test(`Content Page - ${widget.heading} - Matches configured count badge visibility`, async () => {
      await contentPage.verifyWidgetCountBadges(widget, contentData.badgeSelector);
    });

    test(`Content Page - ${widget.heading} - Matches configured View All visibility`, async () => {
      await contentPage.verifyWidgetViewAllState(widget);
    });

    test(`Content Page - ${widget.heading} - Shows pointer cursor on card hover`, async () => {
      await contentPage.verifyWidgetCardHoverCursor(widget);
    });

    test(`Content Page - ${widget.heading} - Navigates to results on target card click`, async () => {
      await contentPage.verifyWidgetTargetCardNavigation(widget);
    });
  }

  for (const widget of contentData.widgets.filter((w) => w.hasViewAll)) {
    test(`Content Page - ${widget.heading} - Navigates to View All listing`, async () => {
      await contentPage.verifyWidgetViewAllNavigation(widget);
    });
  }

  for (const widget of contentData.widgets.filter((w) => w.hasSearch)) {
    test(`Content Page - ${widget.heading} - Filters cards with valid search query`, async () => {
      await contentPage.verifyWidgetSearchPositive(widget, contentData.searchQuery);
    });

    test(`Content Page - ${widget.heading} - Returns zero cards for non-existent search query`, async () => {
      await contentPage.verifyWidgetSearchNegative(widget, contentData.invalidSearchQuery);
    });

    test(`Content Page - ${widget.heading} - Restores all cards when search query is cleared`, async () => {
      await contentPage.verifyWidgetSearchReset(widget, contentData.searchQuery);
    });
  }

  test('Content Page - Document Actions - Navigates to content results when clicking target content type', async () => {
    await contentPage.openContentTypeResults(contentData.targetContentType);
  });

  test('Content Page - Document Actions - Opens document in new tab on Read click', async () => {
    await contentPage.openContentTypeResults(contentData.targetContentType);
    await contentPage.verifyReadOpensNewTab();
  });

  test('Content Page - Document Actions - Opens detail page on View details click', async () => {
    await contentPage.openContentTypeResults(contentData.targetContentType);
    await contentPage.verifyDetailPageOpens();
  });

  test('Content Page - Document Actions - Toggles favourite state on Add to favourites click', async () => {
    await contentPage.openContentTypeResults(contentData.targetContentType);
    await contentPage.verifyFavouriteToggle();
  });

  test('Content Page - Document Actions - Displays share option buttons on Share click', async () => {
    await contentPage.openContentTypeResults(contentData.targetContentType);
    await contentPage.verifySharePopoverOptions();
  });

  for (const vp of contentData.viewports.responsive) {
    test(`Content Page - Responsiveness - Renders heading on ${vp.name} viewport`, async () => {
      await contentPage.verifyResponsiveViewport(
        vp.width,
        vp.height,
        contentData.pageHeading,
        contentData.viewports.desktop
      );
    });
  }
});
