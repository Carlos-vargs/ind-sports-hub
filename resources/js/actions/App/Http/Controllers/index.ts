import Admin from './Admin';
import AthleteController from './AthleteController';
import AthletePerformanceController from './AthletePerformanceController';
import AthleteSeasonController from './AthleteSeasonController';
import Auth from './Auth';
import BudgetAllocationController from './BudgetAllocationController';
import CompetitionController from './CompetitionController';
import DashboardController from './DashboardController';
import FederationBankAccountsController from './FederationBankAccountsController';
import FederationController from './FederationController';
import FederationReportController from './FederationReportController';
import ProfileController from './ProfileController';
import SportsCategoryController from './SportsCategoryController';
import SportsDocumentController from './SportsDocumentController';

const Controllers = {
    DashboardController: Object.assign(
        DashboardController,
        DashboardController,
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
