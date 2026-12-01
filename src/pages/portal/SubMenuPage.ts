import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../BasePage';

export interface SubMenuItemConfig {
  name: string;
  path: string;
  pageTitle: string;
  sectionHeadings?: string[];
}

export class SubMenuPage extends BasePage {
  readonly headMenu: Locator;
  readonly subMenuTrigger: Locator;
  readonly subMenuTriggerChevron: Locator;
  readonly dropdownContainer: Locator;
  readonly subMenuItemLinks: Locator;
  readonly breadcrumbContainer: Locator;
  readonly breadcrumbHomeLink: Locator;
  readonly breadcrumbList: Locator;
  readonly pageTitleHeading: Locator;

  constructor(page: Page) {
    super(page);

    this.headMenu = page.locator('.head-menu');
    this.subMenuTrigger = this.headMenu.locator('.menu-btn').filter({ hasText: 'Sub Menus' });
    this.subMenuTriggerChevron = this.subMenuTrigger.locator('svg');
    this.dropdownContainer = this.headMenu.locator('.cnav-dropdown');
    this.subMenuItemLinks = this.dropdownContainer.locator('a.menu-btn');

    this.breadcrumbContainer = page.locator('.breadcrumb-container');
    this.breadcrumbList = this.breadcrumbContainer.locator('ol.breadcrumb');
    this.breadcrumbHomeLink = this.breadcrumbList.locator('li.breadcrumb-item a[href*="/home"]');
    this.pageTitleHeading = page.getByRole('heading', { level: 1 });
  }

  /**
   * Verifies the Sub Menus trigger button and chevron icon are visible in the navbar.
   */
  async verifySubMenuTriggerVisible(menuName = 'Sub Menus'): Promise<void> {
    console.log(`[POM] Verifying SubMenu trigger visibility for "${menuName}"...`);
    const trigger = this.headMenu.locator('.menu-btn').filter({ hasText: menuName });
    await expect(trigger).toBeVisible({ timeout: 15000 });
  }

  /**
   * Verifies the dropdown chevron icon is rendered inside the SubMenu trigger.
   */
  async verifyChevronIconVisible(): Promise<void> {
    console.log('[POM] Verifying dropdown chevron icon inside SubMenu trigger...');
    await expect(this.subMenuTriggerChevron).toBeVisible();
  }

  /**
   * Verifies the SubMenu dropdown is collapsed/hidden.
   */
  async verifyDropdownCollapsed(): Promise<void> {
    console.log('[POM] Verifying SubMenu dropdown is collapsed...');
    await expect(this.dropdownContainer).not.toHaveClass(/show/);
  }

  /**
   * Hovers over the SubMenu trigger to reveal the dropdown list.
   */
  async hoverSubMenuTrigger(menuName = 'Sub Menus'): Promise<void> {
    console.log(`[POM] Hovering on SubMenu trigger "${menuName}"...`);
    const trigger = this.headMenu.locator('.menu-btn').filter({ hasText: menuName });
    await trigger.hover();
  }

  /**
   * Moves mouse cursor away from the SubMenu trigger to collapse the dropdown.
   */
  async unhoverSubMenuTrigger(): Promise<void> {
    console.log('[POM] Moving mouse cursor away from SubMenu...');
    await this.page.mouse.move(0, 0);
  }

  /**
   * Verifies the SubMenu dropdown is expanded/visible.
   */
  async verifyDropdownExpanded(): Promise<void> {
    console.log('[POM] Verifying SubMenu dropdown is expanded...');
    await expect(this.dropdownContainer).toHaveClass(/show/, { timeout: 5000 });
  }

  /**
   * Clicks the SubMenu trigger button.
   */
  async clickSubMenuTrigger(menuName = 'Sub Menus'): Promise<void> {
    console.log(`[POM] Clicking SubMenu trigger "${menuName}"...`);
    const trigger = this.headMenu.locator('.menu-btn').filter({ hasText: menuName });
    await this.clickElement(trigger, `SubMenu Trigger: ${menuName}`);
  }

  /**
   * Retrieves an array of all listed submenu item names within the dropdown.
   */
  async getSubMenuItemNames(): Promise<string[]> {
    console.log('[POM] Fetching all listed submenu item names...');
    await this.subMenuItemLinks.first().waitFor({ state: 'attached', timeout: 10000 });
    const count = await this.subMenuItemLinks.count();
    const names: string[] = [];
    for (let i = 0; i < count; i++) {
      const text = (await this.subMenuItemLinks.nth(i).innerText()).trim();
      names.push(text);
    }
    return names;
  }

  /**
   * Validates all expected submenu item names are present in the dropdown.
   */
  async verifySubMenuItems(expectedNames: string[]): Promise<void> {
    console.log(`[POM] Verifying expected submenu items: ${expectedNames.join(', ')}...`);
    const actualNames = await this.getSubMenuItemNames();
    expect(actualNames.length).toBeGreaterThan(0);
    expect(actualNames).toEqual(expect.arrayContaining(expectedNames));

    const count = await this.subMenuItemLinks.count();
    for (let i = 0; i < count; i++) {
      const item = this.subMenuItemLinks.nth(i);
      await expect(item).toBeVisible();
      await expect(item).toBeEnabled();
    }
  }

  /**
   * Clicks on a specific listed submenu item by its display name.
   */
  async clickSubMenuItem(itemName: string): Promise<void> {
    console.log(`[POM] Clicking listed submenu item: "${itemName}"...`);
    await this.hoverSubMenuTrigger();
    const item = this.dropdownContainer.locator('a.menu-btn', { hasText: itemName }).first();
    await this.clickElement(item, `SubMenu Item: ${itemName}`);
  }

  /**
   * Verifies the current page URL matches the expected landing path.
   */
  async verifyLandingPageUrl(expectedUrlPart: string): Promise<void> {
    console.log(`[POM] Verifying landing page URL contains: "${expectedUrlPart}"...`);
    await this.page.waitForURL(new RegExp(expectedUrlPart), { timeout: 15000 });
    expect(this.page.url()).toContain(expectedUrlPart);
  }

  /**
   * Verifies the breadcrumb hierarchy on the submenu landing page.
   */
  async verifyBreadcrumbs(parentName: string, itemName: string): Promise<void> {
    console.log(`[POM] Verifying breadcrumbs: Home > ${parentName} > ${itemName}...`);
    await expect(this.breadcrumbList).toBeVisible({ timeout: 10000 });
    await expect(this.breadcrumbHomeLink).toBeVisible();

    const parentCrumb = this.breadcrumbList.locator('.breadcrumb-item', { hasText: parentName });
    await expect(parentCrumb).toBeVisible();

    const currentCrumb = this.breadcrumbList.locator('.breadcrumb-item', { hasText: itemName });
    await expect(currentCrumb).toBeVisible();
  }

  /**
   * Clicks the Home icon inside the breadcrumb navigation.
   */
  async clickHomeBreadcrumb(): Promise<void> {
    console.log('[POM] Clicking Home breadcrumb link to return to portal home...');
    await this.clickElement(this.breadcrumbHomeLink, 'Breadcrumb Home Link');
    await this.page.waitForURL(/.*\/default\/home/, { timeout: 15000 });
  }

  /**
   * Verifies the page main title heading (H1).
   */
  async verifyPageTitle(expectedTitle: string): Promise<void> {
    console.log(`[POM] Verifying page title heading H1: "${expectedTitle}"...`);
    const heading = this.page.getByRole('heading', { level: 1, name: expectedTitle });
    await expect(heading).toBeVisible({ timeout: 15000 });
  }

  /**
   * Verifies all expected section headings (H2) on the submenu page.
   */
  async verifySectionHeadings(expectedHeadings: string[]): Promise<void> {
    console.log(`[POM] Verifying section headings: ${expectedHeadings.join(', ')}...`);
    for (const title of expectedHeadings) {
      const h2 = this.page.getByRole('heading', { level: 2, name: title });
      await expect(h2).toBeVisible({ timeout: 10000 });
    }
  }

  /**
   * Comprehensive iteration that tests navigation and content validation for every listed submenu item.
   */
  async verifyAllListedSubMenuItemsFunctional(expectedItems: SubMenuItemConfig[]): Promise<void> {
    console.log(`[POM] Validating end-to-end functionality for ${expectedItems.length} listed submenu items...`);
    for (const item of expectedItems) {
      await this.clickSubMenuItem(item.name);
      await this.verifyLandingPageUrl(item.path);
      await this.verifyPageTitle(item.pageTitle);
      await this.verifyBreadcrumbs('Sub Menus', item.name);

      if (item.sectionHeadings && item.sectionHeadings.length > 0) {
        await this.verifySectionHeadings(item.sectionHeadings);
      }

      await this.clickHomeBreadcrumb();
    }
  }

  /**
   * Closes the dropdown by clicking outside on the main body container.
   */
  async closeDropdownByOutsideClick(): Promise<void> {
    console.log('[POM] Closing dropdown by clicking outside...');
    await this.page.locator('.desktop-header-search, body').first().click({ position: { x: 10, y: 10 } });
    await this.page.waitForTimeout(500);
  }

  /**
   * Direct deep-link navigation to a custom page.
   */
  async navigateDirectlyToCustomPage(path: string): Promise<void> {
    const portalUrl = process.env.PORTAL_URL || '';
    const fullUrl = `${portalUrl}/portal${path}`;
    console.log(`[POM] Navigating directly to custom page: ${fullUrl}...`);
    await this.navigateTo(fullUrl);
    await this.page.waitForLoadState('networkidle');
  }
}
