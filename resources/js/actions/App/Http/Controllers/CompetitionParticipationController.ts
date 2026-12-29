import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\CompetitionParticipationController::candidates
 * @see app/Http/Controllers/CompetitionParticipationController.php:33
 * @route '/competitions/{competition}/participation/candidates'
 */
export const candidates = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: candidates.url(args, options),
    method: 'get',
});

candidates.definition = {
    methods: ['get', 'head'],
    url: '/competitions/{competition}/participation/candidates',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::candidates
 * @see app/Http/Controllers/CompetitionParticipationController.php:33
 * @route '/competitions/{competition}/participation/candidates'
 */
candidates.url = (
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
        candidates.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::candidates
 * @see app/Http/Controllers/CompetitionParticipationController.php:33
 * @route '/competitions/{competition}/participation/candidates'
 */
candidates.get = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: candidates.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::candidates
 * @see app/Http/Controllers/CompetitionParticipationController.php:33
 * @route '/competitions/{competition}/participation/candidates'
 */
candidates.head = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: candidates.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::candidates
 * @see app/Http/Controllers/CompetitionParticipationController.php:33
 * @route '/competitions/{competition}/participation/candidates'
 */
const candidatesForm = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: candidates.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::candidates
 * @see app/Http/Controllers/CompetitionParticipationController.php:33
 * @route '/competitions/{competition}/participation/candidates'
 */
candidatesForm.get = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: candidates.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::candidates
 * @see app/Http/Controllers/CompetitionParticipationController.php:33
 * @route '/competitions/{competition}/participation/candidates'
 */
candidatesForm.head = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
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

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::participants
 * @see app/Http/Controllers/CompetitionParticipationController.php:59
 * @route '/competitions/{competition}/participation/participants'
 */
export const participants = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: participants.url(args, options),
    method: 'get',
});

participants.definition = {
    methods: ['get', 'head'],
    url: '/competitions/{competition}/participation/participants',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::participants
 * @see app/Http/Controllers/CompetitionParticipationController.php:59
 * @route '/competitions/{competition}/participation/participants'
 */
participants.url = (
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
        participants.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::participants
 * @see app/Http/Controllers/CompetitionParticipationController.php:59
 * @route '/competitions/{competition}/participation/participants'
 */
participants.get = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: participants.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::participants
 * @see app/Http/Controllers/CompetitionParticipationController.php:59
 * @route '/competitions/{competition}/participation/participants'
 */
participants.head = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: participants.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::participants
 * @see app/Http/Controllers/CompetitionParticipationController.php:59
 * @route '/competitions/{competition}/participation/participants'
 */
const participantsForm = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: participants.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::participants
 * @see app/Http/Controllers/CompetitionParticipationController.php:59
 * @route '/competitions/{competition}/participation/participants'
 */
participantsForm.get = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: participants.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::participants
 * @see app/Http/Controllers/CompetitionParticipationController.php:59
 * @route '/competitions/{competition}/participation/participants'
 */
participantsForm.head = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: participants.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

participants.form = participantsForm;

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::people
 * @see app/Http/Controllers/CompetitionParticipationController.php:128
 * @route '/competitions/{competition}/participation/people'
 */
export const people = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: people.url(args, options),
    method: 'get',
});

people.definition = {
    methods: ['get', 'head'],
    url: '/competitions/{competition}/participation/people',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::people
 * @see app/Http/Controllers/CompetitionParticipationController.php:128
 * @route '/competitions/{competition}/participation/people'
 */
people.url = (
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
        people.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::people
 * @see app/Http/Controllers/CompetitionParticipationController.php:128
 * @route '/competitions/{competition}/participation/people'
 */
people.get = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: people.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::people
 * @see app/Http/Controllers/CompetitionParticipationController.php:128
 * @route '/competitions/{competition}/participation/people'
 */
people.head = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: people.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::people
 * @see app/Http/Controllers/CompetitionParticipationController.php:128
 * @route '/competitions/{competition}/participation/people'
 */
const peopleForm = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: people.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::people
 * @see app/Http/Controllers/CompetitionParticipationController.php:128
 * @route '/competitions/{competition}/participation/people'
 */
peopleForm.get = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: people.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::people
 * @see app/Http/Controllers/CompetitionParticipationController.php:128
 * @route '/competitions/{competition}/participation/people'
 */
peopleForm.head = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: people.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

people.form = peopleForm;

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::trials
 * @see app/Http/Controllers/CompetitionParticipationController.php:135
 * @route '/competitions/{competition}/participation/trials'
 */
export const trials = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: trials.url(args, options),
    method: 'get',
});

trials.definition = {
    methods: ['get', 'head'],
    url: '/competitions/{competition}/participation/trials',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::trials
 * @see app/Http/Controllers/CompetitionParticipationController.php:135
 * @route '/competitions/{competition}/participation/trials'
 */
trials.url = (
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
        trials.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::trials
 * @see app/Http/Controllers/CompetitionParticipationController.php:135
 * @route '/competitions/{competition}/participation/trials'
 */
trials.get = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: trials.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::trials
 * @see app/Http/Controllers/CompetitionParticipationController.php:135
 * @route '/competitions/{competition}/participation/trials'
 */
trials.head = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: trials.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::trials
 * @see app/Http/Controllers/CompetitionParticipationController.php:135
 * @route '/competitions/{competition}/participation/trials'
 */
const trialsForm = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: trials.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::trials
 * @see app/Http/Controllers/CompetitionParticipationController.php:135
 * @route '/competitions/{competition}/participation/trials'
 */
trialsForm.get = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: trials.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::trials
 * @see app/Http/Controllers/CompetitionParticipationController.php:135
 * @route '/competitions/{competition}/participation/trials'
 */
trialsForm.head = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: trials.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

trials.form = trialsForm;

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::trial
 * @see app/Http/Controllers/CompetitionParticipationController.php:146
 * @route '/competitions/{competition}/participation/trials/{trial}'
 */
export const trial = (
    args:
        | {
              competition: number | { id: number };
              trial: number | { id: number };
          }
        | [
              competition: number | { id: number },
              trial: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: trial.url(args, options),
    method: 'get',
});

trial.definition = {
    methods: ['get', 'head'],
    url: '/competitions/{competition}/participation/trials/{trial}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::trial
 * @see app/Http/Controllers/CompetitionParticipationController.php:146
 * @route '/competitions/{competition}/participation/trials/{trial}'
 */
trial.url = (
    args:
        | {
              competition: number | { id: number };
              trial: number | { id: number };
          }
        | [
              competition: number | { id: number },
              trial: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            competition: args[0],
            trial: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        competition:
            typeof args.competition === 'object'
                ? args.competition.id
                : args.competition,
        trial: typeof args.trial === 'object' ? args.trial.id : args.trial,
    };

    return (
        trial.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{trial}', parsedArgs.trial.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::trial
 * @see app/Http/Controllers/CompetitionParticipationController.php:146
 * @route '/competitions/{competition}/participation/trials/{trial}'
 */
trial.get = (
    args:
        | {
              competition: number | { id: number };
              trial: number | { id: number };
          }
        | [
              competition: number | { id: number },
              trial: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: trial.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::trial
 * @see app/Http/Controllers/CompetitionParticipationController.php:146
 * @route '/competitions/{competition}/participation/trials/{trial}'
 */
trial.head = (
    args:
        | {
              competition: number | { id: number };
              trial: number | { id: number };
          }
        | [
              competition: number | { id: number },
              trial: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: trial.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::trial
 * @see app/Http/Controllers/CompetitionParticipationController.php:146
 * @route '/competitions/{competition}/participation/trials/{trial}'
 */
const trialForm = (
    args:
        | {
              competition: number | { id: number };
              trial: number | { id: number };
          }
        | [
              competition: number | { id: number },
              trial: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: trial.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::trial
 * @see app/Http/Controllers/CompetitionParticipationController.php:146
 * @route '/competitions/{competition}/participation/trials/{trial}'
 */
trialForm.get = (
    args:
        | {
              competition: number | { id: number };
              trial: number | { id: number };
          }
        | [
              competition: number | { id: number },
              trial: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: trial.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::trial
 * @see app/Http/Controllers/CompetitionParticipationController.php:146
 * @route '/competitions/{competition}/participation/trials/{trial}'
 */
trialForm.head = (
    args:
        | {
              competition: number | { id: number };
              trial: number | { id: number };
          }
        | [
              competition: number | { id: number },
              trial: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: trial.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

trial.form = trialForm;

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::entry
 * @see app/Http/Controllers/CompetitionParticipationController.php:155
 * @route '/competitions/{competition}/participation/entries/{entry}'
 */
export const entry = (
    args:
        | {
              competition: number | { id: number };
              entry: number | { id: number };
          }
        | [
              competition: number | { id: number },
              entry: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: entry.url(args, options),
    method: 'get',
});

entry.definition = {
    methods: ['get', 'head'],
    url: '/competitions/{competition}/participation/entries/{entry}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::entry
 * @see app/Http/Controllers/CompetitionParticipationController.php:155
 * @route '/competitions/{competition}/participation/entries/{entry}'
 */
entry.url = (
    args:
        | {
              competition: number | { id: number };
              entry: number | { id: number };
          }
        | [
              competition: number | { id: number },
              entry: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            competition: args[0],
            entry: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        competition:
            typeof args.competition === 'object'
                ? args.competition.id
                : args.competition,
        entry: typeof args.entry === 'object' ? args.entry.id : args.entry,
    };

    return (
        entry.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{entry}', parsedArgs.entry.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::entry
 * @see app/Http/Controllers/CompetitionParticipationController.php:155
 * @route '/competitions/{competition}/participation/entries/{entry}'
 */
entry.get = (
    args:
        | {
              competition: number | { id: number };
              entry: number | { id: number };
          }
        | [
              competition: number | { id: number },
              entry: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: entry.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::entry
 * @see app/Http/Controllers/CompetitionParticipationController.php:155
 * @route '/competitions/{competition}/participation/entries/{entry}'
 */
entry.head = (
    args:
        | {
              competition: number | { id: number };
              entry: number | { id: number };
          }
        | [
              competition: number | { id: number },
              entry: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: entry.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::entry
 * @see app/Http/Controllers/CompetitionParticipationController.php:155
 * @route '/competitions/{competition}/participation/entries/{entry}'
 */
const entryForm = (
    args:
        | {
              competition: number | { id: number };
              entry: number | { id: number };
          }
        | [
              competition: number | { id: number },
              entry: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: entry.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::entry
 * @see app/Http/Controllers/CompetitionParticipationController.php:155
 * @route '/competitions/{competition}/participation/entries/{entry}'
 */
entryForm.get = (
    args:
        | {
              competition: number | { id: number };
              entry: number | { id: number };
          }
        | [
              competition: number | { id: number },
              entry: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: entry.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::entry
 * @see app/Http/Controllers/CompetitionParticipationController.php:155
 * @route '/competitions/{competition}/participation/entries/{entry}'
 */
entryForm.head = (
    args:
        | {
              competition: number | { id: number };
              entry: number | { id: number };
          }
        | [
              competition: number | { id: number },
              entry: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: entry.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

entry.form = entryForm;

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::bulk
 * @see app/Http/Controllers/CompetitionParticipationController.php:166
 * @route '/competitions/{competition}/participation'
 */
export const bulk = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: bulk.url(args, options),
    method: 'post',
});

bulk.definition = {
    methods: ['post'],
    url: '/competitions/{competition}/participation',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::bulk
 * @see app/Http/Controllers/CompetitionParticipationController.php:166
 * @route '/competitions/{competition}/participation'
 */
bulk.url = (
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
        bulk.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::bulk
 * @see app/Http/Controllers/CompetitionParticipationController.php:166
 * @route '/competitions/{competition}/participation'
 */
bulk.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: bulk.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::bulk
 * @see app/Http/Controllers/CompetitionParticipationController.php:166
 * @route '/competitions/{competition}/participation'
 */
const bulkForm = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: bulk.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::bulk
 * @see app/Http/Controllers/CompetitionParticipationController.php:166
 * @route '/competitions/{competition}/participation'
 */
bulkForm.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: bulk.url(args, options),
    method: 'post',
});

bulk.form = bulkForm;

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::updateTrials
 * @see app/Http/Controllers/CompetitionParticipationController.php:83
 * @route '/competitions/{competition}/participants/{participant}/trials'
 */
export const updateTrials = (
    args:
        | {
              competition: number | { id: number };
              participant: number | { id: number };
          }
        | [
              competition: number | { id: number },
              participant: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: updateTrials.url(args, options),
    method: 'patch',
});

updateTrials.definition = {
    methods: ['patch'],
    url: '/competitions/{competition}/participants/{participant}/trials',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::updateTrials
 * @see app/Http/Controllers/CompetitionParticipationController.php:83
 * @route '/competitions/{competition}/participants/{participant}/trials'
 */
updateTrials.url = (
    args:
        | {
              competition: number | { id: number };
              participant: number | { id: number };
          }
        | [
              competition: number | { id: number },
              participant: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            competition: args[0],
            participant: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        competition:
            typeof args.competition === 'object'
                ? args.competition.id
                : args.competition,
        participant:
            typeof args.participant === 'object'
                ? args.participant.id
                : args.participant,
    };

    return (
        updateTrials.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{participant}', parsedArgs.participant.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::updateTrials
 * @see app/Http/Controllers/CompetitionParticipationController.php:83
 * @route '/competitions/{competition}/participants/{participant}/trials'
 */
updateTrials.patch = (
    args:
        | {
              competition: number | { id: number };
              participant: number | { id: number };
          }
        | [
              competition: number | { id: number },
              participant: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: updateTrials.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::updateTrials
 * @see app/Http/Controllers/CompetitionParticipationController.php:83
 * @route '/competitions/{competition}/participants/{participant}/trials'
 */
const updateTrialsForm = (
    args:
        | {
              competition: number | { id: number };
              participant: number | { id: number };
          }
        | [
              competition: number | { id: number },
              participant: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: updateTrials.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::updateTrials
 * @see app/Http/Controllers/CompetitionParticipationController.php:83
 * @route '/competitions/{competition}/participants/{participant}/trials'
 */
updateTrialsForm.patch = (
    args:
        | {
              competition: number | { id: number };
              participant: number | { id: number };
          }
        | [
              competition: number | { id: number },
              participant: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: updateTrials.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

updateTrials.form = updateTrialsForm;

const CompetitionParticipationController = {
    candidates,
    participants,
    people,
    trials,
    trial,
    entry,
    bulk,
    updateTrials,
};

export default CompetitionParticipationController;
