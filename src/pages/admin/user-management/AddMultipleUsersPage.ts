import { Page, Locator } from '@playwright/test';
import { AdminBasePage } from '../AdminBasePage';

export class AddMultipleUsersPage extends AdminBasePage {
    // Header & Layout
    readonly breadcrumb: Locator;
    readonly pageTitle: Locator;
    readonly headerIcon: Locator;
    readonly subtitle: Locator;
    readonly instructionNotice: Locator;

    // Section Headings
    readonly uploadSectionHeading: Locator;
    readonly groupDetailsHeading: Locator;

    // Sample CSV Download
    readonly downloadSampleCsvLink: Locator;

    // Upload Dropzone
    readonly uploadDropzone: Locator;
    readonly fileInput: Locator;
    readonly uploadMainInstruction: Locator;
    readonly maxUsersInfoText: Locator;
    readonly csvFormatInfoText: Locator;
    readonly browseFileBtn: Locator;
    readonly uploadedFileName: Locator;
    readonly uploadedFileIcon: Locator;

    // Validation Errors
    readonly fileRequiredError: Locator;
    readonly invalidFormatError: Locator;

    // Group Details (Content Group Multi-select)
    readonly contentGroupInput: Locator;
    readonly contentGroupOptionList: Locator;
    readonly contentGroupOptions: Locator;
    readonly contentGroupClearAllBtn: Locator;

    // Group Details (Service Group Single-select)
    readonly serviceGroupSelect: Locator;
    readonly serviceGroupOptions: Locator;
    readonly serviceGroupExpiredWarning: Locator;

    // Save Button
    readonly saveBtn: Locator;

    // Finalize Modal
    readonly finalizeModal: Locator;
    readonly finalizeModalTitle: Locator;
    readonly finalizeModalDesc: Locator;
    readonly finalizeModalIcon: Locator;
    readonly finalizeSendEmailsBtn: Locator;
    readonly finalizeDefaultPasswordBtn: Locator;
    readonly finalizeCancelBtn: Locator;
    readonly finalizeCloseBtn: Locator;

    // Side Banner (Single User Promo)
    readonly sideBannerCard: Locator;
    readonly sideBannerHeading: Locator;
    readonly sideBannerDesc: Locator;
    readonly sideBannerLink: Locator;

    // SweetAlert Feedback
    readonly swalPopup: Locator;
    readonly swalToast: Locator;
    readonly swalTitle: Locator;
    readonly swalText: Locator;
    readonly swalConfirmBtn: Locator;
    readonly swalCancelBtn: Locator;

    constructor(page: Page) {
        super(page);

        // Header & Layout
        this.breadcrumb = page.locator('.db-breadcrumb .menu-label-breadcrumb');
        this.pageTitle = page.locator('.db-breadcrumb .menu-label-name');
        this.headerIcon = page.locator('.db-breadcrumb .menu-label-icon svg[data-icon="user-group"]');
        this.subtitle = page.locator('.col-lg-7 > div').filter({ hasText: 'Quickly onboard multiple users' });
        this.instructionNotice = page.getByRole('listitem').filter({ hasText: /maximum of 5,000 users/i });

        // Section Headings
        this.uploadSectionHeading = page.locator('.db-white-container-heading, p').filter({ hasText: 'UPLOAD FILE' });
        this.groupDetailsHeading = page.locator('.db-white-container-heading').filter({ hasText: 'Group Details' });

        // Sample CSV Download
        this.downloadSampleCsvLink = page.getByRole('link', { name: 'Download Sample CSV' });

        // Upload Dropzone
        this.uploadDropzone = page.locator('.custom-file-upload-input');
        this.fileInput = page.locator('input#userFile');
        this.uploadMainInstruction = page.locator('.custom-file-upload-input .main-instruction, .custom-file-upload-input p').filter({ hasText: 'Choose a file' });
        this.maxUsersInfoText = page.locator('.custom-file-upload-input p').filter({ hasText: 'Maximum 5,000 users at a time' });
        this.csvFormatInfoText = page.locator('.custom-file-upload-input p').filter({ hasText: 'CSV format only' });
        this.browseFileBtn = page.locator('.browse-button');
        this.uploadedFileName = page.locator('.custom-file-upload-input p.format-info.fst-italic');
        this.uploadedFileIcon = page.locator('.custom-file-upload-input svg[data-icon="file-csv"]');

        // Validation Errors
        this.fileRequiredError = page.locator('.text-danger').filter({ hasText: 'Please select a file' });
        this.invalidFormatError = page.locator('.text-danger').filter({ hasText: 'Invalid file format' });

        // Group Details
        this.contentGroupInput = page.locator('input#content-group');
        this.contentGroupOptionList = page.locator('.option-list');
        this.contentGroupOptions = page.locator('.option-item');
        this.contentGroupClearAllBtn = page.locator('button.ft-12.text-danger, .option-list button').filter({ hasText: 'Clear all' });

        // Service Group
        this.serviceGroupSelect = page.locator('select#serviceGroup');
        this.serviceGroupOptions = page.locator('select#serviceGroup option');
        this.serviceGroupExpiredWarning = page.locator('.text-danger.mt-2.ft-13').filter({ hasText: 'This service group is already expired!!' });

        // Save Button
        this.saveBtn = page.getByRole('button', { name: 'Save' });

        // Finalize Modal (Precise DOM classes)
        this.finalizeModal = page.locator('.modal.show .modal-dialog');
        this.finalizeModalTitle = page.locator('.modal.show .custom-modal-header span.title');
        this.finalizeModalDesc = page.locator('.modal.show .custom-modal-body');
        this.finalizeModalIcon = page.locator('.modal.show .custom-modal-header img[alt="icon"]');
        this.finalizeSendEmailsBtn = page.locator('.modal.show button').filter({ hasText: 'Import & Send Welcome Emails' });
        this.finalizeDefaultPasswordBtn = page.locator('.modal.show button').filter({ hasText: 'Import with Default Passwords' });
        this.finalizeCancelBtn = page.locator('.modal.show button').filter({ hasText: 'Cancel' });
        this.finalizeCloseBtn = page.locator('.modal.show button.custom-modal-close');

        // Side Banner
        this.sideBannerCard = page.locator('.feature-promo');
        this.sideBannerHeading = page.locator('.feature-promo p.title');
        this.sideBannerDesc = page.locator('.feature-promo p.sub-title');
        this.sideBannerLink = page.locator('.feature-promo a.btn-outline-success');

        // SweetAlert Feedback
        this.swalPopup = page.locator('.swal2-popup');
        this.swalToast = page.locator('.swal2-toast');
        this.swalTitle = page.locator('.swal2-title');
        this.swalText = page.locator('.swal2-html-container');
        this.swalConfirmBtn = page.locator('.swal2-confirm');
        this.swalCancelBtn = page.locator('.swal2-cancel');
    }

    async uploadFile(filePath: string) {
        await this.fileInput.setInputFiles(filePath);
        await this.uploadedFileName.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    }

    async clickImportWithDefaultPasswords() {
        await this.finalizeDefaultPasswordBtn.click();
    }

    async clickImportAndSendWelcomeEmails() {
        await this.finalizeSendEmailsBtn.click();
    }

    async confirmSweetAlert() {
        if (await this.swalConfirmBtn.isVisible().catch(() => false)) {
            await this.swalConfirmBtn.click();
        }
    }

    async clickSave() {
        await this.saveBtn.click();
    }

    // --- Content Group Methods ---
    async openContentGroupDropdown() {
        await this.contentGroupInput.click();
        await this.contentGroupOptionList.waitFor({ state: 'visible', timeout: 5000 });
    }

    async closeContentGroupDropdown() {
        await this.page.keyboard.press('Escape');
        await this.contentGroupOptionList.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
    }

    async selectContentGroupByName(name: string) {
        await this.openContentGroupDropdown();
        const option = this.contentGroupOptions.filter({ hasText: name }).first();
        await option.click();
    }

    async clickClearAllContentGroups() {
        await this.openContentGroupDropdown();
        if (await this.contentGroupClearAllBtn.isVisible().catch(() => false)) {
            await this.contentGroupClearAllBtn.click();
        }
    }

    async getContentGroupInputValue(): Promise<string> {
        return (await this.contentGroupInput.inputValue()).trim();
    }

    // --- Service Group Methods ---
    async selectServiceGroupByLabel(label: string) {
        await this.serviceGroupSelect.selectOption({ label });
        await this.serviceGroupSelect.evaluate(node => node.dispatchEvent(new Event('change', { bubbles: true })));
    }

    async getSelectedServiceGroup(): Promise<string> {
        const option = this.serviceGroupSelect.locator('option:checked');
        return (await option.innerText()).trim();
    }

    async isServiceGroupExpiredWarningVisible(): Promise<boolean> {
        return await this.serviceGroupExpiredWarning.isVisible();
    }

    // --- Modal Methods ---
    async dismissFinalizeModal() {
        await this.finalizeCancelBtn.click();
        await this.finalizeModal.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
    }

    async closeFinalizeModalViaIcon() {
        await this.finalizeCloseBtn.click();
        await this.finalizeModal.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
    }

    async dismissAnyOpenPopups() {
        await this.page.keyboard.press('Escape');
    }

    async navigateViaDashboard() {
        const targetUrlPart = '/userManagement/addMultipleUsers';
        if (!this.page.url().includes(targetUrlPart) || this.page.url().includes('sessionExpired') || this.page.url().includes('signIn')) {
            await this.page.goto(`${process.env.ADMIN_TEST_URL}/librarian/v2/elibrarySetup/dashboard`);
            await this.page.waitForLoadState('domcontentloaded');
            await this.sidebar.navigateToAddMultipleUsers();
            await this.page.waitForLoadState('domcontentloaded');
        }
        await this.dismissAnyOpenPopups();
    }

    override async navigateIfNotCurrent(expectedSubUrl: string) {
        if (!this.page.url().includes(expectedSubUrl) || this.page.url().includes('sessionExpired') || this.page.url().includes('signIn')) {
            await this.navigateViaDashboard();
        } else {
            await this.dismissAnyOpenPopups();
        }
    }
}
