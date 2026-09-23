import Admin from './Admin';
import AthleteController from './AthleteController';
import Auth from './Auth';
import FederationController from './FederationController';
import ProfileController from './ProfileController';

const Controllers = {
    FederationController: Object.assign(
        FederationController,
        FederationController,
    ),
    AthleteController: Object.assign(AthleteController, AthleteController),
    ProfileController: Object.assign(ProfileController, ProfileController),
    Admin: Object.assign(Admin, Admin),
    Auth: Object.assign(Auth, Auth),
};

export default Controllers;
