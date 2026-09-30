import Admin from './Admin';
import AthleteController from './AthleteController';
import AthletePerformanceController from './AthletePerformanceController';
import Auth from './Auth';
import CompetitionController from './CompetitionController';
import DashboardController from './DashboardController';
import FederationController from './FederationController';
import ProfileController from './ProfileController';
import SportsDocumentController from './SportsDocumentController';

const Controllers = {
    DashboardController: Object.assign(
        DashboardController,
        DashboardController,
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
