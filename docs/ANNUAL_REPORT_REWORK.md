# Informe consolidado, historial Excel y asignaciones presupuestarias

Objetivo recibido el 2 de octubre de 2026. Fuente autoritativa: solicitud del
usuario y fotografía adjunta de solvencia financiera. Las decisiones siguientes
amplían explícitamente el alcance anterior de entrevistas.

## Ejecución y auditoría de cumplimiento

- [x] Leer el objetivo completo, modelos, relaciones, formularios y fotografía.
- [x] Identificar línea base: 87 tests pasan; falla previa de redirect logout.
- [x] Catálogo estructurado de categorías y estado deportivo por atleta/año.
- [x] Logros/resultados/medallas en historial reutilizable por Excel y UI.
- [x] Plantilla XLSX por federación, validación por fila, vista previa y confirmación.
- [x] Importación transaccional, sin duplicados, con vínculo de atletas y períodos.
- [x] Quitar el formulario anual extenso y campos duplicados de federaciones.
- [x] Informe anual calculado desde historial, competencias y presupuesto aceptado.
- [x] Asignación IND: crear, notificar, aceptar por federación y cancelar por IND.
- [x] Documento digital con estructura de la fotografía y trazabilidad de estados.
- [x] Permisos backend y aislamiento por federación para los nuevos flujos.
- [x] Pruebas funcionales, Pint, lint, build y revisión visual de flujos completos.
- [x] Actualizar arquitectura, decisiones, plan y progreso con evidencia.

## Decisiones de implementación

- Reutilizar `AthletePerformance` para logros, rankings, resultados y cantidades
  de medallas. Añadir federación y categoría del período para evitar atribuir
  historia a una federación distinta tras cambios futuros.
- `AthleteSeason`: una ficha de estado por atleta/federación/año, separada de los
  múltiples resultados. Guardar estado y alto rendimiento declarados. La historia
  desconocida no se deduce retroactivamente del estado actual. Los períodos futuros
  pueden conservar el último estado anual conocido hasta registrar un cambio.
- Categorías federativas con disciplina y metadatos opcionales (rama, sexo y edades).
  Conservar el texto legado para compatibilidad de lectura; la UI selecciona FK.
- Mantener los informes manuales existentes como legado consultable. No borrar ni
  interpretar medallas/presupuestos textuales como cantidades verificadas.
- Excel con hojas de historial individual e indicadores históricos no derivados.
  Los registros individuales alimentan las mismas entidades que la captura operativa.
  No introducir totales manuales que dupliquen atletas, logros o medallas.
- Importación explícita de atletas desconocidos mediante clave externa estable,
  con previsualización. IDs ajenos o coincidencias ambiguas bloquean la carga.
- Separar permisos para presupuesto IND y recepción federativa. La aceptación
  requiere permiso y asignación a la federación receptora, incluso en administradores.
- Monto decimal C$ y período explícitos; no sumar monedas distintas ni usar floats.
  Pendiente, aceptado y cancelado; rechazo queda fuera del flujo inicial solicitado.
- La fotografía se replica como documento administrativo digital; los nombres,
  cuentas, sellos y firmas del ejemplo no se cargan como datos reales ni se simulan
  autorizaciones oficiales. Firmas/autorizaciones se presentan como responsables
  informados; aceptar registra recepción técnica del movimiento.

## Relaciones implementadas (Mermaid)

Diagrama del dominio afectado; las demás tablas de autenticación, competencias,
archivos y datos institucionales permanecen en la arquitectura existente.

```mermaid
erDiagram
    FEDERATIONS ||--o{ ATHLETES : registra
    FEDERATIONS ||--o{ SPORTS_CATEGORIES : define
    FEDERATIONS ||--o{ ATHLETE_SEASONS : periodos
    FEDERATIONS ||--o{ ATHLETE_PERFORMANCES : resultados
    FEDERATIONS ||--o{ SPORTS_HISTORY_IMPORTS : importaciones
    FEDERATIONS ||--o{ FEDERATION_REPORTS : legado_e_indicadores
    FEDERATIONS ||--o{ BUDGET_ALLOCATIONS : destino
    FEDERATIONS ||--o{ FEDERATION_BANK_ACCOUNTS : cuentas
    FEDERATION_BANK_ACCOUNTS o|--o{ BUDGET_ALLOCATIONS : cuenta_destino
    ATHLETES ||--o{ ATHLETE_SEASONS : historial_anual
    ATHLETES ||--o{ ATHLETE_PERFORMANCES : logros
    SPORTS_CATEGORIES o|--o{ ATHLETES : categoria_actual
    SPORTS_CATEGORIES o|--o{ ATHLETE_SEASONS : categoria_periodo
    SPORTS_CATEGORIES o|--o{ ATHLETE_PERFORMANCES : categoria_resultado
    USERS ||--o{ SPORTS_HISTORY_IMPORTS : carga
    USERS ||--o{ BUDGET_ALLOCATIONS : crea
    USERS o|--o{ BUDGET_ALLOCATIONS : acepta
    BUDGET_ALLOCATIONS ||--|{ BUDGET_ALLOCATION_EVENTS : trazabilidad
    USERS o|--o{ BUDGET_ALLOCATION_EVENTS : ejecuta
    USERS ||--o{ NOTIFICATIONS : recibe
    USERS ||--o{ FEDERATION_USER : asignacion
    FEDERATIONS ||--o{ FEDERATION_USER : miembros
    ATHLETE_SEASONS {
        bigint athlete_id FK
        bigint federation_id FK
        int year UK
        bigint category_id FK
        string status
        boolean is_high_performance
        string source
    }
    ATHLETE_PERFORMANCES {
        bigint athlete_id FK
        bigint federation_id FK
        int year
        bigint category_id FK
        text achievements
        text results
        int gold_medals
        int silver_medals
        int bronze_medals
        string historical_reference UK
    }
    SPORTS_CATEGORIES {
        bigint federation_id FK
        string name
        string discipline
        string branch
        string sex
        int min_age
        int max_age
        string category_key UK
    }
    SPORTS_HISTORY_IMPORTS {
        uuid id PK
        bigint federation_id FK
        bigint uploaded_by FK
        json payload
        string status
        datetime expires_at
        datetime confirmed_at
    }
    FEDERATION_BANK_ACCOUNTS {
        bigint federation_id FK
        string bank_code
        string account_number
        string holder
        string currency
        boolean is_active
    }
    BUDGET_ALLOCATIONS {
        bigint federation_id FK
        bigint bank_account_id FK
        string account_holder
        string reference UK
        decimal amount
        string currency
        int period_year
        int period_month
        string status
        bigint created_by FK
        bigint accepted_by FK
        datetime accepted_at
    }
```

Las claves únicas son compuestas: estado por atleta/federación/año; categoría
por federación/clave; resultado importado por federación/referencia; atleta
histórico por federación/clave externa; asignación por federación/referencia.
Los campos opcionales desconocidos conservan NULL: no equivalen a cero o falso.

## Evidencia de cierre

- `php artisan test`: 102 pasan, 1 fallo previo de logout, 941 aserciones.
- Nuevas suites: 15 pruebas, 188 aserciones; cubren duplicados, permisos,
  transacciones, período, cantidades, indicadores, aceptación y cancelación.
- `vendor/bin/pint --dirty --format agent`, `pnpm lint` y `pnpm build`: pasan.
- PostgreSQL local: migraciones y permisos incrementales aplicados.
- Navegador: plantilla cargada -> vista previa -> confirmación -> informe 2025
  (1 atleta, 1 alto rendimiento, 2 medallas); informe operativo 2026 (3 medallas).
- Presupuesto: IND crea -> notificación interna visible -> federación acepta ->
  historial de actor/fecha/observación -> informe 2026 suma C$ 5000.25.
- Documento administrativo revisado en escritorio y móvil; datos ficticios de
  verificación se eliminan al cerrar. Sin commits ni push.

La vista anual expresa las limitaciones de fuentes: no inventa estados anteriores,
medallas faltantes, selecciones actuales ni clasificación internacional ausente.

Browser review also detected and corrected oversized preload headers on direct
athlete editing (Laravel preload header limit: 10 assets), and isolated category
modal submit events so they cannot submit the parent athlete draft.

Final browser proof: category creation selects the new category while retaining
an unsaved athlete draft; annual state save also leaves the draft intact. IND
cancellation excludes the accepted amount from the report again (C$ 0.00),
preserving reception in the audit. Temporary federation/user/history/budget
records were removed after review. Screenshots remain local ignored artifacts.
