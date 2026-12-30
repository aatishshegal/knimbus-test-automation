import { test } from '../../../src/fixtures';
import { OcaPage } from '../../../src/pages/portal/OcaPage';
import ocaData from '../../test-data/oca-data.json';

test.describe('Portal Off-Campus Access Page', () => {
  let ocaPage: OcaPage;

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(ocaData.viewports.desktop);
    ocaPage = new OcaPage(page);
    await ocaPage.goto(ocaData.route, ocaData.pageHeading);
  });

  test('Off-Campus Access - Navigation - Displays navbar link and navigates to OCA page', async () => {
    await ocaPage.verifyOcaNavLinkAndNavigate(ocaData.pageHeading, ocaData.route);
  });

  test('Off-Campus Access - Landing - Loads OCA page with primary widget heading', async () => {
    await ocaPage.verifyOcaPageLoaded(ocaData.pageHeading);
  });

  for (const widget of ocaData.widgets) {
    test(`Off-Campus Access - ${widget.title} - Displays heading and description`, async () => {
      await ocaPage.verifyWidgetHeaderAndDescription(widget);
    });

    test(`Off-Campus Access - ${widget.title} - Displays expected categories, counts, and View All links`, async () => {
      await ocaPage.verifyWidgetCategoriesAndCounts(widget, ocaData.categories);
    });

    test(`Off-Campus Access - ${widget.title} - Filters resources by search query and restores on clear`, async () => {
      await ocaPage.verifyWidgetSearchAndReset(widget);
    });

    test(`Off-Campus Access - ${widget.title} - Navigates to View All listing`, async () => {
      await ocaPage.verifyViewAllNavigation(widget.title);
    });
  }

  for (const widget of ocaData.widgets.filter((w) => w.isTabbed)) {
    test(`Off-Campus Access - ${widget.title} - Switches across all category tabs with resources`, async () => {
      await ocaPage.verifyTabbedWidgetSwitching(widget, ocaData.categories);
    });
  }

  test('Off-Campus Access - Resource Access - Opens proxied resource in new tab and keeps OCA tab open', async () => {
    await ocaPage.verifyResourceOpensNewTab(
      ocaData.resourceNavigation.widgetTitle,
      ocaData.resourceNavigation.resourceTitle,
      ocaData.resourceNavigation.expectedDomainPattern
    );
  });

  for (const vp of ocaData.viewports.responsive) {
    test(`Off-Campus Access - Responsiveness - Renders heading on ${vp.name} viewport`, async () => {
      await ocaPage.verifyResponsiveViewport(
        vp.width,
        vp.height,
        ocaData.pageHeading,
        ocaData.viewports.desktop
      );
    });
  }
});
