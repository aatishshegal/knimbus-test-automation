import { Page, Locator, expect } from '@playwright/test';
import { AdminBasePage } from '../AdminBasePage';

export class UserProfileSettingsPage extends AdminBasePage {
    // Header & Layout
    readonly breadcrumb: Locator;
    readonly pageTitle: Locator;
    readonly instructionContainer: Locator;
    readonly instructionParagraphs: Locator;

    // Table & Columns
    readonly fieldsTable: Locator;
    readonly tableHeaders: Locator;
    readonly tableRows: Locator;

    // Info Icons & Tooltips
    readonly editableHeaderInfoBtn: Locator;
    readonly idNumberInfoBtn: Locator;
    readonly activeTooltip: Locator;

    // Action Controls
    readonly saveBtn: Locator;

    // SweetAlert Feedback
    readonly swalPopup: Locator;
    readonly swalToast: Locator;
    readonly swalTitle: Locator;
    readonly swalConfirmBtn: Locator;

    constructor(page: Page) {
        super(page);

        // Header & Layout
        this.breadcrumb = page.locator('div, nav, p').filter({ hasText: /^Utilities\s*>\s*User Management$/i }).first();
        this.pageTitle = page.locator('h1, h2, h3, h4, .page-title, div').filter({ hasText: /^User Profile Settings$/ }).first();
        this.instructionContainer = page.locator('div').filter({ hasText: /Manage which profile fields are required and editable/i }).filter({ hasText: /Turn Mandatory ON/i }).first();
        this.instructionParagraphs = page.locator('p, div').filter({ hasText: /Turn Mandatory ON to require users to complete the field/i });

        // Table & Columns
        this.fieldsTable = page.locator('table').first();
        this.tableHeaders = this.fieldsTable.locator('thead th');
        this.tableRows = this.fieldsTable.locator('tbody tr');

        // Info Icons & Tooltips
        this.editableHeaderInfoBtn = this.fieldsTable.locator('thead th').nth(2).locator('[role="button"]');
        this.idNumberInfoBtn = page.locator('.id-overlay-info [role="button"]');
        this.activeTooltip = page.locator('.tooltip, [role="tooltip"], .popover').first();

        // Action Controls
        this.saveBtn = page.getByRole('button', { name: 'Save changes', exact: true });

        // SweetAlert Feedback
        this.swalPopup = page.locator('.swal2-popup');
        this.swalToast = page.locator('.swal2-toast');
        this.swalTitle = page.locator('.swal2-title');
        this.swalConfirmBtn = page.locator('.swal2-confirm');
    }

    /**
     * Navigates directly to the User Profile Settings page if not already active.
     */
    async navigate() {
        await this.navigateIfNotCurrent('/userManagement/userProfileSettings');
        await this.page.waitForLoadState('networkidle');
        await this.fieldsTable.waitFor({ state: 'visible', timeout: 15000 });
    }

    /**
     * Resolves the table row locator for a given field display name.
     */
    getFieldRow(fieldName: string): Locator {
        return this.tableRows.filter({
            has: this.page.locator('label', { hasText: new RegExp(`^${fieldName}$`, 'i') })
        }).first();
    }

    /**
     * Returns the Mandatory switch input checkbox for a specific field.
     */
    getMandatorySwitch(fieldName: string): Locator {
        return this.getFieldRow(fieldName).locator('td').nth(1).locator('input[type="checkbox"]');
    }

    /**
     * Returns the Editable switch input checkbox for a specific field.
     */
    getEditableSwitch(fieldName: string): Locator {
        return this.getFieldRow(fieldName).locator('td').nth(2).locator('input[type="checkbox"]');
    }

    /**
     * Returns the label text (ON / OFF) next to the Mandatory switch.
     */
    async getMandatoryLabel(fieldName: string): Promise<string> {
        return (await this.getFieldRow(fieldName).locator('td').nth(1).locator('label').innerText()).trim();
    }

    /**
     * Returns the label text (ON / OFF) next to the Editable switch.
     */
    async getEditableLabel(fieldName: string): Promise<string> {
        return (await this.getFieldRow(fieldName).locator('td').nth(2).locator('label').innerText()).trim();
    }

    /**
     * Checks if Mandatory switch is checked.
     */
    async isMandatoryChecked(fieldName: string): Promise<boolean> {
        return await this.getMandatorySwitch(fieldName).isChecked();
    }

    /**
     * Checks if Editable switch is checked.
     */
    async isEditableChecked(fieldName: string): Promise<boolean> {
        return await this.getEditableSwitch(fieldName).isChecked();
    }

    /**
     * Checks if Mandatory switch is disabled.
     */
    async isMandatoryDisabled(fieldName: string): Promise<boolean> {
        return await this.getMandatorySwitch(fieldName).isDisabled();
    }

    /**
     * Checks if Editable switch is disabled.
     */
    async isEditableDisabled(fieldName: string): Promise<boolean> {
        return await this.getEditableSwitch(fieldName).isDisabled();
    }

    /**
     * Checks if a field has an Editable switch rendered in column 3.
     */
    async hasEditableSwitch(fieldName: string): Promise<boolean> {
        return (await this.getEditableSwitch(fieldName).count()) > 0;
    }

    /**
     * Checks if the green circle-check icon is visible in the demo preview input for a field.
     */
    async hasMandatoryCheckmark(fieldName: string): Promise<boolean> {
        const checkIcon = this.getFieldRow(fieldName).locator('.fa-circle-check.mandatory-checked');
        return (await checkIcon.count()) > 0 && await checkIcon.isVisible();
    }

    /**
     * Toggles the Mandatory switch for a given field.
     */
    async toggleMandatory(fieldName: string) {
        const switchInput = this.getMandatorySwitch(fieldName);
        await switchInput.click();
        await this.page.waitForTimeout(300);
    }

    /**
     * Toggles the Editable switch for a given field.
     */
    async toggleEditable(fieldName: string) {
        const switchInput = this.getEditableSwitch(fieldName);
        await switchInput.click();
        await this.page.waitForTimeout(300);
    }

    /**
     * Clicks "Save changes" and waits for network response.
     */
    async saveChanges() {
        const savePromise = this.page.waitForResponse(
            res => res.url().includes('/ws/updateLibraryCustomFields') && res.request().method() === 'POST',
            { timeout: 15000 }
        );
        await this.saveBtn.click();
        await savePromise;
        await this.page.waitForTimeout(500);
    }

    /**
     * Hovers over the Editable header info icon to trigger the tooltip.
     */
    async hoverEditableHeaderInfo() {
        await this.editableHeaderInfoBtn.hover();
        await this.page.waitForTimeout(400);
    }

    /**
     * Hovers over the ID Number info icon to trigger the tooltip.
     */
    async hoverIdNumberInfo() {
        await this.idNumberInfoBtn.hover();
        await this.page.waitForTimeout(400);
    }

    /**
     * Returns the text of the currently visible tooltip.
     */
    async getTooltipText(): Promise<string> {
        await this.activeTooltip.waitFor({ state: 'visible', timeout: 5000 });
        return (await this.activeTooltip.innerText()).trim();
    }

    /**
     * Helper to verify that all guidance and instruction notes are displayed on the page.
     */
    async verifyGuidanceInstructions(expectedInstructions: string[]) {
        for (const instruction of expectedInstructions) {
            await expect(this.page.locator('body')).toContainText(instruction);
        }
    }

    /**
     * Helper to verify that all 23 expected fields are present in the table.
     */
    async verifyAllFieldsPresent(expectedFields: string[]) {
        for (const field of expectedFields) {
            const row = this.getFieldRow(field);
            await expect(row).toBeVisible();
        }
    }

    /**
     * Helper to verify default states for all standard optional fields.
     */
    async verifyDefaultFieldStates(optionalFields: string[]) {
        for (const field of optionalFields) {
            const mandatorySwitch = this.getMandatorySwitch(field);
            const editableSwitch = this.getEditableSwitch(field);
            await expect(mandatorySwitch).not.toBeChecked();
            await expect(mandatorySwitch).toBeEnabled();
            await expect(editableSwitch).toBeChecked();
            await expect(editableSwitch).toBeEnabled();
        }
    }

    /**
     * Helper to verify that all other fields (excluding target and special fields) have their Mandatory switch in the expected state.
     */
    async verifyOtherFieldsMandatoryState(targetField: string, expectedChecked: boolean, allFields: string[]) {
        for (const field of allFields) {
            if (field === targetField || field === 'Full Name') continue;
            const switchEl = this.getMandatorySwitch(field);
            if (expectedChecked) {
                await expect(switchEl).toBeChecked();
            } else {
                await expect(switchEl).not.toBeChecked();
            }
        }
    }

    /**
     * Helper to verify that all other fields (excluding target and special fields) have their Editable switch in the expected state.
     */
    async verifyOtherFieldsEditableState(targetField: string, expectedChecked: boolean, allFields: string[]) {
        for (const field of allFields) {
            if (field === targetField || field === 'ID Document') continue;
            const switchEl = this.getEditableSwitch(field);
            if (expectedChecked) {
                await expect(switchEl).toBeChecked();
            } else {
                await expect(switchEl).not.toBeChecked();
            }
        }
    }

    /**
     * Bulk toggles the Mandatory switch for all provided fields to target state ('ON' or 'OFF').
     */
    async toggleAllFieldsMandatory(fields: string[], targetState: 'ON' | 'OFF') {
        const wantChecked = targetState === 'ON';
        for (const field of fields) {
            if (field === 'Full Name') continue;
            const switchEl = this.getMandatorySwitch(field);
            const isChecked = await switchEl.isChecked();
            if (isChecked !== wantChecked) {
                await switchEl.scrollIntoViewIfNeeded();
                await switchEl.click();
            }
        }
    }

    /**
     * Bulk verifies that all provided fields have their Mandatory switch in expected state.
     */
    async verifyAllFieldsMandatoryState(fields: string[], expectedChecked: boolean) {
        for (const field of fields) {
            if (field === 'Full Name') continue;
            const switchEl = this.getMandatorySwitch(field);
            if (expectedChecked) {
                await expect(switchEl).toBeChecked();
            } else {
                await expect(switchEl).not.toBeChecked();
            }
        }
    }

    /**
     * Bulk toggles the Editable switch for all provided fields to target state ('ON' or 'OFF').
     */
    async toggleAllFieldsEditable(fields: string[], targetState: 'ON' | 'OFF') {
        const wantChecked = targetState === 'ON';
        for (const field of fields) {
            if (field === 'ID Document') continue;
            const switchEl = this.getEditableSwitch(field);
            const isChecked = await switchEl.isChecked();
            if (isChecked !== wantChecked) {
                await switchEl.scrollIntoViewIfNeeded();
                await switchEl.click();
            }
        }
    }

    /**
     * Bulk verifies that all provided fields have their Editable switch in expected state.
     */
    async verifyAllFieldsEditableState(fields: string[], expectedChecked: boolean) {
        for (const field of fields) {
            if (field === 'ID Document') continue;
            const switchEl = this.getEditableSwitch(field);
            if (expectedChecked) {
                await expect(switchEl).toBeChecked();
            } else {
                await expect(switchEl).not.toBeChecked();
            }
        }
    }

    /**
     * Randomly picks a subset of 4 to 5 fields from a pool of eligible field names.
     */
    getRandomFields(pool: string[], minCount: number = 4, maxCount: number = 5): string[] {
        const count = Math.floor(Math.random() * (maxCount - minCount + 1)) + minCount;
        const shuffled = [...pool].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }

    /**
     * Toggles Mandatory switches for a specified array of fields to target state ('ON' | 'OFF').
     */
    async toggleMultipleMandatory(fields: string[], targetState: 'ON' | 'OFF') {
        const wantChecked = targetState === 'ON';
        for (const field of fields) {
            const switchEl = this.getMandatorySwitch(field);
            const isChecked = await switchEl.isChecked();
            if (isChecked !== wantChecked) {
                await switchEl.scrollIntoViewIfNeeded();
                await switchEl.click();
                await this.page.waitForTimeout(200);
            }
        }
    }

    /**
     * Verifies that the designated fields are rendered as mandatory (with an asterisk '*') on the Portal Mandatory Details form.
     */
    async verifyFieldsMandatoryOnPortal(portalPage: Page, fields: string[]) {
        for (const field of fields) {
            const prefix = field.split('/')[0].trim();
            // In Knimbus portal, all mandatory fields are rendered inside containers with class 'required' (which styles the red mandatory asterisk)
            const requiredField = portalPage.locator('.required').filter({
                hasText: new RegExp(prefix, 'i')
            }).first();
            await expect(requiredField).toBeVisible({ timeout: 10000 });
        }
    }

    /**
     * Verifies that a field remains enabled/editable for Tenant Admin on the Add Single User form.
     */
    async verifyAdminCanEditField(field: string) {
        await this.sidebar.navigateToAddSingleUser();
        const fieldInput = this.page.locator(`#${field.toLowerCase()}`);
        await expect(fieldInput).toBeVisible({ timeout: 10000 });
        await expect(fieldInput).toBeEnabled();
    }

    /**
     * Navigates to user profile on the portal, clicks Edit, and verifies whether a target field is enabled or disabled.
     */
    async verifyPortalFieldEditableState(portalPage: Page, profileUrl: string, targetSelector: string, shouldBeEnabled: boolean) {
        await portalPage.goto(profileUrl, { waitUntil: 'domcontentloaded' });
        const editBtn = portalPage.locator('.edit-btn');
        await expect(editBtn).toBeVisible({ timeout: 15000 });
        await editBtn.click();
        await portalPage.waitForTimeout(500);

        const targetEl = portalPage.locator(targetSelector);
        if (shouldBeEnabled) {
            await expect(targetEl).toBeEnabled();
        } else {
            await expect(targetEl).toBeDisabled();
        }
    }
}



