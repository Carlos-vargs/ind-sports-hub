import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\FederationReportController::index
 * @see app/Http/Controllers/FederationReportController.php:20
 * @route '/reports'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/reports',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\FederationReportController::index
 * @see app/Http/Controllers/FederationReportController.php:20
 * @route '/reports'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\FederationReportController::index
 * @see app/Http/Controllers/FederationReportController.php:20
 * @route '/reports'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::index
 * @see app/Http/Controllers/FederationReportController.php:20
 * @route '/reports'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\FederationReportController::index
 * @see app/Http/Controllers/FederationReportController.php:20
 * @route '/reports'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::index
 * @see app/Http/Controllers/FederationReportController.php:20
 * @route '/reports'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::index
 * @see app/Http/Controllers/FederationReportController.php:20
 * @route '/reports'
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
 * @see \App\Http\Controllers\FederationReportController::excel
 * @see app/Http/Controllers/FederationReportController.php:57
 * @route '/federations/{federation}/annual-report/excel'
 */
export const excel = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: excel.url(args, options),
    method: 'get',
});

excel.definition = {
    methods: ['get', 'head'],
    url: '/federations/{federation}/annual-report/excel',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\FederationReportController::excel
 * @see app/Http/Controllers/FederationReportController.php:57
 * @route '/federations/{federation}/annual-report/excel'
 */
excel.url = (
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
        excel.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationReportController::excel
 * @see app/Http/Controllers/FederationReportController.php:57
 * @route '/federations/{federation}/annual-report/excel'
 */
excel.get = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: excel.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::excel
 * @see app/Http/Controllers/FederationReportController.php:57
 * @route '/federations/{federation}/annual-report/excel'
 */
excel.head = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: excel.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\FederationReportController::excel
 * @see app/Http/Controllers/FederationReportController.php:57
 * @route '/federations/{federation}/annual-report/excel'
 */
const excelForm = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: excel.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::excel
 * @see app/Http/Controllers/FederationReportController.php:57
 * @route '/federations/{federation}/annual-report/excel'
 */
excelForm.get = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: excel.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::excel
 * @see app/Http/Controllers/FederationReportController.php:57
 * @route '/federations/{federation}/annual-report/excel'
 */
excelForm.head = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: excel.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

excel.form = excelForm;

/**
 * @see \App\Http\Controllers\FederationReportController::pdf
 * @see app/Http/Controllers/FederationReportController.php:69
 * @route '/federations/{federation}/annual-report/pdf'
 */
export const pdf = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: pdf.url(args, options),
    method: 'get',
});

pdf.definition = {
    methods: ['get', 'head'],
    url: '/federations/{federation}/annual-report/pdf',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\FederationReportController::pdf
 * @see app/Http/Controllers/FederationReportController.php:69
 * @route '/federations/{federation}/annual-report/pdf'
 */
pdf.url = (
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
        pdf.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationReportController::pdf
 * @see app/Http/Controllers/FederationReportController.php:69
 * @route '/federations/{federation}/annual-report/pdf'
 */
pdf.get = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: pdf.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::pdf
 * @see app/Http/Controllers/FederationReportController.php:69
 * @route '/federations/{federation}/annual-report/pdf'
 */
pdf.head = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: pdf.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\FederationReportController::pdf
 * @see app/Http/Controllers/FederationReportController.php:69
 * @route '/federations/{federation}/annual-report/pdf'
 */
const pdfForm = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: pdf.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::pdf
 * @see app/Http/Controllers/FederationReportController.php:69
 * @route '/federations/{federation}/annual-report/pdf'
 */
pdfForm.get = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: pdf.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::pdf
 * @see app/Http/Controllers/FederationReportController.php:69
 * @route '/federations/{federation}/annual-report/pdf'
 */
pdfForm.head = (
    args:
        | { federation: number | { id: number } }
        | [federation: number | { id: number }]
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
 * @see \App\Http\Controllers\FederationReportController::show
 * @see app/Http/Controllers/FederationReportController.php:45
 * @route '/federations/{federation}/annual-report'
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
    url: '/federations/{federation}/annual-report',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\FederationReportController::show
 * @see app/Http/Controllers/FederationReportController.php:45
 * @route '/federations/{federation}/annual-report'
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
 * @see \App\Http\Controllers\FederationReportController::show
 * @see app/Http/Controllers/FederationReportController.php:45
 * @route '/federations/{federation}/annual-report'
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
 * @see \App\Http\Controllers\FederationReportController::show
 * @see app/Http/Controllers/FederationReportController.php:45
 * @route '/federations/{federation}/annual-report'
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
 * @see \App\Http\Controllers\FederationReportController::show
 * @see app/Http/Controllers/FederationReportController.php:45
 * @route '/federations/{federation}/annual-report'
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
 * @see \App\Http\Controllers\FederationReportController::show
 * @see app/Http/Controllers/FederationReportController.php:45
 * @route '/federations/{federation}/annual-report'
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
 * @see \App\Http\Controllers\FederationReportController::show
 * @see app/Http/Controllers/FederationReportController.php:45
 * @route '/federations/{federation}/annual-report'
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
 * @see \App\Http\Controllers\FederationReportController::importPreview
 * @see app/Http/Controllers/FederationReportController.php:133
 * @route '/federations/{federation}/history/{import}'
 */
export const importPreview = (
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
    url: importPreview.url(args, options),
    method: 'get',
});

importPreview.definition = {
    methods: ['get', 'head'],
    url: '/federations/{federation}/history/{import}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\FederationReportController::importPreview
 * @see app/Http/Controllers/FederationReportController.php:133
 * @route '/federations/{federation}/history/{import}'
 */
importPreview.url = (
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
        importPreview.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{import}', parsedArgs.import.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\FederationReportController::importPreview
 * @see app/Http/Controllers/FederationReportController.php:133
 * @route '/federations/{federation}/history/{import}'
 */
importPreview.get = (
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
    url: importPreview.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::importPreview
 * @see app/Http/Controllers/FederationReportController.php:133
 * @route '/federations/{federation}/history/{import}'
 */
importPreview.head = (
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
    url: importPreview.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\FederationReportController::importPreview
 * @see app/Http/Controllers/FederationReportController.php:133
 * @route '/federations/{federation}/history/{import}'
 */
const importPreviewForm = (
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
    action: importPreview.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::importPreview
 * @see app/Http/Controllers/FederationReportController.php:133
 * @route '/federations/{federation}/history/{import}'
 */
importPreviewForm.get = (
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
    action: importPreview.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\FederationReportController::importPreview
 * @see app/Http/Controllers/FederationReportController.php:133
 * @route '/federations/{federation}/history/{import}'
 */
importPreviewForm.head = (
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
    action: importPreview.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

importPreview.form = importPreviewForm;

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

const FederationReportController = {
    index,
    excel,
    pdf,
    show,
    template,
    preview,
    importPreview,
    confirm,
};

export default FederationReportController;
