import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../BasePage';

export interface FormFieldMeta {
  id: string;
  label: string;
  maxLength: number;
}

export class ArticleRequestFormPage extends BasePage {
  readonly navLink: Locator;
  readonly heading: Locator;
  readonly breadcrumb: Locator;
  readonly sendButton: Locator;
  readonly clearButton: Locator;

  constructor(page: Page) {
    super(page);
    this.navLink = page.getByRole('link', { name: 'Article Request Form', exact: true });
    this.heading = page.locator('h1, h2, h3, h4').filter({ hasText: 'Request an Article' }).first();
    this.breadcrumb = page.locator('li.breadcrumb-item').filter({ hasText: 'Article Request Form' }).first();
    this.sendButton = page.getByRole('button', { name: 'Send request', exact: true });
    this.clearButton = page.getByRole('button', { name: 'Clear', exact: true });
  }

  private getPortalBaseUrl(): string {
    const portalUrl = process.env.PORTAL_URL;
    if (!portalUrl) throw new Error('PORTAL_URL is not defined in .env');
    return portalUrl.replace(/\/+$/, '');
  }

  private field(id: string): Locator {
    return this.page.locator(`#${id}`);
  }

  async goto(route: string): Promise<void> {
    await this.page.goto(`${this.getPortalBaseUrl()}${route}`, { waitUntil: 'domcontentloaded' });
    await expect(this.heading).toBeVisible({ timeout: 20000 });
  }

  async verifyFormUiElements(fields: FormFieldMeta[], expectedBreadcrumb: string): Promise<void> {
    await expect(this.heading).toBeVisible({ timeout: 15000 });
    await expect(this.breadcrumb).toContainText(expectedBreadcrumb);
    for (const f of fields) {
      await expect(this.field(f.id)).toBeVisible({ timeout: 10000 });
    }
    await expect(this.sendButton).toBeVisible({ timeout: 10000 });
    await expect(this.sendButton).toBeDisabled();
    await expect(this.clearButton).toBeEnabled();
  }

  async navigateViaHeaderMenu(expectedRoute: string): Promise<void> {
    await this.page.goto(`${this.getPortalBaseUrl()}/portal/v2/default/home`, { waitUntil: 'domcontentloaded' });
    await expect(this.navLink).toBeVisible({ timeout: 15000 });
    await this.navLink.click();
    await this.page.waitForURL(new RegExp(expectedRoute), { timeout: 15000 });
    await expect(this.heading).toBeVisible({ timeout: 15000 });
  }

  async fillFields(values: Record<string, string>): Promise<void> {
    for (const [id, value] of Object.entries(values)) {
      await this.field(id).fill(value);
    }
  }

  async verifyFieldValues(values: Record<string, string>): Promise<void> {
    for (const [id, value] of Object.entries(values)) {
      await expect(this.field(id)).toHaveValue(value);
    }
  }

  async clearAndVerifyEmpty(fields: FormFieldMeta[]): Promise<void> {
    await this.clearButton.click();
    for (const f of fields) {
      await expect(this.field(f.id)).toHaveValue('');
    }
    await expect(this.sendButton).toBeDisabled();
  }

  async reloadAndVerifyEmpty(fields: FormFieldMeta[]): Promise<void> {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
    await expect(this.heading).toBeVisible({ timeout: 15000 });
    for (const f of fields) {
      await expect(this.field(f.id)).toHaveValue('');
    }
  }

  async verifyFieldMaxLength(fieldMeta: FormFieldMeta): Promise<void> {
    const input = this.field(fieldMeta.id);
    await expect(input).toHaveAttribute('maxlength', String(fieldMeta.maxLength));
    const overLimit = 'A'.repeat(fieldMeta.maxLength + 15);
    await input.fill(overLimit);
    const actual = await input.inputValue();
    expect(actual.length).toBe(fieldMeta.maxLength);
  }

  async verifySendButtonDisabled(): Promise<void> {
    await expect(this.sendButton).toBeDisabled();
  }

  async verifyWhitespaceKeepsSendDisabled(id: string, whitespace: string): Promise<void> {
    await this.field(id).fill(whitespace);
    await expect(this.sendButton).toBeDisabled();
  }

  async verifyMinimalMandatorySubset(values: {
    journalTitle: string;
    author: string;
    articleTitle: string;
  }): Promise<void> {
    await this.fillFields(values);
    await this.verifyFieldValues(values);
    await expect(this.sendButton).toBeDisabled();
  }
}
