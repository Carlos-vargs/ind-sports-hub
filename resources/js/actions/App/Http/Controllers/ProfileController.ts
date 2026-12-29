import {
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\ProfileController::edit
 * @see app/Http/Controllers/ProfileController.php:24
 * @route '/profile'
 */
export const edit = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
});

edit.definition = {
    methods: ['get', 'head'],
    url: '/profile',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\ProfileController::edit
 * @see app/Http/Controllers/ProfileController.php:24
 * @route '/profile'
 */
edit.url = (options?: RouteQueryOptions) => {
    return edit.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\ProfileController::edit
 * @see app/Http/Controllers/ProfileController.php:24
 * @route '/profile'
 */
edit.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ProfileController::edit
 * @see app/Http/Controllers/ProfileController.php:24
 * @route '/profile'
 */
edit.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\ProfileController::edit
 * @see app/Http/Controllers/ProfileController.php:24
 * @route '/profile'
 */
const editForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ProfileController::edit
 * @see app/Http/Controllers/ProfileController.php:24
 * @route '/profile'
 */
editForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ProfileController::edit
 * @see app/Http/Controllers/ProfileController.php:24
 * @route '/profile'
 */
editForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

edit.form = editForm;

/**
 * @see \App\Http\Controllers\ProfileController::update
 * @see app/Http/Controllers/ProfileController.php:53
 * @route '/profile'
 */
export const update = (
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/profile',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\ProfileController::update
 * @see app/Http/Controllers/ProfileController.php:53
 * @route '/profile'
 */
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\ProfileController::update
 * @see app/Http/Controllers/ProfileController.php:53
 * @route '/profile'
 */
update.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\ProfileController::update
 * @see app/Http/Controllers/ProfileController.php:53
 * @route '/profile'
 */
const updateForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: update.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ProfileController::update
 * @see app/Http/Controllers/ProfileController.php:53
 * @route '/profile'
 */
updateForm.patch = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: update.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

update.form = updateForm;

/**
 * @see \App\Http\Controllers\ProfileController::updateNotifications
 * @see app/Http/Controllers/ProfileController.php:86
 * @route '/profile/notifications'
 */
export const updateNotifications = (
    options?: RouteQueryOptions,
): RouteDefinition<'put'> => ({
    url: updateNotifications.url(options),
    method: 'put',
});

updateNotifications.definition = {
    methods: ['put'],
    url: '/profile/notifications',
} satisfies RouteDefinition<['put']>;

/**
 * @see \App\Http\Controllers\ProfileController::updateNotifications
 * @see app/Http/Controllers/ProfileController.php:86
 * @route '/profile/notifications'
 */
updateNotifications.url = (options?: RouteQueryOptions) => {
    return updateNotifications.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\ProfileController::updateNotifications
 * @see app/Http/Controllers/ProfileController.php:86
 * @route '/profile/notifications'
 */
updateNotifications.put = (
    options?: RouteQueryOptions,
): RouteDefinition<'put'> => ({
    url: updateNotifications.url(options),
    method: 'put',
});

/**
 * @see \App\Http\Controllers\ProfileController::updateNotifications
 * @see app/Http/Controllers/ProfileController.php:86
 * @route '/profile/notifications'
 */
const updateNotificationsForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: updateNotifications.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ProfileController::updateNotifications
 * @see app/Http/Controllers/ProfileController.php:86
 * @route '/profile/notifications'
 */
updateNotificationsForm.put = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: updateNotifications.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

updateNotifications.form = updateNotificationsForm;

/**
 * @see \App\Http\Controllers\ProfileController::destroy
 * @see app/Http/Controllers/ProfileController.php:98
 * @route '/profile'
 */
export const destroy = (
    options?: RouteQueryOptions,
): RouteDefinition<'delete'> => ({
    url: destroy.url(options),
    method: 'delete',
});

destroy.definition = {
    methods: ['delete'],
    url: '/profile',
} satisfies RouteDefinition<['delete']>;

/**
 * @see \App\Http\Controllers\ProfileController::destroy
 * @see app/Http/Controllers/ProfileController.php:98
 * @route '/profile'
 */
destroy.url = (options?: RouteQueryOptions) => {
    return destroy.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\ProfileController::destroy
 * @see app/Http/Controllers/ProfileController.php:98
 * @route '/profile'
 */
destroy.delete = (options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(options),
    method: 'delete',
});

/**
 * @see \App\Http\Controllers\ProfileController::destroy
 * @see app/Http/Controllers/ProfileController.php:98
 * @route '/profile'
 */
const destroyForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: destroy.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ProfileController::destroy
 * @see app/Http/Controllers/ProfileController.php:98
 * @route '/profile'
 */
destroyForm.delete = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: destroy.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

destroy.form = destroyForm;

const ProfileController = { edit, update, updateNotifications, destroy };

export default ProfileController;
