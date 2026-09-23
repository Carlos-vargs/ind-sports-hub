import RoleController from './RoleController';
import UserController from './UserController';

const Admin = {
    UserController: Object.assign(UserController, UserController),
    RoleController: Object.assign(RoleController, RoleController),
};

export default Admin;
