import { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class DashboardLoginPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    super(page);
    // Updated locators based on live DOM inspection of qa-v2.knimbus.com
    this.usernameInput = page.locator('input[name="username"]');
    this.passwordInput = page.locator('input[name="password"]');
    this.loginButton = page.getByRole('button', { name: 'Next' });
  }

  async login(username: string, password: string, dashboardUrl = process.env.DASHBOARD_URL) {
    if (!dashboardUrl) throw new Error('DASHBOARD_URL is not defined in .env');

    for (let attempt = 1; attempt <= 2; attempt++) {
      await this.prepareFreshSignInPage(dashboardUrl);
      await this.fillText(this.usernameInput, username, 'Username Field');
      await this.fillText(this.passwordInput, password, 'Password Field');
      await this.clickElement(this.loginButton, 'Login Button');

      const outcome = await Promise.race([
        this.page.waitForURL('**/dashboard**').then(() => 'dashboard' as const),
        this.forbiddenLoginError().waitFor({ state: 'visible', timeout: 15000 }).then(() => 'forbidden' as const)
      ]);

      if (outcome === 'dashboard') {
        return;
      }

      if (attempt === 2) {
        throw new Error('Dashboard login failed with Forbidden message after refreshing _rndKy.');
      }

      console.warn('[DashboardLoginPage] Forbidden message detected during sign-in. Refreshing for a new _rndKy and retrying...');
    }
  }
}
