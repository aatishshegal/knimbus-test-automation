import { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class ForgotPasswordPage extends BasePage {
  readonly emailInput: Locator;
  readonly resetButton: Locator;
  readonly backToSignInLink: Locator;
  readonly logo: Locator;
  readonly heading: Locator;
  readonly successMessage: Locator;
  readonly resetSuccessText: Locator;
  readonly validationMessage: Locator;
  private portalUrl?: string;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.locator('input[type="email"]');
    this.resetButton = page.getByRole('button', { name: 'Reset' });
    this.backToSignInLink = page.getByRole('link', { name: 'Sign in' });
    this.logo = page.getByRole('img', { name: 'Library logo' });
    this.heading = page.locator('#root'); // Will be checked with toContainText('Forgot password?')
    this.successMessage = page.locator('#root'); // Will be checked with toContainText('Your password has been reset...')
    this.resetSuccessText = page.getByText('Your password has been reset.');
    this.validationMessage = page.getByText(/This email id has not been registered within the organization!/i);
  }

  async navigateToForgotPassword(portalUrl: string) {
    this.portalUrl = portalUrl;
    await this.prepareFreshSignInPage(portalUrl);
    await this.page.getByRole('button', { name: 'Sign in' }).click();
    await this.page.getByRole('link', { name: 'Forgot password?' }).click();
  }

  async requestPasswordReset(email: string) {
    const portalUrl = this.portalUrl || (process.env.PORTAL_URL as string);

    for (let attempt = 1; attempt <= 2; attempt++) {
      await this.fillText(this.emailInput, email, 'Email Field');
      await this.clickElement(this.resetButton, 'Reset Button');

      const outcome = await Promise.race([
        this.forbiddenLoginError().waitFor({ state: 'visible', timeout: 3000 }).then(() => 'forbidden' as const),
        this.validationMessage.waitFor({ state: 'visible', timeout: 3000 }).then(() => 'validation' as const),
        this.resetSuccessText.waitFor({ state: 'visible', timeout: 3000 }).then(() => 'success' as const)
      ]).catch(() => 'done' as const);

      if (outcome !== 'forbidden' || attempt === 2) {
        break;
      }

      console.warn('[ForgotPasswordPage] Forbidden message detected on reset. Refreshing for a new _rndKy and retrying...');
      await this.navigateToForgotPassword(portalUrl);
    }
  }
}
