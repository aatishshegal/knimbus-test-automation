import { test } from '../../../src/fixtures';
import { FeedbackFormPage } from '../../../src/pages/portal/FeedbackFormPage';
import formsData from '../../test-data/forms-data.json';

test.describe('Portal Forms - Feedback Form', () => {
  let feedbackForm: FeedbackFormPage;
  const cfg = formsData.feedbackForm;

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    feedbackForm = new FeedbackFormPage(page);
    await feedbackForm.goto(cfg.route);
  });

  test('Feedback Form - UI Layout - Renders breadcrumb, feedback textarea, file input, and disabled submit button', async () => {
    await feedbackForm.verifyUiElements(cfg.breadcrumb, cfg.maxLength);
  });

  test('Feedback Form - Navigation - Opens form from header navigation menu', async () => {
    await feedbackForm.navigateViaHeaderMenu(cfg.route);
  });

  test('Feedback Form - Required Indicator - Displays mandatory asterisk in feedback label', async () => {
    await feedbackForm.verifyRequiredIndicator();
  });

  test('Feedback Form - Character Counter - Decrements remaining character count as user types', async () => {
    await feedbackForm.verifyCharacterCounter(cfg.sampleText, cfg.maxLength);
  });

  test('Feedback Form - Special Characters - Counts remaining characters accurately with symbols', async () => {
    await feedbackForm.verifyCharacterCounter(cfg.specialText, cfg.maxLength);
  });

  test('Feedback Form - Multi-Line Input - Accepts line breaks and updates counter', async () => {
    await feedbackForm.verifyCharacterCounter(cfg.multiLineText, cfg.maxLength);
  });

  test('Feedback Form - Literal Input - Retains angle-bracket text verbatim inside textarea', async () => {
    await feedbackForm.verifyTextAcceptedVerbatim(cfg.literalHtmlText);
  });

  test('Feedback Form - Submission Guard - Keeps Send feedback disabled without reCAPTCHA', async () => {
    await feedbackForm.verifySendButtonDisabledWithText(cfg.sampleText);
  });

  test('Feedback Form - Whitespace Input - Keeps Send feedback disabled for whitespace-only input', async () => {
    await feedbackForm.verifySendButtonDisabledWithText(cfg.whitespaceOnly);
  });

  test('Feedback Form - Attachment - Attaches PNG image file', async () => {
    await feedbackForm.attachPngFile(cfg.firstAttachmentName);
  });

  test('Feedback Form - Attachment - Replaces attached PNG file without clearing first', async () => {
    await feedbackForm.attachPngFile(cfg.firstAttachmentName);
    await feedbackForm.attachPngFile(cfg.secondAttachmentName);
  });

  test('Feedback Form - Clear Action - Resets feedback text, counter, and attached file', async () => {
    await feedbackForm.verifyCharacterCounter(cfg.sampleText, cfg.maxLength);
    await feedbackForm.attachPngFile(cfg.firstAttachmentName);
    await feedbackForm.clearAndVerifyReset(cfg.maxLength);
  });

  test('Feedback Form - Page Reload - Clears feedback text and restores character counter', async () => {
    await feedbackForm.verifyCharacterCounter(cfg.sampleText, cfg.maxLength);
    await feedbackForm.reloadAndVerifyReset(cfg.maxLength);
  });
});
