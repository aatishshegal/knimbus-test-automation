import { test, expect } from '../../../src/fixtures';
import { SubjectPage } from '../../../src/pages/portal/SubjectPage';
import subjectData from '../../test-data/subject-data.json';

const widgets = subjectData.widgetList;
const expectedHeadings = widgets.map((w) => w.name);

test.describe('Subject Page - Academic Subject Widgets Coverage', () => {
  let subjectPage: SubjectPage;

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(subjectData.viewports.desktop);
    subjectPage = new SubjectPage(page);
    await subjectPage.goto(subjectData.route, expectedHeadings);
  });

  test('Subject Page - Landing - Loads Subject page with configured widgets', async () => {
    await subjectPage.verifySubjectPageLoaded(expectedHeadings);
  });

  test('Subject Page - Navigation - Displays Subject navbar link and breadcrumb', async () => {
    await expect(subjectPage.subjectTabLink).toBeVisible();
    await expect(subjectPage.breadcrumbSubject).toBeVisible();
  });

  for (const widget of widgets) {
    test(`Subject Page - ${widget.name} - Displays widget heading and valid cards`, async () => {
      await subjectPage.verifyWidgetBaseAndCards(widget.name);
    });

    test(`Subject Page - ${widget.name} - Validates search filtering and reset behavior`, async () => {
      await subjectPage.verifyWidgetSearchFunctionality(widget, subjectData.search);
    });

    test(`Subject Page - ${widget.name} - Validates slider controls`, async () => {
      await subjectPage.verifyWidgetNavigationControls(widget);
    });

    test(`Subject Page - ${widget.name} - Handles card click and returns cleanly`, async () => {
      await subjectPage.verifyWidgetCardClickAndNavigation(widget.name, expectedHeadings);
    });

    test(`Subject Page - Card Style - ${widget.name} matches configured composition`, async () => {
      await subjectPage.verifyWidgetCardStyle(widget.name, widget.style);
    });
  }

  test('Subject Page - Controls - Go-to-Top button scrolls back toward top', async () => {
    await subjectPage.verifyGoToTopButton();
  });

  test('Subject Page - Responsiveness - Renders cleanly on desktop viewport', async () => {
    await subjectPage.verifyViewportResponsiveness(
      subjectData.viewports.desktop.width,
      subjectData.viewports.desktop.height,
      expectedHeadings,
      subjectData.viewports.desktop
    );
  });

  test('Subject Page - Responsiveness - Renders cleanly on tablet landscape viewport', async () => {
    await subjectPage.verifyViewportResponsiveness(
      subjectData.viewports.tabletLandscape.width,
      subjectData.viewports.tabletLandscape.height,
      expectedHeadings,
      subjectData.viewports.desktop
    );
  });

  test('Subject Page - Responsiveness - Renders cleanly on tablet portrait viewport', async () => {
    await subjectPage.verifyViewportResponsiveness(
      subjectData.viewports.tabletPortrait.width,
      subjectData.viewports.tabletPortrait.height,
      expectedHeadings,
      subjectData.viewports.desktop
    );
  });
});
