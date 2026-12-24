import { Page } from '@playwright/test';
import { test, expect } from '../../../src/fixtures';
import { SubjectPage, SubjectWidgetConfig } from '../../../src/pages/portal/SubjectPage';
import { PortalLoginPage } from '../../../src/pages/portal/PortalLoginPage';
import { AdminApiService } from '../../../src/api/AdminApiService';
import subjectData from '../../test-data/subject-data.json';

const widgets: SubjectWidgetConfig[] = subjectData.widgetList;
const expectedHeadings = widgets.map((w) => w.name);

test.describe.serial('Portal Subject Page - Full Widgets Coverage Validation', () => {
    let sharedPage: Page;
    let subjectPage: SubjectPage;

    test.beforeAll(async ({ browser }) => {
        const email = process.env.TC_USER_EMAIL;
        const password = process.env.TC_USER_PASSWORD;
        if (!email || !password) {
            throw new Error('TC_USER_EMAIL and TC_USER_PASSWORD must be configured in .env');
        }

        const adminApi = new AdminApiService();
        await adminApi.login();
        await adminApi.updateSecuritySettings({
            twoFactorAuth: false,
            automatedVerification: true,
            mandatoryFields: { isMandatory: false, fields: [] }
        });
        await adminApi.changeUserPassword(email, password);
        await adminApi.close();

        const context = await browser.newContext({ viewport: subjectData.viewports.desktop });
        sharedPage = await context.newPage();

        const portalLoginPage = new PortalLoginPage(sharedPage);
        subjectPage = new SubjectPage(sharedPage);

        // Log in via .env PORTAL_URL (lands on Home Page), then move from Home Page -> Subject Page
        await portalLoginPage.login(email, password);
        await sharedPage.waitForURL((url) => !url.href.includes('/login'), { timeout: 25000 }).catch(() => {});
        await sharedPage.waitForLoadState('domcontentloaded');
        await subjectPage.goto(expectedHeadings);
    });

    test.beforeEach(async () => {
        await subjectPage.navigateToSubjectTab(expectedHeadings[0], expectedHeadings);
    });

    // ==========================================
    // SECTION 1: CORE PAGE LOAD & NAVIGATION
    // ==========================================

    test('TC_SubjectPage_001 - Should load Subject page successfully @regression', async () => {
        await subjectPage.verifySubjectPageLoaded(expectedHeadings);
    });

    test('TC_SubjectPage_002 - Verify Subject navbar tab link visibility and breadcrumb @regression', async () => {
        await expect(subjectPage.subjectTabLink).toBeVisible();
        await expect(subjectPage.breadcrumbSubject).toBeVisible();
    });

    // ==========================================
    // SECTION 2: PER-WIDGET FUNCTIONAL MATRIX (SOURCEPAGE PATTERN)
    // ==========================================

    for (const [index, widget] of widgets.entries()) {
        const baseId = String(index + 3).padStart(3, '0');

        test(`TC_SubjectPage_${baseId}_1 - ${widget.name} - Base visibility & valid cards @regression`, async () => {
            await subjectPage.verifyWidgetBaseAndCards(widget.name);
        });

        test(`TC_SubjectPage_${baseId}_2 - ${widget.name} - Search functionality @regression`, async () => {
            await subjectPage.verifyWidgetSearchFunctionality(widget, subjectData.search);
        });

        test(`TC_SubjectPage_${baseId}_3 - ${widget.name} - View All & Slider controls @regression`, async () => {
            await subjectPage.verifyWidgetNavigationControls(widget);
        });

        test(`TC_SubjectPage_${baseId}_4 - ${widget.name} - Card Click & Navigation @regression`, async () => {
            await subjectPage.verifyWidgetCardClickAndNavigation(widget.name, expectedHeadings);
        });
    }

    // ==========================================
    // SECTION 3: EXPLICIT STYLE CHECKS
    // ==========================================

    for (const widget of widgets) {
        test(`TC_SubjectPage_Style - "${widget.name}" matches configured "${widget.style}" card composition @regression`, async () => {
            await subjectPage.verifyWidgetCardStyle(widget.name, widget.style);
        });
    }

    // ==========================================
    // SECTION 4: GENERAL CONTROLS & RESPONSIVENESS
    // ==========================================

    test('TC_SubjectPage_CTL_01 - Verify Go-to-Top button visibility and click scroll behavior @regression', async () => {
        await subjectPage.verifyGoToTopButton();
    });

    test('TC_SubjectPage_RSP_01 - Verify layout responsiveness on Desktop (1920x1080) @regression', async () => {
        await subjectPage.verifyViewportResponsiveness(
            subjectData.viewports.desktop.width,
            subjectData.viewports.desktop.height,
            expectedHeadings,
            subjectData.viewports.desktop
        );
    });

    test('TC_SubjectPage_RSP_02 - Verify layout responsiveness on Tablet Landscape (1024x768) @regression', async () => {
        await subjectPage.verifyViewportResponsiveness(
            subjectData.viewports.tabletLandscape.width,
            subjectData.viewports.tabletLandscape.height,
            expectedHeadings,
            subjectData.viewports.desktop
        );
    });

    test('TC_SubjectPage_RSP_03 - Verify layout responsiveness on Tablet Portrait (768x1024) @regression', async () => {
        await subjectPage.verifyViewportResponsiveness(
            subjectData.viewports.tabletPortrait.width,
            subjectData.viewports.tabletPortrait.height,
            expectedHeadings,
            subjectData.viewports.desktop
        );
    });
});
