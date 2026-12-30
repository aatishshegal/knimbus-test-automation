import { test } from '../../../src/fixtures';
import { ArticleRequestFormPage } from '../../../src/pages/portal/ArticleRequestFormPage';
import formsData from '../../test-data/forms-data.json';

test.describe('Portal Forms - Article Request Form', () => {
  let articleForm: ArticleRequestFormPage;
  const cfg = formsData.articleRequest;

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    articleForm = new ArticleRequestFormPage(page);
    await articleForm.goto(cfg.route);
  });

  test('Article Request Form - UI Layout - Renders heading, breadcrumb, fields, and disabled submit button', async () => {
    await articleForm.verifyFormUiElements(cfg.fields, cfg.breadcrumb);
  });

  test('Article Request Form - Navigation - Opens form from header navigation menu', async () => {
    await articleForm.navigateViaHeaderMenu(cfg.route);
  });

  test('Article Request Form - Input Entry - Accepts valid values across all mandatory and optional fields', async () => {
    await articleForm.fillFields(cfg.sample);
    await articleForm.verifyFieldValues(cfg.sample);
  });

  test('Article Request Form - Clear Action - Resets all fields and keeps submit disabled', async () => {
    await articleForm.fillFields(cfg.sample);
    await articleForm.clearAndVerifyEmpty(cfg.fields);
  });

  test('Article Request Form - Page Reload - Clears entered values on reload', async () => {
    await articleForm.fillFields(cfg.sample);
    await articleForm.reloadAndVerifyEmpty(cfg.fields);
  });

  test('Article Request Form - Special Characters - Accepts punctuation and symbols across citation fields', async () => {
    await articleForm.fillFields(cfg.specialChars);
    await articleForm.verifyFieldValues(cfg.specialChars);
  });

  test('Article Request Form - Submission Guard - Keeps Send request disabled without mandatory fields or reCAPTCHA', async () => {
    await articleForm.verifySendButtonDisabled();
  });

  test('Article Request Form - Minimal Subset - Keeps Send request disabled without reCAPTCHA when only mandatory fields are filled', async () => {
    await articleForm.verifyMinimalMandatorySubset({
      journalTitle: cfg.sample.journalTitle,
      author: cfg.sample.author,
      articleTitle: cfg.sample.articleTitle,
    });
  });

  for (const field of cfg.fields) {
    test(`Article Request Form - ${field.label} - Enforces maxlength of ${field.maxLength} characters`, async () => {
      await articleForm.verifyFieldMaxLength(field);
    });
  }

  for (const field of cfg.fields.filter((f) => ['journalTitle', 'author', 'articleTitle'].includes(f.id))) {
    test(`Article Request Form - ${field.label} - Keeps Send request disabled for whitespace-only input`, async () => {
      await articleForm.verifyWhitespaceKeepsSendDisabled(field.id, cfg.whitespaceOnly);
    });
  }
});
