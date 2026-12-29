import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../wayfinder';
import requests from './requests';
/**
 * @see \App\Http\Controllers\BudgetAllocationController::index
 * @see app/Http/Controllers/BudgetAllocationController.php:27
 * @route '/budget'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/budget',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\BudgetAllocationController::index
 * @see app/Http/Controllers/BudgetAllocationController.php:27
 * @route '/budget'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\BudgetAllocationController::index
 * @see app/Http/Controllers/BudgetAllocationController.php:27
 * @route '/budget'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::index
 * @see app/Http/Controllers/BudgetAllocationController.php:27
 * @route '/budget'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::index
 * @see app/Http/Controllers/BudgetAllocationController.php:27
 * @route '/budget'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::index
 * @see app/Http/Controllers/BudgetAllocationController.php:27
 * @route '/budget'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::index
 * @see app/Http/Controllers/BudgetAllocationController.php:27
 * @route '/budget'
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
 * @see \App\Http\Controllers\BudgetAllocationController::create
 * @see app/Http/Controllers/BudgetAllocationController.php:43
 * @route '/budget/create'
 */
export const create = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

create.definition = {
    methods: ['get', 'head'],
    url: '/budget/create',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\BudgetAllocationController::create
 * @see app/Http/Controllers/BudgetAllocationController.php:43
 * @route '/budget/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\BudgetAllocationController::create
 * @see app/Http/Controllers/BudgetAllocationController.php:43
 * @route '/budget/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::create
 * @see app/Http/Controllers/BudgetAllocationController.php:43
 * @route '/budget/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::create
 * @see app/Http/Controllers/BudgetAllocationController.php:43
 * @route '/budget/create'
 */
const createForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::create
 * @see app/Http/Controllers/BudgetAllocationController.php:43
 * @route '/budget/create'
 */
createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::create
 * @see app/Http/Controllers/BudgetAllocationController.php:43
 * @route '/budget/create'
 */
createForm.head = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: create.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

create.form = createForm;

/**
 * @see \App\Http\Controllers\BudgetAllocationController::store
 * @see app/Http/Controllers/BudgetAllocationController.php:68
 * @route '/budget'
 */
export const store = (
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/budget',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\BudgetAllocationController::store
 * @see app/Http/Controllers/BudgetAllocationController.php:68
 * @route '/budget'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\BudgetAllocationController::store
 * @see app/Http/Controllers/BudgetAllocationController.php:68
 * @route '/budget'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::store
 * @see app/Http/Controllers/BudgetAllocationController.php:68
 * @route '/budget'
 */
const storeForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::store
 * @see app/Http/Controllers/BudgetAllocationController.php:68
 * @route '/budget'
 */
storeForm.post = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

store.form = storeForm;

/**
 * @see \App\Http\Controllers\BudgetAllocationController::pdf
 * @see app/Http/Controllers/BudgetAllocationController.php:139
 * @route '/budget/{allocation}/pdf'
 */
export const pdf = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: pdf.url(args, options),
    method: 'get',
});

pdf.definition = {
    methods: ['get', 'head'],
    url: '/budget/{allocation}/pdf',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\BudgetAllocationController::pdf
 * @see app/Http/Controllers/BudgetAllocationController.php:139
 * @route '/budget/{allocation}/pdf'
 */
pdf.url = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { allocation: args };
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { allocation: args.id };
    }

    if (Array.isArray(args)) {
        args = {
            allocation: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        allocation:
            typeof args.allocation === 'object'
                ? args.allocation.id
                : args.allocation,
    };

    return (
        pdf.definition.url
            .replace('{allocation}', parsedArgs.allocation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\BudgetAllocationController::pdf
 * @see app/Http/Controllers/BudgetAllocationController.php:139
 * @route '/budget/{allocation}/pdf'
 */
pdf.get = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: pdf.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::pdf
 * @see app/Http/Controllers/BudgetAllocationController.php:139
 * @route '/budget/{allocation}/pdf'
 */
pdf.head = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: pdf.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::pdf
 * @see app/Http/Controllers/BudgetAllocationController.php:139
 * @route '/budget/{allocation}/pdf'
 */
const pdfForm = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: pdf.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::pdf
 * @see app/Http/Controllers/BudgetAllocationController.php:139
 * @route '/budget/{allocation}/pdf'
 */
pdfForm.get = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: pdf.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::pdf
 * @see app/Http/Controllers/BudgetAllocationController.php:139
 * @route '/budget/{allocation}/pdf'
 */
pdfForm.head = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: pdf.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

pdf.form = pdfForm;

/**
 * @see \App\Http\Controllers\BudgetAllocationController::print
 * @see app/Http/Controllers/BudgetAllocationController.php:160
 * @route '/budget/{allocation}/print'
 */
export const print = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: print.url(args, options),
    method: 'get',
});

print.definition = {
    methods: ['get', 'head'],
    url: '/budget/{allocation}/print',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\BudgetAllocationController::print
 * @see app/Http/Controllers/BudgetAllocationController.php:160
 * @route '/budget/{allocation}/print'
 */
print.url = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { allocation: args };
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { allocation: args.id };
    }

    if (Array.isArray(args)) {
        args = {
            allocation: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        allocation:
            typeof args.allocation === 'object'
                ? args.allocation.id
                : args.allocation,
    };

    return (
        print.definition.url
            .replace('{allocation}', parsedArgs.allocation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\BudgetAllocationController::print
 * @see app/Http/Controllers/BudgetAllocationController.php:160
 * @route '/budget/{allocation}/print'
 */
print.get = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: print.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::print
 * @see app/Http/Controllers/BudgetAllocationController.php:160
 * @route '/budget/{allocation}/print'
 */
print.head = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: print.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::print
 * @see app/Http/Controllers/BudgetAllocationController.php:160
 * @route '/budget/{allocation}/print'
 */
const printForm = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: print.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::print
 * @see app/Http/Controllers/BudgetAllocationController.php:160
 * @route '/budget/{allocation}/print'
 */
printForm.get = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: print.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::print
 * @see app/Http/Controllers/BudgetAllocationController.php:160
 * @route '/budget/{allocation}/print'
 */
printForm.head = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: print.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

print.form = printForm;

/**
 * @see \App\Http\Controllers\BudgetAllocationController::show
 * @see app/Http/Controllers/BudgetAllocationController.php:114
 * @route '/budget/{allocation}'
 */
export const show = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

show.definition = {
    methods: ['get', 'head'],
    url: '/budget/{allocation}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\BudgetAllocationController::show
 * @see app/Http/Controllers/BudgetAllocationController.php:114
 * @route '/budget/{allocation}'
 */
show.url = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { allocation: args };
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { allocation: args.id };
    }

    if (Array.isArray(args)) {
        args = {
            allocation: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        allocation:
            typeof args.allocation === 'object'
                ? args.allocation.id
                : args.allocation,
    };

    return (
        show.definition.url
            .replace('{allocation}', parsedArgs.allocation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\BudgetAllocationController::show
 * @see app/Http/Controllers/BudgetAllocationController.php:114
 * @route '/budget/{allocation}'
 */
show.get = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::show
 * @see app/Http/Controllers/BudgetAllocationController.php:114
 * @route '/budget/{allocation}'
 */
show.head = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::show
 * @see app/Http/Controllers/BudgetAllocationController.php:114
 * @route '/budget/{allocation}'
 */
const showForm = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::show
 * @see app/Http/Controllers/BudgetAllocationController.php:114
 * @route '/budget/{allocation}'
 */
showForm.get = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::show
 * @see app/Http/Controllers/BudgetAllocationController.php:114
 * @route '/budget/{allocation}'
 */
showForm.head = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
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
 * @see \App\Http\Controllers\BudgetAllocationController::accept
 * @see app/Http/Controllers/BudgetAllocationController.php:181
 * @route '/budget/{allocation}/accept'
 */
export const accept = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: accept.url(args, options),
    method: 'post',
});

accept.definition = {
    methods: ['post'],
    url: '/budget/{allocation}/accept',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\BudgetAllocationController::accept
 * @see app/Http/Controllers/BudgetAllocationController.php:181
 * @route '/budget/{allocation}/accept'
 */
accept.url = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { allocation: args };
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { allocation: args.id };
    }

    if (Array.isArray(args)) {
        args = {
            allocation: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        allocation:
            typeof args.allocation === 'object'
                ? args.allocation.id
                : args.allocation,
    };

    return (
        accept.definition.url
            .replace('{allocation}', parsedArgs.allocation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\BudgetAllocationController::accept
 * @see app/Http/Controllers/BudgetAllocationController.php:181
 * @route '/budget/{allocation}/accept'
 */
accept.post = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: accept.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::accept
 * @see app/Http/Controllers/BudgetAllocationController.php:181
 * @route '/budget/{allocation}/accept'
 */
const acceptForm = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: accept.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::accept
 * @see app/Http/Controllers/BudgetAllocationController.php:181
 * @route '/budget/{allocation}/accept'
 */
acceptForm.post = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: accept.url(args, options),
    method: 'post',
});

accept.form = acceptForm;

/**
 * @see \App\Http\Controllers\BudgetAllocationController::cancel
 * @see app/Http/Controllers/BudgetAllocationController.php:189
 * @route '/budget/{allocation}/cancel'
 */
export const cancel = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
});

cancel.definition = {
    methods: ['post'],
    url: '/budget/{allocation}/cancel',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\BudgetAllocationController::cancel
 * @see app/Http/Controllers/BudgetAllocationController.php:189
 * @route '/budget/{allocation}/cancel'
 */
cancel.url = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { allocation: args };
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { allocation: args.id };
    }

    if (Array.isArray(args)) {
        args = {
            allocation: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        allocation:
            typeof args.allocation === 'object'
                ? args.allocation.id
                : args.allocation,
    };

    return (
        cancel.definition.url
            .replace('{allocation}', parsedArgs.allocation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\BudgetAllocationController::cancel
 * @see app/Http/Controllers/BudgetAllocationController.php:189
 * @route '/budget/{allocation}/cancel'
 */
cancel.post = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::cancel
 * @see app/Http/Controllers/BudgetAllocationController.php:189
 * @route '/budget/{allocation}/cancel'
 */
const cancelForm = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: cancel.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\BudgetAllocationController::cancel
 * @see app/Http/Controllers/BudgetAllocationController.php:189
 * @route '/budget/{allocation}/cancel'
 */
cancelForm.post = (
    args:
        | { allocation: number | { id: number } }
        | [allocation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: cancel.url(args, options),
    method: 'post',
});

cancel.form = cancelForm;

const budget = {
    index: Object.assign(index, index),
    create: Object.assign(create, create),
    store: Object.assign(store, store),
    requests: Object.assign(requests, requests),
    pdf: Object.assign(pdf, pdf),
    print: Object.assign(print, print),
    show: Object.assign(show, show),
    accept: Object.assign(accept, accept),
    cancel: Object.assign(cancel, cancel),
};

export default budget;
