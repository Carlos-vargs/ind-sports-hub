import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../wayfinder';
import memberships from './memberships';
/**
 * @see \App\Http\Controllers\NationalTeamController::index
 * @see app/Http/Controllers/NationalTeamController.php:19
 * @route '/federations/{federation}/teams'
 */
export const index = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/federations/{federation}/teams',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\NationalTeamController::index
 * @see app/Http/Controllers/NationalTeamController.php:19
 * @route '/federations/{federation}/teams'
 */
index.url = (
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
        index.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\NationalTeamController::index
 * @see app/Http/Controllers/NationalTeamController.php:19
 * @route '/federations/{federation}/teams'
 */
index.get = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\NationalTeamController::index
 * @see app/Http/Controllers/NationalTeamController.php:19
 * @route '/federations/{federation}/teams'
 */
index.head = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\NationalTeamController::index
 * @see app/Http/Controllers/NationalTeamController.php:19
 * @route '/federations/{federation}/teams'
 */
const indexForm = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\NationalTeamController::index
 * @see app/Http/Controllers/NationalTeamController.php:19
 * @route '/federations/{federation}/teams'
 */
indexForm.get = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\NationalTeamController::index
 * @see app/Http/Controllers/NationalTeamController.php:19
 * @route '/federations/{federation}/teams'
 */
indexForm.head = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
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
 * @see \App\Http\Controllers\NationalTeamController::store
 * @see app/Http/Controllers/NationalTeamController.php:58
 * @route '/federations/{federation}/teams'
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
    url: '/federations/{federation}/teams',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\NationalTeamController::store
 * @see app/Http/Controllers/NationalTeamController.php:58
 * @route '/federations/{federation}/teams'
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
 * @see \App\Http\Controllers\NationalTeamController::store
 * @see app/Http/Controllers/NationalTeamController.php:58
 * @route '/federations/{federation}/teams'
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
 * @see \App\Http\Controllers\NationalTeamController::store
 * @see app/Http/Controllers/NationalTeamController.php:58
 * @route '/federations/{federation}/teams'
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
 * @see \App\Http\Controllers\NationalTeamController::store
 * @see app/Http/Controllers/NationalTeamController.php:58
 * @route '/federations/{federation}/teams'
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
 * @see \App\Http\Controllers\NationalTeamController::update
 * @see app/Http/Controllers/NationalTeamController.php:65
 * @route '/federations/{federation}/teams/{team}'
 */
export const update = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/federations/{federation}/teams/{team}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\NationalTeamController::update
 * @see app/Http/Controllers/NationalTeamController.php:65
 * @route '/federations/{federation}/teams/{team}'
 */
update.url = (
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
        update.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{team}', parsedArgs.team.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\NationalTeamController::update
 * @see app/Http/Controllers/NationalTeamController.php:65
 * @route '/federations/{federation}/teams/{team}'
 */
update.patch = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\NationalTeamController::update
 * @see app/Http/Controllers/NationalTeamController.php:65
 * @route '/federations/{federation}/teams/{team}'
 */
const updateForm = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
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
 * @see app/Http/Controllers/NationalTeamController.php:65
 * @route '/federations/{federation}/teams/{team}'
 */
updateForm.patch = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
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
 * @see \App\Http\Controllers\NationalTeamController::candidates
 * @see app/Http/Controllers/NationalTeamController.php:42
 * @route '/federations/{federation}/teams/{team}/candidates'
 */
export const candidates = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: candidates.url(args, options),
    method: 'get',
});

candidates.definition = {
    methods: ['get', 'head'],
    url: '/federations/{federation}/teams/{team}/candidates',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\NationalTeamController::candidates
 * @see app/Http/Controllers/NationalTeamController.php:42
 * @route '/federations/{federation}/teams/{team}/candidates'
 */
candidates.url = (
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
        candidates.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{team}', parsedArgs.team.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\NationalTeamController::candidates
 * @see app/Http/Controllers/NationalTeamController.php:42
 * @route '/federations/{federation}/teams/{team}/candidates'
 */
candidates.get = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: candidates.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\NationalTeamController::candidates
 * @see app/Http/Controllers/NationalTeamController.php:42
 * @route '/federations/{federation}/teams/{team}/candidates'
 */
candidates.head = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: candidates.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\NationalTeamController::candidates
 * @see app/Http/Controllers/NationalTeamController.php:42
 * @route '/federations/{federation}/teams/{team}/candidates'
 */
const candidatesForm = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: candidates.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\NationalTeamController::candidates
 * @see app/Http/Controllers/NationalTeamController.php:42
 * @route '/federations/{federation}/teams/{team}/candidates'
 */
candidatesForm.get = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: candidates.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\NationalTeamController::candidates
 * @see app/Http/Controllers/NationalTeamController.php:42
 * @route '/federations/{federation}/teams/{team}/candidates'
 */
candidatesForm.head = (
    args:
        | { federation: number | { id: number }; team: number | { id: number } }
        | [federation: number | { id: number }, team: number | { id: number }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: candidates.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

candidates.form = candidatesForm;

const teams = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    memberships: Object.assign(memberships, memberships),
    candidates: Object.assign(candidates, candidates),
};

export default teams;
