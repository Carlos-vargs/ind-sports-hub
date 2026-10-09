import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\FederationCatalogController::store
 * @see app/Http/Controllers/FederationCatalogController.php:70
 * @route '/federations/{federation}/catalog/modalities'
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
    url: '/federations/{federation}/catalog/modalities',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\FederationCatalogController::store
 * @see app/Http/Controllers/FederationCatalogController.php:70
 * @route '/federations/{federation}/catalog/modalities'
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
 * @see app/Http/Controllers/FederationCatalogController.php:70
 * @route '/federations/{federation}/catalog/modalities'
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
 * @see app/Http/Controllers/FederationCatalogController.php:70
 * @route '/federations/{federation}/catalog/modalities'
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
 * @see app/Http/Controllers/FederationCatalogController.php:70
 * @route '/federations/{federation}/catalog/modalities'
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
 * @see app/Http/Controllers/FederationCatalogController.php:70
 * @route '/federations/{federation}/catalog/modalities/{modality}'
 */
export const update = (
    args:
        | {
              federation: number | { id: number };
              modality: number | { id: number };
          }
        | [
              federation: number | { id: number },
              modality: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/federations/{federation}/catalog/modalities/{modality}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\FederationCatalogController::update
 * @see app/Http/Controllers/FederationCatalogController.php:70
 * @route '/federations/{federation}/catalog/modalities/{modality}'
 */
update.url = (
    args:
        | {
              federation: number | { id: number };
              modality: number | { id: number };
          }
        | [
              federation: number | { id: number },
              modality: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            federation: args[0],
            modality: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
        modality:
            typeof args.modality === 'object'
                ? args.modality.id
                : args.modality,
    };

    return (
        update.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{modality}', parsedArgs.modality.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationCatalogController::update
 * @see app/Http/Controllers/FederationCatalogController.php:70
 * @route '/federations/{federation}/catalog/modalities/{modality}'
 */
update.patch = (
    args:
        | {
              federation: number | { id: number };
              modality: number | { id: number };
          }
        | [
              federation: number | { id: number },
              modality: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\FederationCatalogController::update
 * @see app/Http/Controllers/FederationCatalogController.php:70
 * @route '/federations/{federation}/catalog/modalities/{modality}'
 */
const updateForm = (
    args:
        | {
              federation: number | { id: number };
              modality: number | { id: number };
          }
        | [
              federation: number | { id: number },
              modality: number | { id: number },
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
 * @see app/Http/Controllers/FederationCatalogController.php:70
 * @route '/federations/{federation}/catalog/modalities/{modality}'
 */
updateForm.patch = (
    args:
        | {
              federation: number | { id: number };
              modality: number | { id: number };
          }
        | [
              federation: number | { id: number },
              modality: number | { id: number },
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

const modalities = {
    store: Object.assign(store, store),
    update: Object.assign(update, update),
};

export default modalities;
