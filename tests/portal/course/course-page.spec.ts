import { test } from '../../../src/fixtures';
import { CoursePage } from '../../../src/pages/portal/CoursePage';
import courseData from '../../test-data/course-data.json';

test.describe('Portal Course Page', () => {
  let coursePage: CoursePage;

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(courseData.viewports.desktop);
    coursePage = new CoursePage(page);
    await coursePage.goto(courseData.route, courseData.pageHeading);
  });

  test('Course Page - Landing - Loads Course page with primary heading', async () => {
    await coursePage.verifyCoursePageLoaded(courseData.pageHeading);
  });

  test('Course Page - Navigation - Displays Course navbar link', async () => {
    await coursePage.verifyCourseNavLinkVisible();
  });

  for (const widget of courseData.widgets) {
    test(`Course Page - ${widget.heading} - Displays heading`, async () => {
      await coursePage.verifyWidgetHeading(widget.heading);
    });

    test(`Course Page - ${widget.heading} - Displays expected description`, async () => {
      await coursePage.verifyWidgetDescription(widget.heading, widget.description);
    });

    test(`Course Page - ${widget.heading} - Renders valid course cards`, async () => {
      await coursePage.verifyWidgetValidCards(widget);
    });

    test(`Course Page - ${widget.heading} - Contains expected course cards`, async () => {
      await coursePage.verifyWidgetExpectedCards(widget);
    });

    test(`Course Page - ${widget.heading} - Matches configured card composition`, async () => {
      await coursePage.verifyWidgetCardStyle(widget);
    });

    test(`Course Page - ${widget.heading} - Matches configured View All behavior`, async () => {
      await coursePage.verifyWidgetViewAllBehavior(widget);
    });

    test(`Course Page - ${widget.heading} - Navigates when clicking first card`, async () => {
      await coursePage.verifyWidgetCardNavigation(widget);
    });
  }

  for (const widget of courseData.widgets.filter((w) => w.hasCarousel)) {
    test(`Course Page - ${widget.heading} - Scrolls carousel with next and previous controls`, async () => {
      await coursePage.verifyWidgetCarouselControls(widget);
    });
  }

  for (const vp of courseData.viewports.responsive) {
    test(`Course Page - Responsiveness - Renders heading on ${vp.name} viewport`, async () => {
      await coursePage.verifyResponsiveViewport(
        vp.width,
        vp.height,
        courseData.pageHeading,
        courseData.viewports.desktop
      );
    });
  }
});
