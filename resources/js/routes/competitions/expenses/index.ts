import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../wayfinder';
import budgetRequests from './budget-requests';
/**
 * @see \App\Http\Controllers\CompetitionExpenseController::index
 * @see app/Http/Controllers/CompetitionExpenseController.php:15
 * @route '/competitions/{competition}/expenses'
 */
export const index = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/competitions/{competition}/expenses',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\CompetitionExpenseController::index
 * @see app/Http/Controllers/CompetitionExpenseController.php:15
 * @route '/competitions/{competition}/expenses'
 */
index.url = (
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
        index.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionExpenseController::index
 * @see app/Http/Controllers/CompetitionExpenseController.php:15
 * @route '/competitions/{competition}/expenses'
 */
index.get = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionExpenseController::index
 * @see app/Http/Controllers/CompetitionExpenseController.php:15
 * @route '/competitions/{competition}/expenses'
 */
index.head = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\CompetitionExpenseController::index
 * @see app/Http/Controllers/CompetitionExpenseController.php:15
 * @route '/competitions/{competition}/expenses'
 */
const indexForm = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionExpenseController::index
 * @see app/Http/Controllers/CompetitionExpenseController.php:15
 * @route '/competitions/{competition}/expenses'
 */
indexForm.get = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionExpenseController::index
 * @see app/Http/Controllers/CompetitionExpenseController.php:15
 * @route '/competitions/{competition}/expenses'
 */
indexForm.head = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

index.form = indexForm;

/**
 * @see \App\Http\Controllers\CompetitionExpenseController::batch
 * @see app/Http/Controllers/CompetitionExpenseController.php:35
 * @route '/competitions/{competition}/expenses/batch'
 */
export const batch = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: batch.url(args, options),
    method: 'post',
});

batch.definition = {
    methods: ['post'],
    url: '/competitions/{competition}/expenses/batch',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CompetitionExpenseController::batch
 * @see app/Http/Controllers/CompetitionExpenseController.php:35
 * @route '/competitions/{competition}/expenses/batch'
 */
batch.url = (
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
        batch.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionExpenseController::batch
 * @see app/Http/Controllers/CompetitionExpenseController.php:35
 * @route '/competitions/{competition}/expenses/batch'
 */
batch.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: batch.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionExpenseController::batch
 * @see app/Http/Controllers/CompetitionExpenseController.php:35
 * @route '/competitions/{competition}/expenses/batch'
 */
const batchForm = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: batch.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionExpenseController::batch
 * @see app/Http/Controllers/CompetitionExpenseController.php:35
 * @route '/competitions/{competition}/expenses/batch'
 */
batchForm.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: batch.url(args, options),
    method: 'post',
});

batch.form = batchForm;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::store
 * @see app/Http/Controllers/CompetitionRecordController.php:90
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
 * @see app/Http/Controllers/CompetitionRecordController.php:90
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
 * @see app/Http/Controllers/CompetitionRecordController.php:90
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
 * @see app/Http/Controllers/CompetitionRecordController.php:90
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
 * @see app/Http/Controllers/CompetitionRecordController.php:90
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
 * @see app/Http/Controllers/CompetitionRecordController.php:90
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
 * @see app/Http/Controllers/CompetitionRecordController.php:90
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
 * @see app/Http/Controllers/CompetitionRecordController.php:90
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
 * @see app/Http/Controllers/CompetitionRecordController.php:90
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
 * @see app/Http/Controllers/CompetitionRecordController.php:90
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
    index: Object.assign(index, index),
    batch: Object.assign(batch, batch),
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    budgetRequests: Object.assign(budgetRequests, budgetRequests),
};

export default expenses;
