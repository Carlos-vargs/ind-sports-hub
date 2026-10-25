# Base de datos de IND Sports Hub

Revisión actualizada el 18 de octubre de 2026. Fuente: metadatos de la base local PostgreSQL,
las 21 migraciones versionadas y los modelos/servicios del proyecto. Se inspeccionó
solo estructura, sin consultar ni publicar registros personales.

**45 tablas · 430 columnas · 72 claves foráneas físicas.** Esta revisión describe
el esquema definido por las migraciones y modelos del repositorio; no certifica
que todas las migraciones estén aplicadas en cada entorno.

El archivo [DATABASE_SCHEMA.mmd](DATABASE_SCHEMA.mmd) contiene el diagrama
Mermaid completo con todas las tablas, campos y claves foráneas. Los diagramas
por módulo siguientes facilitan la lectura del mismo esquema.

## Cómo leer los diagramas

- `PK`: clave primaria. Cuando varios campos llevan PK, forman una clave compuesta.
- `FK`: clave foránea realmente declarada en PostgreSQL.
- `UK`: campo con índice único individual. Las unicidades compuestas se detallan al final.
- `NULL` / `NOT NULL`: permite / no permite valores nulos.
- `||`: exactamente uno; `|o`: cero o uno; `o{`: cero o muchos.
- Líneas continuas: vínculos físicos del esquema. En el apartado lógico las
  líneas discontinuas indican referencias sin clave foránea.
- El tipo abreviado de Mermaid se completa con el tipo SQL exacto en el comentario,
  incluyendo longitudes y precisión decimal. No se ha sustituido texto por enums.
- Las tablas externas a un módulo muestran solo su PK y llevan la anotación
  “referencia externa al modulo”; sus campos completos aparecen en su propio módulo.
- Las relaciones muestran la columna FK para distinguir vínculos distintos a users.

## Lectura funcional

La federación agrupa atletas, catálogos, selecciones, calendario y finanzas.
`sports_category_bases` representa la categoría base; `sports_categories` guarda
sus tipos, manteniendo el nombre histórico de la tabla. `category_id` apunta a
un **tipo**, no a la base. Las selecciones permanentes usan membresías; cada
actividad tiene convocatoria propia y cada inscripción conserva sus integrantes.

La cadena de resultados es `competitions → competition_trials → competition_entries
→ competition_results`. Una inscripción individual también utiliza
`competition_entry_members`. El reconocimiento individual dentro de un equipo se
vincula mediante `recognized_participant_id`. La tabla de resultados no posee un
`competition_id` directo: se obtiene atravesando inscripción y prueba.

Cada gasto ejecutado puede vincularse a una asignación IND aceptada de cualquier
año, de la misma federación y moneda. `budget_expense_movements` conserva cargos
y reversiones; el saldo se calcula desde estos movimientos, sin descontar
`rendered_amount`. Los gastos sin financiación quedan pendientes; los
presupuestados no consumen fondos. Las anulaciones conservan registros y
las correcciones incrementan `lock_version`. Las actividades y asignaciones
simuladas llevan `is_simulated` y no se mezclan con financiación real. Los informes federativos y el historial legado siguen
existiendo junto a los resultados estructurados; no equivalen a vistas SQL.

## 1. Federaciones y catálogos

```mermaid
erDiagram
    direction LR
    federations {
        bigint id PK "bigint; NOT NULL; autoincrement"
        varchar name "character varying(255); NOT NULL"
        varchar acronym UK "character varying(20); NOT NULL"
        varchar headquarters "character varying(255); NULL"
        text description "text; NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
        json social_links "json; NULL"
        varchar logo_path "character varying(255); NULL"
        varchar cover_image_path "character varying(255); NULL"
        boolean is_olympic "boolean; NULL"
        json bank_codes "json; NULL"
        integer declared_athletes_count "integer; NULL"
        smallint declared_athletes_year "smallint; NULL"
    }
    federation_user {
        bigint federation_id PK, FK "bigint; NOT NULL; PK compuesta"
        bigint user_id PK, FK "bigint; NOT NULL; PK compuesta"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    federation_activities {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint federation_id FK "bigint; NOT NULL"
        varchar title "character varying(255); NOT NULL"
        timestamp occurred_at "timestamp(0) without time zone; NOT NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    sports_category_bases {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint federation_id FK "bigint; NOT NULL"
        varchar name "character varying(100); NOT NULL"
        varchar discipline "character varying(100); NOT NULL"
        varchar catalog_key "character varying(64); NOT NULL"
        boolean is_active "boolean; NOT NULL; default true"
        boolean needs_review "boolean; NOT NULL; default false"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    sports_categories {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint federation_id FK "bigint; NOT NULL"
        varchar name "character varying(100); NOT NULL"
        varchar discipline "character varying(100); NOT NULL"
        varchar branch "character varying(100); NULL"
        varchar sex "character varying(30); NULL"
        smallint min_age "smallint; NULL"
        smallint max_age "smallint; NULL"
        varchar category_key "character varying(64); NOT NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
        bigint base_id FK "bigint; NULL"
        varchar type_label "character varying(100); NULL"
        boolean is_active "boolean; NOT NULL; default true"
    }
    sports_modalities {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint federation_id FK "bigint; NOT NULL"
        varchar name "character varying(255); NOT NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
        boolean is_active "boolean; NOT NULL; default true"
    }
    users {
        bigint id PK "bigint; NOT NULL; autoincrement; referencia externa al modulo"
    }
    federations ||--o{ federation_user : "federation_id"
    users ||--o{ federation_user : "user_id"
    federations ||--o{ federation_activities : "federation_id"
    federations ||--o{ sports_category_bases : "federation_id"
    sports_category_bases |o--o{ sports_categories : "base_id"
    federations ||--o{ sports_categories : "federation_id"
    federations ||--o{ sports_modalities : "federation_id"
```

## 2. Atletas y selecciones

```mermaid
erDiagram
    direction LR
    athletes {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint federation_id FK "bigint; NOT NULL"
        varchar first_name "character varying(255); NOT NULL"
        varchar last_name "character varying(255); NOT NULL"
        varchar discipline "character varying(255); NOT NULL"
        varchar category "character varying(255); NULL"
        varchar status "character varying(255); NOT NULL; default 'active'::character varying"
        varchar profile_image_path "character varying(255); NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
        smallint age "smallint; NULL"
        varchar department "character varying(255); NULL"
        varchar identity_number "character varying(100); NULL"
        varchar identification_type "character varying(30); NULL"
        boolean from_school_sport "boolean; NULL"
        varchar academy "character varying(255); NULL"
        boolean has_passport "boolean; NULL"
        bigint category_id FK "bigint; NULL"
        boolean is_high_performance "boolean; NULL"
        varchar historical_key "character varying(100); NULL"
        date birth_date "date; NULL"
        varchar sex "character varying(10); NULL"
    }
    athlete_transfers {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint athlete_id FK "bigint; NOT NULL"
        bigint origin_federation_id FK "bigint; NOT NULL"
        bigint destination_federation_id FK "bigint; NOT NULL"
        bigint recorded_by FK "bigint; NOT NULL"
        date transferred_on "date; NOT NULL"
        text notes "text; NULL"
        timestamp created_at "timestamp without time zone; NULL"
        timestamp updated_at "timestamp without time zone; NULL"
    }
    athlete_seasons {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint athlete_id FK "bigint; NOT NULL"
        bigint federation_id FK "bigint; NOT NULL"
        smallint year "smallint; NOT NULL"
        bigint category_id FK "bigint; NULL"
        varchar status "character varying(255); NULL"
        varchar source "character varying(255); NOT NULL; default 'operational'::character varying"
        boolean is_high_performance "boolean; NULL"
        bigint recorded_by FK "bigint; NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    athlete_performances {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint athlete_id FK "bigint; NOT NULL"
        smallint year "smallint; NOT NULL"
        varchar national_ranking "character varying(255); NULL"
        varchar international_ranking "character varying(255); NULL"
        text achievements "text; NULL"
        bigint recorded_by FK "bigint; NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
        bigint federation_id FK "bigint; NULL"
        bigint category_id FK "bigint; NULL"
        text results "text; NULL"
        integer gold_medals "integer; NULL"
        integer silver_medals "integer; NULL"
        integer bronze_medals "integer; NULL"
        varchar historical_reference "character varying(100); NULL"
        bigint competition_result_id FK "bigint; NULL"
        varchar scope "character varying(20); NULL"
    }
    national_teams {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint federation_id FK "bigint; NOT NULL"
        bigint category_id FK "bigint; NULL"
        bigint modality_id FK "bigint; NULL"
        varchar name "character varying(255); NOT NULL"
        varchar kind "character varying(20); NOT NULL; default 'selection'::character varying"
        boolean is_active "boolean; NOT NULL; default true"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    national_team_memberships {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint national_team_id FK "bigint; NOT NULL"
        bigint athlete_id FK "bigint; NOT NULL"
        date joined_on "date; NULL"
        date left_on "date; NULL"
        text notes "text; NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    federation_people {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint federation_id FK "bigint; NOT NULL"
        bigint user_id FK "bigint; NULL"
        varchar name "character varying(255); NOT NULL"
        varchar affiliation "character varying(255); NOT NULL"
        varchar role "character varying(255); NOT NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    competition_results {
        bigint id PK "bigint; NOT NULL; autoincrement; referencia externa al modulo"
    }
    federations {
        bigint id PK "bigint; NOT NULL; autoincrement; referencia externa al modulo"
    }
    sports_categories {
        bigint id PK "bigint; NOT NULL; autoincrement; referencia externa al modulo"
    }
    sports_modalities {
        bigint id PK "bigint; NOT NULL; autoincrement; referencia externa al modulo"
    }
    users {
        bigint id PK "bigint; NOT NULL; autoincrement; referencia externa al modulo"
    }
    sports_categories |o--o{ athletes : "category_id"
    federations ||--o{ athletes : "federation_id"
    athletes ||--o{ athlete_transfers : "athlete_id"
    federations ||--o{ athlete_transfers : "origin_federation_id"
    federations ||--o{ athlete_transfers : "destination_federation_id"
    users ||--o{ athlete_transfers : "recorded_by"
    athletes ||--o{ athlete_seasons : "athlete_id"
    sports_categories |o--o{ athlete_seasons : "category_id"
    federations ||--o{ athlete_seasons : "federation_id"
    users |o--o{ athlete_seasons : "recorded_by"
    athletes ||--o{ athlete_performances : "athlete_id"
    sports_categories |o--o{ athlete_performances : "category_id"
    competition_results |o--o{ athlete_performances : "competition_result_id"
    federations |o--o{ athlete_performances : "federation_id"
    users |o--o{ athlete_performances : "recorded_by"
    sports_categories |o--o{ national_teams : "category_id"
    federations ||--o{ national_teams : "federation_id"
    sports_modalities |o--o{ national_teams : "modality_id"
    athletes ||--o{ national_team_memberships : "athlete_id"
    national_teams ||--o{ national_team_memberships : "national_team_id"
    federations ||--o{ federation_people : "federation_id"
    users |o--o{ federation_people : "user_id"
```

## 3. Calendario, inscripciones y resultados

```mermaid
erDiagram
    direction LR
    competitions {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint federation_id FK "bigint; NOT NULL"
        varchar title "character varying(255); NOT NULL"
        date scheduled_on "date; NULL"
        json types "json; NULL"
        text planning_notes "text; NULL"
        text change_reason "text; NULL"
        text results "text; NULL"
        integer attendance "integer; NULL"
        text executed_amount "text; NULL"
        text referee_payment "text; NULL"
        bigint recorded_by FK "bigint; NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
        smallint calendar_year "smallint; NULL"
        date ends_on "date; NULL"
        varchar date_precision "character varying(20); NOT NULL; default 'exact'::character varying"
        varchar activity_kind "character varying(20); NOT NULL; default 'competition'::character varying"
        varchar status "character varying(20); NOT NULL; default 'planned'::character varying"
        varchar scope "character varying(20); NULL"
        varchar venue "character varying(255); NULL"
        varchar location "character varying(255); NULL"
        varchar organizer "character varying(255); NULL"
        text category_notes "text; NULL"
        integer expected_athletes "integer; NULL"
        integer expected_staff "integer; NULL"
        boolean is_simulated "boolean; NOT NULL; default false"
    }
    competition_sports_category {
        bigint competition_id PK, FK "bigint; NOT NULL; PK compuesta"
        bigint sports_category_id PK, FK "bigint; NOT NULL; PK compuesta"
    }
    competition_participants {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint competition_id FK "bigint; NOT NULL"
        bigint athlete_id FK "bigint; NULL"
        bigint person_id FK "bigint; NULL"
        varchar name "character varying(255); NOT NULL"
        varchar affiliation "character varying(255); NULL"
        varchar role "character varying(255); NOT NULL"
        varchar status "character varying(20); NOT NULL; default 'called'::character varying"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    competition_trials {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint competition_id FK "bigint; NOT NULL"
        bigint category_id FK "bigint; NULL"
        bigint modality_id FK "bigint; NULL"
        varchar name "character varying(255); NOT NULL"
        varchar participation_kind "character varying(20); NOT NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    competition_entries {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint competition_trial_id FK "bigint; NOT NULL"
        bigint national_team_id FK "bigint; NULL"
        varchar name "character varying(255); NOT NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    competition_entry_members {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint competition_entry_id FK "bigint; NOT NULL"
        bigint competition_participant_id FK "bigint; NOT NULL"
        varchar name "character varying(255); NOT NULL"
    }
    competition_results {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint competition_entry_id FK "bigint; NOT NULL"
        bigint recognized_participant_id FK "bigint; NULL"
        varchar phase "character varying(255); NOT NULL"
        integer attempt "integer; NULL"
        integer position "integer; NULL"
        numeric mark "numeric(18,4); NULL"
        varchar unit "character varying(30); NULL"
        varchar score "character varying(100); NULL"
        varchar opponent_score "character varying(100); NULL"
        varchar opponent "character varying(255); NULL"
        varchar opponent_representation "character varying(255); NULL"
        varchar outcome "character varying(30); NULL"
        boolean is_final "boolean; NOT NULL; default false"
        varchar medal "character varying(10); NULL"
        text notes "text; NULL"
        bigint recorded_by FK "bigint; NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    competition_expenses {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint competition_id FK "bigint; NOT NULL"
        varchar concept "character varying(255); NOT NULL"
        numeric amount "numeric(14,2); NOT NULL"
        varchar currency "character varying(3); NOT NULL"
        varchar kind "character varying(20); NOT NULL"
        text notes "text; NULL"
        bigint recorded_by FK "bigint; NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
        bigint budget_allocation_id FK "bigint; NULL"
        varchar funding_status "character varying(20); NOT NULL; default 'pending'::character varying"
        integer lock_version "integer; NOT NULL; default 0"
        timestamp voided_at "timestamp(0) without time zone; NULL"
        bigint voided_by FK "bigint; NULL"
        text void_reason "text; NULL"
    }
    competition_changes {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint competition_id FK "bigint; NOT NULL"
        bigint recorded_by FK "bigint; NULL"
        varchar action "character varying(255); NOT NULL"
        json before "json; NULL"
        json after "json; NOT NULL"
        text reason "text; NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    athletes {
        bigint id PK "bigint; NOT NULL; autoincrement; referencia externa al modulo"
    }
    budget_allocations {
        bigint id PK "bigint; NOT NULL; autoincrement; referencia externa al modulo"
    }
    federation_people {
        bigint id PK "bigint; NOT NULL; autoincrement; referencia externa al modulo"
    }
    federations {
        bigint id PK "bigint; NOT NULL; autoincrement; referencia externa al modulo"
    }
    national_teams {
        bigint id PK "bigint; NOT NULL; autoincrement; referencia externa al modulo"
    }
    sports_categories {
        bigint id PK "bigint; NOT NULL; autoincrement; referencia externa al modulo"
    }
    sports_modalities {
        bigint id PK "bigint; NOT NULL; autoincrement; referencia externa al modulo"
    }
    users {
        bigint id PK "bigint; NOT NULL; autoincrement; referencia externa al modulo"
    }
    federations ||--o{ competitions : "federation_id"
    users |o--o{ competitions : "recorded_by"
    competitions ||--o{ competition_sports_category : "competition_id"
    sports_categories ||--o{ competition_sports_category : "sports_category_id"
    athletes |o--o{ competition_participants : "athlete_id"
    competitions ||--o{ competition_participants : "competition_id"
    federation_people |o--o{ competition_participants : "person_id"
    sports_categories |o--o{ competition_trials : "category_id"
    competitions ||--o{ competition_trials : "competition_id"
    sports_modalities |o--o{ competition_trials : "modality_id"
    competition_trials ||--o{ competition_entries : "competition_trial_id"
    national_teams |o--o{ competition_entries : "national_team_id"
    competition_entries ||--o{ competition_entry_members : "competition_entry_id"
    competition_participants ||--o{ competition_entry_members : "competition_participant_id"
    competition_entries ||--o{ competition_results : "competition_entry_id"
    competition_participants |o--o{ competition_results : "recognized_participant_id"
    users |o--o{ competition_results : "recorded_by"
    budget_allocations |o--o{ competition_expenses : "budget_allocation_id"
    competitions ||--o{ competition_expenses : "competition_id"
    users |o--o{ competition_expenses : "recorded_by"
    users |o--o{ competition_expenses : "voided_by"
    competitions ||--o{ competition_changes : "competition_id"
    users |o--o{ competition_changes : "recorded_by"
```

## 4. Finanzas e informes

```mermaid
erDiagram
    direction LR
    federation_bank_accounts {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint federation_id FK "bigint; NOT NULL"
        varchar bank_code "character varying(30); NOT NULL"
        varchar account_number "character varying(50); NOT NULL"
        varchar holder "character varying(255); NOT NULL"
        varchar label "character varying(100); NULL"
        varchar currency "character varying(3); NOT NULL; default 'NIO'::character varying"
        boolean is_active "boolean; NOT NULL; default true"
        bigint updated_by FK "bigint; NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    budget_allocations {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint federation_id FK "bigint; NOT NULL"
        varchar reference UK "character varying(100); NOT NULL"
        numeric amount "numeric(14,2); NOT NULL"
        numeric exchange_rate "numeric(10,4); NULL; tasa NIO por USD"
        varchar currency "character varying(3); NOT NULL; default 'NIO'::character varying"
        date issued_on "date; NOT NULL"
        smallint period_year "smallint; NOT NULL"
        smallint period_month "smallint; NOT NULL"
        numeric rendered_amount "numeric(14,2); NULL"
        varchar bank_name "character varying(100); NULL"
        varchar destination_account "character varying(100); NULL"
        smallint rendered_year "smallint; NULL"
        smallint rendered_month "smallint; NULL"
        text concept "text; NOT NULL"
        varchar check_number "character varying(100); NULL"
        varchar transfer_number "character varying(100); NULL"
        text observations "text; NULL"
        varchar daf_responsible "character varying(255); NULL"
        varchar planning_responsible "character varying(255); NULL"
        varchar federation_followup_responsible "character varying(255); NULL"
        varchar accounting_analyst "character varying(255); NULL"
        varchar status "character varying(255); NOT NULL; default 'pending'::character varying"
        bigint created_by FK "bigint; NOT NULL"
        bigint accepted_by FK "bigint; NULL"
        timestamp accepted_at "timestamp(0) without time zone; NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
        bigint bank_account_id FK "bigint; NULL"
        varchar account_holder "character varying(255); NULL"
        boolean is_simulated "boolean; NOT NULL; default false"
    }
    budget_allocation_events {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint budget_allocation_id FK "bigint; NOT NULL"
        bigint user_id FK "bigint; NOT NULL"
        varchar from_status "character varying(255); NULL"
        varchar to_status "character varying(255); NOT NULL"
        text observations "text; NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    budget_expense_movements {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint budget_allocation_id FK "bigint; NOT NULL"
        bigint competition_expense_id FK "bigint; NOT NULL"
        bigint recorded_by FK "bigint; NOT NULL"
        varchar kind "character varying(20); NOT NULL"
        numeric amount "numeric(14,2); NOT NULL"
        uuid operation_key "uuid; NOT NULL"
        integer sequence "integer; NOT NULL"
        text reason "text; NOT NULL"
        json snapshot "json; NOT NULL"
        timestamp created_at "timestamp(0) without time zone; NOT NULL"
    }
    federation_reports {
        bigint id PK "bigint; NOT NULL; autoincrement"
        bigint federation_id FK "bigint; NOT NULL"
        smallint year "smallint; NOT NULL"
        integer national_teams_count "integer; NULL"
        integer reported_athletes_count "integer; NULL"
        integer national_events_count "integer; NULL"
        integer international_events_count "integer; NULL"
        integer registered_associations_count "integer; NULL"
        integer annual_trainings_count "integer; NULL"
        integer high_performance_athletes_count "integer; NULL"
        text categories "text; NULL"
        text medals "text; NULL"
        text achievements "text; NULL"
        text budget "text; NULL"
        text national_ranking "text; NULL"
        text international_ranking "text; NULL"
        bigint recorded_by FK "bigint; NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    competition_expenses {
        bigint id PK "bigint; NOT NULL; autoincrement; referencia externa al modulo"
    }
    federations {
        bigint id PK "bigint; NOT NULL; autoincrement; referencia externa al modulo"
    }
    users {
        bigint id PK "bigint; NOT NULL; autoincrement; referencia externa al modulo"
    }
    federations ||--o{ federation_bank_accounts : "federation_id"
    users |o--o{ federation_bank_accounts : "updated_by"
    users |o--o{ budget_allocations : "accepted_by"
    federation_bank_accounts |o--o{ budget_allocations : "bank_account_id"
    users ||--o{ budget_allocations : "created_by"
    federations ||--o{ budget_allocations : "federation_id"
    budget_allocations ||--o{ budget_allocation_events : "budget_allocation_id"
    users ||--o{ budget_allocation_events : "user_id"
    budget_allocations ||--o{ budget_expense_movements : "budget_allocation_id"
    competition_expenses ||--o{ budget_expense_movements : "competition_expense_id"
    users ||--o{ budget_expense_movements : "recorded_by"
    federations ||--o{ federation_reports : "federation_id"
    users |o--o{ federation_reports : "recorded_by"
```

## 5. Documentos e importaciones

```mermaid
erDiagram
    direction LR
    sports_documents {
        bigint id PK "bigint; NOT NULL; autoincrement"
        varchar documentable_type "character varying(255); NOT NULL"
        bigint documentable_id "bigint; NOT NULL"
        varchar type "character varying(60); NULL"
        varchar original_name "character varying(255); NOT NULL"
        varchar path "character varying(255); NOT NULL"
        varchar mime_type "character varying(100); NOT NULL"
        bigint size "bigint; NOT NULL"
        bigint uploaded_by FK "bigint; NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    sports_history_imports {
        uuid id PK "uuid; NOT NULL"
        bigint federation_id FK "bigint; NOT NULL"
        bigint uploaded_by FK "bigint; NOT NULL"
        varchar filename "character varying(255); NOT NULL"
        varchar status "character varying(255); NOT NULL; default 'preview'::character varying"
        json payload "json; NOT NULL"
        timestamp expires_at "timestamp(0) without time zone; NOT NULL"
        timestamp confirmed_at "timestamp(0) without time zone; NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    federation_source_records {
        bigint id PK "bigint; NOT NULL; autoincrement"
        varchar source "character varying(255); NOT NULL"
        varchar external_key "character varying(255); NOT NULL"
        varchar model_type "character varying(255); NOT NULL"
        bigint model_id "bigint; NOT NULL"
        varchar fingerprint "character varying(64); NOT NULL"
        json provenance "json; NOT NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    federations {
        bigint id PK "bigint; NOT NULL; autoincrement; referencia externa al modulo"
    }
    users {
        bigint id PK "bigint; NOT NULL; autoincrement; referencia externa al modulo"
    }
    users |o--o{ sports_documents : "uploaded_by"
    federations ||--o{ sports_history_imports : "federation_id"
    users ||--o{ sports_history_imports : "uploaded_by"
```

## 6. Usuarios, permisos y notificaciones

```mermaid
erDiagram
    direction LR
    users {
        bigint id PK "bigint; NOT NULL; autoincrement"
        varchar name "character varying(255); NOT NULL"
        varchar email UK "character varying(255); NOT NULL"
        timestamp email_verified_at "timestamp(0) without time zone; NULL"
        varchar password "character varying(255); NOT NULL"
        varchar remember_token "character varying(100); NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
        json notification_preferences "json; NULL"
        varchar first_name "character varying(255); NULL"
        varchar last_name "character varying(255); NULL"
        varchar phone "character varying(30); NULL"
        varchar department "character varying(255); NULL"
        text address "text; NULL"
    }
    roles {
        bigint id PK "bigint; NOT NULL; autoincrement"
        varchar name "character varying(255); NOT NULL"
        varchar guard_name "character varying(255); NOT NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    permissions {
        bigint id PK "bigint; NOT NULL; autoincrement"
        varchar name "character varying(255); NOT NULL"
        varchar guard_name "character varying(255); NOT NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    role_has_permissions {
        bigint permission_id PK, FK "bigint; NOT NULL; PK compuesta"
        bigint role_id PK, FK "bigint; NOT NULL; PK compuesta"
    }
    model_has_roles {
        bigint role_id PK, FK "bigint; NOT NULL; PK compuesta"
        varchar model_type PK "character varying(255); NOT NULL; PK compuesta"
        bigint model_id PK "bigint; NOT NULL; PK compuesta"
    }
    model_has_permissions {
        bigint permission_id PK, FK "bigint; NOT NULL; PK compuesta"
        varchar model_type PK "character varying(255); NOT NULL; PK compuesta"
        bigint model_id PK "bigint; NOT NULL; PK compuesta"
    }
    notifications {
        uuid id PK "uuid; NOT NULL"
        varchar type "character varying(255); NOT NULL"
        varchar notifiable_type "character varying(255); NOT NULL"
        bigint notifiable_id "bigint; NOT NULL"
        text data "text; NOT NULL"
        timestamp read_at "timestamp(0) without time zone; NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
        timestamp updated_at "timestamp(0) without time zone; NULL"
    }
    permissions ||--o{ role_has_permissions : "permission_id"
    roles ||--o{ role_has_permissions : "role_id"
    roles ||--o{ model_has_roles : "role_id"
    permissions ||--o{ model_has_permissions : "permission_id"
```

## 7. Infraestructura Laravel

```mermaid
erDiagram
    direction LR
    sessions {
        varchar id PK "character varying(255); NOT NULL"
        bigint user_id "bigint; NULL"
        varchar ip_address "character varying(45); NULL"
        text user_agent "text; NULL"
        text payload "text; NOT NULL"
        integer last_activity "integer; NOT NULL"
    }
    password_reset_tokens {
        varchar email PK "character varying(255); NOT NULL"
        varchar token "character varying(255); NOT NULL"
        timestamp created_at "timestamp(0) without time zone; NULL"
    }
    cache {
        varchar key PK "character varying(255); NOT NULL"
        text value "text; NOT NULL"
        bigint expiration "bigint; NOT NULL"
    }
    cache_locks {
        varchar key PK "character varying(255); NOT NULL"
        varchar owner "character varying(255); NOT NULL"
        bigint expiration "bigint; NOT NULL"
    }
    jobs {
        bigint id PK "bigint; NOT NULL; autoincrement"
        varchar queue "character varying(255); NOT NULL"
        text payload "text; NOT NULL"
        smallint attempts "smallint; NOT NULL"
        integer reserved_at "integer; NULL"
        integer available_at "integer; NOT NULL"
        integer created_at "integer; NOT NULL"
    }
    job_batches {
        varchar id PK "character varying(255); NOT NULL"
        varchar name "character varying(255); NOT NULL"
        integer total_jobs "integer; NOT NULL"
        integer pending_jobs "integer; NOT NULL"
        integer failed_jobs "integer; NOT NULL"
        text failed_job_ids "text; NOT NULL"
        text options "text; NULL"
        integer cancelled_at "integer; NULL"
        integer created_at "integer; NOT NULL"
        integer finished_at "integer; NULL"
    }
    failed_jobs {
        bigint id PK "bigint; NOT NULL; autoincrement"
        varchar uuid UK "character varying(255); NOT NULL"
        varchar connection "character varying(255); NOT NULL"
        varchar queue "character varying(255); NOT NULL"
        text payload "text; NOT NULL"
        text exception "text; NOT NULL"
        timestamp failed_at "timestamp(0) without time zone; NOT NULL; default CURRENT_TIMESTAMP"
    }
    migrations {
        integer id PK "integer; NOT NULL; autoincrement"
        varchar migration "character varying(255); NOT NULL"
        integer batch "integer; NOT NULL"
    }
```

## Referencias lógicas y polimórficas sin FK

Estas relaciones no forman parte de las 68 FK. Su resolución depende del tipo
almacenado y del código de Laravel. El diagrama señala los destinos usados en
el proyecto, sin afirmar que las tablas polimórficas solo admitan esos modelos.

```mermaid
erDiagram
    federations ||..o{ sports_documents : "documentable_type + documentable_id"
    athletes ||..o{ sports_documents : "documentable_type + documentable_id"
    competitions ||..o{ sports_documents : "documentable_type + documentable_id"
    users ||..o{ model_has_roles : "model_type + model_id"
    users ||..o{ model_has_permissions : "model_type + model_id"
    users ||..o{ notifications : "notifiable_type + notifiable_id"
    users |o..o{ sessions : "user_id sin FK"
```

- `federation_source_records.model_type + model_id` guarda referencias genéricas
  a registros cargados por importación y demostración. No hay FK hacia su destino
  ni una relación MorphTo declarada en ese modelo. Es una bitácora de procedencia.
- `password_reset_tokens.email` se utiliza para recuperación de acceso; no tiene
  una FK a `users.email`. No se dibuja una relación garantizada por el esquema.
- Los nombres conservados en convocatoria y nóminas son instantáneas de texto,
  adicionales a las FK; no son un catálogo de personas externo.

## Restricciones de unicidad y claves compuestas

No se deben interpretar los campos de una unicidad compuesta como únicos por
separado. PostgreSQL permite múltiples valores NULL bajo los índices únicos
ordinarios; esto afecta las claves históricas y convocatorias con referencias nulas.

| Tabla | Restricción | Campos |
|---|---|---|
| `federations` | UNIQUE | `acronym` |
| `federation_user` | PK compuesta | `federation_id`, `user_id` |
| `sports_category_bases` | UNIQUE | `federation_id`, `catalog_key` |
| `sports_categories` | UNIQUE | `federation_id`, `category_key` |
| `sports_modalities` | UNIQUE | `federation_id`, `name` |
| `athletes` | UNIQUE | `federation_id`, `historical_key` |
| `athlete_seasons` | UNIQUE | `athlete_id`, `federation_id`, `year` |
| `athlete_performances` | UNIQUE | `federation_id`, `historical_reference` |
| `competition_sports_category` | PK compuesta | `competition_id`, `sports_category_id` |
| `competition_participants` | UNIQUE | `competition_id`, `athlete_id` |
| `competition_participants` | UNIQUE | `competition_id`, `person_id` |
| `competition_entry_members` | UNIQUE | `competition_entry_id`, `competition_participant_id` |
| `federation_bank_accounts` | UNIQUE | `federation_id`, `bank_code`, `account_number` |
| `budget_allocations` | UNIQUE | `reference` |
| `budget_expense_movements` | UNIQUE | `operation_key`, `sequence` |
| `federation_reports` | UNIQUE | `federation_id`, `year` |
| `sports_documents` | UNIQUE | `documentable_type`, `documentable_id`, `type` |
| `federation_source_records` | UNIQUE | `source`, `external_key` |
| `users` | UNIQUE | `email` |
| `roles` | UNIQUE | `name`, `guard_name` |
| `permissions` | UNIQUE | `name`, `guard_name` |
| `role_has_permissions` | PK compuesta | `permission_id`, `role_id` |
| `model_has_roles` | PK compuesta | `role_id`, `model_id`, `model_type` |
| `model_has_permissions` | PK compuesta | `permission_id`, `model_id`, `model_type` |
| `failed_jobs` | UNIQUE | `uuid` |

## Acciones de las claves foráneas

Estas acciones describen la integridad referencial SQL, no permisos de eliminación
ni todas las restricciones de negocio de los controladores.

| Tabla / columna | Destino | Al eliminar | Al actualizar |
|---|---|---|---|
| `federation_user.federation_id` | `federations.id` | `cascade` | `no action` |
| `federation_user.user_id` | `users.id` | `cascade` | `no action` |
| `federation_activities.federation_id` | `federations.id` | `cascade` | `no action` |
| `sports_category_bases.federation_id` | `federations.id` | `restrict` | `no action` |
| `sports_categories.base_id` | `sports_category_bases.id` | `restrict` | `no action` |
| `sports_categories.federation_id` | `federations.id` | `restrict` | `no action` |
| `sports_modalities.federation_id` | `federations.id` | `restrict` | `no action` |
| `athletes.category_id` | `sports_categories.id` | `restrict` | `no action` |
| `athletes.federation_id` | `federations.id` | `cascade` | `no action` |
| `athlete_seasons.athlete_id` | `athletes.id` | `cascade` | `no action` |
| `athlete_seasons.category_id` | `sports_categories.id` | `restrict` | `no action` |
| `athlete_seasons.federation_id` | `federations.id` | `restrict` | `no action` |
| `athlete_seasons.recorded_by` | `users.id` | `set null` | `no action` |
| `athlete_performances.athlete_id` | `athletes.id` | `cascade` | `no action` |
| `athlete_performances.category_id` | `sports_categories.id` | `restrict` | `no action` |
| `athlete_performances.competition_result_id` | `competition_results.id` | `restrict` | `no action` |
| `athlete_performances.federation_id` | `federations.id` | `restrict` | `no action` |
| `athlete_performances.recorded_by` | `users.id` | `set null` | `no action` |
| `national_teams.category_id` | `sports_categories.id` | `restrict` | `no action` |
| `national_teams.federation_id` | `federations.id` | `restrict` | `no action` |
| `national_teams.modality_id` | `sports_modalities.id` | `restrict` | `no action` |
| `national_team_memberships.athlete_id` | `athletes.id` | `restrict` | `no action` |
| `national_team_memberships.national_team_id` | `national_teams.id` | `restrict` | `no action` |
| `federation_people.federation_id` | `federations.id` | `restrict` | `no action` |
| `federation_people.user_id` | `users.id` | `set null` | `no action` |
| `competitions.federation_id` | `federations.id` | `restrict` | `no action` |
| `competitions.recorded_by` | `users.id` | `set null` | `no action` |
| `competition_sports_category.competition_id` | `competitions.id` | `cascade` | `no action` |
| `competition_sports_category.sports_category_id` | `sports_categories.id` | `restrict` | `no action` |
| `competition_participants.athlete_id` | `athletes.id` | `restrict` | `no action` |
| `competition_participants.competition_id` | `competitions.id` | `restrict` | `no action` |
| `competition_participants.person_id` | `federation_people.id` | `restrict` | `no action` |
| `competition_trials.category_id` | `sports_categories.id` | `restrict` | `no action` |
| `competition_trials.competition_id` | `competitions.id` | `restrict` | `no action` |
| `competition_trials.modality_id` | `sports_modalities.id` | `restrict` | `no action` |
| `competition_entries.competition_trial_id` | `competition_trials.id` | `restrict` | `no action` |
| `competition_entries.national_team_id` | `national_teams.id` | `restrict` | `no action` |
| `competition_entry_members.competition_entry_id` | `competition_entries.id` | `restrict` | `no action` |
| `competition_entry_members.competition_participant_id` | `competition_participants.id` | `restrict` | `no action` |
| `competition_results.competition_entry_id` | `competition_entries.id` | `restrict` | `no action` |
| `competition_results.recognized_participant_id` | `competition_participants.id` | `restrict` | `no action` |
| `competition_results.recorded_by` | `users.id` | `set null` | `no action` |
| `competition_expenses.budget_allocation_id` | `budget_allocations.id` | `restrict` | `no action` |
| `competition_expenses.competition_id` | `competitions.id` | `restrict` | `no action` |
| `competition_expenses.recorded_by` | `users.id` | `set null` | `no action` |
| `competition_expenses.voided_by` | `users.id` | `restrict` | `no action` |
| `competition_changes.competition_id` | `competitions.id` | `restrict` | `no action` |
| `competition_changes.recorded_by` | `users.id` | `set null` | `no action` |
| `federation_bank_accounts.federation_id` | `federations.id` | `restrict` | `no action` |
| `federation_bank_accounts.updated_by` | `users.id` | `set null` | `no action` |
| `budget_allocations.accepted_by` | `users.id` | `restrict` | `no action` |
| `budget_allocations.bank_account_id` | `federation_bank_accounts.id` | `restrict` | `no action` |
| `budget_allocations.created_by` | `users.id` | `restrict` | `no action` |
| `budget_allocations.federation_id` | `federations.id` | `restrict` | `no action` |
| `budget_allocation_events.budget_allocation_id` | `budget_allocations.id` | `restrict` | `no action` |
| `budget_allocation_events.user_id` | `users.id` | `restrict` | `no action` |
| `budget_expense_movements.budget_allocation_id` | `budget_allocations.id` | `restrict` | `no action` |
| `budget_expense_movements.competition_expense_id` | `competition_expenses.id` | `restrict` | `no action` |
| `budget_expense_movements.recorded_by` | `users.id` | `restrict` | `no action` |
| `federation_reports.federation_id` | `federations.id` | `cascade` | `no action` |
| `federation_reports.recorded_by` | `users.id` | `set null` | `no action` |
| `sports_documents.uploaded_by` | `users.id` | `set null` | `no action` |
| `sports_history_imports.federation_id` | `federations.id` | `restrict` | `no action` |
| `sports_history_imports.uploaded_by` | `users.id` | `restrict` | `no action` |
| `role_has_permissions.permission_id` | `permissions.id` | `cascade` | `no action` |
| `role_has_permissions.role_id` | `roles.id` | `cascade` | `no action` |
| `model_has_roles.role_id` | `roles.id` | `cascade` | `no action` |
| `model_has_permissions.permission_id` | `permissions.id` | `cascade` | `no action` |

## Puntos para analizar

1. **Ámbito federativo:** las FK comprueban existencia, pero no garantizan que
   categoría, atleta, grupo y prueba pertenezcan a la misma federación. Ese
   aislamiento se valida en backend; no hay FK compuestas que lo impongan.
2. **Convocatoria:** `athlete_id` y `person_id` son anulables. No hay CHECK en las
   migraciones que exija exactamente una de las dos referencias. Los UNIQUE por
   actividad/atleta y actividad/persona evitan repetir referencias no nulas.
3. **Inscripciones:** la nómina impide duplicar un participante dentro de una
   inscripción. No hay UNIQUE SQL que impida que ese atleta aparezca en dos
   inscripciones diferentes de la misma prueba; el flujo individual lo controla.
4. **Membresías:** no existe un UNIQUE/EXCLUDE SQL para una membresía abierta por
   grupo/atleta ni para intervalos superpuestos. El lote controla membresías
   abiertas en código; las fechas históricas siguen permitiendo repetición.
5. **Compatibilidad:** `athletes.category` convive con `category_id`; en
   `sports_categories` permanecen `name` y `discipline` además de `base_id`.
   `age` convive con `birth_date`. Debe distinguirse información heredada de
   la referencia normalizada y del cálculo actual de edad.
6. **Resultados y dinero heredados:** `competitions.results`, `executed_amount`
   y `referee_payment` siguen siendo texto. La ejecución detallada usa
   `competition_expenses.amount numeric(14,2)`. No deben sumarse como si fueran
   conceptos independientes sin conciliación. `score` y `opponent_score` también
   son texto, mientras que `mark` es `numeric(18,4)`.
7. **Historial:** `athlete_performances.competition_result_id` permite vincular un
   registro legado con un resultado estructurado, pero no es UNIQUE: no supone
   una relación uno a uno garantizada en SQL.
8. **Catálogo:** `sports_categories.base_id` aún es anulable por compatibilidad.
   La base tiene UNIQUE por federación/catalog_key; los tipos, por
   federación/category_key. Esas claves no sustituyen las reglas de conciliación.
9. **Histórico financiero:** `budget_allocations` referencia una cuenta bancaria y
   conserva datos descriptivos de banco, cuenta y titular. Se distinguen las
   referencias actuales de la información guardada en cada movimiento.
10. **Integridad y auditoría:** hay cascadas antiguas en atletas, actividades e
    informes, pero abundantes restricciones RESTRICT en el dominio nuevo.
    `competition_changes` y `budget_allocation_events` son bitácoras específicas;
    `budget_expense_movements` conserva instantáneas, usuario, motivo e identificador
    de operación. El modelo impide editar o eliminar movimientos; no existe un
    trigger SQL que impida escrituras directas fuera de Laravel.

## Alcance de la revisión

Se verificaron tablas, campos, tipos, nulabilidad, valores por defecto, índices
únicos, PK y FK mediante introspección de PostgreSQL, contrastando migraciones
y relaciones de modelos. El esquema fue actualizado tras aplicar la migración financiera y verificar
la demostración local. El diagrama contiene únicamente metadatos. No se
realizó una auditoría global de datos,
rendimiento, huérfanos, duplicados existentes o de permisos efectivos.

El puntaje interno añade únicamente `athlete_performances.scope`, nullable.
Los puntajes y la condición de élite son derivados al consultar: no hay tablas
ni columnas persistidas para ellos. Véase [el criterio](ATHLETE_POINTS.md).


## Identificación y transferencias de atletas — 2026-10-19

`athletes.identification_type` admite `identity`, `passport`, `birth_certificate`
o null. La migración reconoce cédulas preexistentes mediante número o archivo,
sin inferir pasaporte desde `has_passport`. Esa columna y la edad manual se
conservan. `athlete_transfers` registra cada traslado con origen, destino,
responsable, fecha y observación; sus referencias usan eliminación restringida.
La migración no borra documentos ni reubica logros/resultados. El rollback
rechaza eliminar la tabla si existen transferencias registradas.


## Solicitudes de presupuesto de actividades — 2026-10-24

`competition_budget_requests`: FK competition_id, requested_by, reviewed_by y
budget_allocation_id; este último es opcional y único. UUID request_key único,
currency NIO/USD, amount decimal(14,2), expenses JSON con copia del detalle,
notes, status (pending/approved/rejected), reviewed_at, review_notes y timestamps.
Se indexan competition_id y status. Sus FK restringen eliminación. Una petición
no consume saldo: la asignación y budget_expense_movements mantienen el control
financiero. El rollback impide borrar solicitudes existentes.

## Conversión de asignaciones — 2026-10-24

`budget_allocations.exchange_rate` es decimal(10,4) nullable. Registra 36.6243
cuando una solicitud se aprueba con cuenta de otra moneda. Los movimientos
conservan en snapshot el importe y moneda originales, allocation_amount,
allocation_currency y exchange_rate; amount usa la moneda de la asignación.
La migración de reversión impide eliminar tasas que ya tengan registros.
