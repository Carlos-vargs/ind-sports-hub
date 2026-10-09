import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\FederationCatalogController::category
 * @see app/Http/Controllers/FederationCatalogController.php:22
 * @route '/federations/{federation}/catalog/categories'
 */
const category023cbc96da161edf60eeb865f301a6f4 = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: category023cbc96da161edf60eeb865f301a6f4.url(args, options),
    method: 'post',
});

category023cbc96da161edf60eeb865f301a6f4.definition = {
    methods: ['post'],
    url: '/federations/{federation}/catalog/categories',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\FederationCatalogController::category
 * @see app/Http/Controllers/FederationCatalogController.php:22
 * @route '/federations/{federation}/catalog/categories'
 */
category023cbc96da161edf60eeb865f301a6f4.url = (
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
        category023cbc96da161edf60eeb865f301a6f4.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationCatalogController::category
 * @see app/Http/Controllers/FederationCatalogController.php:22
 * @route '/federations/{federation}/catalog/categories'
 */
category023cbc96da161edf60eeb865f301a6f4.post = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: category023cbc96da161edf60eeb865f301a6f4.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationCatalogController::category
 * @see app/Http/Controllers/FederationCatalogController.php:22
 * @route '/federations/{federation}/catalog/categories'
 */
const category023cbc96da161edf60eeb865f301a6f4Form = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: category023cbc96da161edf60eeb865f301a6f4.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationCatalogController::category
 * @see app/Http/Controllers/FederationCatalogController.php:22
 * @route '/federations/{federation}/catalog/categories'
 */
category023cbc96da161edf60eeb865f301a6f4Form.post = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: category023cbc96da161edf60eeb865f301a6f4.url(args, options),
    method: 'post',
});

category023cbc96da161edf60eeb865f301a6f4.form =
    category023cbc96da161edf60eeb865f301a6f4Form;
/**
 * @see \App\Http\Controllers\FederationCatalogController::category
 * @see app/Http/Controllers/FederationCatalogController.php:22
 * @route '/federations/{federation}/catalog/categories/{categoryBase}'
 */
const category6245a921be0ee9c7ac77849f203d229b = (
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
    url: category6245a921be0ee9c7ac77849f203d229b.url(args, options),
    method: 'patch',
});

category6245a921be0ee9c7ac77849f203d229b.definition = {
    methods: ['patch'],
    url: '/federations/{federation}/catalog/categories/{categoryBase}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\FederationCatalogController::category
 * @see app/Http/Controllers/FederationCatalogController.php:22
 * @route '/federations/{federation}/catalog/categories/{categoryBase}'
 */
category6245a921be0ee9c7ac77849f203d229b.url = (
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
        category6245a921be0ee9c7ac77849f203d229b.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{categoryBase}', parsedArgs.categoryBase.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationCatalogController::category
 * @see app/Http/Controllers/FederationCatalogController.php:22
 * @route '/federations/{federation}/catalog/categories/{categoryBase}'
 */
category6245a921be0ee9c7ac77849f203d229b.patch = (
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
    url: category6245a921be0ee9c7ac77849f203d229b.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\FederationCatalogController::category
 * @see app/Http/Controllers/FederationCatalogController.php:22
 * @route '/federations/{federation}/catalog/categories/{categoryBase}'
 */
const category6245a921be0ee9c7ac77849f203d229bForm = (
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
    action: category6245a921be0ee9c7ac77849f203d229b.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationCatalogController::category
 * @see app/Http/Controllers/FederationCatalogController.php:22
 * @route '/federations/{federation}/catalog/categories/{categoryBase}'
 */
category6245a921be0ee9c7ac77849f203d229bForm.patch = (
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
    action: category6245a921be0ee9c7ac77849f203d229b.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

category6245a921be0ee9c7ac77849f203d229b.form =
    category6245a921be0ee9c7ac77849f203d229bForm;

/**
 * Multiple routes resolve to \App\Http\Controllers\FederationCatalogController::category, so this export is a
 * dictionary keyed by URI rather than a callable. Call a specific route with `category['<uri>'](...)`,
 * or import the route by name from your generated `routes/` directory.
 */
export const category = {
    '/federations/{federation}/catalog/categories':
        category023cbc96da161edf60eeb865f301a6f4,
    '/federations/{federation}/catalog/categories/{categoryBase}':
        category6245a921be0ee9c7ac77849f203d229b,
};

/**
 * @see \App\Http\Controllers\FederationCatalogController::type
 * @see app/Http/Controllers/FederationCatalogController.php:41
 * @route '/federations/{federation}/catalog/categories/{categoryBase}/types'
 */
const typeea94833c219b6b3a3921f2201e0a74d7 = (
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
): RouteDefinition<'post'> => ({
    url: typeea94833c219b6b3a3921f2201e0a74d7.url(args, options),
    method: 'post',
});

typeea94833c219b6b3a3921f2201e0a74d7.definition = {
    methods: ['post'],
    url: '/federations/{federation}/catalog/categories/{categoryBase}/types',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\FederationCatalogController::type
 * @see app/Http/Controllers/FederationCatalogController.php:41
 * @route '/federations/{federation}/catalog/categories/{categoryBase}/types'
 */
typeea94833c219b6b3a3921f2201e0a74d7.url = (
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
        typeea94833c219b6b3a3921f2201e0a74d7.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{categoryBase}', parsedArgs.categoryBase.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationCatalogController::type
 * @see app/Http/Controllers/FederationCatalogController.php:41
 * @route '/federations/{federation}/catalog/categories/{categoryBase}/types'
 */
typeea94833c219b6b3a3921f2201e0a74d7.post = (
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
): RouteDefinition<'post'> => ({
    url: typeea94833c219b6b3a3921f2201e0a74d7.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationCatalogController::type
 * @see app/Http/Controllers/FederationCatalogController.php:41
 * @route '/federations/{federation}/catalog/categories/{categoryBase}/types'
 */
const typeea94833c219b6b3a3921f2201e0a74d7Form = (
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
    action: typeea94833c219b6b3a3921f2201e0a74d7.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationCatalogController::type
 * @see app/Http/Controllers/FederationCatalogController.php:41
 * @route '/federations/{federation}/catalog/categories/{categoryBase}/types'
 */
typeea94833c219b6b3a3921f2201e0a74d7Form.post = (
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
    action: typeea94833c219b6b3a3921f2201e0a74d7.url(args, options),
    method: 'post',
});

typeea94833c219b6b3a3921f2201e0a74d7.form =
    typeea94833c219b6b3a3921f2201e0a74d7Form;
/**
 * @see \App\Http\Controllers\FederationCatalogController::type
 * @see app/Http/Controllers/FederationCatalogController.php:41
 * @route '/federations/{federation}/catalog/categories/{categoryBase}/types/{categoryType}'
 */
const type21282c2fa15114f229e605174df63d74 = (
    args:
        | {
              federation: number | { id: number };
              categoryBase: number | { id: number };
              categoryType: number | { id: number };
          }
        | [
              federation: number | { id: number },
              categoryBase: number | { id: number },
              categoryType: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: type21282c2fa15114f229e605174df63d74.url(args, options),
    method: 'patch',
});

type21282c2fa15114f229e605174df63d74.definition = {
    methods: ['patch'],
    url: '/federations/{federation}/catalog/categories/{categoryBase}/types/{categoryType}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\FederationCatalogController::type
 * @see app/Http/Controllers/FederationCatalogController.php:41
 * @route '/federations/{federation}/catalog/categories/{categoryBase}/types/{categoryType}'
 */
type21282c2fa15114f229e605174df63d74.url = (
    args:
        | {
              federation: number | { id: number };
              categoryBase: number | { id: number };
              categoryType: number | { id: number };
          }
        | [
              federation: number | { id: number },
              categoryBase: number | { id: number },
              categoryType: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            federation: args[0],
            categoryBase: args[1],
            categoryType: args[2],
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
        categoryType:
            typeof args.categoryType === 'object'
                ? args.categoryType.id
                : args.categoryType,
    };

    return (
        type21282c2fa15114f229e605174df63d74.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{categoryBase}', parsedArgs.categoryBase.toString())
            .replace('{categoryType}', parsedArgs.categoryType.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationCatalogController::type
 * @see app/Http/Controllers/FederationCatalogController.php:41
 * @route '/federations/{federation}/catalog/categories/{categoryBase}/types/{categoryType}'
 */
type21282c2fa15114f229e605174df63d74.patch = (
    args:
        | {
              federation: number | { id: number };
              categoryBase: number | { id: number };
              categoryType: number | { id: number };
          }
        | [
              federation: number | { id: number },
              categoryBase: number | { id: number },
              categoryType: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: type21282c2fa15114f229e605174df63d74.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\FederationCatalogController::type
 * @see app/Http/Controllers/FederationCatalogController.php:41
 * @route '/federations/{federation}/catalog/categories/{categoryBase}/types/{categoryType}'
 */
const type21282c2fa15114f229e605174df63d74Form = (
    args:
        | {
              federation: number | { id: number };
              categoryBase: number | { id: number };
              categoryType: number | { id: number };
          }
        | [
              federation: number | { id: number },
              categoryBase: number | { id: number },
              categoryType: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: type21282c2fa15114f229e605174df63d74.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationCatalogController::type
 * @see app/Http/Controllers/FederationCatalogController.php:41
 * @route '/federations/{federation}/catalog/categories/{categoryBase}/types/{categoryType}'
 */
type21282c2fa15114f229e605174df63d74Form.patch = (
    args:
        | {
              federation: number | { id: number };
              categoryBase: number | { id: number };
              categoryType: number | { id: number };
          }
        | [
              federation: number | { id: number },
              categoryBase: number | { id: number },
              categoryType: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: type21282c2fa15114f229e605174df63d74.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

type21282c2fa15114f229e605174df63d74.form =
    type21282c2fa15114f229e605174df63d74Form;

/**
 * Multiple routes resolve to \App\Http\Controllers\FederationCatalogController::type, so this export is a
 * dictionary keyed by URI rather than a callable. Call a specific route with `type['<uri>'](...)`,
 * or import the route by name from your generated `routes/` directory.
 */
export const type = {
    '/federations/{federation}/catalog/categories/{categoryBase}/types':
        typeea94833c219b6b3a3921f2201e0a74d7,
    '/federations/{federation}/catalog/categories/{categoryBase}/types/{categoryType}':
        type21282c2fa15114f229e605174df63d74,
};

/**
 * @see \App\Http\Controllers\FederationCatalogController::modality
 * @see app/Http/Controllers/FederationCatalogController.php:70
 * @route '/federations/{federation}/catalog/modalities'
 */
const modality00ffe31f28387131a5db451bdc0f5517 = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: modality00ffe31f28387131a5db451bdc0f5517.url(args, options),
    method: 'post',
});

modality00ffe31f28387131a5db451bdc0f5517.definition = {
    methods: ['post'],
    url: '/federations/{federation}/catalog/modalities',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\FederationCatalogController::modality
 * @see app/Http/Controllers/FederationCatalogController.php:70
 * @route '/federations/{federation}/catalog/modalities'
 */
modality00ffe31f28387131a5db451bdc0f5517.url = (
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
        modality00ffe31f28387131a5db451bdc0f5517.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationCatalogController::modality
 * @see app/Http/Controllers/FederationCatalogController.php:70
 * @route '/federations/{federation}/catalog/modalities'
 */
modality00ffe31f28387131a5db451bdc0f5517.post = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: modality00ffe31f28387131a5db451bdc0f5517.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationCatalogController::modality
 * @see app/Http/Controllers/FederationCatalogController.php:70
 * @route '/federations/{federation}/catalog/modalities'
 */
const modality00ffe31f28387131a5db451bdc0f5517Form = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: modality00ffe31f28387131a5db451bdc0f5517.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationCatalogController::modality
 * @see app/Http/Controllers/FederationCatalogController.php:70
 * @route '/federations/{federation}/catalog/modalities'
 */
modality00ffe31f28387131a5db451bdc0f5517Form.post = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: modality00ffe31f28387131a5db451bdc0f5517.url(args, options),
    method: 'post',
});

modality00ffe31f28387131a5db451bdc0f5517.form =
    modality00ffe31f28387131a5db451bdc0f5517Form;
/**
 * @see \App\Http\Controllers\FederationCatalogController::modality
 * @see app/Http/Controllers/FederationCatalogController.php:70
 * @route '/federations/{federation}/catalog/modalities/{modality}'
 */
const modalityccdefbd2e0a86da457a00fe399fb37f8 = (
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
    url: modalityccdefbd2e0a86da457a00fe399fb37f8.url(args, options),
    method: 'patch',
});

modalityccdefbd2e0a86da457a00fe399fb37f8.definition = {
    methods: ['patch'],
    url: '/federations/{federation}/catalog/modalities/{modality}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\FederationCatalogController::modality
 * @see app/Http/Controllers/FederationCatalogController.php:70
 * @route '/federations/{federation}/catalog/modalities/{modality}'
 */
modalityccdefbd2e0a86da457a00fe399fb37f8.url = (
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
        modalityccdefbd2e0a86da457a00fe399fb37f8.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{modality}', parsedArgs.modality.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationCatalogController::modality
 * @see app/Http/Controllers/FederationCatalogController.php:70
 * @route '/federations/{federation}/catalog/modalities/{modality}'
 */
modalityccdefbd2e0a86da457a00fe399fb37f8.patch = (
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
    url: modalityccdefbd2e0a86da457a00fe399fb37f8.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\FederationCatalogController::modality
 * @see app/Http/Controllers/FederationCatalogController.php:70
 * @route '/federations/{federation}/catalog/modalities/{modality}'
 */
const modalityccdefbd2e0a86da457a00fe399fb37f8Form = (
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
    action: modalityccdefbd2e0a86da457a00fe399fb37f8.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationCatalogController::modality
 * @see app/Http/Controllers/FederationCatalogController.php:70
 * @route '/federations/{federation}/catalog/modalities/{modality}'
 */
modalityccdefbd2e0a86da457a00fe399fb37f8Form.patch = (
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
    action: modalityccdefbd2e0a86da457a00fe399fb37f8.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

modalityccdefbd2e0a86da457a00fe399fb37f8.form =
    modalityccdefbd2e0a86da457a00fe399fb37f8Form;

/**
 * Multiple routes resolve to \App\Http\Controllers\FederationCatalogController::modality, so this export is a
 * dictionary keyed by URI rather than a callable. Call a specific route with `modality['<uri>'](...)`,
 * or import the route by name from your generated `routes/` directory.
 */
export const modality = {
    '/federations/{federation}/catalog/modalities':
        modality00ffe31f28387131a5db451bdc0f5517,
    '/federations/{federation}/catalog/modalities/{modality}':
        modalityccdefbd2e0a86da457a00fe399fb37f8,
};

const FederationCatalogController = { category, type, modality };

export default FederationCatalogController;
