import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\CompetitionRecordController::store
 * @see app/Http/Controllers/CompetitionRecordController.php:88
 * @route '/competitions/{competition}/expenses'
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
    url: '/competitions/{competition}/expenses',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::store
 * @see app/Http/Controllers/CompetitionRecordController.php:88
 * @route '/competitions/{competition}/expenses'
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
 * @see app/Http/Controllers/CompetitionRecordController.php:88
 * @route '/competitions/{competition}/expenses'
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
 * @see app/Http/Controllers/CompetitionRecordController.php:88
 * @route '/competitions/{competition}/expenses'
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
 * @see app/Http/Controllers/CompetitionRecordController.php:88
 * @route '/competitions/{competition}/expenses'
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
 * @see app/Http/Controllers/CompetitionRecordController.php:88
 * @route '/competitions/{competition}/expenses/{expense}'
 */
export const update = (
    args:
        | {
              competition: number | { id: number };
              expense: number | { id: number };
          }
        | [
              competition: number | { id: number },
              expense: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/competitions/{competition}/expenses/{expense}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::update
 * @see app/Http/Controllers/CompetitionRecordController.php:88
 * @route '/competitions/{competition}/expenses/{expense}'
 */
update.url = (
    args:
        | {
              competition: number | { id: number };
              expense: number | { id: number };
          }
        | [
              competition: number | { id: number },
              expense: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            competition: args[0],
            expense: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        competition:
            typeof args.competition === 'object'
                ? args.competition.id
                : args.competition,
        expense:
            typeof args.expense === 'object' ? args.expense.id : args.expense,
    };

    return (
        update.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{expense}', parsedArgs.expense.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::update
 * @see app/Http/Controllers/CompetitionRecordController.php:88
 * @route '/competitions/{competition}/expenses/{expense}'
 */
update.patch = (
    args:
        | {
              competition: number | { id: number };
              expense: number | { id: number };
          }
        | [
              competition: number | { id: number },
              expense: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::update
 * @see app/Http/Controllers/CompetitionRecordController.php:88
 * @route '/competitions/{competition}/expenses/{expense}'
 */
const updateForm = (
    args:
        | {
              competition: number | { id: number };
              expense: number | { id: number };
          }
        | [
              competition: number | { id: number },
              expense: number | { id: number },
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
 * @see app/Http/Controllers/CompetitionRecordController.php:88
 * @route '/competitions/{competition}/expenses/{expense}'
 */
updateForm.patch = (
    args:
        | {
              competition: number | { id: number };
              expense: number | { id: number };
          }
        | [
              competition: number | { id: number },
              expense: number | { id: number },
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

const expenses = {
    store: Object.assign(store, store),
    update: Object.assign(update, update),
};

export default expenses;
