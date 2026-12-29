// Fictional data through the real profile page; no application route.
import { createInertiaApp } from '@inertiajs/react';
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import '../../resources/css/app.css';
import AthleteSeasons from '../../resources/js/Pages/Athletes/Partials/AthleteSeasons';
import Show from '../../resources/js/Pages/Athletes/Show';
import { ThemeProvider } from '../../resources/js/components/theme-provider';
import { TooltipProvider } from '../../resources/js/components/ui/tooltip';
import AppLayout from '../../resources/js/layouts/app-layout';
import shared from './competition-calendar.fixture.json';
const empty = new URLSearchParams(location.search).has('empty');
const editable = new URLSearchParams(location.search).has('editable');
const props = {
    ...shared,
    federation: {
        id: 1,
        name: 'Federación ficticia de atletismo',
        acronym: 'FFA',
    },
    athlete: {
        id: 1,
        first_name: 'Andrea',
        last_name: 'Atleta de demostración',
        discipline: 'Atletismo',
        category: 'Categoría ficticia',
        status: 'active',
        age: 25,
        birth_date: null,
        sex: null,
        department: null,
        from_school_sport: null,
        academy: null,
        has_passport: null,
        is_high_performance: true,
    },
    canUpdate: editable,
    canViewFederation: true,
    canViewEvents: false,
    identification: editable
        ? {
              identification_type: 'identity',
              type_label: 'Cédula',
              document_types: {},
              identity_number: 'FICTICIA',
              documents: [],
          }
        : null,
    memberships: [],
    eventResults: [],
    seasons: empty
        ? []
        : [
              {
                  id: 1,
                  federation_id: 1,
                  year: 2026,
                  status: 'active',
                  is_high_performance: true,
                  category_id: null,
                  category: null,
              },
              {
                  id: 2,
                  federation_id: 2,
                  year: 2026,
                  status: 'inactive',
                  is_high_performance: false,
                  category_id: null,
                  category: null,
              },
              {
                  id: 3,
                  federation_id: 1,
                  year: 2024,
                  status: null,
                  is_high_performance: null,
                  category_id: null,
                  category: null,
              },
          ],
    history: empty
        ? []
        : [
              {
                  id: 1,
                  federation_id: 1,
                  year: 2026,
                  scope: 'national',
                  national_ranking: 'Primera posición del circuito ficticio',
                  international_ranking: null,
                  achievements: 'Logro ficticio de demostración',
                  results: 'Resultado ficticio',
                  gold_medals: 2,
                  silver_medals: 0,
                  bronze_medals: null,
                  category_id: null,
              },
              {
                  id: 2,
                  federation_id: 2,
                  year: 2026,
                  scope: null,
                  national_ranking: null,
                  international_ranking: null,
                  achievements: null,
                  results: null,
                  gold_medals: 1,
                  silver_medals: null,
                  bronze_medals: null,
                  category_id: null,
              },
          ],
};
createInertiaApp({
    id: 'root',
    page: {
        component: 'Athletes/Show',
        props,
        url: '/federations/1/athletes/1',
        version: null,
        clearHistory: false,
        encryptHistory: false,
    },
    resolve: () =>
        new URLSearchParams(location.search).has('timeline')
            ? () =>
                  createElement(AppLayout, {
                      title: 'Estados anuales',
                      children: createElement(AthleteSeasons, {
                          seasons: props.seasons,
                          categories: [],
                          federationId: 1,
                          athleteId: 1,
                      }),
                  })
            : Show,
    setup: ({ el, App, props }) =>
        createRoot(el).render(
            createElement(
                ThemeProvider,
                null,
                createElement(TooltipProvider, null, createElement(App, props)),
            ),
        ),
});
