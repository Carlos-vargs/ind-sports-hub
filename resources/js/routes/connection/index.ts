import {
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../wayfinder';
/**
 * @see routes/web.php:228
 * @route '/connection-check'
 */
export const check = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: check.url(options),
    method: 'get',
});

check.definition = {
    methods: ['get', 'head'],
    url: '/connection-check',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see routes/web.php:228
 * @route '/connection-check'
 */
check.url = (options?: RouteQueryOptions) => {
    return check.definition.url + queryParams(options);
};

/**
 * @see routes/web.php:228
 * @route '/connection-check'
 */
check.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: check.url(options),
    method: 'get',
});

/**
 * @see routes/web.php:228
 * @route '/connection-check'
 */
check.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: check.url(options),
    method: 'head',
});

/**
 * @see routes/web.php:228
 * @route '/connection-check'
 */
const checkForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: check.url(options),
    method: 'get',
});

/**
 * @see routes/web.php:228
 * @route '/connection-check'
 */
checkForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: check.url(options),
    method: 'get',
});

/**
 * @see routes/web.php:228
 * @route '/connection-check'
 */
checkForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: check.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

check.form = checkForm;

const connection = {
    check: Object.assign(check, check),
};

export default connection;
