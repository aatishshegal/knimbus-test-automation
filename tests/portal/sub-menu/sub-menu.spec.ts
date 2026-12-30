import { test } from '../../../src/fixtures';
import { SubMenuPage } from '../../../src/pages/portal/SubMenuPage';
import subMenuData from '../../test-data/sub-menu-data.json';

test.describe('Portal Navigation - Sub Menus', () => {
  let subMenuPage: SubMenuPage;

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    subMenuPage = new SubMenuPage(page);
    await subMenuPage.gotoHome();
  });

  test('Sub Menus - Header Menu - Displays Sub Menus dropdown trigger', async () => {
    await subMenuPage.verifyTriggerVisible(subMenuData.parentMenuName);
  });

  test('Sub Menus - Dropdown - Expands on hover and displays configured submenu item', async () => {
    await subMenuPage.hoverTrigger();
    await subMenuPage.verifySubMenuItemVisible(subMenuData.subMenuItemName);
  });

  test('Sub Menus - Dropdown - Collapses when clicking outside menu', async () => {
    await subMenuPage.hoverTrigger();
    await subMenuPage.verifyDropdownClosesOnOutsideClick();
  });

  test('Sub Menus - Navigation - Opens target custom page on submenu item click', async () => {
    await subMenuPage.navigateViaSubMenu(subMenuData.subMenuItemName, subMenuData.expectedCustomPageUrl);
  });

  test('Sub Menus - Breadcrumbs - Displays parent and current submenu hierarchy', async () => {
    await subMenuPage.navigateViaSubMenu(subMenuData.subMenuItemName, subMenuData.expectedCustomPageUrl);
    await subMenuPage.verifyBreadcrumbs(subMenuData.expectedBreadcrumbs);
  });

  test('Sub Menus - Content - Renders expected title and section headings on custom page', async () => {
    await subMenuPage.navigateViaSubMenu(subMenuData.subMenuItemName, subMenuData.expectedCustomPageUrl);
    await subMenuPage.verifySectionHeadings(subMenuData.expectedSectionHeadings);
  });

  test('Sub Menus - Deep Link - Loads custom page and breadcrumbs via direct URL', async () => {
    await subMenuPage.navigateDirectly(subMenuData.expectedCustomPageUrl);
    await subMenuPage.verifyBreadcrumbs(subMenuData.expectedBreadcrumbs);
    await subMenuPage.verifySectionHeadings(subMenuData.expectedSectionHeadings);
  });

  test('Sub Menus - Inter-Menu Navigation - Navigates between submenu and top-level menu item', async () => {
    await subMenuPage.verifyInterMenuNavigation(
      subMenuData.subMenuItemName,
      subMenuData.expectedCustomPageUrl,
      subMenuData.secondaryNavLabel,
      subMenuData.secondaryRoutePattern
    );
  });
});
