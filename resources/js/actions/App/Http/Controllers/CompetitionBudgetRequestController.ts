import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::index
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:23
 * @route '/budget/requests'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/budget/requests',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::index
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:23
 * @route '/budget/requests'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::index
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:23
 * @route '/budget/requests'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::index
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:23
 * @route '/budget/requests'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::index
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:23
 * @route '/budget/requests'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::index
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:23
 * @route '/budget/requests'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::index
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:23
 * @route '/budget/requests'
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

/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::show
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:42
 * @route '/budget/requests/{budgetRequest}'
 */
export const show = (
    args:
        | { budgetRequest: number | { id: number } }
        | [budgetRequest: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

show.definition = {
    methods: ['get', 'head'],
    url: '/budget/requests/{budgetRequest}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::show
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:42
 * @route '/budget/requests/{budgetRequest}'
 */
show.url = (
    args:
        | { budgetRequest: number | { id: number } }
        | [budgetRequest: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { budgetRequest: args };
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { budgetRequest: args.id };
    }

    if (Array.isArray(args)) {
        args = {
            budgetRequest: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        budgetRequest:
            typeof args.budgetRequest === 'object'
                ? args.budgetRequest.id
                : args.budgetRequest,
    };

    return (
        show.definition.url
            .replace('{budgetRequest}', parsedArgs.budgetRequest.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::show
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:42
 * @route '/budget/requests/{budgetRequest}'
 */
show.get = (
    args:
        | { budgetRequest: number | { id: number } }
        | [budgetRequest: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::show
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:42
 * @route '/budget/requests/{budgetRequest}'
 */
show.head = (
    args:
        | { budgetRequest: number | { id: number } }
        | [budgetRequest: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::show
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:42
 * @route '/budget/requests/{budgetRequest}'
 */
const showForm = (
    args:
        | { budgetRequest: number | { id: number } }
        | [budgetRequest: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::show
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:42
 * @route '/budget/requests/{budgetRequest}'
 */
showForm.get = (
    args:
        | { budgetRequest: number | { id: number } }
        | [budgetRequest: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::show
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:42
 * @route '/budget/requests/{budgetRequest}'
 */
showForm.head = (
    args:
        | { budgetRequest: number | { id: number } }
        | [budgetRequest: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

show.form = showForm;

/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::reject
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:57
 * @route '/budget/requests/{budgetRequest}/reject'
 */
export const reject = (
    args:
        | { budgetRequest: number | { id: number } }
        | [budgetRequest: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: reject.url(args, options),
    method: 'post',
});

reject.definition = {
    methods: ['post'],
    url: '/budget/requests/{budgetRequest}/reject',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::reject
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:57
 * @route '/budget/requests/{budgetRequest}/reject'
 */
reject.url = (
    args:
        | { budgetRequest: number | { id: number } }
        | [budgetRequest: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { budgetRequest: args };
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { budgetRequest: args.id };
    }

    if (Array.isArray(args)) {
        args = {
            budgetRequest: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        budgetRequest:
            typeof args.budgetRequest === 'object'
                ? args.budgetRequest.id
                : args.budgetRequest,
    };

    return (
        reject.definition.url
            .replace('{budgetRequest}', parsedArgs.budgetRequest.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::reject
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:57
 * @route '/budget/requests/{budgetRequest}/reject'
 */
reject.post = (
    args:
        | { budgetRequest: number | { id: number } }
        | [budgetRequest: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: reject.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::reject
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:57
 * @route '/budget/requests/{budgetRequest}/reject'
 */
const rejectForm = (
    args:
        | { budgetRequest: number | { id: number } }
        | [budgetRequest: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: reject.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::reject
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:57
 * @route '/budget/requests/{budgetRequest}/reject'
 */
rejectForm.post = (
    args:
        | { budgetRequest: number | { id: number } }
        | [budgetRequest: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: reject.url(args, options),
    method: 'post',
});

reject.form = rejectForm;

/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::store
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:33
 * @route '/competitions/{competition}/expenses/budget-requests'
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
    url: '/competitions/{competition}/expenses/budget-requests',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::store
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:33
 * @route '/competitions/{competition}/expenses/budget-requests'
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
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::store
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:33
 * @route '/competitions/{competition}/expenses/budget-requests'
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
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::store
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:33
 * @route '/competitions/{competition}/expenses/budget-requests'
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
 * @see \App\Http\Controllers\CompetitionBudgetRequestController::store
 * @see app/Http/Controllers/CompetitionBudgetRequestController.php:33
 * @route '/competitions/{competition}/expenses/budget-requests'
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

const CompetitionBudgetRequestController = { index, show, reject, store };

export default CompetitionBudgetRequestController;
