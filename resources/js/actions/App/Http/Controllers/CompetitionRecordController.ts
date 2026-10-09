import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\CompetitionRecordController::person
 * @see app/Http/Controllers/CompetitionRecordController.php:23
 * @route '/competitions/{competition}/people'
 */
const personeab18688a64a0cff959db8d0e4585b1e = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: personeab18688a64a0cff959db8d0e4585b1e.url(args, options),
    method: 'post',
});

personeab18688a64a0cff959db8d0e4585b1e.definition = {
    methods: ['post'],
    url: '/competitions/{competition}/people',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::person
 * @see app/Http/Controllers/CompetitionRecordController.php:23
 * @route '/competitions/{competition}/people'
 */
personeab18688a64a0cff959db8d0e4585b1e.url = (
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
        personeab18688a64a0cff959db8d0e4585b1e.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::person
 * @see app/Http/Controllers/CompetitionRecordController.php:23
 * @route '/competitions/{competition}/people'
 */
personeab18688a64a0cff959db8d0e4585b1e.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: personeab18688a64a0cff959db8d0e4585b1e.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::person
 * @see app/Http/Controllers/CompetitionRecordController.php:23
 * @route '/competitions/{competition}/people'
 */
const personeab18688a64a0cff959db8d0e4585b1eForm = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: personeab18688a64a0cff959db8d0e4585b1e.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::person
 * @see app/Http/Controllers/CompetitionRecordController.php:23
 * @route '/competitions/{competition}/people'
 */
personeab18688a64a0cff959db8d0e4585b1eForm.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: personeab18688a64a0cff959db8d0e4585b1e.url(args, options),
    method: 'post',
});

personeab18688a64a0cff959db8d0e4585b1e.form =
    personeab18688a64a0cff959db8d0e4585b1eForm;
/**
 * @see \App\Http\Controllers\CompetitionRecordController::person
 * @see app/Http/Controllers/CompetitionRecordController.php:23
 * @route '/competitions/{competition}/people/{person}'
 */
const person8a2d7561a05f3a62daf4e49c4ffc4367 = (
    args:
        | {
              competition: number | { id: number };
              person: number | { id: number };
          }
        | [
              competition: number | { id: number },
              person: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: person8a2d7561a05f3a62daf4e49c4ffc4367.url(args, options),
    method: 'patch',
});

person8a2d7561a05f3a62daf4e49c4ffc4367.definition = {
    methods: ['patch'],
    url: '/competitions/{competition}/people/{person}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::person
 * @see app/Http/Controllers/CompetitionRecordController.php:23
 * @route '/competitions/{competition}/people/{person}'
 */
person8a2d7561a05f3a62daf4e49c4ffc4367.url = (
    args:
        | {
              competition: number | { id: number };
              person: number | { id: number };
          }
        | [
              competition: number | { id: number },
              person: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            competition: args[0],
            person: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        competition:
            typeof args.competition === 'object'
                ? args.competition.id
                : args.competition,
        person: typeof args.person === 'object' ? args.person.id : args.person,
    };

    return (
        person8a2d7561a05f3a62daf4e49c4ffc4367.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{person}', parsedArgs.person.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::person
 * @see app/Http/Controllers/CompetitionRecordController.php:23
 * @route '/competitions/{competition}/people/{person}'
 */
person8a2d7561a05f3a62daf4e49c4ffc4367.patch = (
    args:
        | {
              competition: number | { id: number };
              person: number | { id: number };
          }
        | [
              competition: number | { id: number },
              person: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: person8a2d7561a05f3a62daf4e49c4ffc4367.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::person
 * @see app/Http/Controllers/CompetitionRecordController.php:23
 * @route '/competitions/{competition}/people/{person}'
 */
const person8a2d7561a05f3a62daf4e49c4ffc4367Form = (
    args:
        | {
              competition: number | { id: number };
              person: number | { id: number };
          }
        | [
              competition: number | { id: number },
              person: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: person8a2d7561a05f3a62daf4e49c4ffc4367.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::person
 * @see app/Http/Controllers/CompetitionRecordController.php:23
 * @route '/competitions/{competition}/people/{person}'
 */
person8a2d7561a05f3a62daf4e49c4ffc4367Form.patch = (
    args:
        | {
              competition: number | { id: number };
              person: number | { id: number };
          }
        | [
              competition: number | { id: number },
              person: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: person8a2d7561a05f3a62daf4e49c4ffc4367.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

person8a2d7561a05f3a62daf4e49c4ffc4367.form =
    person8a2d7561a05f3a62daf4e49c4ffc4367Form;

/**
 * Multiple routes resolve to \App\Http\Controllers\CompetitionRecordController::person, so this export is a
 * dictionary keyed by URI rather than a callable. Call a specific route with `person['<uri>'](...)`,
 * or import the route by name from your generated `routes/` directory.
 */
export const person = {
    '/competitions/{competition}/people':
        personeab18688a64a0cff959db8d0e4585b1e,
    '/competitions/{competition}/people/{person}':
        person8a2d7561a05f3a62daf4e49c4ffc4367,
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::participant
 * @see app/Http/Controllers/CompetitionRecordController.php:30
 * @route '/competitions/{competition}/participants'
 */
const participantfdbd3a8312c91520919ae28eff2c415c = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: participantfdbd3a8312c91520919ae28eff2c415c.url(args, options),
    method: 'post',
});

participantfdbd3a8312c91520919ae28eff2c415c.definition = {
    methods: ['post'],
    url: '/competitions/{competition}/participants',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::participant
 * @see app/Http/Controllers/CompetitionRecordController.php:30
 * @route '/competitions/{competition}/participants'
 */
participantfdbd3a8312c91520919ae28eff2c415c.url = (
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
        participantfdbd3a8312c91520919ae28eff2c415c.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::participant
 * @see app/Http/Controllers/CompetitionRecordController.php:30
 * @route '/competitions/{competition}/participants'
 */
participantfdbd3a8312c91520919ae28eff2c415c.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: participantfdbd3a8312c91520919ae28eff2c415c.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::participant
 * @see app/Http/Controllers/CompetitionRecordController.php:30
 * @route '/competitions/{competition}/participants'
 */
const participantfdbd3a8312c91520919ae28eff2c415cForm = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: participantfdbd3a8312c91520919ae28eff2c415c.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::participant
 * @see app/Http/Controllers/CompetitionRecordController.php:30
 * @route '/competitions/{competition}/participants'
 */
participantfdbd3a8312c91520919ae28eff2c415cForm.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: participantfdbd3a8312c91520919ae28eff2c415c.url(args, options),
    method: 'post',
});

participantfdbd3a8312c91520919ae28eff2c415c.form =
    participantfdbd3a8312c91520919ae28eff2c415cForm;
/**
 * @see \App\Http\Controllers\CompetitionRecordController::participant
 * @see app/Http/Controllers/CompetitionRecordController.php:30
 * @route '/competitions/{competition}/participants/{participant}'
 */
const participant6b1fe94ac3494001f21490a5a17bb338 = (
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
    url: participant6b1fe94ac3494001f21490a5a17bb338.url(args, options),
    method: 'patch',
});

participant6b1fe94ac3494001f21490a5a17bb338.definition = {
    methods: ['patch'],
    url: '/competitions/{competition}/participants/{participant}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::participant
 * @see app/Http/Controllers/CompetitionRecordController.php:30
 * @route '/competitions/{competition}/participants/{participant}'
 */
participant6b1fe94ac3494001f21490a5a17bb338.url = (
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
        participant6b1fe94ac3494001f21490a5a17bb338.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{participant}', parsedArgs.participant.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::participant
 * @see app/Http/Controllers/CompetitionRecordController.php:30
 * @route '/competitions/{competition}/participants/{participant}'
 */
participant6b1fe94ac3494001f21490a5a17bb338.patch = (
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
    url: participant6b1fe94ac3494001f21490a5a17bb338.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::participant
 * @see app/Http/Controllers/CompetitionRecordController.php:30
 * @route '/competitions/{competition}/participants/{participant}'
 */
const participant6b1fe94ac3494001f21490a5a17bb338Form = (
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
    action: participant6b1fe94ac3494001f21490a5a17bb338.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::participant
 * @see app/Http/Controllers/CompetitionRecordController.php:30
 * @route '/competitions/{competition}/participants/{participant}'
 */
participant6b1fe94ac3494001f21490a5a17bb338Form.patch = (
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
    action: participant6b1fe94ac3494001f21490a5a17bb338.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

participant6b1fe94ac3494001f21490a5a17bb338.form =
    participant6b1fe94ac3494001f21490a5a17bb338Form;

/**
 * Multiple routes resolve to \App\Http\Controllers\CompetitionRecordController::participant, so this export is a
 * dictionary keyed by URI rather than a callable. Call a specific route with `participant['<uri>'](...)`,
 * or import the route by name from your generated `routes/` directory.
 */
export const participant = {
    '/competitions/{competition}/participants':
        participantfdbd3a8312c91520919ae28eff2c415c,
    '/competitions/{competition}/participants/{participant}':
        participant6b1fe94ac3494001f21490a5a17bb338,
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::trial
 * @see app/Http/Controllers/CompetitionRecordController.php:45
 * @route '/competitions/{competition}/trials'
 */
const trial70cbe5622054f559382fff6e8062197c = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: trial70cbe5622054f559382fff6e8062197c.url(args, options),
    method: 'post',
});

trial70cbe5622054f559382fff6e8062197c.definition = {
    methods: ['post'],
    url: '/competitions/{competition}/trials',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::trial
 * @see app/Http/Controllers/CompetitionRecordController.php:45
 * @route '/competitions/{competition}/trials'
 */
trial70cbe5622054f559382fff6e8062197c.url = (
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
        trial70cbe5622054f559382fff6e8062197c.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::trial
 * @see app/Http/Controllers/CompetitionRecordController.php:45
 * @route '/competitions/{competition}/trials'
 */
trial70cbe5622054f559382fff6e8062197c.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: trial70cbe5622054f559382fff6e8062197c.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::trial
 * @see app/Http/Controllers/CompetitionRecordController.php:45
 * @route '/competitions/{competition}/trials'
 */
const trial70cbe5622054f559382fff6e8062197cForm = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: trial70cbe5622054f559382fff6e8062197c.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::trial
 * @see app/Http/Controllers/CompetitionRecordController.php:45
 * @route '/competitions/{competition}/trials'
 */
trial70cbe5622054f559382fff6e8062197cForm.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: trial70cbe5622054f559382fff6e8062197c.url(args, options),
    method: 'post',
});

trial70cbe5622054f559382fff6e8062197c.form =
    trial70cbe5622054f559382fff6e8062197cForm;
/**
 * @see \App\Http\Controllers\CompetitionRecordController::trial
 * @see app/Http/Controllers/CompetitionRecordController.php:45
 * @route '/competitions/{competition}/trials/{trial}'
 */
const triala0b04a4dafc3d7f5e18615b16fa9a22a = (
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
): RouteDefinition<'patch'> => ({
    url: triala0b04a4dafc3d7f5e18615b16fa9a22a.url(args, options),
    method: 'patch',
});

triala0b04a4dafc3d7f5e18615b16fa9a22a.definition = {
    methods: ['patch'],
    url: '/competitions/{competition}/trials/{trial}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::trial
 * @see app/Http/Controllers/CompetitionRecordController.php:45
 * @route '/competitions/{competition}/trials/{trial}'
 */
triala0b04a4dafc3d7f5e18615b16fa9a22a.url = (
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
        triala0b04a4dafc3d7f5e18615b16fa9a22a.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{trial}', parsedArgs.trial.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::trial
 * @see app/Http/Controllers/CompetitionRecordController.php:45
 * @route '/competitions/{competition}/trials/{trial}'
 */
triala0b04a4dafc3d7f5e18615b16fa9a22a.patch = (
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
): RouteDefinition<'patch'> => ({
    url: triala0b04a4dafc3d7f5e18615b16fa9a22a.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::trial
 * @see app/Http/Controllers/CompetitionRecordController.php:45
 * @route '/competitions/{competition}/trials/{trial}'
 */
const triala0b04a4dafc3d7f5e18615b16fa9a22aForm = (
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
): RouteFormDefinition<'post'> => ({
    action: triala0b04a4dafc3d7f5e18615b16fa9a22a.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::trial
 * @see app/Http/Controllers/CompetitionRecordController.php:45
 * @route '/competitions/{competition}/trials/{trial}'
 */
triala0b04a4dafc3d7f5e18615b16fa9a22aForm.patch = (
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
): RouteFormDefinition<'post'> => ({
    action: triala0b04a4dafc3d7f5e18615b16fa9a22a.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

triala0b04a4dafc3d7f5e18615b16fa9a22a.form =
    triala0b04a4dafc3d7f5e18615b16fa9a22aForm;

/**
 * Multiple routes resolve to \App\Http\Controllers\CompetitionRecordController::trial, so this export is a
 * dictionary keyed by URI rather than a callable. Call a specific route with `trial['<uri>'](...)`,
 * or import the route by name from your generated `routes/` directory.
 */
export const trial = {
    '/competitions/{competition}/trials': trial70cbe5622054f559382fff6e8062197c,
    '/competitions/{competition}/trials/{trial}':
        triala0b04a4dafc3d7f5e18615b16fa9a22a,
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::entry
 * @see app/Http/Controllers/CompetitionRecordController.php:55
 * @route '/competitions/{competition}/entries'
 */
const entry507984dd7fa65c668cebbaacbe56eb2f = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: entry507984dd7fa65c668cebbaacbe56eb2f.url(args, options),
    method: 'post',
});

entry507984dd7fa65c668cebbaacbe56eb2f.definition = {
    methods: ['post'],
    url: '/competitions/{competition}/entries',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::entry
 * @see app/Http/Controllers/CompetitionRecordController.php:55
 * @route '/competitions/{competition}/entries'
 */
entry507984dd7fa65c668cebbaacbe56eb2f.url = (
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
        entry507984dd7fa65c668cebbaacbe56eb2f.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::entry
 * @see app/Http/Controllers/CompetitionRecordController.php:55
 * @route '/competitions/{competition}/entries'
 */
entry507984dd7fa65c668cebbaacbe56eb2f.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: entry507984dd7fa65c668cebbaacbe56eb2f.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::entry
 * @see app/Http/Controllers/CompetitionRecordController.php:55
 * @route '/competitions/{competition}/entries'
 */
const entry507984dd7fa65c668cebbaacbe56eb2fForm = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: entry507984dd7fa65c668cebbaacbe56eb2f.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::entry
 * @see app/Http/Controllers/CompetitionRecordController.php:55
 * @route '/competitions/{competition}/entries'
 */
entry507984dd7fa65c668cebbaacbe56eb2fForm.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: entry507984dd7fa65c668cebbaacbe56eb2f.url(args, options),
    method: 'post',
});

entry507984dd7fa65c668cebbaacbe56eb2f.form =
    entry507984dd7fa65c668cebbaacbe56eb2fForm;
/**
 * @see \App\Http\Controllers\CompetitionRecordController::entry
 * @see app/Http/Controllers/CompetitionRecordController.php:55
 * @route '/competitions/{competition}/entries/{entry}'
 */
const entry5e86199ab1d21efc327dfec471494d5c = (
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
): RouteDefinition<'patch'> => ({
    url: entry5e86199ab1d21efc327dfec471494d5c.url(args, options),
    method: 'patch',
});

entry5e86199ab1d21efc327dfec471494d5c.definition = {
    methods: ['patch'],
    url: '/competitions/{competition}/entries/{entry}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::entry
 * @see app/Http/Controllers/CompetitionRecordController.php:55
 * @route '/competitions/{competition}/entries/{entry}'
 */
entry5e86199ab1d21efc327dfec471494d5c.url = (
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
        entry5e86199ab1d21efc327dfec471494d5c.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{entry}', parsedArgs.entry.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::entry
 * @see app/Http/Controllers/CompetitionRecordController.php:55
 * @route '/competitions/{competition}/entries/{entry}'
 */
entry5e86199ab1d21efc327dfec471494d5c.patch = (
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
): RouteDefinition<'patch'> => ({
    url: entry5e86199ab1d21efc327dfec471494d5c.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::entry
 * @see app/Http/Controllers/CompetitionRecordController.php:55
 * @route '/competitions/{competition}/entries/{entry}'
 */
const entry5e86199ab1d21efc327dfec471494d5cForm = (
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
): RouteFormDefinition<'post'> => ({
    action: entry5e86199ab1d21efc327dfec471494d5c.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::entry
 * @see app/Http/Controllers/CompetitionRecordController.php:55
 * @route '/competitions/{competition}/entries/{entry}'
 */
entry5e86199ab1d21efc327dfec471494d5cForm.patch = (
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
): RouteFormDefinition<'post'> => ({
    action: entry5e86199ab1d21efc327dfec471494d5c.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

entry5e86199ab1d21efc327dfec471494d5c.form =
    entry5e86199ab1d21efc327dfec471494d5cForm;

/**
 * Multiple routes resolve to \App\Http\Controllers\CompetitionRecordController::entry, so this export is a
 * dictionary keyed by URI rather than a callable. Call a specific route with `entry['<uri>'](...)`,
 * or import the route by name from your generated `routes/` directory.
 */
export const entry = {
    '/competitions/{competition}/entries':
        entry507984dd7fa65c668cebbaacbe56eb2f,
    '/competitions/{competition}/entries/{entry}':
        entry5e86199ab1d21efc327dfec471494d5c,
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::result
 * @see app/Http/Controllers/CompetitionRecordController.php:78
 * @route '/competitions/{competition}/results'
 */
const resultb1267bcd2324a806a150750b5a117188 = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: resultb1267bcd2324a806a150750b5a117188.url(args, options),
    method: 'post',
});

resultb1267bcd2324a806a150750b5a117188.definition = {
    methods: ['post'],
    url: '/competitions/{competition}/results',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::result
 * @see app/Http/Controllers/CompetitionRecordController.php:78
 * @route '/competitions/{competition}/results'
 */
resultb1267bcd2324a806a150750b5a117188.url = (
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
        resultb1267bcd2324a806a150750b5a117188.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::result
 * @see app/Http/Controllers/CompetitionRecordController.php:78
 * @route '/competitions/{competition}/results'
 */
resultb1267bcd2324a806a150750b5a117188.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: resultb1267bcd2324a806a150750b5a117188.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::result
 * @see app/Http/Controllers/CompetitionRecordController.php:78
 * @route '/competitions/{competition}/results'
 */
const resultb1267bcd2324a806a150750b5a117188Form = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: resultb1267bcd2324a806a150750b5a117188.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::result
 * @see app/Http/Controllers/CompetitionRecordController.php:78
 * @route '/competitions/{competition}/results'
 */
resultb1267bcd2324a806a150750b5a117188Form.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: resultb1267bcd2324a806a150750b5a117188.url(args, options),
    method: 'post',
});

resultb1267bcd2324a806a150750b5a117188.form =
    resultb1267bcd2324a806a150750b5a117188Form;
/**
 * @see \App\Http\Controllers\CompetitionRecordController::result
 * @see app/Http/Controllers/CompetitionRecordController.php:78
 * @route '/competitions/{competition}/results/{result}'
 */
const result5cd394ceb64d2bb4f7c2c6754cd34620 = (
    args:
        | {
              competition: number | { id: number };
              result: number | { id: number };
          }
        | [
              competition: number | { id: number },
              result: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: result5cd394ceb64d2bb4f7c2c6754cd34620.url(args, options),
    method: 'patch',
});

result5cd394ceb64d2bb4f7c2c6754cd34620.definition = {
    methods: ['patch'],
    url: '/competitions/{competition}/results/{result}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::result
 * @see app/Http/Controllers/CompetitionRecordController.php:78
 * @route '/competitions/{competition}/results/{result}'
 */
result5cd394ceb64d2bb4f7c2c6754cd34620.url = (
    args:
        | {
              competition: number | { id: number };
              result: number | { id: number };
          }
        | [
              competition: number | { id: number },
              result: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            competition: args[0],
            result: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        competition:
            typeof args.competition === 'object'
                ? args.competition.id
                : args.competition,
        result: typeof args.result === 'object' ? args.result.id : args.result,
    };

    return (
        result5cd394ceb64d2bb4f7c2c6754cd34620.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{result}', parsedArgs.result.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::result
 * @see app/Http/Controllers/CompetitionRecordController.php:78
 * @route '/competitions/{competition}/results/{result}'
 */
result5cd394ceb64d2bb4f7c2c6754cd34620.patch = (
    args:
        | {
              competition: number | { id: number };
              result: number | { id: number };
          }
        | [
              competition: number | { id: number },
              result: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: result5cd394ceb64d2bb4f7c2c6754cd34620.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::result
 * @see app/Http/Controllers/CompetitionRecordController.php:78
 * @route '/competitions/{competition}/results/{result}'
 */
const result5cd394ceb64d2bb4f7c2c6754cd34620Form = (
    args:
        | {
              competition: number | { id: number };
              result: number | { id: number };
          }
        | [
              competition: number | { id: number },
              result: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: result5cd394ceb64d2bb4f7c2c6754cd34620.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::result
 * @see app/Http/Controllers/CompetitionRecordController.php:78
 * @route '/competitions/{competition}/results/{result}'
 */
result5cd394ceb64d2bb4f7c2c6754cd34620Form.patch = (
    args:
        | {
              competition: number | { id: number };
              result: number | { id: number };
          }
        | [
              competition: number | { id: number },
              result: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: result5cd394ceb64d2bb4f7c2c6754cd34620.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

result5cd394ceb64d2bb4f7c2c6754cd34620.form =
    result5cd394ceb64d2bb4f7c2c6754cd34620Form;

/**
 * Multiple routes resolve to \App\Http\Controllers\CompetitionRecordController::result, so this export is a
 * dictionary keyed by URI rather than a callable. Call a specific route with `result['<uri>'](...)`,
 * or import the route by name from your generated `routes/` directory.
 */
export const result = {
    '/competitions/{competition}/results':
        resultb1267bcd2324a806a150750b5a117188,
    '/competitions/{competition}/results/{result}':
        result5cd394ceb64d2bb4f7c2c6754cd34620,
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::expense
 * @see app/Http/Controllers/CompetitionRecordController.php:88
 * @route '/competitions/{competition}/expenses'
 */
const expense16cb6592f48c57856f98307f5661f7d9 = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: expense16cb6592f48c57856f98307f5661f7d9.url(args, options),
    method: 'post',
});

expense16cb6592f48c57856f98307f5661f7d9.definition = {
    methods: ['post'],
    url: '/competitions/{competition}/expenses',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::expense
 * @see app/Http/Controllers/CompetitionRecordController.php:88
 * @route '/competitions/{competition}/expenses'
 */
expense16cb6592f48c57856f98307f5661f7d9.url = (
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
        expense16cb6592f48c57856f98307f5661f7d9.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::expense
 * @see app/Http/Controllers/CompetitionRecordController.php:88
 * @route '/competitions/{competition}/expenses'
 */
expense16cb6592f48c57856f98307f5661f7d9.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: expense16cb6592f48c57856f98307f5661f7d9.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::expense
 * @see app/Http/Controllers/CompetitionRecordController.php:88
 * @route '/competitions/{competition}/expenses'
 */
const expense16cb6592f48c57856f98307f5661f7d9Form = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: expense16cb6592f48c57856f98307f5661f7d9.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::expense
 * @see app/Http/Controllers/CompetitionRecordController.php:88
 * @route '/competitions/{competition}/expenses'
 */
expense16cb6592f48c57856f98307f5661f7d9Form.post = (
    args:
        | { competition: number | { id: number } }
        | [competition: number | { id: number }]
        | number
        | { id: number },
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: expense16cb6592f48c57856f98307f5661f7d9.url(args, options),
    method: 'post',
});

expense16cb6592f48c57856f98307f5661f7d9.form =
    expense16cb6592f48c57856f98307f5661f7d9Form;
/**
 * @see \App\Http\Controllers\CompetitionRecordController::expense
 * @see app/Http/Controllers/CompetitionRecordController.php:88
 * @route '/competitions/{competition}/expenses/{expense}'
 */
const expense9517a8a6cb4e8f3957fa9f5851efc35b = (
    args:
        | {
              competition: number | { id: number };
              expense: number | { id: number };
          }
        | [
              competition: number | { id: number },
              expense: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: expense9517a8a6cb4e8f3957fa9f5851efc35b.url(args, options),
    method: 'patch',
});

expense9517a8a6cb4e8f3957fa9f5851efc35b.definition = {
    methods: ['patch'],
    url: '/competitions/{competition}/expenses/{expense}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::expense
 * @see app/Http/Controllers/CompetitionRecordController.php:88
 * @route '/competitions/{competition}/expenses/{expense}'
 */
expense9517a8a6cb4e8f3957fa9f5851efc35b.url = (
    args:
        | {
              competition: number | { id: number };
              expense: number | { id: number };
          }
        | [
              competition: number | { id: number },
              expense: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            competition: args[0],
            expense: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        competition:
            typeof args.competition === 'object'
                ? args.competition.id
                : args.competition,
        expense:
            typeof args.expense === 'object' ? args.expense.id : args.expense,
    };

    return (
        expense9517a8a6cb4e8f3957fa9f5851efc35b.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{expense}', parsedArgs.expense.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::expense
 * @see app/Http/Controllers/CompetitionRecordController.php:88
 * @route '/competitions/{competition}/expenses/{expense}'
 */
expense9517a8a6cb4e8f3957fa9f5851efc35b.patch = (
    args:
        | {
              competition: number | { id: number };
              expense: number | { id: number };
          }
        | [
              competition: number | { id: number },
              expense: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: expense9517a8a6cb4e8f3957fa9f5851efc35b.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::expense
 * @see app/Http/Controllers/CompetitionRecordController.php:88
 * @route '/competitions/{competition}/expenses/{expense}'
 */
const expense9517a8a6cb4e8f3957fa9f5851efc35bForm = (
    args:
        | {
              competition: number | { id: number };
              expense: number | { id: number };
          }
        | [
              competition: number | { id: number },
              expense: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: expense9517a8a6cb4e8f3957fa9f5851efc35b.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::expense
 * @see app/Http/Controllers/CompetitionRecordController.php:88
 * @route '/competitions/{competition}/expenses/{expense}'
 */
expense9517a8a6cb4e8f3957fa9f5851efc35bForm.patch = (
    args:
        | {
              competition: number | { id: number };
              expense: number | { id: number };
          }
        | [
              competition: number | { id: number },
              expense: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: expense9517a8a6cb4e8f3957fa9f5851efc35b.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

expense9517a8a6cb4e8f3957fa9f5851efc35b.form =
    expense9517a8a6cb4e8f3957fa9f5851efc35bForm;

/**
 * Multiple routes resolve to \App\Http\Controllers\CompetitionRecordController::expense, so this export is a
 * dictionary keyed by URI rather than a callable. Call a specific route with `expense['<uri>'](...)`,
 * or import the route by name from your generated `routes/` directory.
 */
export const expense = {
    '/competitions/{competition}/expenses':
        expense16cb6592f48c57856f98307f5661f7d9,
    '/competitions/{competition}/expenses/{expense}':
        expense9517a8a6cb4e8f3957fa9f5851efc35b,
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::reconcile
 * @see app/Http/Controllers/CompetitionRecordController.php:95
 * @route '/competitions/{competition}/results/{result}/reconcile'
 */
export const reconcile = (
    args:
        | {
              competition: number | { id: number };
              result: number | { id: number };
          }
        | [
              competition: number | { id: number },
              result: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: reconcile.url(args, options),
    method: 'post',
});

reconcile.definition = {
    methods: ['post'],
    url: '/competitions/{competition}/results/{result}/reconcile',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CompetitionRecordController::reconcile
 * @see app/Http/Controllers/CompetitionRecordController.php:95
 * @route '/competitions/{competition}/results/{result}/reconcile'
 */
reconcile.url = (
    args:
        | {
              competition: number | { id: number };
              result: number | { id: number };
          }
        | [
              competition: number | { id: number },
              result: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            competition: args[0],
            result: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        competition:
            typeof args.competition === 'object'
                ? args.competition.id
                : args.competition,
        result: typeof args.result === 'object' ? args.result.id : args.result,
    };

    return (
        reconcile.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{result}', parsedArgs.result.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionRecordController::reconcile
 * @see app/Http/Controllers/CompetitionRecordController.php:95
 * @route '/competitions/{competition}/results/{result}/reconcile'
 */
reconcile.post = (
    args:
        | {
              competition: number | { id: number };
              result: number | { id: number };
          }
        | [
              competition: number | { id: number },
              result: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: reconcile.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::reconcile
 * @see app/Http/Controllers/CompetitionRecordController.php:95
 * @route '/competitions/{competition}/results/{result}/reconcile'
 */
const reconcileForm = (
    args:
        | {
              competition: number | { id: number };
              result: number | { id: number };
          }
        | [
              competition: number | { id: number },
              result: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: reconcile.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionRecordController::reconcile
 * @see app/Http/Controllers/CompetitionRecordController.php:95
 * @route '/competitions/{competition}/results/{result}/reconcile'
 */
reconcileForm.post = (
    args:
        | {
              competition: number | { id: number };
              result: number | { id: number };
          }
        | [
              competition: number | { id: number },
              result: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: reconcile.url(args, options),
    method: 'post',
});

reconcile.form = reconcileForm;

const CompetitionRecordController = {
    person,
    participant,
    trial,
    entry,
    result,
    expense,
    reconcile,
};

export default CompetitionRecordController;
