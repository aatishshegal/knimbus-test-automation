import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../BasePage';

const MINIMAL_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

export class FeedbackFormPage extends BasePage {
  readonly navLink: Locator;
  readonly breadcrumb: Locator;
  readonly feedbackInput: Locator;
  readonly feedbackLabel: Locator;
  readonly fileInput: Locator;
  readonly sendButton: Locator;
  readonly clearButton: Locator;

  constructor(page: Page) {
    super(page);
    this.navLink = page.getByRole('link', { name: 'Feedback Form', exact: true });
    this.breadcrumb = page.locator('li.breadcrumb-item').filter({ hasText: 'Feedback Form' }).first();
    this.feedbackInput = page.locator('#feedback');
    this.feedbackLabel = page.locator('label[for="feedback"]').first();
    this.fileInput = page.locator('#file');
    this.sendButton = page.getByRole('button', { name: 'Send feedback', exact: true });
    this.clearButton = page.getByRole('button', { name: 'Clear', exact: true });
  }

  private getPortalBaseUrl(): string {
    const portalUrl = process.env.PORTAL_URL;
    if (!portalUrl) throw new Error('PORTAL_URL is not defined in .env');
    return portalUrl.replace(/\/+$/, '');
  }

  async goto(route: string): Promise<void> {
    await this.page.goto(`${this.getPortalBaseUrl()}${route}`, { waitUntil: 'domcontentloaded' });
    await expect(this.feedbackInput).toBeVisible({ timeout: 20000 });
  }

  async verifyUiElements(expectedBreadcrumb: string, maxLength: number): Promise<void> {
    await expect(this.breadcrumb).toContainText(expectedBreadcrumb);
    await expect(this.feedbackInput).toBeVisible({ timeout: 10000 });
    await expect(this.feedbackInput).toHaveAttribute('maxlength', String(maxLength));
    await expect(this.fileInput).toBeAttached({ timeout: 10000 });
    await expect(this.sendButton).toBeVisible({ timeout: 10000 });
    await expect(this.sendButton).toBeDisabled();
    await expect(this.clearButton).toBeEnabled();
  }

  async navigateViaHeaderMenu(expectedRoute: string): Promise<void> {
    await this.page.goto(`${this.getPortalBaseUrl()}/portal/v2/default/home`, { waitUntil: 'domcontentloaded' });
    await expect(this.navLink).toBeVisible({ timeout: 15000 });
    await this.navLink.click();
    await this.page.waitForURL(new RegExp(expectedRoute), { timeout: 15000 });
    await expect(this.feedbackInput).toBeVisible({ timeout: 15000 });
  }

  async verifyCharacterCounter(text: string, maxLength: number): Promise<void> {
    await this.feedbackInput.fill(text);
    const expectedRemaining = maxLength - (await this.feedbackInput.inputValue()).length;
    await expect(this.feedbackLabel).toContainText(`${expectedRemaining} characters remaining`);
  }

  async verifyTextAcceptedVerbatim(text: string): Promise<void> {
    await this.feedbackInput.fill(text);
    await expect(this.feedbackInput).toHaveValue(text);
  }

  async verifySendButtonDisabledWithText(text: string): Promise<void> {
    await this.feedbackInput.fill(text);
    await expect(this.sendButton).toBeDisabled();
  }

  async attachPngFile(fileName: string): Promise<void> {
    await this.fileInput.setInputFiles({
      name: fileName,
      mimeType: 'image/png',
      buffer: MINIMAL_PNG_BUFFER,
    });
    const uploadedName = await this.fileInput.evaluate(
      (el) => (el as HTMLInputElement).files?.[0]?.name || ''
    );
    expect(uploadedName).toBe(fileName);
  }

  async clearAndVerifyReset(maxLength: number): Promise<void> {
    await this.clearButton.click();
    await expect(this.feedbackInput).toHaveValue('');
    await expect(this.feedbackLabel).toContainText(`${maxLength} characters remaining`);
    const fileCount = await this.fileInput.evaluate((el) => (el as HTMLInputElement).files?.length || 0);
    expect(fileCount).toBe(0);
    await expect(this.sendButton).toBeDisabled();
  }

  async reloadAndVerifyReset(maxLength: number): Promise<void> {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
    await expect(this.feedbackInput).toBeVisible({ timeout: 15000 });
    await expect(this.feedbackInput).toHaveValue('');
    await expect(this.feedbackLabel).toContainText(`${maxLength} characters remaining`);
  }

  async verifyRequiredIndicator(): Promise<void> {
    await expect(this.feedbackLabel).toContainText('*');
  }
}
