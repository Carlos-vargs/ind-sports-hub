import {
    applyUrlDefaults,
    queryParams,
    type RouteDefinition,
    type RouteFormDefinition,
    type RouteQueryOptions,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\CompetitionParticipationController::update
 * @see app/Http/Controllers/CompetitionParticipationController.php:83
 * @route '/competitions/{competition}/participants/{participant}/trials'
 */
export const update = (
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
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/competitions/{competition}/participants/{participant}/trials',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::update
 * @see app/Http/Controllers/CompetitionParticipationController.php:83
 * @route '/competitions/{competition}/participants/{participant}/trials'
 */
update.url = (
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
        update.definition.url
            .replace('{competition}', parsedArgs.competition.toString())
            .replace('{participant}', parsedArgs.participant.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::update
 * @see app/Http/Controllers/CompetitionParticipationController.php:83
 * @route '/competitions/{competition}/participants/{participant}/trials'
 */
update.patch = (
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
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::update
 * @see app/Http/Controllers/CompetitionParticipationController.php:83
 * @route '/competitions/{competition}/participants/{participant}/trials'
 */
const updateForm = (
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
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CompetitionParticipationController::update
 * @see app/Http/Controllers/CompetitionParticipationController.php:83
 * @route '/competitions/{competition}/participants/{participant}/trials'
 */
updateForm.patch = (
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
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

update.form = updateForm;

const trials = {
    update: Object.assign(update, update),
};

export default trials;
