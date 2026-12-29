import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\SportsDocumentController::storeCompetition
 * @see app/Http/Controllers/SportsDocumentController.php:42
 * @route '/competitions/{competition}/documents'
 */
export const storeCompetition = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: storeCompetition.url(args, options),
    method: 'post',
});

storeCompetition.definition = {
    methods: ['post'],
    url: '/competitions/{competition}/documents',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\SportsDocumentController::storeCompetition
 * @see app/Http/Controllers/SportsDocumentController.php:42
 * @route '/competitions/{competition}/documents'
 */
storeCompetition.url = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { competition: args };
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { competition: args.id };
    }

    if (Array.isArray(args)) {
        args = {
            competition: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        competition:
            typeof args.competition === 'object'
                ? args.competition.id
                : args.competition,
    };

    return (
        storeCompetition.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\SportsDocumentController::storeCompetition
 * @see app/Http/Controllers/SportsDocumentController.php:42
 * @route '/competitions/{competition}/documents'
 */
storeCompetition.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: storeCompetition.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::storeCompetition
 * @see app/Http/Controllers/SportsDocumentController.php:42
 * @route '/competitions/{competition}/documents'
 */
const storeCompetitionForm = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: storeCompetition.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::storeCompetition
 * @see app/Http/Controllers/SportsDocumentController.php:42
 * @route '/competitions/{competition}/documents'
 */
storeCompetitionForm.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: storeCompetition.url(args, options),
    method: 'post',
});

storeCompetition.form = storeCompetitionForm;

/**
 * @see \App\Http\Controllers\SportsDocumentController::competition
 * @see app/Http/Controllers/SportsDocumentController.php:49
 * @route '/competitions/{competition}/documents/{document}'
 */
export const competition = (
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
    url: competition.url(args, options),
    method: 'get',
});

competition.definition = {
    methods: ['get', 'head'],
    url: '/competitions/{competition}/documents/{document}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\SportsDocumentController::competition
 * @see app/Http/Controllers/SportsDocumentController.php:49
 * @route '/competitions/{competition}/documents/{document}'
 */
competition.url = (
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
        competition.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{document}', parsedArgs.document.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\SportsDocumentController::competition
 * @see app/Http/Controllers/SportsDocumentController.php:49
 * @route '/competitions/{competition}/documents/{document}'
 */
competition.get = (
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
    url: competition.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::competition
 * @see app/Http/Controllers/SportsDocumentController.php:49
 * @route '/competitions/{competition}/documents/{document}'
 */
competition.head = (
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
    url: competition.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::competition
 * @see app/Http/Controllers/SportsDocumentController.php:49
 * @route '/competitions/{competition}/documents/{document}'
 */
const competitionForm = (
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
    action: competition.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::competition
 * @see app/Http/Controllers/SportsDocumentController.php:49
 * @route '/competitions/{competition}/documents/{document}'
 */
competitionForm.get = (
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
    action: competition.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::competition
 * @see app/Http/Controllers/SportsDocumentController.php:49
 * @route '/competitions/{competition}/documents/{document}'
 */
competitionForm.head = (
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
    action: competition.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

competition.form = competitionForm;

/**
 * @see \App\Http\Controllers\SportsDocumentController::federation
 * @see app/Http/Controllers/SportsDocumentController.php:17
 * @route '/federations/{federation}/documents/{document}'
 */
export const federation = (
    args:
        | {
              federation: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: federation.url(args, options),
    method: 'get',
});

federation.definition = {
    methods: ['get', 'head'],
    url: '/federations/{federation}/documents/{document}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\SportsDocumentController::federation
 * @see app/Http/Controllers/SportsDocumentController.php:17
 * @route '/federations/{federation}/documents/{document}'
 */
federation.url = (
    args:
        | {
              federation: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            federation: args[0],
            document: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        federation:
            typeof args.federation === 'object'
                ? args.federation.id
                : args.federation,
        document:
            typeof args.document === 'object'
                ? args.document.id
                : args.document,
    };

    return (
        federation.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{document}', parsedArgs.document.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\SportsDocumentController::federation
 * @see app/Http/Controllers/SportsDocumentController.php:17
 * @route '/federations/{federation}/documents/{document}'
 */
federation.get = (
    args:
        | {
              federation: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: federation.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::federation
 * @see app/Http/Controllers/SportsDocumentController.php:17
 * @route '/federations/{federation}/documents/{document}'
 */
federation.head = (
    args:
        | {
              federation: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: federation.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::federation
 * @see app/Http/Controllers/SportsDocumentController.php:17
 * @route '/federations/{federation}/documents/{document}'
 */
const federationForm = (
    args:
        | {
              federation: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: federation.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::federation
 * @see app/Http/Controllers/SportsDocumentController.php:17
 * @route '/federations/{federation}/documents/{document}'
 */
federationForm.get = (
    args:
        | {
              federation: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: federation.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::federation
 * @see app/Http/Controllers/SportsDocumentController.php:17
 * @route '/federations/{federation}/documents/{document}'
 */
federationForm.head = (
    args:
        | {
              federation: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: federation.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

federation.form = federationForm;

/**
 * @see \App\Http\Controllers\SportsDocumentController::athlete
 * @see app/Http/Controllers/SportsDocumentController.php:24
 * @route '/federations/{federation}/athletes/{athlete}/documents/{document}'
 */
export const athlete = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: athlete.url(args, options),
    method: 'get',
});

athlete.definition = {
    methods: ['get', 'head'],
    url: '/federations/{federation}/athletes/{athlete}/documents/{document}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\SportsDocumentController::athlete
 * @see app/Http/Controllers/SportsDocumentController.php:24
 * @route '/federations/{federation}/athletes/{athlete}/documents/{document}'
 */
athlete.url = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            federation: args[0],
            athlete: args[1],
            document: args[2],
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
        document:
            typeof args.document === 'object'
                ? args.document.id
                : args.document,
    };

    return (
        athlete.definition.url
            .replace('{federation}', parsedArgs.federation.toString())
            .replace('{athlete}', parsedArgs.athlete.toString())
            .replace('{document}', parsedArgs.document.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\SportsDocumentController::athlete
 * @see app/Http/Controllers/SportsDocumentController.php:24
 * @route '/federations/{federation}/athletes/{athlete}/documents/{document}'
 */
athlete.get = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: athlete.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::athlete
 * @see app/Http/Controllers/SportsDocumentController.php:24
 * @route '/federations/{federation}/athletes/{athlete}/documents/{document}'
 */
athlete.head = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: athlete.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::athlete
 * @see app/Http/Controllers/SportsDocumentController.php:24
 * @route '/federations/{federation}/athletes/{athlete}/documents/{document}'
 */
const athleteForm = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: athlete.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::athlete
 * @see app/Http/Controllers/SportsDocumentController.php:24
 * @route '/federations/{federation}/athletes/{athlete}/documents/{document}'
 */
athleteForm.get = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: athlete.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SportsDocumentController::athlete
 * @see app/Http/Controllers/SportsDocumentController.php:24
 * @route '/federations/{federation}/athletes/{athlete}/documents/{document}'
 */
athleteForm.head = (
    args:
        | {
              federation: number | { id: number };
              athlete: number | { id: number };
              document: number | { id: number };
          }
        | [
              federation: number | { id: number },
              athlete: number | { id: number },
              document: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: athlete.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

athlete.form = athleteForm;

const SportsDocumentController = {
    storeCompetition,
    competition,
    federation,
    athlete,
};

export default SportsDocumentController;
