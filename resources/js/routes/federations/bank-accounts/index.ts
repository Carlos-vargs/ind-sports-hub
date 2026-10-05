import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\FederationBankAccountsController::edit
 * @see app/Http/Controllers/FederationBankAccountsController.php:18
 * @route '/federations/{federation}/bank-accounts'
 */
export const edit = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
});

edit.definition = {
    methods: ['get', 'head'],
    url: '/federations/{federation}/bank-accounts',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\FederationBankAccountsController::edit
 * @see app/Http/Controllers/FederationBankAccountsController.php:18
 * @route '/federations/{federation}/bank-accounts'
 */
edit.url = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { federation: args };
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { federation: args.id };
    }

    if (Array.isArray(args)) {
        args = {
            federation: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
    };

    return (
        edit.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationBankAccountsController::edit
 * @see app/Http/Controllers/FederationBankAccountsController.php:18
 * @route '/federations/{federation}/bank-accounts'
 */
edit.get = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationBankAccountsController::edit
 * @see app/Http/Controllers/FederationBankAccountsController.php:18
 * @route '/federations/{federation}/bank-accounts'
 */
edit.head = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\FederationBankAccountsController::edit
 * @see app/Http/Controllers/FederationBankAccountsController.php:18
 * @route '/federations/{federation}/bank-accounts'
 */
const editForm = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationBankAccountsController::edit
 * @see app/Http/Controllers/FederationBankAccountsController.php:18
 * @route '/federations/{federation}/bank-accounts'
 */
editForm.get = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationBankAccountsController::edit
 * @see app/Http/Controllers/FederationBankAccountsController.php:18
 * @route '/federations/{federation}/bank-accounts'
 */
editForm.head = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: edit.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

edit.form = editForm;

/**
 * @see \App\Http\Controllers\FederationBankAccountsController::update
 * @see app/Http/Controllers/FederationBankAccountsController.php:29
 * @route '/federations/{federation}/bank-accounts'
 */
export const update = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
});

update.definition = {
    methods: ['put'],
    url: '/federations/{federation}/bank-accounts',
} satisfies RouteDefinition<['put']>;

/**
 * @see \App\Http\Controllers\FederationBankAccountsController::update
 * @see app/Http/Controllers/FederationBankAccountsController.php:29
 * @route '/federations/{federation}/bank-accounts'
 */
update.url = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { federation: args };
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { federation: args.id };
    }

    if (Array.isArray(args)) {
        args = {
            federation: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
    };

    return (
        update.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationBankAccountsController::update
 * @see app/Http/Controllers/FederationBankAccountsController.php:29
 * @route '/federations/{federation}/bank-accounts'
 */
update.put = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
});

/**
 * @see \App\Http\Controllers\FederationBankAccountsController::update
 * @see app/Http/Controllers/FederationBankAccountsController.php:29
 * @route '/federations/{federation}/bank-accounts'
 */
const updateForm = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationBankAccountsController::update
 * @see app/Http/Controllers/FederationBankAccountsController.php:29
 * @route '/federations/{federation}/bank-accounts'
 */
updateForm.put = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

update.form = updateForm;

const bankAccounts = {
    edit: Object.assign(edit, edit),
    update: Object.assign(update, update),
};

export default bankAccounts;
