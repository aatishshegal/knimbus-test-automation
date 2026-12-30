import { test } from '../../../src/fixtures';
import { ExternalLinkPage } from '../../../src/pages/portal/ExternalLinkPage';
import externalLinkData from '../../test-data/external-link-data.json';

test.describe('Portal Navigation - External Link', () => {
  let externalLinkPage: ExternalLinkPage;

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    externalLinkPage = new ExternalLinkPage(page);
    await externalLinkPage.gotoHome();
  });

  test('External Link - Header Menu - Displays External Link menu item', async () => {
    await externalLinkPage.verifyMenuVisible(externalLinkData.menuLabel);
  });

  test('External Link - Header Menu - Displays enabled pointer-cursor link', async () => {
    await externalLinkPage.verifyMenuClickable();
  });

  test('External Link - Navigation - Opens expected destination domain in new tab', async () => {
    await externalLinkPage.verifyOpensNewTabWithExpectedDomain(externalLinkData.expectedDomainPattern);
  });

  test('External Link - Navigation - Keeps original portal tab unchanged after opening link', async () => {
    await externalLinkPage.verifyOriginalPortalTabUnchanged();
  });

  test('External Link - Header Menu - Remains visible on internal portal subpage', async () => {
    await externalLinkPage.verifyMenuPersistsOnSubPage('/portal/v2/custom/source', externalLinkData.menuLabel);
  });
});
