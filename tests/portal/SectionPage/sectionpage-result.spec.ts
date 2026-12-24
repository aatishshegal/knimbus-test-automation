import { Page } from '@playwright/test';
import { test, expect } from '../../../src/fixtures';
import { SectionPage } from '@pages/portal/SectionPage';
import { PortalLoginPage } from '../../../src/pages/portal/PortalLoginPage';
import { AdminApiService } from '../../../src/api/AdminApiService';
import sectionData from '../../test-data/section-data.json';

const { widgets, viewports, sectionResults } = sectionData;
const expectedLoadHeadings = [widgets.librarySections.heading, widgets.sectionGallery.heading];

test.describe('Portal Section Page - Full Widgets Coverage & Positive/Negative Scenarios', () => {
    let sharedPage: Page;
    let sectionPage: SectionPage;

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

        const context = await browser.newContext({ viewport: viewports.desktop });
        sharedPage = await context.newPage();

        const portalLoginPage = new PortalLoginPage(sharedPage);
        sectionPage = new SectionPage(sharedPage);

        // Log in via .env PORTAL_URL (lands on Home Page), then move from Home Page -> Section Page
        await portalLoginPage.login(email, password);
        await sharedPage.waitForURL(url => !url.href.includes('/login'), { timeout: 25000 }).catch(() => { });
        await sharedPage.waitForLoadState('domcontentloaded');
        await sectionPage.goto(expectedLoadHeadings);
    });

    test.describe('Section Widgets, Interactivity & Responsiveness', () => {
        test.beforeEach(async () => {
            await sectionPage.navigateToSectionTab(widgets.librarySections.heading, expectedLoadHeadings);
        });

        // ==========================================
        // SECTION 1: PAGE LOAD VERIFICATION
        // ==========================================

        /**
         * Objective: Verify that the Section Page loads successfully with its primary section heading.
         */
        test('TC_SectionPage_001 - Should load Section page successfully @regression', async () => {
            await sectionPage.verifySectionPageLoaded(expectedLoadHeadings);
        });

        // ==========================================
        // WIDGET 1: LIBRARY SECTIONS
        // ==========================================

        test('TC_SectionPage_W01_01 - "Library Sections" - Heading visibility validation @regression', async () => {
            await sectionPage.verifyWidget(widgets.librarySections.heading);
        });

        test('TC_SectionPage_W01_02 - "Library Sections" - Exact description text validation @regression', async () => {
            await sectionPage.verifyWidgetDescription(widgets.librarySections.heading, widgets.librarySections.description);
        });

        test('TC_SectionPage_W01_03 - "Library Sections" - Name and Image card list container structure @regression', async () => {
            await sectionPage.verifyWidgetCardContainer(widgets.librarySections.heading, widgets.librarySections.containerSelector);
        });

        test('TC_SectionPage_W01_04 - "Library Sections" - First card cover image visibility @regression', async () => {
            await sectionPage.verifyWidgetCoverImage(widgets.librarySections.heading, widgets.librarySections.containerSelector);
        });

        test('TC_SectionPage_W01_05 - "Library Sections" - First card section title label visibility @regression', async () => {
            await sectionPage.verifyWidgetTitleLabel(
                widgets.librarySections.heading,
                widgets.librarySections.containerSelector,
                widgets.librarySections.titleSelector
            );
        });

        test('TC_SectionPage_W01_06 - "Library Sections" - Search input bar visibility @regression', async () => {
            await sectionPage.verifyWidgetSearchInput(widgets.librarySections.heading);
        });

        test('TC_SectionPage_W01_07 - "Library Sections" - Positive search filtering @regression', async () => {
            await sectionPage.verifyWidgetPositiveSearchQuery(
                widgets.librarySections.heading,
                widgets.librarySections.positiveQuery,
                widgets.librarySections.containerSelector
            );
        });

        test('TC_SectionPage_W01_08 - "Library Sections" - Negative search returning 0 results @regression', async () => {
            await sectionPage.verifyWidgetNegativeSearchQuery(
                widgets.librarySections.heading,
                widgets.librarySections.negativeQuery,
                widgets.librarySections.containerSelector
            );
        });

        test('TC_SectionPage_W01_09 - "Library Sections" - Search reset behavior @regression', async () => {
            await sectionPage.verifyWidgetSearchResetQuery(
                widgets.librarySections.heading,
                widgets.librarySections.containerSelector,
                widgets.librarySections.resetQuery
            );
        });

        // ==========================================
        // WIDGET 2: SECTION GALLERY
        // ==========================================

        test('TC_SectionPage_W02_01 - "Section Gallery" - Heading visibility validation @regression', async () => {
            await sectionPage.verifyWidget(widgets.sectionGallery.heading);
        });

        test('TC_SectionPage_W02_02 - "Section Gallery" - Exact description text validation @regression', async () => {
            await sectionPage.verifyWidgetDescription(widgets.sectionGallery.heading, widgets.sectionGallery.description);
        });

        test('TC_SectionPage_W02_03 - "Section Gallery" - Image Gallery card list container structure @regression', async () => {
            await sectionPage.verifyWidgetCardContainer(widgets.sectionGallery.heading, widgets.sectionGallery.containerSelector);
        });

        test('TC_SectionPage_W02_04 - "Section Gallery" - First card cover image visibility @regression', async () => {
            await sectionPage.verifyWidgetCoverImage(widgets.sectionGallery.heading, widgets.sectionGallery.containerSelector);
        });

        test('TC_SectionPage_W02_05 - "Section Gallery" - 0 title text labels assertion (image-only mode) @regression', async () => {
            await sectionPage.verifyWidgetNoTitleLabel(
                widgets.sectionGallery.heading,
                widgets.sectionGallery.containerSelector,
                widgets.sectionGallery.titleSelector
            );
        });

        test('TC_SectionPage_W02_06 - "Section Gallery" - Search input bar visibility @regression', async () => {
            await sectionPage.verifyWidgetSearchInput(widgets.sectionGallery.heading);
        });

        test('TC_SectionPage_W02_07 - "Section Gallery" - Positive title attribute search filtering @regression', async () => {
            await sectionPage.verifyWidgetPositiveSearchQuery(
                widgets.sectionGallery.heading,
                widgets.sectionGallery.positiveQuery,
                widgets.sectionGallery.containerSelector
            );
        });

        test('TC_SectionPage_W02_08 - "Section Gallery" - Negative search returning 0 results @regression', async () => {
            await sectionPage.verifyWidgetNegativeSearchQuery(
                widgets.sectionGallery.heading,
                widgets.sectionGallery.negativeQuery,
                widgets.sectionGallery.containerSelector
            );
        });

        test('TC_SectionPage_W02_09 - "Section Gallery" - Search reset behavior @regression', async () => {
            await sectionPage.verifyWidgetSearchResetQuery(
                widgets.sectionGallery.heading,
                widgets.sectionGallery.containerSelector,
                widgets.sectionGallery.resetQuery
            );
        });

        // ==========================================
        // WIDGET 3: SECTIONS WITH COVERS
        // ==========================================

        test('TC_SectionPage_W03_01 - "Sections with Covers" - Heading visibility validation @regression', async () => {
            await sectionPage.verifyWidget(widgets.sectionsWithCovers.heading);
        });

        test('TC_SectionPage_W03_02 - "Sections with Covers" - Exact description text validation @regression', async () => {
            await sectionPage.verifyWidgetDescription(widgets.sectionsWithCovers.heading, widgets.sectionsWithCovers.description);
        });

        test('TC_SectionPage_W03_03 - "Sections with Covers" - Name and Image card list container structure @regression', async () => {
            await sectionPage.verifyWidgetCardContainer(widgets.sectionsWithCovers.heading, widgets.sectionsWithCovers.containerSelector);
        });

        test('TC_SectionPage_W03_04 - "Sections with Covers" - First card cover image visibility @regression', async () => {
            await sectionPage.verifyWidgetCoverImage(widgets.sectionsWithCovers.heading, widgets.sectionsWithCovers.containerSelector);
        });

        test('TC_SectionPage_W03_05 - "Sections with Covers" - First card section title label visibility @regression', async () => {
            await sectionPage.verifyWidgetTitleLabel(
                widgets.sectionsWithCovers.heading,
                widgets.sectionsWithCovers.containerSelector,
                widgets.sectionsWithCovers.titleSelector
            );
        });

        test('TC_SectionPage_W03_06 - "Sections with Covers" - Search input bar visibility @regression', async () => {
            await sectionPage.verifyWidgetSearchInput(widgets.sectionsWithCovers.heading);
        });

        test('TC_SectionPage_W03_07 - "Sections with Covers" - Positive search filtering @regression', async () => {
            await sectionPage.verifyWidgetPositiveSearchQuery(
                widgets.sectionsWithCovers.heading,
                widgets.sectionsWithCovers.positiveQuery,
                widgets.sectionsWithCovers.containerSelector
            );
        });

        test('TC_SectionPage_W03_08 - "Sections with Covers" - Negative search returning 0 results @regression', async () => {
            await sectionPage.verifyWidgetNegativeSearchQuery(
                widgets.sectionsWithCovers.heading,
                widgets.sectionsWithCovers.negativeQuery,
                widgets.sectionsWithCovers.containerSelector
            );
        });

        test('TC_SectionPage_W03_09 - "Sections with Covers" - Search reset behavior @regression', async () => {
            await sectionPage.verifyWidgetSearchResetQuery(
                widgets.sectionsWithCovers.heading,
                widgets.sectionsWithCovers.containerSelector,
                widgets.sectionsWithCovers.resetQuery
            );
        });

        // ==========================================
        // WIDGET 4: SECTION DIRECTORY
        // ==========================================

        test('TC_SectionPage_W04_01 - "Section Directory" - Heading visibility validation @regression', async () => {
            await sectionPage.verifyWidget(widgets.sectionDirectory.heading);
        });

        test('TC_SectionPage_W04_02 - "Section Directory" - Exact description text validation @regression', async () => {
            await sectionPage.verifyWidgetDescription(widgets.sectionDirectory.heading, widgets.sectionDirectory.description);
        });

        test('TC_SectionPage_W04_03 - "Section Directory" - Text-only directory card list container structure @regression', async () => {
            await sectionPage.verifyWidgetCardContainer(widgets.sectionDirectory.heading, widgets.sectionDirectory.containerSelector);
        });

        test('TC_SectionPage_W04_04 - "Section Directory" - First card section name title label visibility @regression', async () => {
            await sectionPage.verifyWidgetTitleLabel(
                widgets.sectionDirectory.heading,
                widgets.sectionDirectory.containerSelector,
                widgets.sectionDirectory.titleSelector
            );
        });

        test('TC_SectionPage_W04_05 - "Section Directory" - 0 cover image elements assertion (text-only mode) @regression', async () => {
            await sectionPage.verifyWidgetZeroImages(widgets.sectionDirectory.heading, widgets.sectionDirectory.containerSelector);
        });

        test('TC_SectionPage_W04_06 - "Section Directory" - Search input bar visibility @regression', async () => {
            await sectionPage.verifyWidgetSearchInput(widgets.sectionDirectory.heading);
        });

        test('TC_SectionPage_W04_07 - "Section Directory" - Positive directory search filtering @regression', async () => {
            await sectionPage.verifyWidgetPositiveSearchQuery(
                widgets.sectionDirectory.heading,
                widgets.sectionDirectory.positiveQuery,
                widgets.sectionDirectory.containerSelector
            );
        });

        test('TC_SectionPage_W04_08 - "Section Directory" - Negative directory search returning 0 results @regression', async () => {
            await sectionPage.verifyWidgetNegativeSearchQuery(
                widgets.sectionDirectory.heading,
                widgets.sectionDirectory.negativeQuery,
                widgets.sectionDirectory.containerSelector
            );
        });

        test('TC_SectionPage_W04_09 - "Section Directory" - Search reset behavior @regression', async () => {
            await sectionPage.verifyWidgetSearchResetQuery(
                widgets.sectionDirectory.heading,
                widgets.sectionDirectory.containerSelector,
                widgets.sectionDirectory.resetQuery
            );
        });

        // ==========================================
        // WIDGET 5: FEATURED SECTIONS
        // ==========================================

        test('TC_SectionPage_W05_01 - "Featured Sections" - Heading visibility validation @regression', async () => {
            await sectionPage.verifyWidget(widgets.featuredSections.heading);
        });

        test('TC_SectionPage_W05_02 - "Featured Sections" - Exact description text validation @regression', async () => {
            await sectionPage.verifyWidgetDescription(widgets.featuredSections.heading, widgets.featuredSections.description);
        });

        test('TC_SectionPage_W05_03 - "Featured Sections" - Multi-carousel slider track container structure @regression', async () => {
            await sectionPage.verifyWidgetCardContainer(widgets.featuredSections.heading, widgets.featuredSections.containerSelector);
        });

        test('TC_SectionPage_W05_04 - "Featured Sections" - Cover image visibility on first slide card @regression', async () => {
            await sectionPage.verifyWidgetCoverImage(widgets.featuredSections.heading, widgets.featuredSections.containerSelector);
        });

        test('TC_SectionPage_W05_05 - "Featured Sections" - Active slide title label visibility @regression', async () => {
            await sectionPage.verifyWidgetTitleLabel(
                widgets.featuredSections.heading,
                widgets.featuredSections.containerSelector,
                widgets.featuredSections.titleSelector
            );
        });

        test('TC_SectionPage_W05_06 - "Featured Sections" - Next slide control navigation @regression', async () => {
            await sectionPage.verifyWidgetNextSlideButton(widgets.featuredSections.heading);
        });

        test('TC_SectionPage_W05_07 - "Featured Sections" - Previous slide control navigation @regression', async () => {
            await sectionPage.verifyWidgetPrevSlideButton(widgets.featuredSections.heading);
        });

        // ==========================================
        // WIDGET 6: SECTION SPOTLIGHT
        // ==========================================

        test('TC_SectionPage_W06_01 - "Section Spotlight" - Heading visibility validation @regression', async () => {
            await sectionPage.verifyWidget(widgets.sectionSpotlight.heading);
        });

        test('TC_SectionPage_W06_02 - "Section Spotlight" - Exact description text validation @regression', async () => {
            await sectionPage.verifyWidgetDescription(widgets.sectionSpotlight.heading, widgets.sectionSpotlight.description);
        });

        test('TC_SectionPage_W06_03 - "Section Spotlight" - Image-only slider deck container structure @regression', async () => {
            await sectionPage.verifyWidgetCardContainer(widgets.sectionSpotlight.heading, widgets.sectionSpotlight.containerSelector);
        });

        test('TC_SectionPage_W06_04 - "Section Spotlight" - Cover image visibility on first slide card @regression', async () => {
            await sectionPage.verifyWidgetCoverImage(widgets.sectionSpotlight.heading, widgets.sectionSpotlight.containerSelector);
        });

        test('TC_SectionPage_W06_05 - "Section Spotlight" - Next slide control navigation @regression', async () => {
            await sectionPage.verifyWidgetNextSlideButton(widgets.sectionSpotlight.heading);
        });

        test('TC_SectionPage_W06_06 - "Section Spotlight" - Previous slide control navigation @regression', async () => {
            await sectionPage.verifyWidgetPrevSlideButton(widgets.sectionSpotlight.heading);
        });

        // ==========================================
        // WIDGET 7: SELECTED SECTIONS — GALLERY
        // ==========================================

        test('TC_SectionPage_W07_01 - "Selected Sections — Gallery" - Heading visibility validation @regression', async () => {
            await sectionPage.verifyWidget(widgets.selectedSectionsGallery.heading);
        });

        test('TC_SectionPage_W07_02 - "Selected Sections — Gallery" - Exact description text validation @regression', async () => {
            await sectionPage.verifyWidgetDescription(widgets.selectedSectionsGallery.heading, widgets.selectedSectionsGallery.description);
        });

        test('TC_SectionPage_W07_03 - "Selected Sections — Gallery" - Image gallery card list container structure @regression', async () => {
            await sectionPage.verifyWidgetCardContainer(widgets.selectedSectionsGallery.heading, widgets.selectedSectionsGallery.containerSelector);
        });

        test('TC_SectionPage_W07_04 - "Selected Sections — Gallery" - Cover image visibility on first card @regression', async () => {
            await sectionPage.verifyWidgetCoverImage(widgets.selectedSectionsGallery.heading, widgets.selectedSectionsGallery.containerSelector);
        });

        test('TC_SectionPage_W07_05 - "Selected Sections — Gallery" - Search input bar visibility @regression', async () => {
            await sectionPage.verifyWidgetSearchInput(widgets.selectedSectionsGallery.heading);
        });

        test('TC_SectionPage_W07_06 - "Selected Sections — Gallery" - Positive search filtering @regression', async () => {
            await sectionPage.verifyWidgetPositiveSearchQuery(
                widgets.selectedSectionsGallery.heading,
                widgets.selectedSectionsGallery.positiveQuery,
                widgets.selectedSectionsGallery.containerSelector
            );
        });

        test('TC_SectionPage_W07_07 - "Selected Sections — Gallery" - Negative search returning 0 results @regression', async () => {
            await sectionPage.verifyWidgetNegativeSearchQuery(
                widgets.selectedSectionsGallery.heading,
                widgets.selectedSectionsGallery.negativeQuery,
                widgets.selectedSectionsGallery.containerSelector
            );
        });

        test('TC_SectionPage_W07_08 - "Selected Sections — Gallery" - Search reset behavior @regression', async () => {
            await sectionPage.verifyWidgetSearchResetQuery(
                widgets.selectedSectionsGallery.heading,
                widgets.selectedSectionsGallery.containerSelector,
                widgets.selectedSectionsGallery.resetQuery
            );
        });

        // ==========================================
        // WIDGET 8: SELECTED SECTIONS — DETAILS
        // ==========================================

        test('TC_SectionPage_W08_01 - "Selected Sections — Details" - Heading visibility validation @regression', async () => {
            await sectionPage.verifyWidget(widgets.selectedSectionsDetails.heading);
        });

        test('TC_SectionPage_W08_02 - "Selected Sections — Details" - Exact description text validation @regression', async () => {
            await sectionPage.verifyWidgetDescription(widgets.selectedSectionsDetails.heading, widgets.selectedSectionsDetails.description);
        });

        test('TC_SectionPage_W08_03 - "Selected Sections — Details" - Name and Image card list container structure @regression', async () => {
            await sectionPage.verifyWidgetCardContainer(widgets.selectedSectionsDetails.heading, widgets.selectedSectionsDetails.containerSelector);
        });

        test('TC_SectionPage_W08_04 - "Selected Sections — Details" - First card cover image visibility @regression', async () => {
            await sectionPage.verifyWidgetCoverImage(widgets.selectedSectionsDetails.heading, widgets.selectedSectionsDetails.containerSelector);
        });

        test('TC_SectionPage_W08_05 - "Selected Sections — Details" - First card section title label visibility @regression', async () => {
            await sectionPage.verifyWidgetTitleLabel(
                widgets.selectedSectionsDetails.heading,
                widgets.selectedSectionsDetails.containerSelector,
                widgets.selectedSectionsDetails.titleSelector
            );
        });

        test('TC_SectionPage_W08_06 - "Selected Sections — Details" - Search input bar visibility @regression', async () => {
            await sectionPage.verifyWidgetSearchInput(widgets.selectedSectionsDetails.heading);
        });

        test('TC_SectionPage_W08_07 - "Selected Sections — Details" - Positive search filtering @regression', async () => {
            await sectionPage.verifyWidgetPositiveSearchQuery(
                widgets.selectedSectionsDetails.heading,
                widgets.selectedSectionsDetails.positiveQuery,
                widgets.selectedSectionsDetails.containerSelector
            );
        });

        test('TC_SectionPage_W08_08 - "Selected Sections — Details" - Negative search returning 0 results @regression', async () => {
            await sectionPage.verifyWidgetNegativeSearchQuery(
                widgets.selectedSectionsDetails.heading,
                widgets.selectedSectionsDetails.negativeQuery,
                widgets.selectedSectionsDetails.containerSelector
            );
        });

        test('TC_SectionPage_W08_09 - "Selected Sections — Details" - Search reset behavior @regression', async () => {
            await sectionPage.verifyWidgetSearchResetQuery(
                widgets.selectedSectionsDetails.heading,
                widgets.selectedSectionsDetails.containerSelector,
                widgets.selectedSectionsDetails.resetQuery
            );
        });

        // ==========================================
        // WIDGET 9: NEW ARRIVALS
        // ==========================================

        test('TC_SectionPage_W09_01 - "New Arrivals" - Heading visibility validation @regression', async () => {
            await sectionPage.verifyWidget(widgets.newArrivals.heading);
        });

        test('TC_SectionPage_W09_02 - "New Arrivals" - Exact description text validation @regression', async () => {
            await sectionPage.verifyWidgetDescription(widgets.newArrivals.heading, widgets.newArrivals.description);
        });

        test('TC_SectionPage_W09_03 - "New Arrivals" - Card title metadata visibility @regression', async () => {
            await sectionPage.verifyWidgetTitleMetadata(widgets.newArrivals.heading, widgets.newArrivals.titleSelector);
        });

        test('TC_SectionPage_W09_04 - "New Arrivals" - Card publisher description metadata visibility @regression', async () => {
            await sectionPage.verifyWidgetDescriptionMetadata(widgets.newArrivals.heading, widgets.newArrivals.descSelector);
        });

        test('TC_SectionPage_W09_05 - "New Arrivals" - Category tabs buttons presence @regression', async () => {
            await sectionPage.verifyWidgetCategoryTabsPresence(widgets.newArrivals.heading);
        });

        test('TC_SectionPage_W09_06 - "New Arrivals" - Category tab selection switching interaction @regression', async () => {
            await sectionPage.verifyWidgetCategoryTabSwitchingInteraction(
                widgets.newArrivals.heading,
                widgets.newArrivals.primaryTab,
                widgets.newArrivals.targetTab
            );
        });

        test('TC_SectionPage_W09_07 - "New Arrivals" - Next slide control navigation @regression', async () => {
            await sectionPage.verifyWidgetNextSlideButton(widgets.newArrivals.heading);
        });

        test('TC_SectionPage_W09_08 - "New Arrivals" - Previous slide control navigation @regression', async () => {
            await sectionPage.verifyWidgetPrevSlideButton(widgets.newArrivals.heading);
        });

        // ==========================================
        // WIDGET 10: RECENTLY ADDED
        // ==========================================

        test('TC_SectionPage_W10_01 - "Recently Added" - Heading visibility validation @regression', async () => {
            await sectionPage.verifyWidget(widgets.recentlyAdded.heading);
        });

        test('TC_SectionPage_W10_02 - "Recently Added" - Exact description text validation @regression', async () => {
            await sectionPage.verifyWidgetDescription(widgets.recentlyAdded.heading, widgets.recentlyAdded.description);
        });

        test('TC_SectionPage_W10_03 - "Recently Added" - Card title metadata visibility @regression', async () => {
            await sectionPage.verifyWidgetTitleMetadata(widgets.recentlyAdded.heading, widgets.recentlyAdded.titleSelector);
        });

        test('TC_SectionPage_W10_04 - "Recently Added" - Card publisher description metadata visibility @regression', async () => {
            await sectionPage.verifyWidgetDescriptionMetadata(widgets.recentlyAdded.heading, widgets.recentlyAdded.descSelector);
        });

        test('TC_SectionPage_W10_05 - "Recently Added" - Category tab selection switching interaction @regression', async () => {
            await sectionPage.verifyWidgetCategoryTabSwitchingInteraction(
                widgets.recentlyAdded.heading,
                widgets.recentlyAdded.primaryTab,
                widgets.recentlyAdded.targetTab
            );
        });

        // ==========================================
        // WIDGET 11: POPULAR RESOURCES
        // ==========================================

        test('TC_SectionPage_W11_01 - "Popular Resources" - Heading visibility validation @regression', async () => {
            await sectionPage.verifyWidget(widgets.popularResources.heading);
        });

        test('TC_SectionPage_W11_02 - "Popular Resources" - Exact description text validation @regression', async () => {
            await sectionPage.verifyWidgetDescription(widgets.popularResources.heading, widgets.popularResources.description);
        });

        test('TC_SectionPage_W11_03 - "Popular Resources" - 3D slider card title metadata visibility @regression', async () => {
            await sectionPage.verifyWidgetTitleMetadata(widgets.popularResources.heading, widgets.popularResources.titleSelector);
        });

        test('TC_SectionPage_W11_04 - "Popular Resources" - 3D slider Next slide control rotation @regression', async () => {
            await sectionPage.verifyWidgetNextSlideButton(widgets.popularResources.heading);
        });

        test('TC_SectionPage_W11_05 - "Popular Resources" - 3D slider Previous slide control rotation @regression', async () => {
            await sectionPage.verifyWidgetPrevSlideButton(widgets.popularResources.heading);
        });

        // ==========================================
        // WIDGET 12: LATEST BY FORMAT
        // ==========================================

        test('TC_SectionPage_W12_01 - "Latest by Format" - Heading visibility validation @regression', async () => {
            await sectionPage.verifyWidget(widgets.latestByFormat.heading);
        });

        test('TC_SectionPage_W12_02 - "Latest by Format" - Exact description text validation @regression', async () => {
            await sectionPage.verifyWidgetDescription(widgets.latestByFormat.heading, widgets.latestByFormat.description);
        });

        test('TC_SectionPage_W12_03 - "Latest by Format" - Content grid card title metadata visibility @regression', async () => {
            await sectionPage.verifyWidgetTitleMetadata(widgets.latestByFormat.heading, widgets.latestByFormat.titleSelector);
        });

        test('TC_SectionPage_W12_04 - "Latest by Format" - Category tab selection switching interaction @regression', async () => {
            await sectionPage.verifyWidgetCategoryTabSwitchingInteraction(
                widgets.latestByFormat.heading,
                widgets.latestByFormat.primaryTab,
                widgets.latestByFormat.targetTab
            );
        });

        // ==========================================
        // WIDGET 13: SECTION IMAGE GALLERY
        // ==========================================

        test('TC_SectionPage_W13_01 - "Section Image Gallery" - Heading visibility validation @regression', async () => {
            await sectionPage.verifyWidget(widgets.sectionImageGallery.heading);
        });

        test('TC_SectionPage_W13_02 - "Section Image Gallery" - Exact description text validation @regression', async () => {
            await sectionPage.verifyWidgetDescription(widgets.sectionImageGallery.heading, widgets.sectionImageGallery.description);
        });

        test('TC_SectionPage_W13_03 - "Section Image Gallery" - Image gallery card list container structure @regression', async () => {
            await sectionPage.verifyWidgetCardContainer(widgets.sectionImageGallery.heading, widgets.sectionImageGallery.containerSelector);
        });

        test('TC_SectionPage_W13_04 - "Section Image Gallery" - "View all" card link visibility and interaction @regression', async () => {
            await sectionPage.verifyWidgetViewAllLinkPresence(widgets.sectionImageGallery.heading);
        });

        // ==========================================
        // SECTION 14: INTERACTIVITY — HOVER & CURSOR STYLES
        // ==========================================

        test('TC_SectionPage_INT_01 - Verify Image hover name and pointer cursor style @regression', async () => {
            await sectionPage.verifyWidgetImageHoverAndCursor(widgets.librarySections.heading, widgets.librarySections.containerSelector);
        });

        test('TC_SectionPage_INT_02 - Verify Section Gallery hover pointer cursor style @regression', async () => {
            await sectionPage.verifyWidgetImageHoverAndCursor(widgets.sectionGallery.heading, widgets.sectionGallery.containerSelector);
        });

        // ==========================================
        // SECTION 15: INTERACTIVITY — CARD CLICK & NAVIGATION
        // ==========================================

        test('TC_SectionPage_INT_03 - Verify Library Sections card click interaction @regression', async () => {
            await sectionPage.verifyWidgetCardClickInteraction(widgets.librarySections.heading, widgets.librarySections.containerSelector);
        });

        test('TC_SectionPage_INT_04 - Verify Section Directory text pill click interaction @regression', async () => {
            await sectionPage.verifyWidgetCardClickInteraction(widgets.sectionDirectory.heading, widgets.sectionDirectory.containerSelector);
        });

        test('TC_SectionPage_INT_05 - Verify Sections with Covers card click interaction @regression', async () => {
            await sectionPage.verifyWidgetCardClickInteraction(widgets.sectionsWithCovers.heading, widgets.sectionsWithCovers.containerSelector);
        });

        // ==========================================
        // SECTION 16: SLIDER AUTO-PLAY BEHAVIOR
        // ==========================================

        test('TC_SectionPage_SLD_01 - Verify Featured Sections auto-play slider movement @regression', async () => {
            await sectionPage.verifyWidgetAutoPlaySliderMovement(widgets.featuredSections.heading);
        });

        test('TC_SectionPage_SLD_02 - Verify Section Spotlight auto-play slider movement @regression', async () => {
            await sectionPage.verifyWidgetAutoPlaySliderMovement(widgets.sectionSpotlight.heading);
        });

        // ==========================================
        // SECTION 17: SUB-TAB SEQUENTIAL SWITCHING
        // ==========================================

        test('TC_SectionPage_TAB_01 - Verify New Arrivals sub-tabs sequential switching @regression', async () => {
            await sectionPage.verifyWidgetSubTabSwitchingSequence(widgets.newArrivals.heading, widgets.newArrivals.subTabs);
        });

        test('TC_SectionPage_TAB_02 - Verify Recently Added sub-tabs sequential switching @regression', async () => {
            await sectionPage.verifyWidgetSubTabSwitchingSequence(widgets.recentlyAdded.heading, widgets.recentlyAdded.subTabs);
        });

        // ==========================================
        // SECTION 18: ACCESS CONTROL & GLOBAL CONTROLS
        // ==========================================

        test('TC_SectionPage_ACC_01 - Verify restricted section access control handling @regression', async () => {
            await sectionPage.verifyRestrictedSectionHandling();
        });

        test('TC_SectionPage_CTL_01 - Verify Go-to-Top button visibility and click scroll behavior @regression', async () => {
            await sectionPage.verifyGoToTopControl();
        });

        // ==========================================
        // SECTION 19: MULTI-ORIENTATION / RESPONSIVE VIEWPORT
        // ==========================================

        test('TC_SectionPage_RSP_01 - Verify widget layout responsiveness across portrait and landscape viewports @regression', async () => {
            await sectionPage.verifyResponsiveViewports(
                viewports.responsive,
                widgets.librarySections.heading,
                viewports.desktop
            );
        });
    });

    // ==========================================
    // SECTION 20: SECTION DATA & DOCUMENT ACTIONS COVERAGE
    // ==========================================
    test.describe('Section Data & Document Actions Coverage', () => {
        test('TC_SectionPage_SEC_01 - Verify clicking section name displays section data @regression', async () => {
            await sectionPage.navigateToSectionTab(widgets.librarySections.heading, expectedLoadHeadings);
            await sectionPage.clickSectionNameAndVerifyResults(sectionResults.targetSectionName);
        });

        test('TC_SectionPage_SEC_02 - Verify Read button opens document in new tab @regression', async () => {
            await sectionPage.verifyReadButtonOpensNewTab();
        });

        test('TC_SectionPage_SEC_03 - Verify Detail page button displays detail information @regression', async () => {
            await sectionPage.verifyDetailPageInformationVisible();
        });

        test('TC_SectionPage_SEC_04 - Verify Add to Favourite button interaction @regression', async () => {
            await sectionPage.verifyAddToFavouriteInteraction();
        });

        test('TC_SectionPage_SEC_05 - Verify Share button displays all share option buttons @regression', async () => {
            await sectionPage.verifyShareButtonAndAllOptionsVisible();
        });
    });
});
