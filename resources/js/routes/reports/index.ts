import {
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../wayfinder';
/**
 * @see \App\Http\Controllers\FederationReportController::index
 * @see app/Http/Controllers/FederationReportController.php:19
 * @route '/reports'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/reports',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\FederationReportController::index
 * @see app/Http/Controllers/FederationReportController.php:19
 * @route '/reports'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\FederationReportController::index
 * @see app/Http/Controllers/FederationReportController.php:19
 * @route '/reports'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::index
 * @see app/Http/Controllers/FederationReportController.php:19
 * @route '/reports'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\FederationReportController::index
 * @see app/Http/Controllers/FederationReportController.php:19
 * @route '/reports'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::index
 * @see app/Http/Controllers/FederationReportController.php:19
 * @route '/reports'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::index
 * @see app/Http/Controllers/FederationReportController.php:19
 * @route '/reports'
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

const reports = {
    index: Object.assign(index, index),
};

export default reports;
