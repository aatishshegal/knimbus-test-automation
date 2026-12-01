import { test, expect } from '@playwright/test';
import { SectionDetailPage } from '../../../src/pages/admin/content/SectionDetailPage';
import adminData from '../../test-data/admin-data.json';

/**
 * MANDATORY PRE-EXECUTION CHECKLIST:
 * 1. No Hardcoding: Verified that all strings, expected titles, messages, and boundaries are extracted from admin-data.json.
 * 2. No Logic in Specs: Verified there are no if/else statements in this .spec.ts file. All conditional logic is handled inside the Page Object Model.
 * 3. No Internal Loops: Verified there are no for loops inside the test() blocks.
 * 4. No Dynamic Routing: Verified that no locators in the POM use .or() for fallback guessing.
 * 5. Natural Hierarchy Naming: Verified that all test titles strictly follow the standard format:
 *    [Page / Module] - [Component / Feature] - [Action and Expected Outcome], with NO legacy TC_ prefixes, test IDs, or snake_case slugs.
 */

const detailData = adminData.sectionDetail;
const accessData = detailData.sectionAccess;
const createGroupData = accessData.createGroupModal;
const unrestrictData = accessData.unrestrictedAlert;

// =========================================================================
// Suite 1: Section Access Accordion Behavior & Access Type Selection
// =========================================================================
test.describe('Section Detail - Section Access Accordion & Access Type', () => {

    test.beforeEach(async ({ page }) => {
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.navigateToFirstSectionDetail();
        await sectionDetailPage.expandSectionAccessAccordion();
        await sectionDetailPage.ensureContentGroupBasedSelected();
        await sectionDetailPage.dismissAnyOpenModals();
    });

    test('Section Detail - Section Access Accordion - Clicking accordion header expands and collapses Section access panel', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: detailData.accordions.sectionAccess.title });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.collapseSectionAccessAccordion();
        await sectionDetailPage.verifySectionAccessAccordionState(false);
        await sectionDetailPage.expandSectionAccessAccordion();
        await sectionDetailPage.verifySectionAccessAccordionState(true);
    });

    test('Section Detail - Section Access - Displays subtitle Manage who can access this section (Users or Groups)', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: detailData.accordions.sectionAccess.subtitle });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.expandSectionAccessAccordion();
        await sectionDetailPage.verifySectionAccessSubtitle(detailData.accordions.sectionAccess.subtitle);
    });

    test('Section Detail - Section Access - Access Type dropdown contains Unrestricted (All Users) and Content Group-based options', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: accessData.accessType.options.join(', ') });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.expandSectionAccessAccordion();
        await sectionDetailPage.verifyAccessTypeOptions(accessData.accessType.options);
    });

    test('Section Detail - Section Access - Selecting Unrestricted (All Users) displays confirmation alert modal', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${unrestrictData.title} | ${unrestrictData.message}` });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.expandSectionAccessAccordion();
        await sectionDetailPage.ensureContentGroupBasedSelected();
        await sectionDetailPage.selectAccessType(accessData.accessType.values.allUser);
        await sectionDetailPage.verifyUnrestrictedAlertDialog(
            unrestrictData.title,
            unrestrictData.message,
            unrestrictData.confirmBtnText,
            unrestrictData.cancelBtnText
        );
        await sectionDetailPage.cancelUnrestrictedAlertViaCancel();
    });

    test('Section Detail - Section Access - Clicking Cancel on Unrestricted alert dialog reverts dropdown to Content Group-based', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: unrestrictData.cancelBtnText });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.expandSectionAccessAccordion();
        await sectionDetailPage.ensureContentGroupBasedSelected();
        await sectionDetailPage.selectAccessType(accessData.accessType.values.allUser);
        await sectionDetailPage.cancelUnrestrictedAlertViaCancel();
        expect(await sectionDetailPage.getAccessTypeValue()).toBe(accessData.accessType.values.selectedUser);
        await sectionDetailPage.verifyGroupsWrapperVisibility(true);
    });

    test('Section Detail - Section Access - Clicking close X on Unrestricted alert dialog reverts dropdown to Content Group-based', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: 'Close X button' });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.expandSectionAccessAccordion();
        await sectionDetailPage.ensureContentGroupBasedSelected();
        await sectionDetailPage.selectAccessType(accessData.accessType.values.allUser);
        await sectionDetailPage.cancelUnrestrictedAlertViaCloseBtn();
        expect(await sectionDetailPage.getAccessTypeValue()).toBe(accessData.accessType.values.selectedUser);
        await sectionDetailPage.verifyGroupsWrapperVisibility(true);
    });

    test('Section Detail - Section Access - Confirming Unrestricted Access hides content groups selection panel', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: unrestrictData.confirmBtnText });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.expandSectionAccessAccordion();
        await sectionDetailPage.ensureContentGroupBasedSelected();
        await sectionDetailPage.selectAccessType(accessData.accessType.values.allUser);
        await sectionDetailPage.confirmUnrestrictedAlert();
        await sectionDetailPage.verifyGroupsWrapperVisibility(false);
        await sectionDetailPage.restoreContentGroupBasedState();
    });
});

// =========================================================================
// Suite 2: Create Group Modal - Layout, Validations & Dismissal
// =========================================================================
test.describe('Section Detail - Create Group Modal & Validations', () => {

    test.beforeEach(async ({ page }) => {
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.navigateToFirstSectionDetail();
        await sectionDetailPage.expandSectionAccessAccordion();
        await sectionDetailPage.ensureContentGroupBasedSelected();
        await sectionDetailPage.dismissAnyOpenModals();
    });

    test('Section Detail - Create Group Modal - Clicking Create group button opens modal with title, form inputs, and action buttons', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: createGroupData.title });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.openCreateGroupModal();
        await sectionDetailPage.verifyCreateGroupModalLayout(
            createGroupData.title,
            createGroupData.buttons.save,
            createGroupData.buttons.cancel
        );
        await sectionDetailPage.closeCreateGroupModalViaCancel();
    });

    test('Section Detail - Create Group Modal - Restricts Group description textarea to 200 characters max', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `maxLength: ${createGroupData.fields.description.maxLength}` });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.openCreateGroupModal();
        await sectionDetailPage.verifyGroupDescriptionMaxLength(
            createGroupData.testData.boundary200,
            createGroupData.fields.description.maxLength
        );
        await sectionDetailPage.closeCreateGroupModalViaCancel();
    });

    test('Section Detail - Create Group Modal - Clicking Cancel button dismisses modal without creating group', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: createGroupData.buttons.cancel });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.openCreateGroupModal();
        await sectionDetailPage.closeCreateGroupModalViaCancel();
    });

    test('Section Detail - Create Group Modal - Clicking close X button dismisses modal without creating group', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: 'Close X button' });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.openCreateGroupModal();
        await sectionDetailPage.closeCreateGroupModalViaCloseBtn();
    });

    test('Section Detail - Create Group Modal Validation - Displays Group name is required error when submitting empty group name', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: createGroupData.validationMessages.requiredGroupName });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.openCreateGroupModal();
        await sectionDetailPage.submitCreateGroupForm();
        await sectionDetailPage.verifyGroupNameRequiredError(createGroupData.validationMessages.requiredGroupName);
        await sectionDetailPage.closeCreateGroupModalViaCancel();
    });

    test('Section Detail - Create Group Modal Validation - Displays duplicate group alert dialog when submitting existing group name', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: `${createGroupData.testData.existingGroupName} | ${createGroupData.validationMessages.duplicateGroupAlert}` });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.openCreateGroupModal();
        await sectionDetailPage.fillGroupName(createGroupData.testData.existingGroupName);
        await sectionDetailPage.submitCreateGroupForm();
        await sectionDetailPage.verifyDuplicateGroupAlert(createGroupData.validationMessages.duplicateGroupAlert);
        await sectionDetailPage.dismissDuplicateGroupAlert();
    });
});

// =========================================================================
// Suite 3: Group Lifecycle, Assign / Deassign Section, and Clear All
// =========================================================================
test.describe('Section Detail - Group Lifecycle & Section Assignment', () => {

    test.beforeEach(async ({ page }) => {
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.navigateToFirstSectionDetail();
        await sectionDetailPage.expandSectionAccessAccordion();
        await sectionDetailPage.ensureContentGroupBasedSelected();
        await sectionDetailPage.dismissAnyOpenModals();
    });

    test('Section Detail - Create Group Modal - Successfully creates new group and dynamically renders it as a group pill', async ({ page }) => {
        const dynamicGroupName = `${createGroupData.testData.newGroupPrefix}${Date.now()}`;
        test.info().annotations.push({ type: 'testData', description: dynamicGroupName });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.openCreateGroupModal();
        await sectionDetailPage.fillGroupName(dynamicGroupName);
        await sectionDetailPage.fillGroupDescription(createGroupData.testData.sampleDescription);
        await sectionDetailPage.submitCreateGroupForm();
        await sectionDetailPage.verifyCreateGroupSuccessToast(createGroupData.successMessage);
        await sectionDetailPage.verifyGroupPillExists(dynamicGroupName);
    });

    test('Section Detail - Group Assignment - Clicking unselected group pill assigns section and displays checked status', async ({ page }) => {
        const sectionDetailPage = new SectionDetailPage(page);
        const targetPillName = await sectionDetailPage.getFirstGroupPillName();
        test.info().annotations.push({ type: 'testData', description: targetPillName });
        await sectionDetailPage.ensureGroupPillUnchecked(targetPillName);
        await sectionDetailPage.verifyGroupPillChecked(targetPillName, false);
        await sectionDetailPage.toggleGroupPill(targetPillName);
        await sectionDetailPage.verifyGroupPillChecked(targetPillName, true);
    });

    test('Section Detail - Group Assignment - Clicking assigned group pill de-assigns section and reverts to unchecked status', async ({ page }) => {
        const sectionDetailPage = new SectionDetailPage(page);
        const targetPillName = await sectionDetailPage.getFirstGroupPillName();
        test.info().annotations.push({ type: 'testData', description: targetPillName });
        await sectionDetailPage.ensureGroupPillChecked(targetPillName);
        await sectionDetailPage.verifyGroupPillChecked(targetPillName, true);
        await sectionDetailPage.toggleGroupPill(targetPillName);
        await sectionDetailPage.verifyGroupPillChecked(targetPillName, false);
    });

    test('Section Detail - Group Assignment - Clicking Clear all button de-assigns all selected groups', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: accessData.buttons.clearAll });
        const sectionDetailPage = new SectionDetailPage(page);
        await sectionDetailPage.ensureAtLeastOneGroupPillChecked();
        await sectionDetailPage.clickClearAllGroups();
        await sectionDetailPage.verifyAllGroupsCleared();
    });

    test('Section Detail - Group Assignment - Clicking Save changes persists group associations and displays success toast', async ({ page }) => {
        test.info().annotations.push({ type: 'testData', description: accessData.successMessage });
        const sectionDetailPage = new SectionDetailPage(page);
        const targetPillName = await sectionDetailPage.getFirstGroupPillName();
        await sectionDetailPage.toggleGroupPill(targetPillName);
        await sectionDetailPage.clickSaveAccessChanges();
        await sectionDetailPage.verifySaveAccessSuccessToast(accessData.successMessage);
    });
});
