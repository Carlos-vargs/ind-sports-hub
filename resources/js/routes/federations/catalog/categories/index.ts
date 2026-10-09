import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\FederationCatalogController::store
 * @see app/Http/Controllers/FederationCatalogController.php:22
 * @route '/federations/{federation}/catalog/categories'
 */
export const store = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/federations/{federation}/catalog/categories',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\FederationCatalogController::store
 * @see app/Http/Controllers/FederationCatalogController.php:22
 * @route '/federations/{federation}/catalog/categories'
 */
store.url = (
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
        store.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationCatalogController::store
 * @see app/Http/Controllers/FederationCatalogController.php:22
 * @route '/federations/{federation}/catalog/categories'
 */
store.post = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationCatalogController::store
 * @see app/Http/Controllers/FederationCatalogController.php:22
 * @route '/federations/{federation}/catalog/categories'
 */
const storeForm = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationCatalogController::store
 * @see app/Http/Controllers/FederationCatalogController.php:22
 * @route '/federations/{federation}/catalog/categories'
 */
storeForm.post = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

store.form = storeForm;

/**
 * @see \App\Http\Controllers\FederationCatalogController::update
 * @see app/Http/Controllers/FederationCatalogController.php:22
 * @route '/federations/{federation}/catalog/categories/{categoryBase}'
 */
export const update = (
    args:
        | {
              federation: number | { id: number };
              categoryBase: number | { id: number };
          }
        | [
              federation: number | { id: number },
              categoryBase: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/federations/{federation}/catalog/categories/{categoryBase}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\FederationCatalogController::update
 * @see app/Http/Controllers/FederationCatalogController.php:22
 * @route '/federations/{federation}/catalog/categories/{categoryBase}'
 */
update.url = (
    args:
        | {
              federation: number | { id: number };
              categoryBase: number | { id: number };
          }
        | [
              federation: number | { id: number },
              categoryBase: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            federation: args[0],
            categoryBase: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
        categoryBase:
            typeof args.categoryBase === 'object'
                ? args.categoryBase.id
                : args.categoryBase,
    };

    return (
        update.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{categoryBase}', parsedArgs.categoryBase.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationCatalogController::update
 * @see app/Http/Controllers/FederationCatalogController.php:22
 * @route '/federations/{federation}/catalog/categories/{categoryBase}'
 */
update.patch = (
    args:
        | {
              federation: number | { id: number };
              categoryBase: number | { id: number };
          }
        | [
              federation: number | { id: number },
              categoryBase: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\FederationCatalogController::update
 * @see app/Http/Controllers/FederationCatalogController.php:22
 * @route '/federations/{federation}/catalog/categories/{categoryBase}'
 */
const updateForm = (
    args:
        | {
              federation: number | { id: number };
              categoryBase: number | { id: number };
          }
        | [
              federation: number | { id: number },
              categoryBase: number | { id: number },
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
 * @see \App\Http\Controllers\FederationCatalogController::update
 * @see app/Http/Controllers/FederationCatalogController.php:22
 * @route '/federations/{federation}/catalog/categories/{categoryBase}'
 */
updateForm.patch = (
    args:
        | {
              federation: number | { id: number };
              categoryBase: number | { id: number };
          }
        | [
              federation: number | { id: number },
              categoryBase: number | { id: number },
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

const categories = {
    store: Object.assign(store, store),
    update: Object.assign(update, update),
};

export default categories;
