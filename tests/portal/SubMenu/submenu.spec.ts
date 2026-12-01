import { Page } from '@playwright/test';
import { test, expect } from '../../../src/fixtures';
import { SubMenuPage } from '../../../src/pages/portal/SubMenuPage';
import { HomePage } from '../../../src/pages/portal/HomePage';
import { PortalLoginPage } from '../../../src/pages/portal/PortalLoginPage';
import { AdminApiService } from '../../../src/api/AdminApiService';
import subMenuData from '../../test-data/subMenuData.json';

test.describe.serial('Portal SubMenu - Navigation & Submenu Landing Page Validation', () => {
  let sharedPage: Page;
  let subMenuPage: SubMenuPage;
  let homePage: HomePage;

  test.beforeAll(async ({ browser }) => {
    // Setup Admin API state ONCE to ensure clean preconditions
    const adminApi = new AdminApiService();
    await adminApi.login();
    await adminApi.updateSecuritySettings({
      twoFactorAuth: false,
      automatedVerification: true,
      mandatoryFields: { isMandatory: false, fields: [] }
    });
    await adminApi.changeUserPassword(
      process.env.TC_USER_EMAIL as string,
      process.env.TC_USER_PASSWORD as string
    );
    await adminApi.close();

    // Launch browser context with desktop viewport and authenticate ONCE
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    sharedPage = await context.newPage();

    const portalLoginPage = new PortalLoginPage(sharedPage);
    subMenuPage = new SubMenuPage(sharedPage);
    homePage = new HomePage(sharedPage);

    await portalLoginPage.login(
      process.env.TC_USER_EMAIL as string,
      process.env.TC_USER_PASSWORD as string
    );
    await sharedPage.waitForURL(url => !url.href.includes('/login'), { timeout: 20000 }).catch(() => {});
    await sharedPage.waitForLoadState('domcontentloaded');
    await homePage.verifyHomePage();
  });

  // ============================================================
  // 1. SUBMENU TRIGGER & CHEVRON ICON VISIBILITY
  // ============================================================

  test('TC_SubMenu_001 - Should display SubMenu parent trigger and chevron icon in the navigation bar @smoke @regression', async () => {
    await subMenuPage.verifySubMenuTriggerVisible(subMenuData.parentMenuName);
    await subMenuPage.verifyChevronIconVisible();
  });

  // ============================================================
  // 2. DROPDOWN COLLAPSED STATE
  // ============================================================

  test('TC_SubMenu_002 - Should have SubMenu dropdown initially collapsed @regression', async () => {
    await subMenuPage.verifyDropdownCollapsed();
  });

  // ============================================================
  // 3. HOVER INTERACTION
  // ============================================================

  test('TC_SubMenu_003 - Should expand SubMenu dropdown on hover @smoke @regression', async () => {
    await subMenuPage.hoverSubMenuTrigger(subMenuData.parentMenuName);
    await subMenuPage.verifyDropdownExpanded();
  });

  // ============================================================
  // 4. MOUSE LEAVE (UNHOVER) COLLAPSES DROPDOWN
  // ============================================================

  test('TC_SubMenu_004 - Should collapse SubMenu dropdown when mouse moves away @regression', async () => {
    await subMenuPage.hoverSubMenuTrigger(subMenuData.parentMenuName);
    await subMenuPage.verifyDropdownExpanded();
    await subMenuPage.unhoverSubMenuTrigger();
    await subMenuPage.verifyDropdownCollapsed();
  });

  // ============================================================
  // 5. SUBMENU ITEMS LISTING & INTEGRITY
  // ============================================================

  test('TC_SubMenu_005 - Should render all configured submenu items in dropdown @smoke @regression', async () => {
    await subMenuPage.hoverSubMenuTrigger(subMenuData.parentMenuName);
    await subMenuPage.verifySubMenuItems(subMenuData.expectedSubMenuNames);
  });

  // ============================================================
  // 6. OUTSIDE CLICK CLOSES DROPDOWN
  // ============================================================

  test('TC_SubMenu_006 - Should close SubMenu dropdown when clicking outside @regression', async () => {
    await subMenuPage.hoverSubMenuTrigger(subMenuData.parentMenuName);
    await subMenuPage.verifyDropdownExpanded();
    await subMenuPage.closeDropdownByOutsideClick();
    await subMenuPage.verifyDropdownCollapsed();
  });

  // ============================================================
  // 7. NAVIGATION TO LISTED SUBMENU ITEM
  // ============================================================

  test('TC_SubMenu_007 - Should navigate to target custom page upon clicking listed submenu item @smoke @regression', async () => {
    await subMenuPage.clickSubMenuItem(subMenuData.sampleSubMenuItem);
    await subMenuPage.verifyLandingPageUrl(subMenuData.expectedCustomPageUrl);
  });

  // ============================================================
  // 8. BREADCRUMBS HIERARCHY VALIDATION
  // ============================================================

  test('TC_SubMenu_008 - Should display correct breadcrumbs hierarchy on submenu landing page @regression', async () => {
    await subMenuPage.verifyBreadcrumbs(
      subMenuData.expectedBreadcrumbHierarchy[0],
      subMenuData.expectedBreadcrumbHierarchy[1]
    );
  });

  // ============================================================
  // 9. PAGE CONTENT & SECTION HEADINGS INTEGRITY
  // ============================================================

  test('TC_SubMenu_009 - Should display expected page title and section headings on landing page @regression', async () => {
    await subMenuPage.verifyPageTitle(subMenuData.expectedPageTitle);
    await subMenuPage.verifySectionHeadings(subMenuData.expectedSectionHeadings);
  });

  // ============================================================
  // 10. BREADCRUMB NAVIGATION BACK TO HOME
  // ============================================================

  test('TC_SubMenu_010 - Should return to portal Home page when clicking Home breadcrumb link @smoke @regression', async () => {
    await subMenuPage.clickHomeBreadcrumb();
    await homePage.verifyHomePage();
  });

  // ============================================================
  // 11. END-TO-END VALIDATION FOR ALL LISTED SUBMENU ITEMS
  // ============================================================

  test('TC_SubMenu_011 - Should validate navigation and content for all listed submenu items @regression', async () => {
    await subMenuPage.verifyAllListedSubMenuItemsFunctional(subMenuData.expectedSubMenuItems);
  });

  // ============================================================
  // 12. DIRECT URL DEEP-LINKING
  // ============================================================

  test('TC_SubMenu_012 - Should support direct URL navigation to submenu page with breadcrumbs @regression', async () => {
    await subMenuPage.navigateDirectlyToCustomPage(subMenuData.expectedCustomPageUrl);
    await subMenuPage.verifyPageTitle(subMenuData.expectedPageTitle);
    await subMenuPage.verifyBreadcrumbs(
      subMenuData.expectedBreadcrumbHierarchy[0],
      subMenuData.expectedBreadcrumbHierarchy[1]
    );
    await subMenuPage.clickHomeBreadcrumb();
    await homePage.verifyHomePage();
  });

  // ============================================================
  // 13. SEAMLESS INTER-MENU NAVIGATION
  // ============================================================

  test('TC_SubMenu_013 - Should allow navigating between SubMenu and top-level navigation items @regression', async () => {
    await subMenuPage.clickSubMenuItem(subMenuData.sampleSubMenuItem);
    await subMenuPage.verifyLandingPageUrl(subMenuData.expectedCustomPageUrl);

    // Navigate to another top-level nav item (Source)
    const sourceLink = sharedPage.locator('.head-menu a.menu-btn', { hasText: 'Source' }).first();
    await sourceLink.click();
    await sharedPage.waitForURL(/\/custom\/source/, { timeout: 15000 });

    // Navigate back to Sub Menu item from Source page
    await subMenuPage.clickSubMenuItem(subMenuData.sampleSubMenuItem);
    await subMenuPage.verifyLandingPageUrl(subMenuData.expectedCustomPageUrl);
    await subMenuPage.verifyPageTitle(subMenuData.expectedPageTitle);

    // Return to home
    await subMenuPage.clickHomeBreadcrumb();
    await homePage.verifyHomePage();
  });
});
