import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\CompetitionRecordController::store
 * @see app/Http/Controllers/CompetitionRecordController.php:78
 * @route '/competitions/{competition}/results'
 */
export const store = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/competitions/{competition}/results',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::store
 * @see app/Http/Controllers/CompetitionRecordController.php:78
 * @route '/competitions/{competition}/results'
 */
store.url = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { competition: args };
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { competition: args.id };
    }

    if (Array.isArray(args)) {
        args = {
            competition: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        competition:
            typeof args.competition === 'object'
                ? args.competition.id
                : args.competition,
    };

    return (
        store.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::store
 * @see app/Http/Controllers/CompetitionRecordController.php:78
 * @route '/competitions/{competition}/results'
 */
store.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::store
 * @see app/Http/Controllers/CompetitionRecordController.php:78
 * @route '/competitions/{competition}/results'
 */
const storeForm = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::store
 * @see app/Http/Controllers/CompetitionRecordController.php:78
 * @route '/competitions/{competition}/results'
 */
storeForm.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

store.form = storeForm;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::update
 * @see app/Http/Controllers/CompetitionRecordController.php:78
 * @route '/competitions/{competition}/results/{result}'
 */
export const update = (
    args:
        | {
              competition: number | { id: number };
              result: number | { id: number };
          }
        | [
              competition: number | { id: number },
              result: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/competitions/{competition}/results/{result}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::update
 * @see app/Http/Controllers/CompetitionRecordController.php:78
 * @route '/competitions/{competition}/results/{result}'
 */
update.url = (
    args:
        | {
              competition: number | { id: number };
              result: number | { id: number };
          }
        | [
              competition: number | { id: number },
              result: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            competition: args[0],
            result: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        competition:
            typeof args.competition === 'object'
                ? args.competition.id
                : args.competition,
        result: typeof args.result === 'object' ? args.result.id : args.result,
    };

    return (
        update.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{result}', parsedArgs.result.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::update
 * @see app/Http/Controllers/CompetitionRecordController.php:78
 * @route '/competitions/{competition}/results/{result}'
 */
update.patch = (
    args:
        | {
              competition: number | { id: number };
              result: number | { id: number };
          }
        | [
              competition: number | { id: number },
              result: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::update
 * @see app/Http/Controllers/CompetitionRecordController.php:78
 * @route '/competitions/{competition}/results/{result}'
 */
const updateForm = (
    args:
        | {
              competition: number | { id: number };
              result: number | { id: number };
          }
        | [
              competition: number | { id: number },
              result: number | { id: number },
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
 * @see \App\Http\Controllers\CompetitionRecordController::update
 * @see app/Http/Controllers/CompetitionRecordController.php:78
 * @route '/competitions/{competition}/results/{result}'
 */
updateForm.patch = (
    args:
        | {
              competition: number | { id: number };
              result: number | { id: number };
          }
        | [
              competition: number | { id: number },
              result: number | { id: number },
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

/**
 * @see \App\Http\Controllers\CompetitionRecordController::reconcile
 * @see app/Http/Controllers/CompetitionRecordController.php:95
 * @route '/competitions/{competition}/results/{result}/reconcile'
 */
export const reconcile = (
    args:
        | {
              competition: number | { id: number };
              result: number | { id: number };
          }
        | [
              competition: number | { id: number },
              result: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: reconcile.url(args, options),
    method: 'post',
});

reconcile.definition = {
    methods: ['post'],
    url: '/competitions/{competition}/results/{result}/reconcile',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::reconcile
 * @see app/Http/Controllers/CompetitionRecordController.php:95
 * @route '/competitions/{competition}/results/{result}/reconcile'
 */
reconcile.url = (
    args:
        | {
              competition: number | { id: number };
              result: number | { id: number };
          }
        | [
              competition: number | { id: number },
              result: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            competition: args[0],
            result: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        competition:
            typeof args.competition === 'object'
                ? args.competition.id
                : args.competition,
        result: typeof args.result === 'object' ? args.result.id : args.result,
    };

    return (
        reconcile.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{result}', parsedArgs.result.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::reconcile
 * @see app/Http/Controllers/CompetitionRecordController.php:95
 * @route '/competitions/{competition}/results/{result}/reconcile'
 */
reconcile.post = (
    args:
        | {
              competition: number | { id: number };
              result: number | { id: number };
          }
        | [
              competition: number | { id: number },
              result: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: reconcile.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::reconcile
 * @see app/Http/Controllers/CompetitionRecordController.php:95
 * @route '/competitions/{competition}/results/{result}/reconcile'
 */
const reconcileForm = (
    args:
        | {
              competition: number | { id: number };
              result: number | { id: number };
          }
        | [
              competition: number | { id: number },
              result: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: reconcile.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::reconcile
 * @see app/Http/Controllers/CompetitionRecordController.php:95
 * @route '/competitions/{competition}/results/{result}/reconcile'
 */
reconcileForm.post = (
    args:
        | {
              competition: number | { id: number };
              result: number | { id: number };
          }
        | [
              competition: number | { id: number },
              result: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: reconcile.url(args, options),
    method: 'post',
});

reconcile.form = reconcileForm;

const results = {
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    reconcile: Object.assign(reconcile, reconcile),
};

export default results;
