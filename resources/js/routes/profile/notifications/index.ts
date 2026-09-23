import {
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\ProfileController::update
 * @see app/Http/Controllers/ProfileController.php:86
 * @route '/profile/notifications'
 */
export const update = (
    options?: RouteQueryOptions,
): RouteDefinition<'put'> => ({
    url: update.url(options),
    method: 'put',
});

update.definition = {
    methods: ['put'],
    url: '/profile/notifications',
} satisfies RouteDefinition<['put']>;

/**
 * @see \App\Http\Controllers\ProfileController::update
 * @see app/Http/Controllers/ProfileController.php:86
 * @route '/profile/notifications'
 */
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\ProfileController::update
 * @see app/Http/Controllers/ProfileController.php:86
 * @route '/profile/notifications'
 */
update.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(options),
    method: 'put',
});

/**
 * @see \App\Http\Controllers\ProfileController::update
 * @see app/Http/Controllers/ProfileController.php:86
 * @route '/profile/notifications'
 */
const updateForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: update.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ProfileController::update
 * @see app/Http/Controllers/ProfileController.php:86
 * @route '/profile/notifications'
 */
updateForm.put = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: update.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

update.form = updateForm;

const notifications = {
    update: Object.assign(update, update),
};

export default notifications;
