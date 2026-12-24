import { test as base, Browser } from '@playwright/test';
// REFACTOR: Using our path alias instead of relative import
import { DashboardLoginPage } from '@pages/dashboard/DashboardLoginPage';
import { PortalLoginPage } from '@pages/portal/PortalLoginPage';
import { MandatoryDetailsPage } from '@pages/portal/MandatoryDetailsPage';
import { WelcomePage } from '@pages/portal/WelcomePage';
import { OtpPage } from '@pages/portal/OtpPage';
import { HomePage } from '@pages/portal/HomePage';
import { ResultsPage } from '@pages/portal/ResultsPage';
import { CoursePage } from '@pages/portal/CoursePage';
import { TermsAndConditionsModal } from '@pages/portal/TermsAndConditionsModal';
import { RegistrationPage } from '@pages/portal/RegistrationPage';
import { ForgotPasswordPage } from '@pages/portal/ForgotPasswordPage';
import { ResetPasswordPage } from '@pages/portal/ResetPasswordPage';
import { AtoZResultPage } from '@pages/portal/AtoZResultPage';
import { OcaPage } from '@pages/portal/OcaPage';
import { FeedbackFormPage } from '@pages/portal/FeedbackFormPage';
import { ArticleRequestFormPage } from '@pages/portal/ArticleRequestFormPage';
import { BookRequestFormPage } from '@pages/portal/BookRequestFormPage';
import { SubMenuPage } from '@pages/portal/SubMenuPage';
import { ExternalLinkPage } from '@pages/portal/ExternalLinkPage';
import { AdminApiService } from '../api/AdminApiService';

// New API-based helper function to handle Admin Session instantly
async function withApiAdminSetup(setupLogic: (adminApi: AdminApiService) => Promise<void>) {
  const adminApi = new AdminApiService();
  await adminApi.login();
  await setupLogic(adminApi);
  await adminApi.close();
}

type MyFixtures = {
  dashboardLoginPage: DashboardLoginPage;
  portalLoginPage: PortalLoginPage;
  mandatoryDetailsPage: MandatoryDetailsPage;
  welcomePage: WelcomePage;
  otpPage: OtpPage;
  homePage: HomePage;
  resultsPage: ResultsPage;
  coursePage: CoursePage;
  termsAndConditionsModal: TermsAndConditionsModal;
  registrationPage: RegistrationPage;
  forgotPasswordPage: ForgotPasswordPage;
  resetPasswordPage: ResetPasswordPage;
  atozResultPage: AtoZResultPage;
  ocaPage: OcaPage;
  feedbackFormPage: FeedbackFormPage;
  articleRequestFormPage: ArticleRequestFormPage;
  bookRequestFormPage: BookRequestFormPage;
  subMenuPage: SubMenuPage;
  externalLinkPage: ExternalLinkPage;
  standardUser: { email: string, password: string };
  otpUser: { email: string, password: string };
  mandatoryDetailsUser: { email: string, password: string };
  welcomePageUser: { email: string, password: string };
  dynamicMandatoryDetailsUser: { email: string, password: string };
  termsAndConditionUser: { email: string, password: string };
  fullMandatoryDetailsUser: { email: string, password: string };
  otpAndMandatoryUser: { email: string, password: string };
  registrationTestContext: { fullName: string, email: string, password: string };
  registrationWithMandatoryContext: { fullName: string, email: string, password: string };
  registrationOtpWelcomeContext: { fullName: string, email: string, password: string };
};

export const test = base.extend<MyFixtures>({
  dashboardLoginPage: async ({ page }, use) => {
    const dashboardLoginPage = new DashboardLoginPage(page);
    await use(dashboardLoginPage);
  },
  portalLoginPage: async ({ page }, use) => {
    const portalLoginPage = new PortalLoginPage(page);
    await use(portalLoginPage);
  },
  mandatoryDetailsPage: async ({ page }, use) => {
    const mandatoryDetailsPage = new MandatoryDetailsPage(page);
    await use(mandatoryDetailsPage);
  },
  welcomePage: async ({ page }, use) => {
    const welcomePage = new WelcomePage(page);
    await use(welcomePage);
  },
  otpPage: async ({ page }, use) => {
    const otpPage = new OtpPage(page);
    await use(otpPage);
  },
  homePage: async ({ page }, use) => {
    const homePage = new HomePage(page);
    await use(homePage);
  },
  resultsPage: async ({ page }, use) => {
    const resultsPage = new ResultsPage(page);
    await use(resultsPage);
  },
  coursePage: async ({ page }, use) => {
    const coursePage = new CoursePage(page);
    await use(coursePage);
  },
  termsAndConditionsModal: async ({ page }, use) => {
    const termsAndConditionsModal = new TermsAndConditionsModal(page);
    await use(termsAndConditionsModal);
  },
  registrationPage: async ({ page }, use) => {
    const registrationPage = new RegistrationPage(page);
    await use(registrationPage);
  },
  forgotPasswordPage: async ({ page }, use) => {
    const forgotPasswordPage = new ForgotPasswordPage(page);
    await use(forgotPasswordPage);
  },
  resetPasswordPage: async ({ page }, use) => {
    const resetPasswordPage = new ResetPasswordPage(page);
    await use(resetPasswordPage);
  },
  atozResultPage: async ({ page }, use) => {
    const atozResultPage = new AtoZResultPage(page);
    await use(atozResultPage);
  },
  ocaPage: async ({ page }, use) => {
    const ocaPage = new OcaPage(page);
    await use(ocaPage);
  },
  feedbackFormPage: async ({ page }, use) => {
    const feedbackFormPage = new FeedbackFormPage(page);
    await use(feedbackFormPage);
  },
  articleRequestFormPage: async ({ page }, use) => {
    const articleRequestFormPage = new ArticleRequestFormPage(page);
    await use(articleRequestFormPage);
  },
  bookRequestFormPage: async ({ page }, use) => {
    const bookRequestFormPage = new BookRequestFormPage(page);
    await use(bookRequestFormPage);
  },
  subMenuPage: async ({ page }, use) => {
    const subMenuPage = new SubMenuPage(page);
    await use(subMenuPage);
  },
  externalLinkPage: async ({ page }, use) => {
    const externalLinkPage = new ExternalLinkPage(page);
    await use(externalLinkPage);
  },
  standardUser: async ({}, use) => {
    await withApiAdminSetup(async (adminApi) => {
      await adminApi.updateSecuritySettings({
        twoFactorAuth: false,
        automatedVerification: true,
        mandatoryFields: { isMandatory: false, fields: [] }
      });
      await adminApi.changeUserPassword(process.env.STANDARD_USER_EMAIL as string, process.env.STANDARD_USER_PASSWORD as string);
    });

    await use({
      email: process.env.STANDARD_USER_EMAIL as string,
      password: process.env.STANDARD_USER_PASSWORD as string
    });
  },
  otpUser: async ({}, use) => {
    await withApiAdminSetup(async (adminApi) => {
      await adminApi.updateSecuritySettings({
        twoFactorAuth: true,
        automatedVerification: true,
        mandatoryFields: { isMandatory: false, fields: [] }
      });
      await adminApi.changeUserPassword(process.env.OTP_USER_EMAIL as string, process.env.OTP_USER_PASSWORD as string);
    });
    
    await use({ email: process.env.OTP_USER_EMAIL as string, password: process.env.OTP_USER_PASSWORD as string });
  },
  mandatoryDetailsUser: async ({}, use) => {
    const testUserEmail = process.env.STANDARD_USER_EMAIL as string;

    await withApiAdminSetup(async (adminApi) => {
      await adminApi.updateSecuritySettings({
        mandatoryFields: { isMandatory: false, fields: [] }
      });
      await adminApi.updateSecuritySettings({
        twoFactorAuth: false,
        mandatoryFields: { isMandatory: true, fields: ['Gender', 'Designation', 'Degree/Program'] }
      });
      await adminApi.clearUserProfileFields(testUserEmail, "Automation User");
    });

    await use({ 
      email: testUserEmail, 
      password: process.env.STANDARD_USER_PASSWORD as string 
    });
  },
  welcomePageUser: async ({}, use) => {
    const timestamp = Date.now();
    const testUserEmail = `welcomeuser_${timestamp}@yopmail.com`;
    const username = `Welcome User ${timestamp}`;

    await withApiAdminSetup(async (adminApi) => {
      await adminApi.addSingleUser(username, testUserEmail);
      await adminApi.changeUserPassword(testUserEmail, process.env.STANDARD_USER_PASSWORD as string);
      await adminApi.updateSecuritySettings({
        twoFactorAuth: false,
        automatedVerification: true,
        mandatoryFields: { isMandatory: false, fields: [] }
      });
    });

    await use({ 
      email: testUserEmail, 
      password: process.env.STANDARD_USER_PASSWORD as string 
    });
  },
  dynamicMandatoryDetailsUser: async ({}, use) => {
    const timestamp = Date.now();
    const testUserEmail = `mandatoryuser_${timestamp}@yopmail.com`;
    const username = `Mandatory User ${timestamp}`;

    await withApiAdminSetup(async (adminApi) => {
      await adminApi.addSingleUser(username, testUserEmail);
      await adminApi.changeUserPassword(testUserEmail, process.env.STANDARD_USER_PASSWORD as string);
      await adminApi.updateSecuritySettings({
        mandatoryFields: { isMandatory: false, fields: [] }
      });
      await adminApi.updateSecuritySettings({
        twoFactorAuth: false,
        automatedVerification: true,
        mandatoryFields: { isMandatory: true, fields: ['Gender', 'Department'] }
      });
    });

    await use({ 
      email: testUserEmail, 
      password: process.env.STANDARD_USER_PASSWORD as string 
    });
  },
  termsAndConditionUser: async ({}, use) => {
    await withApiAdminSetup(async (adminApi) => {
      await adminApi.updateSecuritySettings({
        twoFactorAuth: false,
        automatedVerification: true,
        mandatoryFields: { isMandatory: false, fields: [] }
      });
      await adminApi.changeUserPassword(process.env.TC_USER_EMAIL as string, process.env.TC_USER_PASSWORD as string);
    });

    await use({
      email: process.env.TC_USER_EMAIL as string,
      password: process.env.TC_USER_PASSWORD as string
    });
  },
  fullMandatoryDetailsUser: async ({}, use) => {
    const timestamp = Date.now();
    const testUserEmail = `fullmandatory_${timestamp}@yopmail.com`;
    const username = `Full Mandatory ${timestamp}`;

    await withApiAdminSetup(async (adminApi) => {
      await adminApi.addSingleUser(username, testUserEmail);
      await adminApi.changeUserPassword(testUserEmail, process.env.STANDARD_USER_PASSWORD as string);
      
      await adminApi.updateSecuritySettings({
        mandatoryFields: { isMandatory: false, fields: [] }
      });
      await adminApi.updateSecuritySettings({
        twoFactorAuth: false,
        automatedVerification: true,
        mandatoryFields: { isMandatory: true, fields: ['Gender', 'Department', 'Degree/Program', 'Designation', 'Batch', 'Nationality', 'ID Document'] }
      });
    });

    await use({ 
      email: testUserEmail, 
      password: process.env.STANDARD_USER_PASSWORD as string 
    });
  },
  otpAndMandatoryUser: async ({}, use) => {
    const timestamp = Date.now();
    const testUserEmail = `otpandmandatory_${timestamp}@yopmail.com`;
    const username = `OTP Mandatory ${timestamp}`;

    await withApiAdminSetup(async (adminApi) => {
      await adminApi.addSingleUser(username, testUserEmail);
      await adminApi.changeUserPassword(testUserEmail, process.env.STANDARD_USER_PASSWORD as string);
      
      await adminApi.updateSecuritySettings({
        mandatoryFields: { isMandatory: false, fields: [] }
      });
      await adminApi.updateSecuritySettings({
        twoFactorAuth: true,
        automatedVerification: true,
        mandatoryFields: { isMandatory: true, fields: ['Gender', 'Department', 'Degree/Program', 'Designation', 'Batch', 'Nationality', 'ID Document'] }
      });
    });

    await use({ 
      email: testUserEmail, 
      password: process.env.STANDARD_USER_PASSWORD as string 
    });
  },
  registrationTestContext: async ({}, use) => {
    await withApiAdminSetup(async (adminApi) => {
      await adminApi.updateSecuritySettings({
        mandatoryFields: { fields: [], isMandatory: false }
      });
      await adminApi.updateSecuritySettings({
        selfRegistration: true,
        twoFactorAuth: false,
        automatedVerification: true
      });
    });
    
    const timestamp = Date.now();
    await use({ 
      fullName: `Sign Up User ${timestamp}`,
      email: `signup_${timestamp}@yopmail.com`, 
      password: process.env.STANDARD_USER_PASSWORD as string 
    });
  },
  registrationWithMandatoryContext: async ({ browser }, use) => {
    const timestamp = Date.now();
    const testUserEmail = `signup_${timestamp}@yopmail.com`;
    const fields = ['Gender', 'Department', 'Degree/Program', 'Designation', 'Batch', 'Nationality', 'ID Document'];

    await withApiAdminSetup(async (adminApi) => {
      // First, disable all fields to ensure a clean state
      await adminApi.updateSecuritySettings({
        mandatoryFields: { fields: [], isMandatory: false }
      });

      // Then, enable only the required ones
      await adminApi.updateSecuritySettings({
        selfRegistration: true,
        twoFactorAuth: false,
        automatedVerification: true,
        mandatoryFields: { fields, isMandatory: true }
      });
    });
    
    
    await use({ 
      fullName: `Sign Up User ${timestamp}`,
      email: testUserEmail, 
      password: process.env.STANDARD_USER_PASSWORD as string 
    });
  },
  registrationOtpWelcomeContext: async ({}, use) => {
    const timestamp = Date.now();
    const testUserEmail = `syd011use${timestamp}@yopmail.com`; // Using a unique yopmail for each run
    const allFields = ['Gender', 'Department', 'Degree/Program', 'Designation', 'Batch', 'Nationality', 'ID Document'];

    await withApiAdminSetup(async (adminApi) => {
      await adminApi.updateSecuritySettings({
        mandatoryFields: { fields: [], isMandatory: false }
      });
      await adminApi.updateSecuritySettings({
        selfRegistration: true,
        twoFactorAuth: true,
        automatedVerification: true
      });
    });

    await use({ 
      fullName: `Test User ${timestamp}`,
      email: testUserEmail, 
      password: process.env.STANDARD_USER_PASSWORD as string 
    });
  },
});

export { expect } from '@playwright/test';
