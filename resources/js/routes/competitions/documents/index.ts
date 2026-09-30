import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:39
 * @route '/competitions/{competition}/documents/{document}'
 */
export const show = (
    args:
        | {
              competition: number | { id: number };
              document: number | { id: number };
          }
        | [
              competition: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

show.definition = {
    methods: ['get', 'head'],
    url: '/competitions/{competition}/documents/{document}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:39
 * @route '/competitions/{competition}/documents/{document}'
 */
show.url = (
    args:
        | {
              competition: number | { id: number };
              document: number | { id: number };
          }
        | [
              competition: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            competition: args[0],
            document: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        competition:
            typeof args.competition === 'object'
                ? args.competition.id
                : args.competition,
        document:
            typeof args.document === 'object'
                ? args.document.id
                : args.document,
    };

    return (
        show.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{document}', parsedArgs.document.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:39
 * @route '/competitions/{competition}/documents/{document}'
 */
show.get = (
    args:
        | {
              competition: number | { id: number };
              document: number | { id: number };
          }
        | [
              competition: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:39
 * @route '/competitions/{competition}/documents/{document}'
 */
show.head = (
    args:
        | {
              competition: number | { id: number };
              document: number | { id: number };
          }
        | [
              competition: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:39
 * @route '/competitions/{competition}/documents/{document}'
 */
const showForm = (
    args:
        | {
              competition: number | { id: number };
              document: number | { id: number };
          }
        | [
              competition: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:39
 * @route '/competitions/{competition}/documents/{document}'
 */
showForm.get = (
    args:
        | {
              competition: number | { id: number };
              document: number | { id: number };
          }
        | [
              competition: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::show
 * @see app/Http/Controllers/SportsDocumentController.php:39
 * @route '/competitions/{competition}/documents/{document}'
 */
showForm.head = (
    args:
        | {
              competition: number | { id: number };
              document: number | { id: number };
          }
        | [
              competition: number | { id: number },
              document: number | { id: number },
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

const documents = {
    show: Object.assign(show, show),
};

export default documents;
