import { test } from '../../../src/fixtures';
import { SectionPage } from '../../../src/pages/portal/SectionPage';
import sectionData from '../../test-data/section-data.json';

test.describe('Portal Section Page', () => {
  let sectionPage: SectionPage;

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(sectionData.viewports.desktop);
    sectionPage = new SectionPage(page);
    await sectionPage.goto(sectionData.route, sectionData.pageHeading);
  });

  test('Section Page - Landing - Loads Section page with primary heading', async () => {
    await sectionPage.verifySectionPageLoaded(sectionData.pageHeading);
  });

  test('Section Page - Navigation - Displays Section navbar link', async () => {
    await sectionPage.verifySectionNavLinkVisible();
  });

  for (const widget of sectionData.listWidgets) {
    test(`Section Page - ${widget.heading} - Displays heading`, async () => {
      await sectionPage.verifyWidgetHeading(widget.heading);
    });

    test(`Section Page - ${widget.heading} - Displays expected description`, async () => {
      await sectionPage.verifyWidgetDescription(widget.heading, widget.description);
    });

    test(`Section Page - ${widget.heading} - Renders section cards`, async () => {
      await sectionPage.verifyListWidgetCards(widget);
    });

    test(`Section Page - ${widget.heading} - Matches configured image and title style`, async () => {
      await sectionPage.verifyListWidgetCardMediaAndText(widget);
    });

    test(`Section Page - ${widget.heading} - Matches configured View All behavior`, async () => {
      await sectionPage.verifyListWidgetViewAll(widget);
    });

    test(`Section Page - ${widget.heading} - Navigates when clicking first card`, async () => {
      await sectionPage.verifyListWidgetCardClick(widget);
    });
  }

  for (const widget of sectionData.listWidgets.filter((w) => w.hasSearch)) {
    test(`Section Page - ${widget.heading} - Filters cards with valid search query`, async () => {
      await sectionPage.verifyListWidgetSearchPositive(widget);
    });

    test(`Section Page - ${widget.heading} - Returns zero cards for non-existent search query`, async () => {
      await sectionPage.verifyListWidgetSearchNegative(widget, sectionData.invalidSearchQuery);
    });

    test(`Section Page - ${widget.heading} - Restores all cards when search query is cleared`, async () => {
      await sectionPage.verifyListWidgetSearchReset(widget);
    });
  }

  for (const widget of sectionData.listWidgets.filter((w) => w.hasCarousel)) {
    test(`Section Page - ${widget.heading} - Scrolls carousel with next and previous controls`, async () => {
      await sectionPage.verifyListWidgetCarouselControls(widget);
    });
  }

  for (const widget of sectionData.tabbedWidgets) {
    test(`Section Page - ${widget.heading} - Displays heading`, async () => {
      await sectionPage.verifyWidgetHeading(widget.heading);
    });

    test(`Section Page - ${widget.heading} - Displays expected description`, async () => {
      await sectionPage.verifyWidgetDescription(widget.heading, widget.description);
    });

    test(`Section Page - ${widget.heading} - Displays configured section tabs`, async () => {
      await sectionPage.verifyTabbedWidgetTabs(widget);
    });

    test(`Section Page - ${widget.heading} - Switches active tab and renders document titles`, async () => {
      await sectionPage.verifyTabbedWidgetTabSwitch(widget);
    });
  }

  test('Section Page - Section Results - Navigates to results page for target section', async () => {
    await sectionPage.verifyTargetSectionResults(sectionData.targetSectionName);
  });

  for (const vp of sectionData.viewports.responsive) {
    test(`Section Page - Responsiveness - Renders heading on ${vp.name} viewport`, async () => {
      await sectionPage.verifyResponsiveViewport(
        vp.width,
        vp.height,
        sectionData.pageHeading,
        sectionData.viewports.desktop
      );
    });
  }
});
