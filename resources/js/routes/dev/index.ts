import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../wayfinder';
/**
 * @see routes/web.php:233
 * @route '/dev/status/{variant}'
 */
export const status = (
    args:
        | { variant: string | number }
        | [variant: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: status.url(args, options),
    method: 'get',
});

status.definition = {
    methods: ['get', 'head'],
    url: '/dev/status/{variant}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see routes/web.php:233
 * @route '/dev/status/{variant}'
 */
status.url = (
    args:
        | { variant: string | number }
        | [variant: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { variant: args };
    }

    if (Array.isArray(args)) {
        args = {
            variant: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        variant: args.variant,
    };

    return (
        status.definition.url
            .replace('{variant}', parsedArgs.variant.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see routes/web.php:233
 * @route '/dev/status/{variant}'
 */
status.get = (
    args:
        | { variant: string | number }
        | [variant: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: status.url(args, options),
    method: 'get',
});

/**
 * @see routes/web.php:233
 * @route '/dev/status/{variant}'
 */
status.head = (
    args:
        | { variant: string | number }
        | [variant: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: status.url(args, options),
    method: 'head',
});

/**
 * @see routes/web.php:233
 * @route '/dev/status/{variant}'
 */
const statusForm = (
    args:
        | { variant: string | number }
        | [variant: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: status.url(args, options),
    method: 'get',
});

/**
 * @see routes/web.php:233
 * @route '/dev/status/{variant}'
 */
statusForm.get = (
    args:
        | { variant: string | number }
        | [variant: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: status.url(args, options),
    method: 'get',
});

/**
 * @see routes/web.php:233
 * @route '/dev/status/{variant}'
 */
statusForm.head = (
    args:
        | { variant: string | number }
        | [variant: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: status.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

status.form = statusForm;

const dev = {
    status: Object.assign(status, status),
};

export default dev;
