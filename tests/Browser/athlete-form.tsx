// Synthetic props rendered through the real pages. No application route or real data.
import { createInertiaApp } from '@inertiajs/react';
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import '../../resources/css/app.css';
import Create from '../../resources/js/Pages/Athletes/Create';
import Edit from '../../resources/js/Pages/Athletes/Edit';
import { ThemeProvider } from '../../resources/js/components/theme-provider';
import { TooltipProvider } from '../../resources/js/components/ui/tooltip';
import shared from './competition-calendar.fixture.json';

const edit = new URLSearchParams(location.search).has('edit');
const federation = {
    id: 1,
    name: 'Federación ficticia de atletismo',
    acronym: 'FFA',
};
const identificationTypes = {
    identity: 'Cédula',
    passport: 'Pasaporte',
    birth_certificate: 'Partida de nacimiento',
};
const props = {
    ...shared,
    federation,
    categories: [],
    departments: [],
    identificationTypes,
    documentTypes: {
        ...identificationTypes,
        federation_endorsement: 'Aval de la federación',
    },
    transferFederations: [
        { id: 2, name: 'Federación ficticia de natación', acronym: 'FFN' },
    ],
    athlete: edit
        ? {
              id: 1,
              first_name: 'Atleta',
              last_name: 'Ficticio',
              discipline: 'Atletismo',
              category: null,
              category_id: null,
              is_high_performance: null,
              seasons: [],
              history: [],
              status: 'active',
              age: 26,
              registered_age: 31,
              birth_date: '2000-10-18',
              sex: null,
              department: null,
              identity_number: 'CEDULA-FICTICIA',
              identification_type: 'identity',
              from_school_sport: null,
              academy: null,
              has_passport: true,
              documents: [
                  {
                      id: 1,
                      type: 'identity',
                      name: 'cedula-anterior.pdf',
                      size: 2048,
                      mime_type: 'application/pdf',
                      url: '/documento-ficticio',
                  },
              ],
          }
        : undefined,
};
createInertiaApp({
    id: 'root',
    page: {
        component: edit ? 'Athletes/Edit' : 'Athletes/Create',
        props,
        url: '/federations/1/athletes/' + (edit ? '1/edit' : 'create'),
        version: null,
        clearHistory: false,
        encryptHistory: false,
    },
    resolve: () => (edit ? Edit : Create),
    setup: ({ el, App, props }) =>
        createRoot(el).render(
            createElement(
                ThemeProvider,
                null,
                createElement(TooltipProvider, null, createElement(App, props)),
            ),
        ),
});
