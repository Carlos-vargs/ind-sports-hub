import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\NationalTeamController::index
 * @see app/Http/Controllers/NationalTeamController.php:24
 * @route '/federations/{federation}/teams/{team}/memberships'
 */
export const index = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/federations/{federation}/teams/{team}/memberships',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\NationalTeamController::index
 * @see app/Http/Controllers/NationalTeamController.php:24
 * @route '/federations/{federation}/teams/{team}/memberships'
 */
index.url = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            federation: args[0],
            team: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
        team: typeof args.team === 'object' ? args.team.id : args.team,
    };

    return (
        index.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{team}', parsedArgs.team.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\NationalTeamController::index
 * @see app/Http/Controllers/NationalTeamController.php:24
 * @route '/federations/{federation}/teams/{team}/memberships'
 */
index.get = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\NationalTeamController::index
 * @see app/Http/Controllers/NationalTeamController.php:24
 * @route '/federations/{federation}/teams/{team}/memberships'
 */
index.head = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\NationalTeamController::index
 * @see app/Http/Controllers/NationalTeamController.php:24
 * @route '/federations/{federation}/teams/{team}/memberships'
 */
const indexForm = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\NationalTeamController::index
 * @see app/Http/Controllers/NationalTeamController.php:24
 * @route '/federations/{federation}/teams/{team}/memberships'
 */
indexForm.get = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\NationalTeamController::index
 * @see app/Http/Controllers/NationalTeamController.php:24
 * @route '/federations/{federation}/teams/{team}/memberships'
 */
indexForm.head = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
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
 * @see \App\Http\Controllers\NationalTeamController::store
 * @see app/Http/Controllers/NationalTeamController.php:73
 * @route '/federations/{federation}/teams/{team}/memberships'
 */
export const store = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/federations/{federation}/teams/{team}/memberships',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\NationalTeamController::store
 * @see app/Http/Controllers/NationalTeamController.php:73
 * @route '/federations/{federation}/teams/{team}/memberships'
 */
store.url = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            federation: args[0],
            team: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
        team: typeof args.team === 'object' ? args.team.id : args.team,
    };

    return (
        store.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{team}', parsedArgs.team.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\NationalTeamController::store
 * @see app/Http/Controllers/NationalTeamController.php:73
 * @route '/federations/{federation}/teams/{team}/memberships'
 */
store.post = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\NationalTeamController::store
 * @see app/Http/Controllers/NationalTeamController.php:73
 * @route '/federations/{federation}/teams/{team}/memberships'
 */
const storeForm = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\NationalTeamController::store
 * @see app/Http/Controllers/NationalTeamController.php:73
 * @route '/federations/{federation}/teams/{team}/memberships'
 */
storeForm.post = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

store.form = storeForm;

/**
 * @see \App\Http\Controllers\NationalTeamController::bulk
 * @see app/Http/Controllers/NationalTeamController.php:89
 * @route '/federations/{federation}/teams/{team}/memberships/bulk'
 */
export const bulk = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: bulk.url(args, options),
    method: 'post',
});

bulk.definition = {
    methods: ['post'],
    url: '/federations/{federation}/teams/{team}/memberships/bulk',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\NationalTeamController::bulk
 * @see app/Http/Controllers/NationalTeamController.php:89
 * @route '/federations/{federation}/teams/{team}/memberships/bulk'
 */
bulk.url = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            federation: args[0],
            team: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
        team: typeof args.team === 'object' ? args.team.id : args.team,
    };

    return (
        bulk.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{team}', parsedArgs.team.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\NationalTeamController::bulk
 * @see app/Http/Controllers/NationalTeamController.php:89
 * @route '/federations/{federation}/teams/{team}/memberships/bulk'
 */
bulk.post = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: bulk.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\NationalTeamController::bulk
 * @see app/Http/Controllers/NationalTeamController.php:89
 * @route '/federations/{federation}/teams/{team}/memberships/bulk'
 */
const bulkForm = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: bulk.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\NationalTeamController::bulk
 * @see app/Http/Controllers/NationalTeamController.php:89
 * @route '/federations/{federation}/teams/{team}/memberships/bulk'
 */
bulkForm.post = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: bulk.url(args, options),
    method: 'post',
});

bulk.form = bulkForm;

/**
 * @see \App\Http\Controllers\NationalTeamController::update
 * @see app/Http/Controllers/NationalTeamController.php:107
 * @route '/federations/{federation}/teams/{team}/memberships/{membership}'
 */
export const update = (
    args:
        | {
              federation: number | { id: number };
              team: number | { id: number };
              membership: number | { id: number };
          }
        | [
              federation: number | { id: number },
              team: number | { id: number },
              membership: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/federations/{federation}/teams/{team}/memberships/{membership}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\NationalTeamController::update
 * @see app/Http/Controllers/NationalTeamController.php:107
 * @route '/federations/{federation}/teams/{team}/memberships/{membership}'
 */
update.url = (
    args:
        | {
              federation: number | { id: number };
              team: number | { id: number };
              membership: number | { id: number };
          }
        | [
              federation: number | { id: number },
              team: number | { id: number },
              membership: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            federation: args[0],
            team: args[1],
            membership: args[2],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
        team: typeof args.team === 'object' ? args.team.id : args.team,
        membership:
            typeof args.membership === 'object'
                ? args.membership.id
                : args.membership,
    };

    return (
        update.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{team}', parsedArgs.team.toString())
            .replace('{membership}', parsedArgs.membership.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\NationalTeamController::update
 * @see app/Http/Controllers/NationalTeamController.php:107
 * @route '/federations/{federation}/teams/{team}/memberships/{membership}'
 */
update.patch = (
    args:
        | {
              federation: number | { id: number };
              team: number | { id: number };
              membership: number | { id: number };
          }
        | [
              federation: number | { id: number },
              team: number | { id: number },
              membership: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\NationalTeamController::update
 * @see app/Http/Controllers/NationalTeamController.php:107
 * @route '/federations/{federation}/teams/{team}/memberships/{membership}'
 */
const updateForm = (
    args:
        | {
              federation: number | { id: number };
              team: number | { id: number };
              membership: number | { id: number };
          }
        | [
              federation: number | { id: number },
              team: number | { id: number },
              membership: number | { id: number },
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
 * @see \App\Http\Controllers\NationalTeamController::update
 * @see app/Http/Controllers/NationalTeamController.php:107
 * @route '/federations/{federation}/teams/{team}/memberships/{membership}'
 */
updateForm.patch = (
    args:
        | {
              federation: number | { id: number };
              team: number | { id: number };
              membership: number | { id: number };
          }
        | [
              federation: number | { id: number },
              team: number | { id: number },
              membership: number | { id: number },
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

const memberships = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    bulk: Object.assign(bulk, bulk),
    update: Object.assign(update, update),
};

export default memberships;
