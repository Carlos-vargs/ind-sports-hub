import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\FederationController::index
 * @see app/Http/Controllers/FederationController.php:29
 * @route '/federations'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/federations',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\FederationController::index
 * @see app/Http/Controllers/FederationController.php:29
 * @route '/federations'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\FederationController::index
 * @see app/Http/Controllers/FederationController.php:29
 * @route '/federations'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationController::index
 * @see app/Http/Controllers/FederationController.php:29
 * @route '/federations'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\FederationController::index
 * @see app/Http/Controllers/FederationController.php:29
 * @route '/federations'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationController::index
 * @see app/Http/Controllers/FederationController.php:29
 * @route '/federations'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationController::index
 * @see app/Http/Controllers/FederationController.php:29
 * @route '/federations'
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
 * @see \App\Http\Controllers\FederationController::create
 * @see app/Http/Controllers/FederationController.php:55
 * @route '/federations/create'
 */
export const create = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

create.definition = {
    methods: ['get', 'head'],
    url: '/federations/create',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\FederationController::create
 * @see app/Http/Controllers/FederationController.php:55
 * @route '/federations/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\FederationController::create
 * @see app/Http/Controllers/FederationController.php:55
 * @route '/federations/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationController::create
 * @see app/Http/Controllers/FederationController.php:55
 * @route '/federations/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\FederationController::create
 * @see app/Http/Controllers/FederationController.php:55
 * @route '/federations/create'
 */
const createForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationController::create
 * @see app/Http/Controllers/FederationController.php:55
 * @route '/federations/create'
 */
createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationController::create
 * @see app/Http/Controllers/FederationController.php:55
 * @route '/federations/create'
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
 * @see \App\Http\Controllers\FederationController::store
 * @see app/Http/Controllers/FederationController.php:60
 * @route '/federations'
 */
export const store = (
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/federations',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\FederationController::store
 * @see app/Http/Controllers/FederationController.php:60
 * @route '/federations'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\FederationController::store
 * @see app/Http/Controllers/FederationController.php:60
 * @route '/federations'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationController::store
 * @see app/Http/Controllers/FederationController.php:60
 * @route '/federations'
 */
const storeForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationController::store
 * @see app/Http/Controllers/FederationController.php:60
 * @route '/federations'
 */
storeForm.post = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

store.form = storeForm;

/**
 * @see \App\Http\Controllers\FederationController::edit
 * @see app/Http/Controllers/FederationController.php:74
 * @route '/federations/{federation}/edit'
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
    url: '/federations/{federation}/edit',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\FederationController::edit
 * @see app/Http/Controllers/FederationController.php:74
 * @route '/federations/{federation}/edit'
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
 * @see \App\Http\Controllers\FederationController::edit
 * @see app/Http/Controllers/FederationController.php:74
 * @route '/federations/{federation}/edit'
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
 * @see \App\Http\Controllers\FederationController::edit
 * @see app/Http/Controllers/FederationController.php:74
 * @route '/federations/{federation}/edit'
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
 * @see \App\Http\Controllers\FederationController::edit
 * @see app/Http/Controllers/FederationController.php:74
 * @route '/federations/{federation}/edit'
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
 * @see \App\Http\Controllers\FederationController::edit
 * @see app/Http/Controllers/FederationController.php:74
 * @route '/federations/{federation}/edit'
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
 * @see \App\Http\Controllers\FederationController::edit
 * @see app/Http/Controllers/FederationController.php:74
 * @route '/federations/{federation}/edit'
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
 * @see \App\Http\Controllers\FederationController::update
 * @see app/Http/Controllers/FederationController.php:93
 * @route '/federations/{federation}'
 */
export const update = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/federations/{federation}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\FederationController::update
 * @see app/Http/Controllers/FederationController.php:93
 * @route '/federations/{federation}'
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
 * @see \App\Http\Controllers\FederationController::update
 * @see app/Http/Controllers/FederationController.php:93
 * @route '/federations/{federation}'
 */
update.patch = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\FederationController::update
 * @see app/Http/Controllers/FederationController.php:93
 * @route '/federations/{federation}'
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
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationController::update
 * @see app/Http/Controllers/FederationController.php:93
 * @route '/federations/{federation}'
 */
updateForm.patch = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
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
 * @see \App\Http\Controllers\FederationController::show
 * @see app/Http/Controllers/FederationController.php:109
 * @route '/federations/{federation}'
 */
export const show = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

show.definition = {
    methods: ['get', 'head'],
    url: '/federations/{federation}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\FederationController::show
 * @see app/Http/Controllers/FederationController.php:109
 * @route '/federations/{federation}'
 */
show.url = (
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
        show.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationController::show
 * @see app/Http/Controllers/FederationController.php:109
 * @route '/federations/{federation}'
 */
show.get = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationController::show
 * @see app/Http/Controllers/FederationController.php:109
 * @route '/federations/{federation}'
 */
show.head = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\FederationController::show
 * @see app/Http/Controllers/FederationController.php:109
 * @route '/federations/{federation}'
 */
const showForm = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationController::show
 * @see app/Http/Controllers/FederationController.php:109
 * @route '/federations/{federation}'
 */
showForm.get = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationController::show
 * @see app/Http/Controllers/FederationController.php:109
 * @route '/federations/{federation}'
 */
showForm.head = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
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
 * @see \App\Http\Controllers\FederationController::activeAthletes
 * @see app/Http/Controllers/FederationController.php:174
 * @route '/federations/{federation}/athletes'
 */
export const activeAthletes = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: activeAthletes.url(args, options),
    method: 'get',
});

activeAthletes.definition = {
    methods: ['get', 'head'],
    url: '/federations/{federation}/athletes',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\FederationController::activeAthletes
 * @see app/Http/Controllers/FederationController.php:174
 * @route '/federations/{federation}/athletes'
 */
activeAthletes.url = (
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
        activeAthletes.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationController::activeAthletes
 * @see app/Http/Controllers/FederationController.php:174
 * @route '/federations/{federation}/athletes'
 */
activeAthletes.get = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: activeAthletes.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationController::activeAthletes
 * @see app/Http/Controllers/FederationController.php:174
 * @route '/federations/{federation}/athletes'
 */
activeAthletes.head = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: activeAthletes.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\FederationController::activeAthletes
 * @see app/Http/Controllers/FederationController.php:174
 * @route '/federations/{federation}/athletes'
 */
const activeAthletesForm = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: activeAthletes.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationController::activeAthletes
 * @see app/Http/Controllers/FederationController.php:174
 * @route '/federations/{federation}/athletes'
 */
activeAthletesForm.get = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: activeAthletes.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationController::activeAthletes
 * @see app/Http/Controllers/FederationController.php:174
 * @route '/federations/{federation}/athletes'
 */
activeAthletesForm.head = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: activeAthletes.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

activeAthletes.form = activeAthletesForm;

/**
 * @see \App\Http\Controllers\FederationController::updateProfile
 * @see app/Http/Controllers/FederationController.php:232
 * @route '/federations/{federation}/profile'
 */
export const updateProfile = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: updateProfile.url(args, options),
    method: 'patch',
});

updateProfile.definition = {
    methods: ['patch'],
    url: '/federations/{federation}/profile',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\FederationController::updateProfile
 * @see app/Http/Controllers/FederationController.php:232
 * @route '/federations/{federation}/profile'
 */
updateProfile.url = (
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
        updateProfile.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationController::updateProfile
 * @see app/Http/Controllers/FederationController.php:232
 * @route '/federations/{federation}/profile'
 */
updateProfile.patch = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: updateProfile.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\FederationController::updateProfile
 * @see app/Http/Controllers/FederationController.php:232
 * @route '/federations/{federation}/profile'
 */
const updateProfileForm = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: updateProfile.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationController::updateProfile
 * @see app/Http/Controllers/FederationController.php:232
 * @route '/federations/{federation}/profile'
 */
updateProfileForm.patch = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: updateProfile.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

updateProfile.form = updateProfileForm;

/**
 * @see \App\Http\Controllers\FederationController::updateMedia
 * @see app/Http/Controllers/FederationController.php:197
 * @route '/federations/{federation}/media'
 */
export const updateMedia = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: updateMedia.url(args, options),
    method: 'patch',
});

updateMedia.definition = {
    methods: ['patch'],
    url: '/federations/{federation}/media',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\FederationController::updateMedia
 * @see app/Http/Controllers/FederationController.php:197
 * @route '/federations/{federation}/media'
 */
updateMedia.url = (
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
        updateMedia.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationController::updateMedia
 * @see app/Http/Controllers/FederationController.php:197
 * @route '/federations/{federation}/media'
 */
updateMedia.patch = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: updateMedia.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\FederationController::updateMedia
 * @see app/Http/Controllers/FederationController.php:197
 * @route '/federations/{federation}/media'
 */
const updateMediaForm = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: updateMedia.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationController::updateMedia
 * @see app/Http/Controllers/FederationController.php:197
 * @route '/federations/{federation}/media'
 */
updateMediaForm.patch = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: updateMedia.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

updateMedia.form = updateMediaForm;

const FederationController = {
    index,
    create,
    store,
    edit,
    update,
    show,
    activeAthletes,
    updateProfile,
    updateMedia,
};

export default FederationController;
