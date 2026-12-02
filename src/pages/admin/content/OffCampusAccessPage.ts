import { Locator, Page, expect } from '@playwright/test';
import { AdminBasePage } from '../AdminBasePage';

export class OffCampusAccessPage extends AdminBasePage {
    // Header & Navigation
    readonly breadcrumb: Locator;
    readonly pageTitle: Locator;
    readonly locationPinIcon: Locator;

    // Accordions
    readonly accordionButtons: Locator;
    readonly manageOcaResourcesAccordion: Locator;
    readonly manageOcaResourceCategoriesAccordion: Locator;

    // Guidance Callout
    readonly ocaInfoContainer: Locator;
    readonly ocaInfoIcon: Locator;
    readonly ocaGuidanceBullets: Locator;
    readonly ocaDedicatedIpItem: Locator;
    readonly ocaDedicatedIpValue: Locator;
    readonly ocaInfoNote: Locator;

    // Resources Table
    readonly resourcesTable: Locator;
    readonly resourcesTableHeaders: Locator;
    readonly resourceNameHeader: Locator;
    readonly resourceNameSortBtn: Locator;
    readonly assignedServiceGroupsHeader: Locator;
    readonly actionsHeader: Locator;
    readonly actionsInfoIcon: Locator;
    readonly tooltip: Locator;
    readonly resourceRows: Locator;

    // Search & Status Filter
    readonly searchInput: Locator;
    readonly searchBtn: Locator;
    readonly searchClearBtn: Locator;
    readonly statusFilterDropdown: Locator;
    readonly statusDropdownMenuItems: Locator;
    readonly emptyStateContainer: Locator;
    readonly emptyStateText: Locator;

    // Assign Group Modal
    readonly assignGroupModal: Locator;
    readonly assignGroupModalTitle: Locator;
    readonly assignGroupModalResourceLabel: Locator;
    readonly assignGroupSearchInput: Locator;
    readonly assignGroupSearchBtn: Locator;
    readonly assignGroupSearchClearBtn: Locator;
    readonly assignGroupRows: Locator;
    readonly assignGroupUpdateBtn: Locator;
    readonly assignGroupCancelBtn: Locator;
    readonly assignGroupCloseBtn: Locator;

    // Disable Confirmation Alert Modal
    readonly disableAlertModal: Locator;
    readonly disableAlertWarningIcon: Locator;
    readonly disableAlertTitle: Locator;
    readonly disableAlertPrompt: Locator;
    readonly disableAlertConfirmBtn: Locator;
    readonly disableAlertCancelBtn: Locator;
    readonly disableAlertCloseBtn: Locator;

    // Manage OCA Resource Categories
    readonly categoriesCollapse: Locator;
    readonly categoriesHeaderTitle: Locator;
    readonly categoriesHeaderSubtitle: Locator;
    readonly createCategoryBtn: Locator;
    readonly categoriesSearchInput: Locator;
    readonly categoriesSearchBtn: Locator;
    readonly categoriesSearchClearBtn: Locator;
    readonly categoriesTable: Locator;
    readonly categoriesTableHeaders: Locator;
    readonly categoryNameHeader: Locator;
    readonly categoryAssociatedResourcesHeader: Locator;
    readonly categoryActionsHeader: Locator;
    readonly categoriesRows: Locator;
    readonly categoriesEmptyStateImg: Locator;
    readonly categoriesEmptyStateText: Locator;

    // Create Category Modal
    readonly categoryCreateModal: Locator;
    readonly categoryCreateModalTitle: Locator;
    readonly categoryNameInput: Locator;
    readonly categoryNameLabel: Locator;
    readonly categoryCandidateSearchInput: Locator;
    readonly categoryCandidateSearchBtn: Locator;
    readonly categoryCandidateSearchClearBtn: Locator;
    readonly categoryCandidateChecklist: Locator;
    readonly categorySelectionCounter: Locator;
    readonly categoryCreateSubmitBtn: Locator;
    readonly categoryCreateCancelBtn: Locator;
    readonly categoryCreateCloseBtn: Locator;
    readonly categoryDuplicateError: Locator;
    readonly categoryNameError: Locator;

    // Edit Category Modal
    readonly categoryEditModal: Locator;
    readonly categoryEditModalTitle: Locator;
    readonly categoryEditNameInput: Locator;
    readonly categoryEditCandidateSearchInput: Locator;
    readonly categoryEditCandidateSearchBtn: Locator;
    readonly categoryEditCandidateSearchClearBtn: Locator;
    readonly categoryEditCandidateChecklist: Locator;
    readonly categoryEditSelectionCounter: Locator;
    readonly categoryEditSubmitBtn: Locator;
    readonly categoryEditCancelBtn: Locator;
    readonly categoryEditCloseBtn: Locator;
    readonly categoryEditDuplicateError: Locator;

    // Delete Category Modal
    readonly categoryDeleteModal: Locator;
    readonly categoryDeleteModalTitle: Locator;
    readonly categoryDeleteModalPrompt: Locator;
    readonly categoryDeleteConfirmBtn: Locator;
    readonly categoryDeleteCancelBtn: Locator;
    readonly categoryDeleteCloseBtn: Locator;

    constructor(page: Page) {
        super(page);

        // Header
        this.breadcrumb = page.locator('.menu-label-breadcrumb');
        this.pageTitle = page.locator('.menu-label-name');
        this.locationPinIcon = page.locator('svg[data-icon="location-dot"]');

        // Accordions
        this.accordionButtons = page.locator('.accordion-button');
        this.manageOcaResourcesAccordion = this.accordionButtons.nth(0);
        this.manageOcaResourceCategoriesAccordion = this.accordionButtons.nth(1);

        // Guidance Callout
        this.ocaInfoContainer = page.locator('.oca-info-container');
        this.ocaInfoIcon = this.ocaInfoContainer.locator('.oca-info-icon img');
        this.ocaGuidanceBullets = this.ocaInfoContainer.locator('li.oca-ul-li-list');
        this.ocaDedicatedIpItem = this.ocaGuidanceBullets.nth(0);
        this.ocaDedicatedIpValue = this.ocaDedicatedIpItem.locator('.fw-600');
        this.ocaInfoNote = this.ocaInfoContainer.locator('.info-note');

        // Resources Table
        const firstCollapse = page.locator('.accordion-collapse').nth(0);
        this.resourcesTable = firstCollapse.locator('table');
        this.resourcesTableHeaders = this.resourcesTable.locator('thead th');
        this.resourceNameHeader = this.resourcesTableHeaders.nth(0);
        this.resourceNameSortBtn = this.resourceNameHeader.locator('a.sorting-icons');
        this.assignedServiceGroupsHeader = this.resourcesTableHeaders.nth(1);
        this.actionsHeader = this.resourcesTableHeaders.nth(2);
        this.actionsInfoIcon = this.actionsHeader.locator('svg[data-icon="circle-info"], .fa-circle-info');
        this.tooltip = page.locator('.tooltip, [role="tooltip"]');
        this.resourceRows = this.resourcesTable.locator('tbody tr');

        // Search & Status Filter
        this.searchInput = firstCollapse.locator('input#table-search, input[placeholder="Find resources"]');
        this.searchBtn = firstCollapse.locator('button.table-search-btn');
        this.searchClearBtn = firstCollapse.locator('a.table-search-clr-btn, [title="Clear"]');
        this.statusFilterDropdown = firstCollapse.locator('#dropdown-filter, button.dropdown-toggle');
        this.statusDropdownMenuItems = firstCollapse.locator('.dropdown-menu .dropdown-item');
        this.emptyStateContainer = firstCollapse.locator('tbody tr td img[alt="no-result-img"]');
        this.emptyStateText = firstCollapse.locator('tbody tr td div');

        // Assign Group Modal
        this.assignGroupModal = page.locator('.modal.show').filter({ has: page.locator('.custom-modal-header', { hasText: 'Assign group' }) });
        this.assignGroupModalTitle = this.assignGroupModal.locator('.custom-modal-header .title');
        this.assignGroupModalResourceLabel = this.assignGroupModal.locator('.group-association-info');
        this.assignGroupSearchInput = this.assignGroupModal.locator('input[placeholder="Find group"]');
        this.assignGroupSearchBtn = this.assignGroupModal.locator('button.table-search-btn');
        this.assignGroupSearchClearBtn = this.assignGroupModal.locator('a.table-search-clr-btn, [title="Clear"]');
        this.assignGroupRows = this.assignGroupModal.locator('.custom-table-body tr');
        this.assignGroupUpdateBtn = this.assignGroupModal.locator('.custom-modal-footer button.btn-primary');
        this.assignGroupCancelBtn = this.assignGroupModal.locator('.custom-modal-footer button.btn-outline-danger');
        this.assignGroupCloseBtn = this.assignGroupModal.locator('button.custom-modal-close');

        // Disable Confirmation Alert Modal
        this.disableAlertModal = page.locator('.modal.show').filter({ has: page.locator('.custom-modal-header', { hasText: 'Alert' }) });
        this.disableAlertWarningIcon = this.disableAlertModal.locator('.custom-modal-header img[alt="alert-icon"]');
        this.disableAlertTitle = this.disableAlertModal.locator('.custom-modal-header .title');
        this.disableAlertPrompt = this.disableAlertModal.locator('.custom-modal-body');
        this.disableAlertConfirmBtn = this.disableAlertModal.locator('.custom-modal-footer button.btn-danger');
        this.disableAlertCancelBtn = this.disableAlertModal.locator('.custom-modal-footer button.btn-outline-danger');
        this.disableAlertCloseBtn = this.disableAlertModal.locator('button.custom-modal-close');

        // Manage OCA Resource Categories
        this.categoriesCollapse = page.locator('.accordion-collapse').nth(1);
        this.categoriesHeaderTitle = this.manageOcaResourceCategoriesAccordion.locator('strong, .fw-600');
        this.categoriesHeaderSubtitle = this.manageOcaResourceCategoriesAccordion.locator('div > div:not(.fw-600)');
        this.createCategoryBtn = this.categoriesCollapse.locator('button.create-category-btn');
        this.categoriesSearchInput = this.categoriesCollapse.locator('input#table-search, input[placeholder="Find category"]');
        this.categoriesSearchBtn = this.categoriesCollapse.locator('button.table-search-btn');
        this.categoriesSearchClearBtn = this.categoriesCollapse.locator('a.table-search-clr-btn, [title="Clear"]');
        this.categoriesTable = this.categoriesCollapse.locator('table');
        this.categoriesTableHeaders = this.categoriesTable.locator('thead th');
        this.categoryNameHeader = this.categoriesTableHeaders.nth(0);
        this.categoryAssociatedResourcesHeader = this.categoriesTableHeaders.nth(1);
        this.categoryActionsHeader = this.categoriesTableHeaders.nth(2);
        this.categoriesRows = this.categoriesTable.locator('tbody tr');
        this.categoriesEmptyStateImg = this.categoriesCollapse.locator('tbody img[alt="no-result-img"]');
        this.categoriesEmptyStateText = this.categoriesCollapse.locator('tbody tr td div');

        // Create Category Modal
        this.categoryCreateModal = page.locator('.modal.show').filter({ has: page.locator('.custom-modal-header', { hasText: 'Create category' }) });
        this.categoryCreateModalTitle = this.categoryCreateModal.locator('.custom-modal-header .title');
        this.categoryNameInput = this.categoryCreateModal.locator('input[name="resource_category"]');
        this.categoryNameLabel = this.categoryCreateModal.locator('.form-floating label');
        this.categoryCandidateSearchInput = this.categoryCreateModal.locator('input[placeholder="Find resources"]');
        this.categoryCandidateSearchBtn = this.categoryCreateModal.locator('button.table-search-btn');
        this.categoryCandidateSearchClearBtn = this.categoryCreateModal.locator('a.table-search-clr-btn, [title="Clear"]');
        this.categoryCandidateChecklist = this.categoryCreateModal.locator('.custom-table-body tr');
        this.categorySelectionCounter = this.categoryCreateModal.locator('.grp-selection-info');
        this.categoryCreateSubmitBtn = this.categoryCreateModal.locator('.custom-modal-footer button.btn-primary');
        this.categoryCreateCancelBtn = this.categoryCreateModal.locator('.custom-modal-footer button.btn-outline-danger');
        this.categoryCreateCloseBtn = this.categoryCreateModal.locator('button.custom-modal-close');
        this.categoryDuplicateError = this.categoryCreateModal.locator('small.form-error-txt, small.text-danger');
        this.categoryNameError = this.categoryCreateModal.locator('small.form-error-txt, small.text-danger');

        // Edit Category Modal
        this.categoryEditModal = page.locator('.modal.show').filter({ has: page.locator('.custom-modal-header', { hasText: 'Edit category' }) });
        this.categoryEditModalTitle = this.categoryEditModal.locator('.custom-modal-header .title');
        this.categoryEditNameInput = this.categoryEditModal.locator('input[name="resource_category"]');
        this.categoryEditCandidateSearchInput = this.categoryEditModal.locator('input[placeholder="Find resources"]');
        this.categoryEditCandidateSearchBtn = this.categoryEditModal.locator('button.table-search-btn');
        this.categoryEditCandidateSearchClearBtn = this.categoryEditModal.locator('a.table-search-clr-btn, [title="Clear"]');
        this.categoryEditCandidateChecklist = this.categoryEditModal.locator('.custom-table-body tr');
        this.categoryEditSelectionCounter = this.categoryEditModal.locator('.grp-selection-info');
        this.categoryEditSubmitBtn = this.categoryEditModal.locator('.custom-modal-footer button.btn-primary');
        this.categoryEditCancelBtn = this.categoryEditModal.locator('.custom-modal-footer button.btn-outline-danger');
        this.categoryEditCloseBtn = this.categoryEditModal.locator('button.custom-modal-close');
        this.categoryEditDuplicateError = this.categoryEditModal.locator('small.form-error-txt, small.text-danger');

        // Delete Category Modal
        this.categoryDeleteModal = page.locator('.modal.show').filter({ has: page.locator('.custom-modal-header', { hasText: 'Alert' }) });
        this.categoryDeleteModalTitle = this.categoryDeleteModal.locator('.custom-modal-header .title');
        this.categoryDeleteModalPrompt = this.categoryDeleteModal.locator('.custom-modal-body');
        this.categoryDeleteConfirmBtn = this.categoryDeleteModal.locator('.custom-modal-footer button.btn-danger');
        this.categoryDeleteCancelBtn = this.categoryDeleteModal.locator('.custom-modal-footer button.btn-outline-danger');
        this.categoryDeleteCloseBtn = this.categoryDeleteModal.locator('button.custom-modal-close');
    }

    // ==========================================
    // Navigation & Modal Dismissal
    // ==========================================

    async navigate(expectedSubUrl: string = '/content/offCampusAccess') {
        const fullUrl = `${process.env.ADMIN_TEST_URL}/librarian/v2/elibrarySetup${expectedSubUrl}`;
        await this.page.goto(fullUrl);
        await this.page.waitForLoadState('networkidle');
    }

    async dismissAnyModals() {
        await this.page.keyboard.press('Escape').catch(() => {});
        const openModal = this.page.locator('.modal.show');
        if (await openModal.isVisible().catch(() => false)) {
            const cancelBtn = openModal.locator('button').filter({ hasText: /Cancel|Close|×/i }).first();
            if (await cancelBtn.isVisible().catch(() => false)) {
                await cancelBtn.click();
            }
        }
    }

    // ==========================================
    // Page Header & Navigation Methods
    // ==========================================

    async verifyBreadcrumb(expectedBreadcrumb: string) {
        await expect(this.breadcrumb).toBeVisible();
        const text = await this.breadcrumb.innerText();
        // Replace multiple spaces or newlines with a single space
        expect(text.replace(/\s+/g, ' ').trim()).toBe(expectedBreadcrumb.replace(/\s+/g, ' ').trim());
    }

    async verifyPageTitle(expectedTitle: string) {
        await expect(this.pageTitle).toBeVisible();
        await expect(this.pageTitle).toHaveText(expectedTitle);
    }

    async verifyLocationPinIcon() {
        await expect(this.locationPinIcon).toBeVisible();
    }

    // ==========================================
    // Accordion State & Toggle Methods
    // ==========================================

    async verifyAccordionsInitialCollapsedState() {
        await expect(this.accordionButtons).toHaveCount(2);

        // First accordion: MANAGE OCA RESOURCES
        await expect(this.manageOcaResourcesAccordion).toBeVisible();
        await expect(this.manageOcaResourcesAccordion).toHaveClass(/collapsed/);
        await expect(this.manageOcaResourcesAccordion).toHaveAttribute('aria-expanded', 'false');

        // Second accordion: MANAGE OCA RESOURCE CATEGORIES
        await expect(this.manageOcaResourceCategoriesAccordion).toBeVisible();
        await expect(this.manageOcaResourceCategoriesAccordion).toHaveClass(/collapsed/);
        await expect(this.manageOcaResourceCategoriesAccordion).toHaveAttribute('aria-expanded', 'false');
    }

    async toggleAccordion(index: number) {
        const targetAccordion = this.accordionButtons.nth(index);
        await targetAccordion.click();
        await this.page.waitForTimeout(300);
    }

    async verifyAccordionExpanded(index: number) {
        const targetAccordion = this.accordionButtons.nth(index);
        await expect(targetAccordion).not.toHaveClass(/collapsed/);
        await expect(targetAccordion).toHaveAttribute('aria-expanded', 'true');
    }

    async verifyAccordionCollapsed(index: number) {
        const targetAccordion = this.accordionButtons.nth(index);
        await expect(targetAccordion).toHaveClass(/collapsed/);
        await expect(targetAccordion).toHaveAttribute('aria-expanded', 'false');
    }

    async verifyAccordionToggleTransition(index: number) {
        // Expand
        await this.toggleAccordion(index);
        await this.verifyAccordionExpanded(index);

        // Collapse
        await this.toggleAccordion(index);
        await this.verifyAccordionCollapsed(index);
    }

    // ==========================================
    // Manage OCA Resources - Guidance Methods
    // ==========================================

    async expandManageOcaResources() {
        const isCollapsed = await this.manageOcaResourcesAccordion.getAttribute('class');
        if (isCollapsed && isCollapsed.includes('collapsed')) {
            await this.manageOcaResourcesAccordion.click();
            await expect(this.ocaInfoContainer).toBeVisible({ timeout: 5000 });
        }
    }

    /**
     * Verifies that the dedicated publisher IP callout is rendered with a valid IPv4 address
     * matching dynamic server configuration without hardcoding any static IP address.
     */
    async verifyDedicatedPublisherIpCallout(expectedPrefix: string) {
        await expect(this.ocaInfoContainer).toBeVisible();
        await expect(this.ocaInfoIcon).toBeVisible();
        await expect(this.ocaDedicatedIpItem).toBeVisible();

        const itemText = await this.ocaDedicatedIpItem.innerText();
        expect(itemText).toContain(expectedPrefix);

        // Dynamically extract the IP and verify it is a valid IPv4 pattern
        const ipText = (await this.ocaDedicatedIpValue.innerText()).trim();
        const ipv4Pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
        expect(ipText).toMatch(ipv4Pattern);

        // Verify each octet is between 0 and 255
        const octets = ipText.split('.').map(o => parseInt(o, 10));
        for (const octet of octets) {
            expect(octet).toBeGreaterThanOrEqual(0);
            expect(octet).toBeLessThanOrEqual(255);
        }
    }

    async verifyOperationalInstructions(newResourceText: string, existingResourceText: string, contactUsText: string) {
        await expect(this.ocaGuidanceBullets).toHaveCount(4);

        // Bullet 2: New OCA resource activation instruction
        await expect(this.ocaGuidanceBullets.nth(1)).toContainText(newResourceText);

        // Bullet 3: Existing OCA resource activation instruction
        await expect(this.ocaGuidanceBullets.nth(2)).toContainText(existingResourceText);

        // Bullet 4: Support / contact query instruction
        await expect(this.ocaGuidanceBullets.nth(3)).toContainText(contactUsText);
    }

    async verifyUserManagementNote(expectedNote: string) {
        await expect(this.ocaInfoNote).toBeVisible();
        const text = await this.ocaInfoNote.innerText();
        expect(text.replace(/\s+/g, ' ').trim()).toBe(expectedNote.replace(/\s+/g, ' ').trim());
    }

    // ==========================================
    // Manage OCA Resources - Table & Sorting Methods
    // ==========================================

    async verifyResourcesTableHeaders(expectedPrefix: string, expectedGroups: string, expectedActions: string) {
        await expect(this.resourcesTable).toBeVisible({ timeout: 5000 });
        await expect(this.resourcesTableHeaders).toHaveCount(3);

        // Header 0: RESOURCE NAME (N)
        await expect(this.resourceNameHeader).toBeVisible();
        const header0Text = await this.resourceNameHeader.innerText();
        expect(header0Text).toContain(expectedPrefix);
        expect(header0Text).toMatch(/RESOURCE NAME\s*\(\d+\)/i);

        // Header 1: ASSIGNED SERVICE GROUPS
        await expect(this.assignedServiceGroupsHeader).toBeVisible();
        await expect(this.assignedServiceGroupsHeader).toHaveText(new RegExp(expectedGroups, 'i'));

        // Header 2: ACTIONS
        await expect(this.actionsHeader).toBeVisible();
        await expect(this.actionsHeader).toHaveText(new RegExp(expectedActions, 'i'));
    }

    async verifyActionsHeaderTooltip(expectedTooltip: string) {
        await expect(this.actionsInfoIcon).toBeVisible();
        await this.actionsInfoIcon.hover();
        await expect(this.tooltip).toBeVisible({ timeout: 5000 });
        await expect(this.tooltip).toHaveText(expectedTooltip);
    }

    async verifyResourceRowsLayout() {
        await expect(this.resourceRows.first()).toBeVisible({ timeout: 5000 });
        const count = await this.resourceRows.count();
        expect(count).toBeGreaterThan(0);

        // Verify structure of the first row
        const firstRow = this.resourceRows.first();
        const titleCell = firstRow.locator('td').nth(0);
        const groupsCell = firstRow.locator('td').nth(1);
        const actionsCell = firstRow.locator('td').nth(2);

        // Title cell contains publisher name and URL
        const titleText = await titleCell.innerText();
        expect(titleText.length).toBeGreaterThan(0);
        expect(titleText).toContain('http');

        // Groups cell contains edit pencil icon
        const editPencil = groupsCell.locator('svg[data-icon="pen-to-square"], .fa-pen-to-square');
        await expect(editPencil).toBeVisible();

        // Actions cell is present
        await expect(actionsCell).toBeVisible();
    }

    async getResourceNames(): Promise<string[]> {
        await expect(this.resourceRows.first()).toBeVisible({ timeout: 5000 });
        const allFirstCells = await this.resourcesTable.locator('tbody tr td:first-child').allInnerTexts();
        return allFirstCells.map(c => c.split('\n')[0].trim());
    }

    async verifyResourceNameSorting() {
        await expect(this.resourceRows.first()).toBeVisible({ timeout: 5000 });
        const initialNames = await this.getResourceNames();
        expect(initialNames.length).toBeGreaterThan(1);

        // Click 1: First click keeps the list as it is (Ascending order maintained)
        await this.resourceNameSortBtn.click();
        await this.page.waitForTimeout(500);
        await expect(this.resourceNameSortBtn.locator('title')).toHaveText(/Sorting:\s*A-Z/i);
        const click1Names = await this.getResourceNames();
        expect(click1Names).toEqual(initialNames);

        // Click 2: Second click changes order to Descending (Z-A)
        await this.resourceNameSortBtn.click();
        await this.page.waitForTimeout(500);
        await expect(this.resourceNameSortBtn.locator('title')).toHaveText(/Sorting:\s*Z-A/i);
        const click2Names = await this.getResourceNames();
        expect(click2Names.length).toBe(initialNames.length);
        expect(click2Names).not.toEqual(click1Names);

        for (let i = 0; i < click2Names.length - 1; i++) {
            expect(click2Names[i].localeCompare(click2Names[i + 1])).toBeGreaterThanOrEqual(0);
        }
    }

    // ==========================================
    // Manage OCA Resources - Search & Status Filtering Methods
    // ==========================================

    async verifySearchInputAndButton(expectedPlaceholder: string) {
        await expect(this.searchInput).toBeVisible();
        await expect(this.searchInput).toHaveAttribute('placeholder', expectedPlaceholder);
        await expect(this.searchBtn).toBeVisible();
    }

    async searchResources(query: string) {
        await expect(this.searchInput).toBeVisible();
        await this.searchInput.fill(query);
        await expect(this.searchBtn).toBeEnabled();
        await this.searchBtn.click();
        await this.page.waitForTimeout(600);
    }

    async verifyFilteredResources(query: string) {
        await expect(this.resourceRows.first()).toBeVisible({ timeout: 5000 });
        const count = await this.resourceRows.count();
        expect(count).toBeGreaterThan(0);

        const rowTexts = await this.resourcesTable.locator('tbody tr td:first-child').allInnerTexts();
        for (const text of rowTexts) {
            expect(text.toLowerCase()).toContain(query.toLowerCase());
        }
    }

    async clearResourcesSearch() {
        if (await this.searchClearBtn.isVisible().catch(() => false)) {
            await this.searchClearBtn.click();
        } else {
            await this.searchInput.fill('');
            await this.searchInput.press('Enter');
        }
        await this.page.waitForTimeout(600);
    }

    async verifyFullResourceListRestored(minCount: number = 2) {
        await expect(this.resourceRows.first()).toBeVisible({ timeout: 5000 });
        const count = await this.resourceRows.count();
        expect(count).toBeGreaterThanOrEqual(minCount);
        const inputValue = await this.searchInput.inputValue();
        expect(inputValue).toBe('');
    }

    async verifyEmptyResourcesSearchState(expectedText: string) {
        await expect(this.emptyStateContainer).toBeVisible({ timeout: 5000 });
        await expect(this.emptyStateText).toContainText(expectedText);
    }

    async verifyDefaultStatusFilter(expectedLabel: string) {
        await expect(this.statusFilterDropdown).toBeVisible();
        const fullText = await this.statusFilterDropdown.innerText();
        const normalized = fullText.replace(/\s+/g, ' ').trim();
        expect(normalized).toBe(expectedLabel.replace(/\s+/g, ' ').trim());
    }

    async selectStatusFilter(statusOption: string) {
        await expect(this.statusFilterDropdown).toBeVisible();
        await this.statusFilterDropdown.click();
        await this.page.waitForTimeout(300);

        const targetOption = this.statusDropdownMenuItems.filter({ hasText: new RegExp(`^${statusOption}$`, 'i') });
        await expect(targetOption).toBeVisible();
        await targetOption.click();
        await this.page.waitForTimeout(600);
    }

    async verifyStatusFilterEnabled() {
        const fullText = await this.statusFilterDropdown.innerText();
        expect(fullText.replace(/\s+/g, ' ').trim()).toContain('Enabled');

        await expect(this.resourceRows.first()).toBeVisible({ timeout: 5000 });
        const count = await this.resourceRows.count();
        expect(count).toBeGreaterThan(0);

        // Every enabled row has active service group assignments and/or a Disable action button
        for (let i = 0; i < count; i++) {
            const row = this.resourceRows.nth(i);
            const groupsText = (await row.locator('td').nth(1).innerText()).trim();
            const disableBtn = row.locator('td').nth(2).locator('button').filter({ hasText: /Disable/i });
            const hasAssignedGroups = groupsText.length > 0;
            const hasDisableBtn = await disableBtn.isVisible().catch(() => false);
            expect(hasAssignedGroups || hasDisableBtn).toBeTruthy();
        }
    }

    async verifyStatusFilterDisabled() {
        const fullText = await this.statusFilterDropdown.innerText();
        expect(fullText.replace(/\s+/g, ' ').trim()).toContain('Disabled');

        await expect(this.resourceRows.first()).toBeVisible({ timeout: 5000 });
        const count = await this.resourceRows.count();
        expect(count).toBeGreaterThan(0);

        // Every disabled row has remote access disabled (no Disable action button)
        for (let i = 0; i < count; i++) {
            const row = this.resourceRows.nth(i);
            const disableBtn = row.locator('td').nth(2).locator('button').filter({ hasText: /Disable/i });
            await expect(disableBtn).not.toBeVisible();
        }
    }

    async verifyStatusFilterAll(expectedMinCount: number = 2) {
        const fullText = await this.statusFilterDropdown.innerText();
        expect(fullText.replace(/\s+/g, ' ').trim()).toContain('All');

        await expect(this.resourceRows.first()).toBeVisible({ timeout: 5000 });
        const count = await this.resourceRows.count();
        expect(count).toBeGreaterThanOrEqual(expectedMinCount);
    }

    // ==========================================
    // Manage OCA Resources - Assign Service Group Modal Methods
    // ==========================================

    async openAssignGroupModal(rowIndex: number = 0): Promise<string> {
        await expect(this.resourceRows.nth(rowIndex)).toBeVisible({ timeout: 5000 });
        const row = this.resourceRows.nth(rowIndex);
        const resourceName = (await row.locator('td').first().innerText()).split('\n')[0].trim();

        const editPencil = row.locator('svg[data-icon="pen-to-square"], .fa-pen-to-square').first();
        await expect(editPencil).toBeVisible();
        await editPencil.click();

        await expect(this.assignGroupModal).toBeVisible({ timeout: 5000 });
        return resourceName;
    }

    async verifyAssignGroupModalHeader(expectedTitle: string, expectedResourceName: string, expectedPrefix: string) {
        await expect(this.assignGroupModal).toBeVisible();
        await expect(this.assignGroupModalTitle).toHaveText(expectedTitle);
        await expect(this.assignGroupModalResourceLabel).toContainText(expectedPrefix);
        await expect(this.assignGroupModalResourceLabel).toContainText(expectedResourceName);
    }

    async verifyAssignGroupSearchInput(expectedPlaceholder: string) {
        await expect(this.assignGroupSearchInput).toBeVisible();
        await expect(this.assignGroupSearchInput).toHaveAttribute('placeholder', expectedPlaceholder);
        await expect(this.assignGroupSearchBtn).toBeVisible();
    }

    async filterAssignGroups(query: string) {
        await expect(this.assignGroupSearchInput).toBeVisible();
        await this.assignGroupSearchInput.fill(query);
        await expect(this.assignGroupSearchBtn).toBeEnabled();
        await this.assignGroupSearchBtn.click();
        await this.page.waitForTimeout(500);

        await expect(this.assignGroupRows.first()).toBeVisible({ timeout: 5000 });
        const count = await this.assignGroupRows.count();
        expect(count).toBeGreaterThan(0);

        const groupNames = await this.assignGroupRows.locator('.user-list-item-name').allInnerTexts();
        for (const name of groupNames) {
            expect(name.toLowerCase()).toContain(query.toLowerCase());
        }
    }

    async clearAssignGroupFilter() {
        if (await this.assignGroupSearchClearBtn.isVisible().catch(() => false)) {
            await this.assignGroupSearchClearBtn.click();
        } else {
            await this.assignGroupSearchInput.fill('');
            await this.assignGroupSearchInput.press('Enter');
        }
        await this.page.waitForTimeout(500);
        await expect(this.assignGroupRows.first()).toBeVisible({ timeout: 5000 });
    }

    async verifyAssignGroupListStructure() {
        await expect(this.assignGroupRows.first()).toBeVisible({ timeout: 5000 });
        const count = await this.assignGroupRows.count();
        expect(count).toBeGreaterThan(0);

        const sampleCount = Math.min(count, 3);
        for (let i = 0; i < sampleCount; i++) {
            const row = this.assignGroupRows.nth(i);
            await expect(row.locator('input[type="checkbox"]')).toBeVisible();
            await expect(row.locator('.user-list-item-name')).toBeVisible();
            await expect(row.locator('.user-list-item-email span').first()).toBeVisible();
        }
    }

    async toggleServiceGroupCheckbox(groupIndex: number = 0) {
        await expect(this.assignGroupRows.nth(groupIndex)).toBeVisible();
        const checkbox = this.assignGroupRows.nth(groupIndex).locator('input[type="checkbox"]');
        const initialChecked = await checkbox.isChecked();

        // Click checkbox label to toggle
        await this.assignGroupRows.nth(groupIndex).locator('label.user-list-card').click();
        expect(await checkbox.isChecked()).toBe(!initialChecked);

        // Click again to revert staging selection
        await this.assignGroupRows.nth(groupIndex).locator('label.user-list-card').click();
        expect(await checkbox.isChecked()).toBe(initialChecked);
    }

    async verifyDismissModalLeavesAssignmentsUnchanged(rowIndex: number = 0) {
        const row = this.resourceRows.nth(rowIndex);
        const originalGroupsText = (await row.locator('td').nth(1).innerText()).trim();

        const editPencil = row.locator('svg[data-icon="pen-to-square"], .fa-pen-to-square').first();
        await editPencil.click();
        await expect(this.assignGroupModal).toBeVisible({ timeout: 5000 });

        // Toggle a checkbox inside modal
        await this.assignGroupRows.first().locator('label.user-list-card').click();

        // Dismiss via Cancel button
        await expect(this.assignGroupCancelBtn).toBeVisible();
        await this.assignGroupCancelBtn.click();
        await expect(this.assignGroupModal).not.toBeVisible();

        // Verify row assignments remain unchanged
        const currentGroupsText = (await row.locator('td').nth(1).innerText()).trim();
        expect(currentGroupsText).toBe(originalGroupsText);
    }

    async uncheckAssociatedGroupInModal(rowIndex: number = 0) {
        const row = this.resourceRows.nth(rowIndex);
        const editPencil = row.locator('svg[data-icon="pen-to-square"], .fa-pen-to-square').first();
        await editPencil.click();
        await expect(this.assignGroupModal).toBeVisible({ timeout: 5000 });

        // Target the first group row in the modal
        const targetRow = this.assignGroupRows.first();
        const checkbox = targetRow.locator('input[type="checkbox"]');
        const label = targetRow.locator('label.user-list-card');

        // Ensure it is checked first
        if (!(await checkbox.isChecked())) {
            await label.click();
            await expect(checkbox).toBeChecked();
        }

        // Uncheck the associated group
        await label.click();
        await expect(checkbox).not.toBeChecked();

        // Dismiss modal via Cancel to preserve safe state without mutating server
        await this.assignGroupCancelBtn.click();
        await expect(this.assignGroupModal).not.toBeVisible();
    }

    async allocateGroupAndSave(groupName: string, rowIndex: number = 0) {
        const row = this.resourceRows.nth(rowIndex);
        const editPencil = row.locator('svg[data-icon="pen-to-square"], .fa-pen-to-square').first();
        await editPencil.click();
        await expect(this.assignGroupModal).toBeVisible({ timeout: 5000 });

        // Search or locate group
        const groupRow = this.assignGroupRows.filter({ hasText: groupName }).first();
        const checkbox = groupRow.locator('input[type="checkbox"]');
        if (!(await checkbox.isChecked())) {
            await groupRow.locator('label.user-list-card').click();
        }
        await expect(this.assignGroupUpdateBtn).toBeVisible();
        await this.assignGroupUpdateBtn.click();
    }

    // ==========================================
    // Manage OCA Resources - Disable Confirmation Alert Methods
    // ==========================================

    async clickDisableResourceButton(rowIndex: number = 0) {
        // Ensure we target an enabled row
        const row = this.resourceRows.nth(rowIndex);
        const disableBtn = row.locator('button').filter({ hasText: /Disable/i }).first();
        await expect(disableBtn).toBeVisible({ timeout: 5000 });
        await disableBtn.click();
        await expect(this.disableAlertModal).toBeVisible({ timeout: 5000 });
    }

    async verifyDisableConfirmationModal(expectedTitle: string, expectedPrompt: string) {
        await expect(this.disableAlertModal).toBeVisible();
        await expect(this.disableAlertWarningIcon).toBeVisible();
        await expect(this.disableAlertTitle).toHaveText(expectedTitle);
        await expect(this.disableAlertPrompt).toContainText(expectedPrompt);
    }

    async verifyDisableModalButtons(expectedConfirm: string, expectedCancel: string) {
        await expect(this.disableAlertConfirmBtn).toBeVisible();
        await expect(this.disableAlertConfirmBtn).toHaveText(expectedConfirm);
        await expect(this.disableAlertCancelBtn).toBeVisible();
        await expect(this.disableAlertCancelBtn).toHaveText(expectedCancel);
    }

    async dismissDisableModalLeavesRemoteAccessActive(rowIndex: number = 0) {
        await expect(this.disableAlertCancelBtn).toBeVisible();
        await this.disableAlertCancelBtn.click();
        await expect(this.disableAlertModal).not.toBeVisible();

        // Verify resource row still has remote access active (Disable button remains visible)
        const row = this.resourceRows.nth(rowIndex);
        const disableBtn = row.locator('button').filter({ hasText: /Disable/i }).first();
        await expect(disableBtn).toBeVisible();
    }

    async verifyUnallocatedRowShowsOnlyEditIcon(rowIndex: number = 0) {
        await expect(this.resourceRows.first()).toBeVisible({ timeout: 5000 });
        const row = this.resourceRows.nth(rowIndex);
        const groupsCell = row.locator('td').nth(1);
        const actionsCell = row.locator('td').nth(2);

        // Edit pencil icon is visible
        const editPencil = groupsCell.locator('svg[data-icon="pen-to-square"], .fa-pen-to-square');
        await expect(editPencil).toBeVisible();

        // No disable button in actions cell
        const disableBtn = actionsCell.locator('button').filter({ hasText: /Disable/i });
        await expect(disableBtn).not.toBeVisible();
    }

    async verifyDisableButtonOnlyPresentForAssignedResources() {
        await expect(this.resourceRows.first()).toBeVisible({ timeout: 5000 });
        const count = await this.resourceRows.count();
        expect(count).toBeGreaterThan(0);

        for (let i = 0; i < count; i++) {
            const row = this.resourceRows.nth(i);
            const groupsText = (await row.locator('td').nth(1).innerText()).trim();
            const disableBtn = row.locator('td').nth(2).locator('button').filter({ hasText: /Disable/i });
            if (groupsText.length === 0) {
                await expect(disableBtn).not.toBeVisible();
            }
        }
    }

    async verifyAssignGroupModalActionButtons(expectedUpdate: string, expectedCancel: string) {
        await expect(this.assignGroupUpdateBtn).toBeVisible();
        await expect(this.assignGroupUpdateBtn).toBeEnabled();
        await expect(this.assignGroupUpdateBtn).toHaveText(expectedUpdate);

        await expect(this.assignGroupCancelBtn).toBeVisible();
        await expect(this.assignGroupCancelBtn).toBeEnabled();
        await expect(this.assignGroupCancelBtn).toHaveText(expectedCancel);
    }

    async clickYesDisableAndVerifyUpdatingState(expectedUpdatingText: string) {
        await expect(this.disableAlertConfirmBtn).toBeVisible();
        await this.disableAlertConfirmBtn.click();

        // Verify button changes to Updating with spinner loader
        const updatingSpan = this.disableAlertModal.locator('span#loadMore');
        const spinnerLoader = this.disableAlertModal.locator('.spinner-border');
        await expect(updatingSpan).toBeVisible({ timeout: 3000 });
        await expect(updatingSpan).toHaveText(expectedUpdatingText);
        await expect(spinnerLoader).toBeVisible({ timeout: 3000 });

        // Wait for modal to complete updating and close
        await expect(this.disableAlertModal).not.toBeVisible({ timeout: 10000 });
        await this.page.waitForTimeout(1000);
    }

    async verifyResourceDisabledState(rowIndex: number = 0, expectedGroupsText: string) {
        await this.page.waitForTimeout(1500);
        // Query afresh after re-render
        const row = this.resourceRows.nth(rowIndex);
        const disableBtn = row.locator('td').nth(2).locator('button').filter({ hasText: /Disable/i });
        // Disable button is hidden
        await expect(disableBtn).not.toBeVisible({ timeout: 10000 });

        // Assigned service groups list remains as it is
        const currentGroupsText = (await row.locator('td').nth(1).innerText()).trim().replace(/\s+/g, ' ');
        expect(currentGroupsText).toBe(expectedGroupsText.replace(/\s+/g, ' '));
    }

    async reEnableResourceViaEditModal(rowIndex: number = 0) {
        await expect(this.resourceRows.first()).toBeVisible({ timeout: 5000 });
        const row = this.resourceRows.nth(rowIndex);
        const editPencil = row.locator('svg[data-icon="pen-to-square"], .fa-pen-to-square').first();
        await expect(editPencil).toBeVisible();
        await editPencil.click();
        await expect(this.assignGroupModal).toBeVisible({ timeout: 5000 });

        await expect(this.assignGroupUpdateBtn).toBeVisible();
        await this.assignGroupUpdateBtn.click();
        await expect(this.assignGroupModal).not.toBeVisible({ timeout: 10000 });
        await this.page.waitForTimeout(1500);

        // Query afresh after re-render
        const updatedRow = this.resourceRows.nth(rowIndex);
        const disableBtn = updatedRow.locator('td').nth(2).locator('button').filter({ hasText: /Disable/i });
        await expect(disableBtn).toBeVisible({ timeout: 10000 });
    }

    async assignServiceGroupToSource(groupName: string, rowIndex: number = 0) {
        const row = this.resourceRows.nth(rowIndex);
        const editPencil = row.locator('svg[data-icon="pen-to-square"], .fa-pen-to-square').first();
        await editPencil.click();
        await expect(this.assignGroupModal).toBeVisible({ timeout: 5000 });

        // Search for group
        await this.filterAssignGroups(groupName);
        const targetRow = this.assignGroupRows.filter({ hasText: groupName }).first();
        const checkbox = targetRow.locator('input[type="checkbox"]');
        if (!(await checkbox.isChecked())) {
            await targetRow.locator('label.user-list-card').click();
            await expect(checkbox).toBeChecked();
        }

        // Click Update
        await this.assignGroupUpdateBtn.click();
        await expect(this.assignGroupModal).not.toBeVisible({ timeout: 5000 });
        await this.page.waitForTimeout(1000);

        // Verify the group name appears in the row's assigned service groups cell
        const groupsText = (await row.locator('td').nth(1).innerText()).trim();
        expect(groupsText).toContain(groupName);
    }

    // ==========================================
    // Manage OCA Resource Categories Methods
    // ==========================================

    async expandManageOcaCategories() {
        const isCollapsed = await this.manageOcaResourceCategoriesAccordion.getAttribute('class');
        if (isCollapsed && isCollapsed.includes('collapsed')) {
            await this.manageOcaResourceCategoriesAccordion.click();
            await expect(this.categoriesCollapse).toBeVisible({ timeout: 5000 });
            await this.page.waitForTimeout(500);
        }
    }

    async verifyCategoriesHeader(expectedTitle: string, expectedSubtitle: string) {
        await expect(this.manageOcaResourceCategoriesAccordion).toBeVisible();
        const fullText = await this.manageOcaResourceCategoriesAccordion.innerText();
        expect(fullText).toContain(expectedTitle);
        expect(fullText).toContain(expectedSubtitle);
    }

    async verifyCreateCategoryButton(expectedText: string) {
        await expect(this.createCategoryBtn).toBeVisible();
        await expect(this.createCategoryBtn).toHaveText(expectedText);
        await expect(this.createCategoryBtn).toHaveClass(/btn-success/);
        await expect(this.createCategoryBtn.locator('svg[data-icon="plus"]')).toBeVisible();
    }

    async verifyCategoriesSearchInput(expectedPlaceholder: string) {
        await expect(this.categoriesSearchInput).toBeVisible();
        await expect(this.categoriesSearchInput).toHaveAttribute('placeholder', expectedPlaceholder);
        await expect(this.categoriesSearchBtn).toBeVisible();
    }

    async verifyCategoriesTableHeaders(expectedNamePrefix: string, expectedResources: string, expectedActions: string) {
        await expect(this.categoriesTable).toBeVisible();
        await expect(this.categoriesTableHeaders).toHaveCount(3);

        const header0 = await this.categoryNameHeader.innerText();
        expect(header0).toMatch(new RegExp(expectedNamePrefix, 'i'));
        expect(header0).toMatch(/Category Name\s*\(\d+\)/i);

        await expect(this.categoryAssociatedResourcesHeader).toHaveText(new RegExp(expectedResources, 'i'));
        await expect(this.categoryActionsHeader).toHaveText(new RegExp(expectedActions, 'i'));
    }

    async verifyCategoriesEmptyState(expectedText: string) {
        await expect(this.categoriesEmptyStateImg).toBeVisible({ timeout: 5000 });
        await expect(this.categoriesEmptyStateText).toContainText(expectedText);
    }

    // ==========================================
    // Create Category Modal Methods
    // ==========================================

    async openCreateCategoryModal() {
        await expect(this.createCategoryBtn).toBeVisible();
        await this.createCategoryBtn.click();
        await expect(this.categoryCreateModal).toBeVisible({ timeout: 5000 });
        await expect(this.categoryNameInput).toBeVisible({ timeout: 5000 });
        // Wait for skeleton loaders to resolve and actual candidate list to render
        await expect(this.categoryCreateModal.locator('.react-loading-skeleton')).toHaveCount(0, { timeout: 10000 });
        await expect(this.categoryCandidateChecklist.locator('.user-list-item-name').first()).toBeVisible({ timeout: 10000 });
    }

    async verifyCreateCategoryModalFields(expectedTitle: string, expectedNamePlaceholder: string, expectedSearchPlaceholder: string) {
        await expect(this.categoryCreateModalTitle).toHaveText(expectedTitle);
        await expect(this.categoryNameInput).toBeVisible();
        await expect(this.categoryNameInput).toHaveAttribute('placeholder', expectedNamePlaceholder);
        await expect(this.categoryNameLabel).toContainText(expectedNamePlaceholder);

        await expect(this.categoryCandidateSearchInput).toBeVisible();
        await expect(this.categoryCandidateSearchInput).toHaveAttribute('placeholder', expectedSearchPlaceholder);
        await expect(this.categoryCandidateSearchBtn).toBeVisible();
    }

    async verifyCandidateChecklistAndSelectionCounter(expectedPrefix: string, initialCount: number = 0) {
        await expect(this.categoryCandidateChecklist.first()).toBeVisible({ timeout: 5000 });
        const count = await this.categoryCandidateChecklist.count();
        expect(count).toBeGreaterThan(0);

        const counterText = await this.categorySelectionCounter.innerText();
        expect(counterText.replace(/\s+/g, ' ').trim()).toBe(`${expectedPrefix} ${initialCount}`);
    }

    async toggleCandidateResource(index: number = 0) {
        const candidateRow = this.categoryCandidateChecklist.nth(index);
        const checkbox = candidateRow.locator('input[type="checkbox"]');
        const initialChecked = await checkbox.isChecked();

        // Dispatch click directly on checkbox to avoid double-toggle and sticky thead overlap
        await checkbox.dispatchEvent('click');
        await expect(checkbox).toBeChecked();

        // Verify counter changed
        const counterText = await this.categorySelectionCounter.innerText();
        expect(counterText).toContain('1');

        // Click again to unselect
        await checkbox.dispatchEvent('click');
        await expect(checkbox).not.toBeChecked();

        const revertedText = await this.categorySelectionCounter.innerText();
        expect(revertedText).toContain('0');
    }

    async verifyCreateButtonDisabledWhenFieldsIncomplete(categoryName: string) {
        const firstRow = this.categoryCandidateChecklist.first();
        const firstCheckbox = firstRow.locator('input[type="checkbox"]');

        // Initially when input is empty and 0 selected
        await expect(this.categoryCreateSubmitBtn).toBeDisabled();

        // When name is filled but 0 selected
        await this.categoryNameInput.fill(categoryName);
        await expect(this.categoryCreateSubmitBtn).toBeDisabled();

        // When name is cleared and 1 resource is checked
        await this.categoryNameInput.fill('');
        await firstCheckbox.dispatchEvent('click');
        await expect(firstCheckbox).toBeChecked();
        await expect(this.categoryCreateSubmitBtn).toBeDisabled();

        // When both name is filled and 1 resource is checked -> enabled
        await this.categoryNameInput.fill(categoryName);
        await expect(this.categoryCreateSubmitBtn).toBeEnabled();

        // Revert candidate checkbox
        await firstCheckbox.dispatchEvent('click');
        await expect(firstCheckbox).not.toBeChecked();
        await this.categoryNameInput.fill('');
    }

    async verifyCategoryNameMaxLength(expectedMaxLength: string) {
        await expect(this.categoryNameInput).toHaveAttribute('maxlength', expectedMaxLength);
    }

    async verifyCategoryNameValidationError(input: string, expectedError: string, modalType: 'create' | 'edit' = 'create') {
        const nameInput = modalType === 'create' ? this.categoryNameInput : this.categoryEditNameInput;
        const errLocator = modalType === 'create' ? this.categoryNameError : this.categoryEditDuplicateError;
        const submitBtn = modalType === 'create' ? this.categoryCreateSubmitBtn : this.categoryEditSubmitBtn;
        const modalTitle = modalType === 'create' ? this.categoryCreateModalTitle : this.categoryEditModalTitle;

        if (input === '') {
            await nameInput.focus();
            await nameInput.blur();
            await modalTitle.click();
        } else {
            await nameInput.fill(input);
            await nameInput.blur();
            await modalTitle.click();
        }

        await expect(errLocator).toBeVisible({ timeout: 5000 });
        await expect(errLocator).toHaveText(expectedError);
        await expect(submitBtn).toBeDisabled();
    }

    async verifyDuplicateCategoryNameError(duplicateName: string, expectedError: string) {
        await this.categoryNameInput.fill(duplicateName);
        // Select 1 candidate resource
        const firstRow = this.categoryCandidateChecklist.first();
        const firstCb = firstRow.locator('input[type="checkbox"]');
        if (!(await firstCb.isChecked())) {
            await firstCb.dispatchEvent('click');
            await expect(firstCb).toBeChecked();
        }
        await expect(this.categoryCreateSubmitBtn).toBeEnabled();
        await this.categoryCreateSubmitBtn.click();

        await expect(this.categoryDuplicateError).toBeVisible({ timeout: 5000 });
        await expect(this.categoryDuplicateError).toHaveText(expectedError);
    }

    async dismissCreateCategoryModalViaCancel() {
        await expect(this.categoryCreateCancelBtn).toBeVisible();
        await this.categoryCreateCancelBtn.click();
        await this.page.waitForTimeout(500);
        if (await this.categoryCreateModal.isVisible().catch(() => false)) {
            await this.categoryCreateCloseBtn.click();
        }
        await expect(this.categoryCreateModal).not.toBeVisible({ timeout: 5000 });
    }

    async dismissCreateCategoryModalViaClose() {
        await expect(this.categoryCreateCloseBtn).toBeVisible();
        await this.categoryCreateCloseBtn.click();
        await expect(this.categoryCreateModal).not.toBeVisible({ timeout: 5000 });
    }

    async createCategory(categoryName: string, resourceIndices: number[] = [0]) {
        await this.openCreateCategoryModal();
        await this.categoryNameInput.fill(categoryName);

        for (const idx of resourceIndices) {
            const row = this.categoryCandidateChecklist.nth(idx);
            const cb = row.locator('input[type="checkbox"]');
            if (!(await cb.isChecked())) {
                await cb.dispatchEvent('click');
                await expect(cb).toBeChecked();
            }
        }

        await expect(this.categoryCreateSubmitBtn).toBeEnabled();
        await this.categoryCreateSubmitBtn.click();
        await expect(this.categoryCreateModal).not.toBeVisible({ timeout: 10000 });
        await this.page.waitForTimeout(1500);
    }

    async verifyCategoryCreatedInTable(categoryName: string, expectedResourceCount: number) {
        await expect(this.categoriesRows.first()).toBeVisible({ timeout: 5000 });
        const targetRow = this.categoriesRows.filter({ hasText: categoryName }).first();
        await expect(targetRow).toBeVisible();

        const resourcesText = (await targetRow.locator('td').nth(1).innerText()).trim();
        expect(resourcesText).toBe(String(expectedResourceCount));

        // Check header count increased
        const headerText = await this.categoryNameHeader.innerText();
        expect(headerText).not.toContain('(0)');
    }

    // ==========================================
    // Edit Category Modal Methods
    // ==========================================

    async openEditCategoryModal(categoryName: string) {
        const targetRow = this.categoriesRows.filter({ hasText: categoryName }).first();
        const editBtn = targetRow.locator('a[title="Edit category"], svg[data-icon="pen-to-square"]').first();
        await expect(editBtn).toBeVisible({ timeout: 5000 });
        await editBtn.click();
        await expect(this.categoryEditModal).toBeVisible({ timeout: 5000 });
        await expect(this.categoryEditNameInput).toBeVisible({ timeout: 5000 });
        // Wait for skeleton loaders to resolve and actual candidate list to render
        await expect(this.categoryEditModal.locator('.react-loading-skeleton')).toHaveCount(0, { timeout: 10000 });
        await expect(this.categoryEditCandidateChecklist.locator('.user-list-item-name').first()).toBeVisible({ timeout: 10000 });
    }

    async verifyEditCategoryModalPrefill(expectedName: string, minResourcesSelected: number = 1) {
        await expect(this.categoryEditModalTitle).toBeVisible();
        await expect(this.categoryEditNameInput).toHaveValue(expectedName);
        const counterText = await this.categoryEditSelectionCounter.innerText();
        expect(counterText).toMatch(/Selected:\s*\d+/);
        const selectedCount = parseInt(counterText.replace(/\D/g, ''), 10);
        expect(selectedCount).toBeGreaterThanOrEqual(minResourcesSelected);
    }

    async verifyDismissEditModalDiscardsChanges(currentName: string, unsavedName: string) {
        await this.openEditCategoryModal(currentName);
        await this.categoryEditNameInput.fill(unsavedName);
        await this.dismissEditCategoryModalViaCancel();
        // Verify currentName still exists and unsavedName is not present
        await expect(this.categoriesRows.filter({ hasText: currentName }).first()).toBeVisible();
        await expect(this.categoriesRows.filter({ hasText: unsavedName })).toHaveCount(0);
    }

    async filterCandidateResourcesInModal(query: string, modalType: 'create' | 'edit' = 'edit') {
        const searchInput = modalType === 'create' ? this.categoryCandidateSearchInput : this.categoryEditCandidateSearchInput;
        const searchBtn = modalType === 'create' ? this.categoryCandidateSearchBtn : this.categoryEditCandidateSearchBtn;
        const checklist = modalType === 'create' ? this.categoryCandidateChecklist : this.categoryEditCandidateChecklist;

        await searchInput.fill(query);
        await searchBtn.click();
        await this.page.waitForTimeout(500);

        await expect(checklist.first()).toBeVisible({ timeout: 5000 });
        const count = await checklist.count();
        expect(count).toBeGreaterThan(0);

        const names = await checklist.locator('.user-list-item-name').allInnerTexts();
        for (const name of names) {
            expect(name.toLowerCase()).toContain(query.toLowerCase());
        }
    }

    async verifyEditCategoryDuplicateError(duplicateName: string, expectedError: string) {
        await this.categoryEditNameInput.fill(duplicateName);
        await this.categoryEditSubmitBtn.click();
        await expect(this.categoryEditDuplicateError).toBeVisible({ timeout: 5000 });
        await expect(this.categoryEditDuplicateError).toHaveText(expectedError);
    }

    async dismissEditCategoryModalViaCancel() {
        await expect(this.categoryEditCancelBtn).toBeVisible();
        await this.categoryEditCancelBtn.click();
        await this.page.waitForTimeout(500);
        if (await this.categoryEditModal.isVisible().catch(() => false)) {
            await this.categoryEditCloseBtn.click();
        }
        await expect(this.categoryEditModal).not.toBeVisible({ timeout: 5000 });
    }

    async updateCategory(currentName: string, newName: string) {
        await this.openEditCategoryModal(currentName);
        await this.categoryEditNameInput.fill(newName);
        await this.categoryEditSubmitBtn.click();
        await expect(this.categoryEditModal).not.toBeVisible({ timeout: 10000 });
        await this.page.waitForTimeout(1500);

        // Verify updated in table
        const targetRow = this.categoriesRows.filter({ hasText: newName }).first();
        await expect(targetRow).toBeVisible();
    }

    // ==========================================
    // Categories Search Methods
    // ==========================================

    async filterCategoriesTable(query: string) {
        await expect(this.categoriesSearchInput).toBeVisible();
        await this.categoriesSearchInput.fill(query);
        await this.categoriesSearchBtn.click();
        await this.page.waitForTimeout(500);

        await expect(this.categoriesRows.first()).toBeVisible({ timeout: 5000 });
        const rowNames = await this.categoriesRows.locator('td:first-child').allInnerTexts();
        for (const name of rowNames) {
            expect(name.toLowerCase()).toContain(query.toLowerCase());
        }
    }

    async clearCategoriesTableSearch() {
        if (await this.categoriesSearchClearBtn.isVisible().catch(() => false)) {
            await this.categoriesSearchClearBtn.click();
        } else {
            await this.categoriesSearchInput.fill('');
            await this.categoriesSearchInput.press('Enter');
        }
        await this.page.waitForTimeout(500);
    }

    // ==========================================
    // Delete Category Modal Methods
    // ==========================================

    async openDeleteCategoryModal(categoryName: string) {
        const targetRow = this.categoriesRows.filter({ hasText: categoryName }).first();
        const deleteBtn = targetRow.locator('a[title="Delete category"], svg[data-icon="trash-can"]').first();
        await expect(deleteBtn).toBeVisible({ timeout: 5000 });
        await deleteBtn.click();
        await expect(this.categoryDeleteModal).toBeVisible({ timeout: 5000 });
    }

    async verifyDeleteCategoryModalPrompt(expectedTitle: string, expectedPrompt: string, expectedConfirm: string, expectedCancel: string) {
        await expect(this.categoryDeleteModalTitle).toHaveText(expectedTitle);
        await expect(this.categoryDeleteModalPrompt).toContainText(expectedPrompt);
        await expect(this.categoryDeleteConfirmBtn).toHaveText(expectedConfirm);
        await expect(this.categoryDeleteCancelBtn).toHaveText(expectedCancel);
    }

    async dismissDeleteCategoryModalViaCancel() {
        await expect(this.categoryDeleteCancelBtn).toBeVisible();
        await this.categoryDeleteCancelBtn.click();
        await expect(this.categoryDeleteModal).not.toBeVisible({ timeout: 5000 });
    }

    async verifyDismissDeleteModalRetainsCategory(categoryName: string) {
        await this.openDeleteCategoryModal(categoryName);
        await this.dismissDeleteCategoryModalViaCancel();
        // Verify category still exists in table
        const targetRow = this.categoriesRows.filter({ hasText: categoryName }).first();
        await expect(targetRow).toBeVisible();
    }

    async confirmDeleteCategory(categoryName: string) {
        await this.openDeleteCategoryModal(categoryName);
        await expect(this.categoryDeleteConfirmBtn).toBeVisible();
        await this.categoryDeleteConfirmBtn.click();
        await expect(this.categoryDeleteModal).not.toBeVisible({ timeout: 10000 });
        await this.page.waitForTimeout(1500);

        // Verify removed from table
        const remainingRows = this.categoriesRows.filter({ hasText: categoryName });
        await expect(remainingRows).toHaveCount(0);
    }

    async cleanupAllTestCategories() {
        const count = await this.categoriesRows.count();
        if (count > 0 && !(await this.categoriesEmptyStateImg.isVisible().catch(() => false))) {
            const deleteButtons = await this.categoriesRows.locator('a[title="Delete category"]').all();
            for (const btn of deleteButtons) {
                if (await btn.isVisible().catch(() => false)) {
                    await btn.click();
                    await expect(this.categoryDeleteModal).toBeVisible({ timeout: 5000 });
                    await this.categoryDeleteConfirmBtn.click();
                    await expect(this.categoryDeleteModal).not.toBeVisible({ timeout: 10000 });
                    await this.page.waitForTimeout(1000);
                }
            }
        }
    }
}
