import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\AthletePerformanceController::store
 * @see app/Http/Controllers/AthletePerformanceController.php:14
 * @route '/federations/{federation}/athletes/{athlete}/performances'
 */
export const store = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/federations/{federation}/athletes/{athlete}/performances',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AthletePerformanceController::store
 * @see app/Http/Controllers/AthletePerformanceController.php:14
 * @route '/federations/{federation}/athletes/{athlete}/performances'
 */
store.url = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            federation: args[0],
            athlete: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
        athlete:
            typeof args.athlete === 'object' ? args.athlete.id : args.athlete,
    };

    return (
        store.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{athlete}', parsedArgs.athlete.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AthletePerformanceController::store
 * @see app/Http/Controllers/AthletePerformanceController.php:14
 * @route '/federations/{federation}/athletes/{athlete}/performances'
 */
store.post = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AthletePerformanceController::store
 * @see app/Http/Controllers/AthletePerformanceController.php:14
 * @route '/federations/{federation}/athletes/{athlete}/performances'
 */
const storeForm = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AthletePerformanceController::store
 * @see app/Http/Controllers/AthletePerformanceController.php:14
 * @route '/federations/{federation}/athletes/{athlete}/performances'
 */
storeForm.post = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

store.form = storeForm;

/**
 * @see \App\Http\Controllers\AthletePerformanceController::update
 * @see app/Http/Controllers/AthletePerformanceController.php:21
 * @route '/federations/{federation}/athletes/{athlete}/performances/{performance}'
 */
export const update = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
              performance: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
              performance: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/federations/{federation}/athletes/{athlete}/performances/{performance}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\AthletePerformanceController::update
 * @see app/Http/Controllers/AthletePerformanceController.php:21
 * @route '/federations/{federation}/athletes/{athlete}/performances/{performance}'
 */
update.url = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
              performance: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
              performance: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            federation: args[0],
            athlete: args[1],
            performance: args[2],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
        athlete:
            typeof args.athlete === 'object' ? args.athlete.id : args.athlete,
        performance:
            typeof args.performance === 'object'
                ? args.performance.id
                : args.performance,
    };

    return (
        update.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{athlete}', parsedArgs.athlete.toString())
            .replace('{performance}', parsedArgs.performance.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AthletePerformanceController::update
 * @see app/Http/Controllers/AthletePerformanceController.php:21
 * @route '/federations/{federation}/athletes/{athlete}/performances/{performance}'
 */
update.patch = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
              performance: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
              performance: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\AthletePerformanceController::update
 * @see app/Http/Controllers/AthletePerformanceController.php:21
 * @route '/federations/{federation}/athletes/{athlete}/performances/{performance}'
 */
const updateForm = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
              performance: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
              performance: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AthletePerformanceController::update
 * @see app/Http/Controllers/AthletePerformanceController.php:21
 * @route '/federations/{federation}/athletes/{athlete}/performances/{performance}'
 */
updateForm.patch = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
              performance: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
              performance: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

update.form = updateForm;

const performances = {
    store: Object.assign(store, store),
    update: Object.assign(update, update),
};

export default performances;
