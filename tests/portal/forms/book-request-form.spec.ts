import { test } from '../../../src/fixtures';
import { BookRequestFormPage } from '../../../src/pages/portal/BookRequestFormPage';
import formsData from '../../test-data/forms-data.json';

test.describe('Portal Forms - Book Request Form', () => {
  let bookForm: BookRequestFormPage;
  const cfg = formsData.bookRequest;

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    bookForm = new BookRequestFormPage(page);
    await bookForm.goto(cfg.route);
  });

  test('Book Request Form - UI Layout - Renders heading, breadcrumb, fields, and disabled submit button', async () => {
    await bookForm.verifyFormUiElements(cfg.fields, cfg.breadcrumb);
  });

  test('Book Request Form - Navigation - Opens form from header navigation menu', async () => {
    await bookForm.navigateViaHeaderMenu(cfg.route);
  });

  test('Book Request Form - Input Entry - Accepts valid citation data across all fields', async () => {
    await bookForm.fillFields(cfg.sample);
    await bookForm.verifyFieldValues(cfg.sample);
  });

  test('Book Request Form - Clear Action - Resets all fields and keeps submit disabled', async () => {
    await bookForm.fillFields(cfg.sample);
    await bookForm.clearAndVerifyEmpty(cfg.fields);
  });

  test('Book Request Form - Page Reload - Clears entered values on reload', async () => {
    await bookForm.fillFields(cfg.sample);
    await bookForm.reloadAndVerifyEmpty(cfg.fields);
  });

  test('Book Request Form - Special Characters - Accepts punctuation and symbols in title and author fields', async () => {
    await bookForm.fillFields(cfg.specialChars);
    await bookForm.verifyFieldValues(cfg.specialChars);
  });

  test('Book Request Form - Submission Guard - Keeps Send request disabled when all inputs are empty', async () => {
    await bookForm.verifySendButtonDisabled();
  });

  for (const field of cfg.fields) {
    test(`Book Request Form - ${field.label} - Enforces maxlength of ${field.maxLength} characters`, async () => {
      await bookForm.verifyFieldMaxLength(field);
    });
  }

  for (const field of cfg.fields.filter((f) => ['journalTitle', 'author'].includes(f.id))) {
    test(`Book Request Form - ${field.label} - Keeps Send request disabled for whitespace-only input`, async () => {
      await bookForm.verifyWhitespaceKeepsSendDisabled(field.id, cfg.whitespaceOnly);
    });
  }
});
