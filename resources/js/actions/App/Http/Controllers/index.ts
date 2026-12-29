import Admin from './Admin';
import AthleteController from './AthleteController';
import AthletePerformanceController from './AthletePerformanceController';
import AthleteSeasonController from './AthleteSeasonController';
import Auth from './Auth';
import BudgetAllocationController from './BudgetAllocationController';
import CalendarExportController from './CalendarExportController';
import CompetitionBudgetRequestController from './CompetitionBudgetRequestController';
import CompetitionController from './CompetitionController';
import CompetitionExpenseController from './CompetitionExpenseController';
import CompetitionParticipationController from './CompetitionParticipationController';
import CompetitionRecordController from './CompetitionRecordController';
import CompetitionTrialWorksheetController from './CompetitionTrialWorksheetController';
import CompetitionWorksheetController from './CompetitionWorksheetController';
import DashboardController from './DashboardController';
import FederationBankAccountsController from './FederationBankAccountsController';
import FederationCatalogController from './FederationCatalogController';
import FederationController from './FederationController';
import FederationReportController from './FederationReportController';
import NationalTeamController from './NationalTeamController';
import ProfileController from './ProfileController';
import SportsCategoryController from './SportsCategoryController';
import SportsDocumentController from './SportsDocumentController';

const Controllers = {
    CompetitionTrialWorksheetController,
    CompetitionWorksheetController,
    DashboardController: Object.assign(
        DashboardController,
        DashboardController,
    ),
    CompetitionParticipationController: Object.assign(
        CompetitionParticipationController,
        CompetitionParticipationController,
    ),
    FederationCatalogController: Object.assign(
        FederationCatalogController,
        FederationCatalogController,
    ),
    NationalTeamController: Object.assign(
        NationalTeamController,
        NationalTeamController,
    ),
    CalendarExportController: Object.assign(
        CalendarExportController,
        CalendarExportController,
    ),
    CompetitionRecordController: Object.assign(
        CompetitionRecordController,
        CompetitionRecordController,
    ),
    CompetitionExpenseController: Object.assign(
        CompetitionExpenseController,
        CompetitionExpenseController,
    ),
    FederationReportController: Object.assign(
        FederationReportController,
        FederationReportController,
    ),
    FederationBankAccountsController: Object.assign(
        FederationBankAccountsController,
        FederationBankAccountsController,
    ),
    BudgetAllocationController: Object.assign(
        BudgetAllocationController,
        BudgetAllocationController,
    ),
    CompetitionBudgetRequestController: Object.assign(
        CompetitionBudgetRequestController,
        CompetitionBudgetRequestController,
    ),
    SportsCategoryController: Object.assign(
        SportsCategoryController,
        SportsCategoryController,
    ),
    AthleteSeasonController: Object.assign(
        AthleteSeasonController,
        AthleteSeasonController,
    ),
    AthletePerformanceController: Object.assign(
        AthletePerformanceController,
        AthletePerformanceController,
    ),
    AthleteController: Object.assign(AthleteController, AthleteController),
    CompetitionController: Object.assign(
        CompetitionController,
        CompetitionController,
    ),
    SportsDocumentController: Object.assign(
        SportsDocumentController,
        SportsDocumentController,
    ),
    FederationController: Object.assign(
        FederationController,
        FederationController,
    ),
    ProfileController: Object.assign(ProfileController, ProfileController),
    Admin: Object.assign(Admin, Admin),
    Auth: Object.assign(Auth, Auth),
};

export default Controllers;
