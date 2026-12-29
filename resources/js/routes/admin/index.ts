import roles from './roles';
import users from './users';

const admin = {
    users: Object.assign(users, users),
    roles: Object.assign(roles, roles),
};

export default admin;
