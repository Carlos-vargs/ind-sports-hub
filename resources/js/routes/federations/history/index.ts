import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\FederationReportController::template
 * @see app/Http/Controllers/FederationReportController.php:102
 * @route '/federations/{federation}/history/template'
 */
export const template = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: template.url(args, options),
    method: 'get',
});

template.definition = {
    methods: ['get', 'head'],
    url: '/federations/{federation}/history/template',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\FederationReportController::template
 * @see app/Http/Controllers/FederationReportController.php:102
 * @route '/federations/{federation}/history/template'
 */
template.url = (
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
        template.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationReportController::template
 * @see app/Http/Controllers/FederationReportController.php:102
 * @route '/federations/{federation}/history/template'
 */
template.get = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: template.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::template
 * @see app/Http/Controllers/FederationReportController.php:102
 * @route '/federations/{federation}/history/template'
 */
template.head = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: template.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\FederationReportController::template
 * @see app/Http/Controllers/FederationReportController.php:102
 * @route '/federations/{federation}/history/template'
 */
const templateForm = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: template.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::template
 * @see app/Http/Controllers/FederationReportController.php:102
 * @route '/federations/{federation}/history/template'
 */
templateForm.get = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: template.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::template
 * @see app/Http/Controllers/FederationReportController.php:102
 * @route '/federations/{federation}/history/template'
 */
templateForm.head = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: template.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

template.form = templateForm;

/**
 * @see \App\Http\Controllers\FederationReportController::preview
 * @see app/Http/Controllers/FederationReportController.php:119
 * @route '/federations/{federation}/history'
 */
export const preview = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: preview.url(args, options),
    method: 'post',
});

preview.definition = {
    methods: ['post'],
    url: '/federations/{federation}/history',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\FederationReportController::preview
 * @see app/Http/Controllers/FederationReportController.php:119
 * @route '/federations/{federation}/history'
 */
preview.url = (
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
        preview.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationReportController::preview
 * @see app/Http/Controllers/FederationReportController.php:119
 * @route '/federations/{federation}/history'
 */
preview.post = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: preview.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationReportController::preview
 * @see app/Http/Controllers/FederationReportController.php:119
 * @route '/federations/{federation}/history'
 */
const previewForm = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: preview.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationReportController::preview
 * @see app/Http/Controllers/FederationReportController.php:119
 * @route '/federations/{federation}/history'
 */
previewForm.post = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: preview.url(args, options),
    method: 'post',
});

preview.form = previewForm;

/**
 * @see \App\Http\Controllers\FederationReportController::show
 * @see app/Http/Controllers/FederationReportController.php:133
 * @route '/federations/{federation}/history/{import}'
 */
export const show = (
    args:
        | {
              federation: number | { id: number };
              import: string | { id: string };
          }
        | [
              federation: number | { id: number },
              importParam: string | { id: string },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

show.definition = {
    methods: ['get', 'head'],
    url: '/federations/{federation}/history/{import}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\FederationReportController::show
 * @see app/Http/Controllers/FederationReportController.php:133
 * @route '/federations/{federation}/history/{import}'
 */
show.url = (
    args:
        | {
              federation: number | { id: number };
              import: string | { id: string };
          }
        | [
              federation: number | { id: number },
              importParam: string | { id: string },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            federation: args[0],
            import: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
        import: typeof args.import === 'object' ? args.import.id : args.import,
    };

    return (
        show.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{import}', parsedArgs.import.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationReportController::show
 * @see app/Http/Controllers/FederationReportController.php:133
 * @route '/federations/{federation}/history/{import}'
 */
show.get = (
    args:
        | {
              federation: number | { id: number };
              import: string | { id: string };
          }
        | [
              federation: number | { id: number },
              importParam: string | { id: string },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::show
 * @see app/Http/Controllers/FederationReportController.php:133
 * @route '/federations/{federation}/history/{import}'
 */
show.head = (
    args:
        | {
              federation: number | { id: number };
              import: string | { id: string };
          }
        | [
              federation: number | { id: number },
              importParam: string | { id: string },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\FederationReportController::show
 * @see app/Http/Controllers/FederationReportController.php:133
 * @route '/federations/{federation}/history/{import}'
 */
const showForm = (
    args:
        | {
              federation: number | { id: number };
              import: string | { id: string };
          }
        | [
              federation: number | { id: number },
              importParam: string | { id: string },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::show
 * @see app/Http/Controllers/FederationReportController.php:133
 * @route '/federations/{federation}/history/{import}'
 */
showForm.get = (
    args:
        | {
              federation: number | { id: number };
              import: string | { id: string };
          }
        | [
              federation: number | { id: number },
              importParam: string | { id: string },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::show
 * @see app/Http/Controllers/FederationReportController.php:133
 * @route '/federations/{federation}/history/{import}'
 */
showForm.head = (
    args:
        | {
              federation: number | { id: number };
              import: string | { id: string };
          }
        | [
              federation: number | { id: number },
              importParam: string | { id: string },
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
 * @see \App\Http\Controllers\FederationReportController::confirm
 * @see app/Http/Controllers/FederationReportController.php:142
 * @route '/federations/{federation}/history/{import}/confirm'
 */
export const confirm = (
    args:
        | {
              federation: number | { id: number };
              import: string | { id: string };
          }
        | [
              federation: number | { id: number },
              importParam: string | { id: string },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: confirm.url(args, options),
    method: 'post',
});

confirm.definition = {
    methods: ['post'],
    url: '/federations/{federation}/history/{import}/confirm',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\FederationReportController::confirm
 * @see app/Http/Controllers/FederationReportController.php:142
 * @route '/federations/{federation}/history/{import}/confirm'
 */
confirm.url = (
    args:
        | {
              federation: number | { id: number };
              import: string | { id: string };
          }
        | [
              federation: number | { id: number },
              importParam: string | { id: string },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            federation: args[0],
            import: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
        import: typeof args.import === 'object' ? args.import.id : args.import,
    };

    return (
        confirm.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{import}', parsedArgs.import.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationReportController::confirm
 * @see app/Http/Controllers/FederationReportController.php:142
 * @route '/federations/{federation}/history/{import}/confirm'
 */
confirm.post = (
    args:
        | {
              federation: number | { id: number };
              import: string | { id: string };
          }
        | [
              federation: number | { id: number },
              importParam: string | { id: string },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: confirm.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationReportController::confirm
 * @see app/Http/Controllers/FederationReportController.php:142
 * @route '/federations/{federation}/history/{import}/confirm'
 */
const confirmForm = (
    args:
        | {
              federation: number | { id: number };
              import: string | { id: string };
          }
        | [
              federation: number | { id: number },
              importParam: string | { id: string },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: confirm.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\FederationReportController::confirm
 * @see app/Http/Controllers/FederationReportController.php:142
 * @route '/federations/{federation}/history/{import}/confirm'
 */
confirmForm.post = (
    args:
        | {
              federation: number | { id: number };
              import: string | { id: string };
          }
        | [
              federation: number | { id: number },
              importParam: string | { id: string },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: confirm.url(args, options),
    method: 'post',
});

confirm.form = confirmForm;

const history = {
    template: Object.assign(template, template),
    preview: Object.assign(preview, preview),
    show: Object.assign(show, show),
    confirm: Object.assign(confirm, confirm),
};

export default history;
