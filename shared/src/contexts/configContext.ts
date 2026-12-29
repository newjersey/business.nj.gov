import { merge } from "lodash";
import { createContext } from "react";
import AbcEmergencyTripPermit from "../../../packages/content/src/fieldConfig/abc-emergency-trip-permit.json";
import AccountSetup from "../../../packages/content/src/fieldConfig/account-setup-page.json";
import anytimeActionReinstatementAndLicenseCalendarEventStatusDefaults from "../../../packages/content/src/fieldConfig/anytime-action-reinstatement-and-license-calendar-event-status-defaults.json";
import AutosaveDefaults from "../../../packages/content/src/fieldConfig/autosave-defaults.json";
import BetaBar from "../../../packages/content/src/fieldConfig/beta-bar.json";
import BusinessFormation from "../../../packages/content/src/fieldConfig/business-formation.json";
import BusinessStructurePrompt from "../../../packages/content/src/fieldConfig/business-structure-prompt.json";
import BusinessStructureTask from "../../../packages/content/src/fieldConfig/business-structure-task.json";
import CalloutDefaults from "../../../packages/content/src/fieldConfig/callout-defaults.json";
import CannabisLicenseAnnualTab2 from "../../../packages/content/src/fieldConfig/cannabis-license-annual-tab2.json";
import CannabisLicenseConditionalTab2 from "../../../packages/content/src/fieldConfig/cannabis-license-conditional-tab2.json";
import CannabisLicenseEligibilityModal from "../../../packages/content/src/fieldConfig/cannabis-license-eligibility-modal.json";
import CannabisLicenseTab1 from "../../../packages/content/src/fieldConfig/cannabis-license-tab1.json";
import CannabisPriorityStatusTab1 from "../../../packages/content/src/fieldConfig/cannabis-priority-status-tab1.json";
import CannabisPriorityStatusTab2 from "../../../packages/content/src/fieldConfig/cannabis-priority-status-tab2.json";
import CheckAccountEmailPage from "../../../packages/content/src/fieldConfig/check-account-email-page.json";
import CigaretteLicenseConfirmation from "../../../packages/content/src/fieldConfig/cigarette-license-confirmation.json";
import CigaretteLicenseShared from "../../../packages/content/src/fieldConfig/cigarette-license-shared.json";
import CigaretteLicenseStep1 from "../../../packages/content/src/fieldConfig/cigarette-license-step1.json";
import CigaretteLicenseStep2 from "../../../packages/content/src/fieldConfig/cigarette-license-step2.json";
import CigaretteLicenseStep3 from "../../../packages/content/src/fieldConfig/cigarette-license-step3.json";
import CigaretteLicenseStep4 from "../../../packages/content/src/fieldConfig/cigarette-license-step4.json";
import CrtkTask from "../../../packages/content/src/fieldConfig/crtk.json";
import DashboardCalendar from "../../../packages/content/src/fieldConfig/dashboard-calendar.json";
import DashboardDefaults from "../../../packages/content/src/fieldConfig/dashboard-defaults.json";
import DashboardModals from "../../../packages/content/src/fieldConfig/dashboard-modals.json";
import DashboardSnackbars from "../../../packages/content/src/fieldConfig/dashboard-snackbars.json";
import DashboardTabs from "../../../packages/content/src/fieldConfig/dashboard-tabs.json";
import DeferredLocation from "../../../packages/content/src/fieldConfig/deferred-location.json";
import Ein from "../../../packages/content/src/fieldConfig/ein.json";
import ElevatorRegistration from "../../../packages/content/src/fieldConfig/elevator-registration.json";
import EmployerRates from "../../../packages/content/src/fieldConfig/employer-rates.json";
import EnvironmentQuestionnaire from "../../../packages/content/src/fieldConfig/env-questionnaire.json";
import FilingDefaults from "../../../packages/content/src/fieldConfig/filing-defaults.json";
import Footer from "../../../packages/content/src/fieldConfig/footer.json";
import FormationDataDeletionModal from "../../../packages/content/src/fieldConfig/formation-date-deletion-modal.json";
import FormationDateModal from "../../../packages/content/src/fieldConfig/formation-date-modal.json";
import FormationInterimSuccessPage from "../../../packages/content/src/fieldConfig/formation-interim-success-page.json";
import FormationSuccessPage from "../../../packages/content/src/fieldConfig/formation-success-page.json";
import FundingDefaults from "../../../packages/content/src/fieldConfig/funding-defaults.json";
import SiteWideErrorMessages from "../../../packages/content/src/fieldConfig/global-errors-defaults.json";
import GovernmentContracting from "../../../packages/content/src/fieldConfig/government-contracting.json";
import HeaderDefaults from "../../../packages/content/src/fieldConfig/header-defaults.json";
import HousingRegistrationSearchTask from "../../../packages/content/src/fieldConfig/housing-registration.json";
import LandingPage from "../../../packages/content/src/fieldConfig/landing-page.json";
import learnPageBusinessStructure from "../../../packages/content/src/fieldConfig/learn-page-business-structure.json";
import learnPageFindNaics from "../../../packages/content/src/fieldConfig/learn-page-find-naics.json";
import learnPageFormBusiness from "../../../packages/content/src/fieldConfig/learn-page-form-business.json";
import learnPageGetEin from "../../../packages/content/src/fieldConfig/learn-page-get-ein.json";
import learnPageOpenAccount from "../../../packages/content/src/fieldConfig/learn-page-open-account.json";
import learnPageRegisterTaxes from "../../../packages/content/src/fieldConfig/learn-page-register-taxes.json";
import LearnPages from "../../../packages/content/src/fieldConfig/learn-pages.json";
import LegalMessageDefaults from "../../../packages/content/src/fieldConfig/legal-message-defaults.json";
import LicenseSearchTask from "../../../packages/content/src/fieldConfig/license-search-task.json";
import LockedTasksPrompt from "../../../packages/content/src/fieldConfig/locked-tasks-prompt.json";
import LoginSupportPage from "../../../packages/content/src/fieldConfig/login-support-page.json";
import ManageBusinessVehicles from "../../../packages/content/src/fieldConfig/manage-business-vehicles.json";
import NaicsCode from "../../../packages/content/src/fieldConfig/naics-code.json";
import NavigationDefaults from "../../../packages/content/src/fieldConfig/navigation-defaults.json";
import NexusDbaFormation from "../../../packages/content/src/fieldConfig/nexus-dba-formation.json";
import NexusNameSearch from "../../../packages/content/src/fieldConfig/nexus-name-search.json";
import FundingsOnboarding from "../../../packages/content/src/fieldConfig/njeda-fundings-onboarding.json";
import OnboardingDefaults from "../../../packages/content/src/fieldConfig/onboarding-defaults.json";
import PageNotFoundError from "../../../packages/content/src/fieldConfig/page-not-found-error.json";
import PassengerTransportCdl from "../../../packages/content/src/fieldConfig/passenger-transport-cdl-tab1.json";
import PassengerTransportCdl2 from "../../../packages/content/src/fieldConfig/passenger-transport-cdl-tab2.json";
import Profile from "../../../packages/content/src/fieldConfig/profile.json";
import RegisteredForTaxesModal from "../../../packages/content/src/fieldConfig/registered-for-taxes-modal.json";
import RemoveBusinessModal from "../../../packages/content/src/fieldConfig/remove-business-modal.json";
import SearchBusinessNameTask from "../../../packages/content/src/fieldConfig/search-business-name-task.json";
import SectionHeaders from "../../../packages/content/src/fieldConfig/section-headers.json";
import SelfRegistration from "../../../packages/content/src/fieldConfig/self-registration.json";
import SkipToMainContent from "../../../packages/content/src/fieldConfig/skip-to-main-content.json";
import StarterKits from "../../../packages/content/src/fieldConfig/starter-kits.json";
import TaskDefaults from "../../../packages/content/src/fieldConfig/task-defaults.json";
import TaskProgress from "../../../packages/content/src/fieldConfig/task-progress.json";
import TaskProgressCard from "../../../packages/content/src/fieldConfig/task-progress-card.json";
import TaxAccess from "../../../packages/content/src/fieldConfig/tax-access.json";
import TaxCalendar from "../../../packages/content/src/fieldConfig/tax-calendar.json";
import TaxClearanceCertificateDownload from "../../../packages/content/src/fieldConfig/tax-clearance-certificate-download.json";
import TaxClearanceCertificateShared from "../../../packages/content/src/fieldConfig/tax-clearance-certificate-shared.json";
import TaxClearanceCertificateStep1 from "../../../packages/content/src/fieldConfig/tax-clearance-certificate-step1.json";
import TaxClearanceCertificateStep2 from "../../../packages/content/src/fieldConfig/tax-clearance-certificate-step2.json";
import TaxClearanceCertificateStep3 from "../../../packages/content/src/fieldConfig/tax-clearance-certificate-step3.json";
import TaxId from "../../../packages/content/src/fieldConfig/tax-id.json";
import UnsupportedNavigatorUserPage from "../../../packages/content/src/fieldConfig/unsupported-navigator-user-page.json";
import XrayRegistration from "../../../packages/content/src/fieldConfig/xray-registration.json";
import XrayRenewal from "../../../packages/content/src/fieldConfig/xray-renewal.json";
import CalloutAlerts from "../../../packages/content/src/mappings/callout-alerts.json";
import PageMetadata from "../../../packages/content/src/page-metadata/page-metadata.json";

const merged = JSON.parse(
  JSON.stringify(
    merge(
      {},
      LegalMessageDefaults,
      PassengerTransportCdl,
      PassengerTransportCdl2,
      SectionHeaders,
      TaskProgressCard,
      BetaBar,
      SelfRegistration,
      SkipToMainContent,
      TaxCalendar,
      OnboardingDefaults,
      FormationDateModal,
      FundingDefaults,
      TaskProgress,
      TaskDefaults,
      SearchBusinessNameTask,
      Footer,
      RegisteredForTaxesModal,
      UnsupportedNavigatorUserPage,
      AutosaveDefaults,
      HeaderDefaults,
      Profile,
      CannabisPriorityStatusTab1,
      CannabisPriorityStatusTab2,
      CannabisLicenseTab1,
      CannabisLicenseAnnualTab2,
      CannabisLicenseConditionalTab2,
      CigaretteLicenseShared,
      CigaretteLicenseStep1,
      CigaretteLicenseStep2,
      CigaretteLicenseStep3,
      CigaretteLicenseStep4,
      CigaretteLicenseConfirmation,
      NexusNameSearch,
      NexusDbaFormation,
      NaicsCode,
      Ein,
      TaxId,
      CannabisLicenseEligibilityModal,
      FormationInterimSuccessPage,
      FormationSuccessPage,
      PageNotFoundError,
      SiteWideErrorMessages,
      DeferredLocation,
      DashboardSnackbars,
      DashboardCalendar,
      DashboardTabs,
      DashboardModals,
      BusinessFormation,
      TaxAccess,
      BusinessStructureTask,
      BusinessStructurePrompt,
      AccountSetup,
      NavigationDefaults,
      PageMetadata,
      GovernmentContracting,
      NavigationDefaults,
      DashboardDefaults,
      PageMetadata,
      CalloutDefaults,
      ElevatorRegistration,
      StarterKits,
      HousingRegistrationSearchTask,
      anytimeActionReinstatementAndLicenseCalendarEventStatusDefaults,
      CalloutAlerts,
      EnvironmentQuestionnaire,
      CheckAccountEmailPage,
      LicenseSearchTask,
      LandingPage,
      LearnPages,
      learnPageBusinessStructure,
      learnPageFindNaics,
      learnPageFormBusiness,
      learnPageGetEin,
      learnPageOpenAccount,
      learnPageRegisterTaxes,
      FundingsOnboarding,
      TaxClearanceCertificateStep1,
      TaxClearanceCertificateStep2,
      TaxClearanceCertificateStep3,
      TaxClearanceCertificateShared,
      TaxClearanceCertificateDownload,
      FundingsOnboarding,
      ManageBusinessVehicles,
      XrayRegistration,
      XrayRenewal,
      AbcEmergencyTripPermit,
      FilingDefaults,
      FormationDataDeletionModal,
      EmployerRates,
      RemoveBusinessModal,
      CrtkTask,
      LoginSupportPage,
      LockedTasksPrompt,
    ),
  ),
);

export type ConfigType = typeof LegalMessageDefaults &
  typeof SectionHeaders &
  typeof PassengerTransportCdl &
  typeof PassengerTransportCdl2 &
  typeof TaskProgressCard &
  typeof BetaBar &
  typeof SelfRegistration &
  typeof SkipToMainContent &
  typeof TaxCalendar &
  typeof OnboardingDefaults &
  typeof FormationDateModal &
  typeof FundingDefaults &
  typeof TaskProgress &
  typeof TaskDefaults &
  typeof SearchBusinessNameTask &
  typeof Footer &
  typeof RegisteredForTaxesModal &
  typeof UnsupportedNavigatorUserPage &
  typeof AutosaveDefaults &
  typeof HeaderDefaults &
  typeof Profile &
  typeof CannabisPriorityStatusTab1 &
  typeof CannabisPriorityStatusTab2 &
  typeof CannabisLicenseTab1 &
  typeof CannabisLicenseAnnualTab2 &
  typeof CannabisLicenseConditionalTab2 &
  typeof CigaretteLicenseShared &
  typeof CigaretteLicenseStep1 &
  typeof CigaretteLicenseStep2 &
  typeof CigaretteLicenseStep3 &
  typeof CigaretteLicenseStep4 &
  typeof CigaretteLicenseConfirmation &
  typeof NexusNameSearch &
  typeof NexusDbaFormation &
  typeof NaicsCode &
  typeof Ein &
  typeof TaxId &
  typeof CannabisLicenseEligibilityModal &
  typeof FormationInterimSuccessPage &
  typeof FormationSuccessPage &
  typeof PageNotFoundError &
  typeof SiteWideErrorMessages &
  typeof DeferredLocation &
  typeof DashboardCalendar &
  typeof DashboardModals &
  typeof DashboardTabs &
  typeof BusinessFormation &
  typeof BusinessStructureTask &
  typeof TaxAccess &
  typeof DashboardSnackbars &
  typeof BusinessStructurePrompt &
  typeof AccountSetup &
  typeof NavigationDefaults &
  typeof GovernmentContracting &
  typeof ElevatorRegistration &
  typeof CalloutDefaults &
  typeof DashboardDefaults &
  typeof PageMetadata &
  typeof StarterKits &
  typeof HousingRegistrationSearchTask &
  typeof anytimeActionReinstatementAndLicenseCalendarEventStatusDefaults &
  typeof CalloutAlerts &
  typeof CheckAccountEmailPage &
  typeof EnvironmentQuestionnaire &
  typeof LicenseSearchTask &
  typeof LandingPage &
  typeof LearnPages &
  typeof learnPageBusinessStructure &
  typeof learnPageFindNaics &
  typeof learnPageFormBusiness &
  typeof learnPageGetEin &
  typeof learnPageOpenAccount &
  typeof learnPageRegisterTaxes &
  typeof ManageBusinessVehicles &
  typeof FundingsOnboarding &
  typeof TaxClearanceCertificateStep1 &
  typeof TaxClearanceCertificateStep2 &
  typeof TaxClearanceCertificateStep3 &
  typeof TaxClearanceCertificateShared &
  typeof XrayRegistration &
  typeof XrayRenewal &
  typeof TaxClearanceCertificateDownload &
  typeof AbcEmergencyTripPermit &
  typeof FilingDefaults &
  typeof FormationDataDeletionModal &
  typeof EmployerRates &
  typeof RemoveBusinessModal &
  typeof CrtkTask &
  typeof LoginSupportPage &
  typeof LockedTasksPrompt;

export const getMergedConfig = (): ConfigType => {
  return merge(
    {},
    LegalMessageDefaults,
    PassengerTransportCdl,
    PassengerTransportCdl2,
    SectionHeaders,
    TaskProgressCard,
    BetaBar,
    SelfRegistration,
    SkipToMainContent,
    TaxCalendar,
    OnboardingDefaults,
    FormationDateModal,
    FundingDefaults,
    TaskProgress,
    TaskDefaults,
    SearchBusinessNameTask,
    Footer,
    RegisteredForTaxesModal,
    UnsupportedNavigatorUserPage,
    AutosaveDefaults,
    HeaderDefaults,
    Profile,
    CannabisPriorityStatusTab1,
    CannabisPriorityStatusTab2,
    CannabisLicenseTab1,
    CannabisLicenseAnnualTab2,
    CannabisLicenseConditionalTab2,
    CigaretteLicenseShared,
    CigaretteLicenseStep1,
    CigaretteLicenseStep2,
    CigaretteLicenseStep3,
    CigaretteLicenseStep4,
    CigaretteLicenseConfirmation,
    NexusNameSearch,
    NexusDbaFormation,
    NaicsCode,
    Ein,
    TaxId,
    CannabisLicenseEligibilityModal,
    FormationInterimSuccessPage,
    FormationSuccessPage,
    PageNotFoundError,
    SiteWideErrorMessages,
    DeferredLocation,
    DashboardSnackbars,
    DashboardModals,
    DashboardTabs,
    DashboardCalendar,
    BusinessFormation,
    TaxAccess,
    AccountSetup,
    BusinessStructureTask,
    BusinessStructurePrompt,
    NavigationDefaults,
    PageMetadata,
    DashboardDefaults,
    PageMetadata,
    GovernmentContracting,
    CalloutDefaults,
    ElevatorRegistration,
    StarterKits,
    HousingRegistrationSearchTask,
    anytimeActionReinstatementAndLicenseCalendarEventStatusDefaults,
    CalloutAlerts,
    EnvironmentQuestionnaire,
    CheckAccountEmailPage,
    LicenseSearchTask,
    LandingPage,
    LearnPages,
    learnPageBusinessStructure,
    learnPageFindNaics,
    learnPageFormBusiness,
    learnPageGetEin,
    learnPageOpenAccount,
    learnPageRegisterTaxes,
    FundingsOnboarding,
    FundingsOnboarding,
    TaxClearanceCertificateStep1,
    TaxClearanceCertificateStep2,
    TaxClearanceCertificateStep3,
    ManageBusinessVehicles,
    TaxClearanceCertificateShared,
    TaxClearanceCertificateDownload,
    XrayRegistration,
    XrayRenewal,
    AbcEmergencyTripPermit,
    FilingDefaults,
    FormationDataDeletionModal,
    EmployerRates,
    RemoveBusinessModal,
    LoginSupportPage,
    CrtkTask,
    LockedTasksPrompt,
  );
};

export interface ConfigContextType {
  config: ConfigType;
  setOverrides: (config: ConfigType) => void;
}

export const ConfigContext = createContext<ConfigContextType>({
  config: merged,
  setOverrides: () => {},
});
