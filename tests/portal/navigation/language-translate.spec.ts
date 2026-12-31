import { test, expect } from '../../../src/fixtures';
import portalData from '../../test-data/portal-data.json';

test.describe('Global Navigation - Language Translate Validations', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(process.env.PORTAL_URL as string);
  });

  test('Global Navigation - Google Translate selector is visible in top navigation bar', async ({ topNavigationBar }) => {
    await topNavigationBar.waitForLanguageSelectorReady();
  });

  test('Global Navigation - Clicking Google Translate dropdown displays list of available languages', async ({ topNavigationBar }) => {
    await topNavigationBar.waitForLanguageSelectorReady();
    await topNavigationBar.languageSelector.click();
    
    await expect(async () => {
      const optionsText = await topNavigationBar.languageSelector.locator('option').allInnerTexts();
      expect(optionsText.length).toBeGreaterThan(10);
      expect(optionsText.map(t => t.trim())).toContain(portalData.translationData.targetLanguageLabel);
    }).toPass({ timeout: 30000 });
  });

  test(`Global Navigation - Selecting ${portalData.translationData.targetLanguageLabel} applies translation and resetting restores ${portalData.translationData.defaultLanguageLabel}`, async ({ topNavigationBar, page }) => {
    // Ensure Google Translate widget and options finish loading from translate.google.com
    await topNavigationBar.waitForLanguageSelectorReady();

    // 1. Select Target Language from the dropdown
    await topNavigationBar.selectLanguage(portalData.translationData.targetLanguageValue);
    
    // Validate translation class is applied to HTML root
    await expect(page.locator('html')).toHaveClass(/translated-ltr/, { timeout: 30000 });

    // 2. Switch back to Default Language
    await topNavigationBar.resetLanguageToDefault(portalData.translationData.defaultLanguageLabel);
    
    // Validate the page lang attribute is restored
    await expect(page.locator('html')).toHaveAttribute('lang', /^(en|auto)/i, { timeout: 30000 });
  });
});
