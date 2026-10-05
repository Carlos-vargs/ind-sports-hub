import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\AthleteController::index
 * @see app/Http/Controllers/AthleteController.php:25
 * @route '/athletes'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/athletes',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\AthleteController::index
 * @see app/Http/Controllers/AthleteController.php:25
 * @route '/athletes'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\AthleteController::index
 * @see app/Http/Controllers/AthleteController.php:25
 * @route '/athletes'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AthleteController::index
 * @see app/Http/Controllers/AthleteController.php:25
 * @route '/athletes'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\AthleteController::index
 * @see app/Http/Controllers/AthleteController.php:25
 * @route '/athletes'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AthleteController::index
 * @see app/Http/Controllers/AthleteController.php:25
 * @route '/athletes'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AthleteController::index
 * @see app/Http/Controllers/AthleteController.php:25
 * @route '/athletes'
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
 * @see \App\Http\Controllers\AthleteController::create
 * @see app/Http/Controllers/AthleteController.php:101
 * @route '/federations/{federation}/athletes/create'
 */
export const create = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: create.url(args, options),
    method: 'get',
});

create.definition = {
    methods: ['get', 'head'],
    url: '/federations/{federation}/athletes/create',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\AthleteController::create
 * @see app/Http/Controllers/AthleteController.php:101
 * @route '/federations/{federation}/athletes/create'
 */
create.url = (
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
        create.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AthleteController::create
 * @see app/Http/Controllers/AthleteController.php:101
 * @route '/federations/{federation}/athletes/create'
 */
create.get = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: create.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AthleteController::create
 * @see app/Http/Controllers/AthleteController.php:101
 * @route '/federations/{federation}/athletes/create'
 */
create.head = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: create.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\AthleteController::create
 * @see app/Http/Controllers/AthleteController.php:101
 * @route '/federations/{federation}/athletes/create'
 */
const createForm = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: create.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AthleteController::create
 * @see app/Http/Controllers/AthleteController.php:101
 * @route '/federations/{federation}/athletes/create'
 */
createForm.get = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: create.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AthleteController::create
 * @see app/Http/Controllers/AthleteController.php:101
 * @route '/federations/{federation}/athletes/create'
 */
createForm.head = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: create.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

create.form = createForm;

/**
 * @see \App\Http\Controllers\AthleteController::store
 * @see app/Http/Controllers/AthleteController.php:111
 * @route '/federations/{federation}/athletes'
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
    url: '/federations/{federation}/athletes',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AthleteController::store
 * @see app/Http/Controllers/AthleteController.php:111
 * @route '/federations/{federation}/athletes'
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
 * @see \App\Http\Controllers\AthleteController::store
 * @see app/Http/Controllers/AthleteController.php:111
 * @route '/federations/{federation}/athletes'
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
 * @see \App\Http\Controllers\AthleteController::store
 * @see app/Http/Controllers/AthleteController.php:111
 * @route '/federations/{federation}/athletes'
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
 * @see \App\Http\Controllers\AthleteController::store
 * @see app/Http/Controllers/AthleteController.php:111
 * @route '/federations/{federation}/athletes'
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
 * @see \App\Http\Controllers\AthleteController::edit
 * @see app/Http/Controllers/AthleteController.php:148
 * @route '/federations/{federation}/athletes/{athlete}/edit'
 */
export const edit = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
});

edit.definition = {
    methods: ['get', 'head'],
    url: '/federations/{federation}/athletes/{athlete}/edit',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\AthleteController::edit
 * @see app/Http/Controllers/AthleteController.php:148
 * @route '/federations/{federation}/athletes/{athlete}/edit'
 */
edit.url = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            federation: args[0],
            athlete: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
        athlete:
            typeof args.athlete === 'object' ? args.athlete.id : args.athlete,
    };

    return (
        edit.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{athlete}', parsedArgs.athlete.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AthleteController::edit
 * @see app/Http/Controllers/AthleteController.php:148
 * @route '/federations/{federation}/athletes/{athlete}/edit'
 */
edit.get = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AthleteController::edit
 * @see app/Http/Controllers/AthleteController.php:148
 * @route '/federations/{federation}/athletes/{athlete}/edit'
 */
edit.head = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\AthleteController::edit
 * @see app/Http/Controllers/AthleteController.php:148
 * @route '/federations/{federation}/athletes/{athlete}/edit'
 */
const editForm = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AthleteController::edit
 * @see app/Http/Controllers/AthleteController.php:148
 * @route '/federations/{federation}/athletes/{athlete}/edit'
 */
editForm.get = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AthleteController::edit
 * @see app/Http/Controllers/AthleteController.php:148
 * @route '/federations/{federation}/athletes/{athlete}/edit'
 */
editForm.head = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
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
 * @see \App\Http\Controllers\AthleteController::pdf
 * @see app/Http/Controllers/AthleteController.php:57
 * @route '/federations/{federation}/athletes/{athlete}/pdf'
 */
export const pdf = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: pdf.url(args, options),
    method: 'get',
});

pdf.definition = {
    methods: ['get', 'head'],
    url: '/federations/{federation}/athletes/{athlete}/pdf',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\AthleteController::pdf
 * @see app/Http/Controllers/AthleteController.php:57
 * @route '/federations/{federation}/athletes/{athlete}/pdf'
 */
pdf.url = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            federation: args[0],
            athlete: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
        athlete:
            typeof args.athlete === 'object' ? args.athlete.id : args.athlete,
    };

    return (
        pdf.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{athlete}', parsedArgs.athlete.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AthleteController::pdf
 * @see app/Http/Controllers/AthleteController.php:57
 * @route '/federations/{federation}/athletes/{athlete}/pdf'
 */
pdf.get = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: pdf.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AthleteController::pdf
 * @see app/Http/Controllers/AthleteController.php:57
 * @route '/federations/{federation}/athletes/{athlete}/pdf'
 */
pdf.head = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: pdf.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\AthleteController::pdf
 * @see app/Http/Controllers/AthleteController.php:57
 * @route '/federations/{federation}/athletes/{athlete}/pdf'
 */
const pdfForm = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: pdf.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AthleteController::pdf
 * @see app/Http/Controllers/AthleteController.php:57
 * @route '/federations/{federation}/athletes/{athlete}/pdf'
 */
pdfForm.get = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: pdf.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AthleteController::pdf
 * @see app/Http/Controllers/AthleteController.php:57
 * @route '/federations/{federation}/athletes/{athlete}/pdf'
 */
pdfForm.head = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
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
 * @see \App\Http\Controllers\AthleteController::show
 * @see app/Http/Controllers/AthleteController.php:52
 * @route '/federations/{federation}/athletes/{athlete}'
 */
export const show = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

show.definition = {
    methods: ['get', 'head'],
    url: '/federations/{federation}/athletes/{athlete}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\AthleteController::show
 * @see app/Http/Controllers/AthleteController.php:52
 * @route '/federations/{federation}/athletes/{athlete}'
 */
show.url = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            federation: args[0],
            athlete: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
        athlete:
            typeof args.athlete === 'object' ? args.athlete.id : args.athlete,
    };

    return (
        show.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{athlete}', parsedArgs.athlete.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AthleteController::show
 * @see app/Http/Controllers/AthleteController.php:52
 * @route '/federations/{federation}/athletes/{athlete}'
 */
show.get = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AthleteController::show
 * @see app/Http/Controllers/AthleteController.php:52
 * @route '/federations/{federation}/athletes/{athlete}'
 */
show.head = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\AthleteController::show
 * @see app/Http/Controllers/AthleteController.php:52
 * @route '/federations/{federation}/athletes/{athlete}'
 */
const showForm = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AthleteController::show
 * @see app/Http/Controllers/AthleteController.php:52
 * @route '/federations/{federation}/athletes/{athlete}'
 */
showForm.get = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AthleteController::show
 * @see app/Http/Controllers/AthleteController.php:52
 * @route '/federations/{federation}/athletes/{athlete}'
 */
showForm.head = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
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
 * @see \App\Http\Controllers\AthleteController::update
 * @see app/Http/Controllers/AthleteController.php:129
 * @route '/federations/{federation}/athletes/{athlete}'
 */
export const update = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/federations/{federation}/athletes/{athlete}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\AthleteController::update
 * @see app/Http/Controllers/AthleteController.php:129
 * @route '/federations/{federation}/athletes/{athlete}'
 */
update.url = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            federation: args[0],
            athlete: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
        athlete:
            typeof args.athlete === 'object' ? args.athlete.id : args.athlete,
    };

    return (
        update.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{athlete}', parsedArgs.athlete.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AthleteController::update
 * @see app/Http/Controllers/AthleteController.php:129
 * @route '/federations/{federation}/athletes/{athlete}'
 */
update.patch = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\AthleteController::update
 * @see app/Http/Controllers/AthleteController.php:129
 * @route '/federations/{federation}/athletes/{athlete}'
 */
const updateForm = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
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
 * @see \App\Http\Controllers\AthleteController::update
 * @see app/Http/Controllers/AthleteController.php:129
 * @route '/federations/{federation}/athletes/{athlete}'
 */
updateForm.patch = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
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

const AthleteController = { index, create, store, edit, pdf, show, update };

export default AthleteController;
