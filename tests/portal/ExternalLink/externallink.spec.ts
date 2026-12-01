import { Page } from '@playwright/test';
import { test, expect } from '../../../src/fixtures';
import { ExternalLinkPage } from '../../../src/pages/portal/ExternalLinkPage';
import { HomePage } from '../../../src/pages/portal/HomePage';
import { PortalLoginPage } from '../../../src/pages/portal/PortalLoginPage';
import { AdminApiService } from '../../../src/api/AdminApiService';
import externalLinkData from '../../test-data/externalLinkData.json';

test.describe.serial('Portal Navigation - External Link Menu Validation', () => {
  let sharedPage: Page;
  let externalLinkPage: ExternalLinkPage;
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
    externalLinkPage = new ExternalLinkPage(sharedPage);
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
  // 1. "MORE" MENU BUTTON VISIBILITY & ATTRIBUTES
  // ============================================================

  test('TC_ExternalLink_001 - Should display More menu button and icon on the navigation bar @smoke @regression', async () => {
    await externalLinkPage.verifyMoreButtonVisible(externalLinkData.moreButtonTitle);
  });

  // ============================================================
  // 2. INITIAL COLLAPSED STATE
  // ============================================================

  test('TC_ExternalLink_002 - Should have side menu drawer initially collapsed @regression', async () => {
    await externalLinkPage.verifySideMenuClosed();
  });

  // ============================================================
  // 3. OPENING SIDE MENU VIA "MORE" BUTTON
  // ============================================================

  test('TC_ExternalLink_003 - Should open side menu drawer when clicking More button @smoke @regression', async () => {
    await externalLinkPage.openSideMenu();
    await externalLinkPage.verifySideMenuOpen();
  });

  // ============================================================
  // 4. CLOSING SIDE MENU VIA TOGGLE
  // ============================================================

  test('TC_ExternalLink_004 - Should close side menu drawer when clicking More button again @regression', async () => {
    await externalLinkPage.openSideMenu();
    await externalLinkPage.closeSideMenu();
    await externalLinkPage.verifySideMenuClosed();
  });

  // ============================================================
  // 5. CLOSING SIDE MENU VIA OUTSIDE CLICK
  // ============================================================

  test('TC_ExternalLink_005 - Should close side menu drawer when clicking outside @regression', async () => {
    await externalLinkPage.openSideMenu();
    await externalLinkPage.closeSideMenuByOutsideClick();
    await externalLinkPage.verifySideMenuClosed();
  });

  // ============================================================
  // 6. EXTERNAL LINK MENU ITEM RENDERING & INTEGRITY
  // ============================================================

  test('TC_ExternalLink_006 - Should display External Link item with valid label inside side menu @smoke @regression', async () => {
    await externalLinkPage.verifyExternalLinkVisible(externalLinkData.menuLabel);
  });

  // ============================================================
  // 7. DESTINATION ATTRIBUTE INTEGRITY
  // ============================================================

  test('TC_ExternalLink_007 - Should have correct external destination URL configured @regression', async () => {
    await externalLinkPage.verifyExternalLinkTargetAttribute(externalLinkData.expectedTargetAttribute);
  });

  // ============================================================
  // 8. CLICKING EXTERNAL LINK OPENS NEW TAB
  // ============================================================

  test('TC_ExternalLink_008 - Should open external destination URL in a new browser tab @smoke @regression', async () => {
    const newTab = await externalLinkPage.clickExternalLinkAndCaptureTab();
    await externalLinkPage.verifyExternalTabUrl(newTab, externalLinkData.expectedDomainPattern);
    await externalLinkPage.closeExternalTab(newTab);
  });

  // ============================================================
  // 9. MAIN PORTAL CONTEXT PRESERVATION
  // ============================================================

  test('TC_ExternalLink_009 - Should preserve portal home page state and interactivity after closing external tab @regression', async () => {
    const newTab = await externalLinkPage.clickExternalLinkAndCaptureTab();
    await externalLinkPage.closeExternalTab(newTab);
    await homePage.verifyHomePage();
  });

  // ============================================================
  // 10. REPEATED EXTERNAL LINK INVOCATION
  // ============================================================

  test('TC_ExternalLink_010 - Should reliably spawn new tab across multiple consecutive invocations @regression', async () => {
    const firstTab = await externalLinkPage.clickExternalLinkAndCaptureTab();
    await externalLinkPage.verifyExternalTabUrl(firstTab, externalLinkData.expectedDomainPattern);
    await externalLinkPage.closeExternalTab(firstTab);

    const secondTab = await externalLinkPage.clickExternalLinkAndCaptureTab();
    await externalLinkPage.verifyExternalTabUrl(secondTab, externalLinkData.expectedDomainPattern);
    await externalLinkPage.closeExternalTab(secondTab);

    await homePage.verifyHomePage();
  });
});
