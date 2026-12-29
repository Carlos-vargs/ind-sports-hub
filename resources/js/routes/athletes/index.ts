import {
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../wayfinder';
/**
 * @see \App\Http\Controllers\AthleteController::index
 * @see app/Http/Controllers/AthleteController.php:27
 * @route '/athletes'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/athletes',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\AthleteController::index
 * @see app/Http/Controllers/AthleteController.php:27
 * @route '/athletes'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\AthleteController::index
 * @see app/Http/Controllers/AthleteController.php:27
 * @route '/athletes'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AthleteController::index
 * @see app/Http/Controllers/AthleteController.php:27
 * @route '/athletes'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\AthleteController::index
 * @see app/Http/Controllers/AthleteController.php:27
 * @route '/athletes'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AthleteController::index
 * @see app/Http/Controllers/AthleteController.php:27
 * @route '/athletes'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AthleteController::index
 * @see app/Http/Controllers/AthleteController.php:27
 * @route '/athletes'
 */
indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

index.form = indexForm;

const athletes = {
    index: Object.assign(index, index),
};

export default athletes;
