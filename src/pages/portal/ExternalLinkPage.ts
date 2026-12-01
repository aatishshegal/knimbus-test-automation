import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../BasePage';

export class ExternalLinkPage extends BasePage {
  readonly moreButton: Locator;
  readonly moreButtonIcon: Locator;
  readonly sideMenuRoot: Locator;
  readonly sideHeadMenu: Locator;
  readonly sideExternalLink: Locator;
  readonly topNavExternalLink: Locator;

  constructor(page: Page) {
    super(page);

    this.sideMenuRoot = page.locator('.side-menu-root');
    this.moreButton = page.locator('#menuClickBtn');
    this.moreButtonIcon = this.moreButton.locator('svg');
    this.sideHeadMenu = page.locator('.side-head-menu');
    this.sideExternalLink = this.sideHeadMenu.locator('a.side-menu-btn', { hasText: 'External Link' });
    this.topNavExternalLink = page.locator('.head-menu a.menu-btn', { hasText: 'External Link' });
  }

  /**
   * Verifies the "More" button trigger is visible and enabled on the navigation bar.
   */
  async verifyMoreButtonVisible(expectedTitle = 'More'): Promise<void> {
    console.log(`[POM] Verifying "More" menu button with title "${expectedTitle}"...`);
    await expect(this.moreButton).toBeVisible({ timeout: 15000 });
    await expect(this.moreButton).toHaveAttribute('title', expectedTitle);
    await expect(this.moreButtonIcon).toBeVisible();
  }

  /**
   * Opens the side menu drawer by clicking the "More" button if not already open.
   */
  async openSideMenu(): Promise<void> {
    console.log('[POM] Opening side menu via "More" button...');
    const isOpen = await this.sideHeadMenu.isVisible().catch(() => false);
    if (!isOpen) {
      await this.clickElement(this.moreButton, 'More Menu Button');
      await this.verifySideMenuOpen();
    }
  }

  /**
   * Closes the side menu drawer by clicking the "More" button again.
   */
  async closeSideMenu(): Promise<void> {
    console.log('[POM] Closing side menu via "More" button...');
    const isOpen = await this.sideHeadMenu.isVisible().catch(() => false);
    if (isOpen) {
      await this.clickElement(this.moreButton, 'More Menu Button');
      await this.verifySideMenuClosed();
    }
  }

  /**
   * Closes the side menu drawer by clicking on the main body outside the menu.
   */
  async closeSideMenuByOutsideClick(): Promise<void> {
    console.log('[POM] Closing side menu by clicking outside...');
    await this.page.locator('body').click({ position: { x: 100, y: 100 } });
    await this.verifySideMenuClosed();
  }

  /**
   * Verifies that the side menu drawer is visible and expanded.
   */
  async verifySideMenuOpen(): Promise<void> {
    console.log('[POM] Verifying side menu is open and visible...');
    await expect(this.sideHeadMenu).toBeVisible({ timeout: 5000 });
  }

  /**
   * Verifies that the side menu drawer is hidden/collapsed.
   */
  async verifySideMenuClosed(): Promise<void> {
    console.log('[POM] Verifying side menu is closed/hidden...');
    await expect(this.sideHeadMenu).toBeHidden({ timeout: 5000 });
  }

  /**
   * Verifies that the External Link menu item is rendered and visible inside the side menu.
   */
  async verifyExternalLinkVisible(expectedLabel = 'External Link'): Promise<void> {
    console.log(`[POM] Verifying External Link item with label "${expectedLabel}"...`);
    await this.openSideMenu();
    await expect(this.sideExternalLink).toBeVisible({ timeout: 5000 });
    await expect(this.sideExternalLink).toContainText(expectedLabel);
    await expect(this.sideExternalLink).toBeEnabled();
  }

  /**
   * Retrieves the target URL attribute (`to` or `href`) configured on the External Link.
   */
  async getExternalLinkTargetUrl(): Promise<string> {
    console.log('[POM] Fetching External Link target destination attribute...');
    await this.openSideMenu();
    const toAttr = await this.sideExternalLink.getAttribute('to');
    const hrefAttr = await this.sideExternalLink.getAttribute('href');
    const destination = toAttr || hrefAttr || '';
    return destination.trim();
  }

  /**
   * Verifies that the External Link element has the expected destination URL configured.
   */
  async verifyExternalLinkTargetAttribute(expectedDestination: string): Promise<void> {
    console.log(`[POM] Verifying External Link target attribute matches "${expectedDestination}"...`);
    const actualDestination = await this.getExternalLinkTargetUrl();
    expect(actualDestination).toBe(expectedDestination);
  }

  /**
   * Clicks the External Link and captures the new browser tab/page that is spawned.
   */
  async clickExternalLinkAndCaptureTab(): Promise<Page> {
    console.log('[POM] Clicking External Link and awaiting new browser tab...');
    await this.openSideMenu();

    const [newPage] = await Promise.all([
      this.page.context().waitForEvent('page', { timeout: 15000 }),
      this.sideExternalLink.click()
    ]);

    expect(newPage).not.toBeNull();
    return newPage;
  }

  /**
   * Validates the URL in the captured external browser tab.
   */
  async verifyExternalTabUrl(externalPage: Page, expectedDomainPattern: string): Promise<void> {
    console.log(`[POM] Validating external tab URL contains pattern: "${expectedDomainPattern}"...`);
    await externalPage.waitForLoadState('domcontentloaded').catch(() => {});
    const url = externalPage.url();
    expect(url.toLowerCase()).toContain(expectedDomainPattern.toLowerCase());
  }

  /**
   * Safely closes the newly spawned external page tab and brings original page back to front.
   */
  async closeExternalTab(externalPage: Page): Promise<void> {
    console.log('[POM] Closing external tab and refocusing portal page...');
    await externalPage.close();
    await this.page.bringToFront();
  }
}

