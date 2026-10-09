# Casos de uso y accesos por rol

Revisión: 8 de octubre de 2026. Describe los seis perfiles **predeterminados del código**, no una certificación de las cuentas o roles personalizados de una base local.

## Lectura y alcance

Los actores representan perfiles técnicos y los óvalos, casos de uso. Se usa `flowchart` de Mermaid como representación de casos de uso, sin afirmar que sea un diagrama UML nativo. Los códigos UC permiten cruzar cada diagrama con la matriz. Las líneas discontinuas señalan condiciones; no representan permisos concedidos.

Laravel decide el acceso mediante permisos efectivos, alcance federativo, políticas y validaciones. La unión de varios roles y permisos directos puede ampliar las capacidades. Los seeders conservan modificaciones manuales de roles existentes; tener el nombre de un perfil no garantiza que sus permisos actuales coincidan con esta documentación.

- **Alcance deportivo:** `federations.access-all` o pertenencia a la federación mediante la relación usuario–federación. El alcance global no concede acciones por sí solo.
- **Alcances específicos:** presupuestos, informes e importaciones aplican sus propias comprobaciones; no basta el alcance deportivo global.
- **Acceso común:** sesión, perfil propio y preferencias de notificación no requieren un rol operativo. Dashboard requiere autenticación y correo verificado. Estas acciones comunes se omiten de los diagramas por rol para evitar repetición.
- **Lectura y escritura:** consultar selecciones o participantes de un evento no concede edición ni acceso al expediente privado de sus atletas.

## Diagrama general

Resume los dominios disponibles. Cada acceso está condicionado por la matriz y los diagramas particulares; este actor genérico no recibe automáticamente todas las funciones.

```mermaid
flowchart TB
    actor["Usuario autenticado<br/>Uno o varios perfiles de acceso"]
    subgraph system["Sistema IND — dominios sujetos a autorización"]
        direction TB
        admin(["Administración<br/>Usuarios, roles y permisos"])
        fed(["Federaciones<br/>Ficha, documentos y bancos"])
        athletes(["Atletas<br/>Expedientes, temporadas y logros"])
        teams(["Selecciones<br/>Grupos e historial de integrantes"])
        catalogs(["Catálogos<br/>Categorías, tipos y modalidades"])
        events(["Eventos<br/>Calendario, convocatoria y resultados"])
        reports(["Informes<br/>Consulta, exportación e importación"])
        budget(["Presupuesto y gastos<br/>Asignaciones, financiación y auditoría"])
    end
    actor --> admin & fed & athletes & teams & catalogs & events & reports & budget
    admin ~~~ athletes ~~~ catalogs ~~~ reports
    fed ~~~ teams ~~~ events ~~~ budget
```

## Diagramas por rol

Cada óvalo enumera operaciones distintas y los códigos de la matriz que las autorizan. «Mantener» comprende registrar y editar; la desactivación se especifica en los catálogos. Una operación ausente no forma parte de las capacidades predeterminadas de ese perfil.

### Administrador

Todas las federaciones para el alcance deportivo, informes e importaciones. Aceptar una asignación sigue limitado a federaciones asignadas. No hay un bypass por nombre de rol.

```mermaid
flowchart LR
    actor["Administrador<br/>Alcance institucional"]
    subgraph system["Sistema IND"]
        direction TB
        g0(["Administración<br/>UC01: Consultar usuarios<br/>UC02: Crear usuarios y accesos<br/>UC03: Editar usuarios y accesos<br/>UC04: Administrar roles y permisos"])
        g1(["Federaciones<br/>UC05: Consultar ficha<br/>UC06: Crear federación<br/>UC07: Editar ficha y medios<br/>UC08: Descargar documentos federativos<br/>UC09: Administrar bancos y cuentas"])
        g2(["Atletas<br/>UC10: Consultar expediente, historial y PDF<br/>UC11: Registrar atletas<br/>UC12: Editar atleta, temporadas y logros<br/>UC13: Consultar identificación y documentos"])
        g3(["Selecciones<br/>UC14: Consultar grupos e integrantes<br/>UC15: Crear o editar grupos y membresías"])
        g4(["Catálogos<br/>UC16: Consultar catálogos<br/>UC17: Registrar, editar y desactivar categorías/tipos<br/>UC18: Registrar, editar y desactivar modalidades"])
        g5(["Eventos<br/>UC19: Consultar calendario y resultados<br/>UC20: Crear eventos<br/>UC21: Editar convocatoria, pruebas y resultados<br/>UC22: Conciliar historial y resultados<br/>UC23: Descargar documentos de eventos<br/>UC24: Exportar calendario y anexos deportivos"])
        g6(["Gastos<br/>UC25: Consultar gastos y financiación<br/>UC26: Registrar, corregir, financiar y anular gastos<br/>UC27: Exportar anexos financieros"])
        g7(["Informes<br/>UC28: Consultar y exportar informe anual<br/>UC29: Revisar y confirmar importación de historial"])
        g8(["Presupuesto<br/>UC30: Consultar asignaciones, historial y PDF<br/>UC31: Consultar Desglose y movimientos<br/>UC32: Crear asignaciones IND<br/>UC33: Aceptar asignaciones propias<br/>UC34: Cancelar asignaciones sin consumo"])
    end
    actor --> g0 & g1 & g2 & g3 & g4 & g5 & g6 & g7 & g8
    g8 -.-> condition["Aceptación: federación asignada<br/>y asignación pendiente"]
    g8 -.-> cancel["Cancelación: motivo y consumo neto cero"]
```

### Encargado de federación

Solo federaciones asignadas. Mantiene información deportiva e institucional, gastos y cuentas; acepta asignaciones propias y no crea ni cancela asignaciones IND.

```mermaid
flowchart LR
    actor["Encargado de federación<br/>Federaciones asignadas"]
    subgraph system["Sistema IND"]
        direction TB
        g0(["Federaciones<br/>UC05: Consultar ficha<br/>UC07: Editar ficha y medios<br/>UC08: Descargar documentos federativos<br/>UC09: Administrar bancos y cuentas"])
        g1(["Atletas<br/>UC10: Consultar expediente, historial y PDF<br/>UC11: Registrar atletas<br/>UC12: Editar atleta, temporadas y logros<br/>UC13: Consultar identificación y documentos"])
        g2(["Selecciones<br/>UC14: Consultar grupos e integrantes<br/>UC15: Crear o editar grupos y membresías"])
        g3(["Catálogos<br/>UC16: Consultar catálogos<br/>UC17: Registrar, editar y desactivar categorías/tipos<br/>UC18: Registrar, editar y desactivar modalidades"])
        g4(["Eventos<br/>UC19: Consultar calendario y resultados<br/>UC20: Crear eventos<br/>UC21: Editar convocatoria, pruebas y resultados<br/>UC22: Conciliar historial y resultados<br/>UC23: Descargar documentos de eventos<br/>UC24: Exportar calendario y anexos deportivos"])
        g5(["Gastos<br/>UC25: Consultar gastos y financiación<br/>UC26: Registrar, corregir, financiar y anular gastos<br/>UC27: Exportar anexos financieros"])
        g6(["Informes<br/>UC28: Consultar y exportar informe anual<br/>UC29: Revisar y confirmar importación de historial"])
        g7(["Presupuesto<br/>UC30: Consultar asignaciones, historial y PDF<br/>UC31: Consultar Desglose y movimientos<br/>UC33: Aceptar asignaciones propias"])
    end
    actor --> g0 & g1 & g2 & g3 & g4 & g5 & g6 & g7
    g7 -.-> condition["Aceptación: federación asignada<br/>y asignación pendiente"]
```

### Moderador de federación

Solo federaciones asignadas. Mantiene información deportiva e importa historial. No consulta ni gestiona gastos, presupuestos, bancos, documentos federativos o administración de usuarios.

```mermaid
flowchart LR
    actor["Moderador de federación<br/>Federaciones asignadas"]
    subgraph system["Sistema IND"]
        direction TB
        g0(["Federaciones<br/>UC05: Consultar ficha"])
        g1(["Atletas<br/>UC10: Consultar expediente, historial y PDF<br/>UC11: Registrar atletas<br/>UC12: Editar atleta, temporadas y logros<br/>UC13: Consultar identificación y documentos"])
        g2(["Selecciones<br/>UC14: Consultar grupos e integrantes<br/>UC15: Crear o editar grupos y membresías"])
        g3(["Catálogos<br/>UC16: Consultar catálogos<br/>UC17: Registrar, editar y desactivar categorías/tipos<br/>UC18: Registrar, editar y desactivar modalidades"])
        g4(["Eventos<br/>UC19: Consultar calendario y resultados<br/>UC20: Crear eventos<br/>UC21: Editar convocatoria, pruebas y resultados<br/>UC22: Conciliar historial y resultados<br/>UC23: Descargar documentos de eventos<br/>UC24: Exportar calendario y anexos deportivos"])
        g5(["Informes<br/>UC28: Consultar y exportar informe anual<br/>UC29: Revisar y confirmar importación de historial"])
    end
    actor --> g0 & g1 & g2 & g3 & g4 & g5
```

### Responsable financiero IND

Todas las federaciones. Consulta selecciones y catálogos, participantes/resultados y documentos de eventos. Gestiona gastos y asignaciones IND; no consulta expedientes de atletas ni modifica datos deportivos o cuentas bancarias.

```mermaid
flowchart LR
    actor["Responsable financiero IND<br/>Alcance institucional"]
    subgraph system["Sistema IND"]
        direction TB
        g0(["Federaciones<br/>UC05: Consultar ficha"])
        g1(["Selecciones<br/>UC14: Consultar grupos e integrantes"])
        g2(["Catálogos<br/>UC16: Consultar catálogos"])
        g3(["Eventos<br/>UC19: Consultar calendario y resultados<br/>UC23: Descargar documentos de eventos<br/>UC24: Exportar calendario y anexos deportivos"])
        g4(["Gastos<br/>UC25: Consultar gastos y financiación<br/>UC26: Registrar, corregir, financiar y anular gastos<br/>UC27: Exportar anexos financieros"])
        g5(["Informes<br/>UC28: Consultar y exportar informe anual"])
        g6(["Presupuesto<br/>UC30: Consultar asignaciones, historial y PDF<br/>UC31: Consultar Desglose y movimientos<br/>UC32: Crear asignaciones IND<br/>UC34: Cancelar asignaciones sin consumo"])
    end
    actor --> g0 & g1 & g2 & g3 & g4 & g5 & g6
    g6 -.-> cancel["Cancelación: motivo y consumo neto cero"]
```

### Planificación IND

Todas las federaciones. Consulta expedientes sin identificación/documentos privados, selecciones y categorías. Edita eventos, convocatoria, resultados y modalidades; no modifica membresías, categorías, gastos ni asignaciones.

```mermaid
flowchart LR
    actor["Planificación IND<br/>Alcance institucional"]
    subgraph system["Sistema IND"]
        direction TB
        g0(["Federaciones<br/>UC05: Consultar ficha"])
        g1(["Atletas<br/>UC10: Consultar expediente, historial y PDF"])
        g2(["Selecciones<br/>UC14: Consultar grupos e integrantes"])
        g3(["Catálogos<br/>UC16: Consultar catálogos<br/>UC18: Registrar, editar y desactivar modalidades"])
        g4(["Eventos<br/>UC19: Consultar calendario y resultados<br/>UC20: Crear eventos<br/>UC21: Editar convocatoria, pruebas y resultados<br/>UC23: Descargar documentos de eventos<br/>UC24: Exportar calendario y anexos deportivos"])
        g5(["Gastos<br/>UC25: Consultar gastos y financiación<br/>UC27: Exportar anexos financieros"])
        g6(["Informes<br/>UC28: Consultar y exportar informe anual"])
        g7(["Presupuesto<br/>UC30: Consultar asignaciones, historial y PDF<br/>UC31: Consultar Desglose y movimientos"])
    end
    actor --> g0 & g1 & g2 & g3 & g4 & g5 & g6 & g7
```

### Codirección IND

Todas las federaciones. Consulta información deportiva, selecciones, catálogos, gastos, informes y presupuestos. No escribe registros operativos, no descarga documentos deportivos privados y no aprueba cambios del calendario.

```mermaid
flowchart LR
    actor["Codirección IND<br/>Alcance institucional"]
    subgraph system["Sistema IND"]
        direction TB
        g0(["Federaciones<br/>UC05: Consultar ficha"])
        g1(["Atletas<br/>UC10: Consultar expediente, historial y PDF"])
        g2(["Selecciones<br/>UC14: Consultar grupos e integrantes"])
        g3(["Catálogos<br/>UC16: Consultar catálogos"])
        g4(["Eventos<br/>UC19: Consultar calendario y resultados<br/>UC24: Exportar calendario y anexos deportivos"])
        g5(["Gastos<br/>UC25: Consultar gastos y financiación<br/>UC27: Exportar anexos financieros"])
        g6(["Informes<br/>UC28: Consultar y exportar informe anual"])
        g7(["Presupuesto<br/>UC30: Consultar asignaciones, historial y PDF<br/>UC31: Consultar Desglose y movimientos"])
    end
    actor --> g0 & g1 & g2 & g3 & g4 & g5 & g6 & g7
```

## Matriz de casos, permisos y condiciones

**Perfiles:** ADM = Administrador; ENC = Encargado de federación; MOD = Moderador de federación; FIN = Responsable financiero IND; PLA = Planificación IND; COD = Codirección IND. Los perfiles de cada fila indican capacidades predeterminadas; el alcance y las condiciones también deben cumplirse. `AND` exige todas las condiciones y `OR` admite cualquiera de las alternativas.

| Caso | Operación | Permisos / comprobación | Condiciones adicionales | Perfiles |
| --- | --- | --- | --- | --- |
| UC01 | Consultar usuarios | `users.view` | Sin restricción federativa; directorio de cuentas. | ADM |
| UC02 | Crear usuarios y asignar accesos iniciales | `users.create` | La creación admite roles, permisos directos y federaciones. | ADM |
| UC03 | Editar usuarios y sus accesos | `users.update` | Incluye roles, permisos directos y federaciones; no exige un permiso adicional en este formulario. | ADM |
| UC04 | Consultar, crear y editar roles y sus permisos | `roles.manage` | El rol Administrador conserva su nombre; sus permisos pueden editarse. | ADM |
| UC05 | Consultar ficha federativa | `federations.view` | Alcance deportivo autorizado. | ADM, ENC, MOD, FIN, PLA, COD |
| UC06 | Crear federaciones | `federations.create` | Registro institucional. | ADM |
| UC07 | Editar federación y medios institucionales | `federations.update` | Alcance deportivo autorizado; incluye documentos adjuntos. | ADM, ENC |
| UC08 | Descargar documentos federativos | `federations.update` | El documento debe pertenecer a la federación. | ADM, ENC |
| UC09 | Administrar bancos y cuentas federativas | `federations.update AND (budget.view-all OR vinculación federativa)` | La vinculación se comprueba expresamente; federations.access-all por sí solo no basta. | ADM, ENC |
| UC10 | Consultar expediente, historial y PDF del atleta | `athletes.view` | Alcance deportivo; identificación y documentos privados se omiten sin athletes.update. | ADM, ENC, MOD, PLA, COD |
| UC11 | Registrar atletas | `athletes.create` | Atleta perteneciente a la federación autorizada. | ADM, ENC, MOD |
| UC12 | Editar atleta, temporadas y logros anteriores | `athletes.update` | Relaciones federación–atleta y registros históricos validadas. | ADM, ENC, MOD |
| UC13 | Consultar identificación y descargar documentos privados | `athletes.update` | Descarga vinculada al atleta; el expediente/PDF también requiere athletes.view. | ADM, ENC, MOD |
| UC14 | Consultar selecciones, preselecciones e integrantes | `federations.view` | Ficha, pestaña y membresías dentro del alcance deportivo. | ADM, ENC, MOD, FIN, PLA, COD |
| UC15 | Crear o editar grupos y membresías | `athletes.update` | Incluye incorporación múltiple e historial de integrantes; sin permiso propio de selecciones. | ADM, ENC, MOD |
| UC16 | Consultar categorías, tipos y modalidades | `federations.view` | Catálogos de la ficha federativa. | ADM, ENC, MOD, FIN, PLA, COD |
| UC17 | Registrar, editar o desactivar categorías y tipos | `athletes.create OR athletes.update` | Registros de la misma federación; referencias históricas conservadas. | ADM, ENC, MOD |
| UC18 | Registrar, editar o desactivar modalidades | `competitions.update OR athletes.update` | Modalidad de la federación autorizada; Planificación sí dispone de esta operación. | ADM, ENC, MOD, PLA |
| UC19 | Consultar calendario, participantes, pruebas y resultados | `competitions.view` | Alcance deportivo; consultar un resultado no habilita el expediente del atleta. | ADM, ENC, MOD, FIN, PLA, COD |
| UC20 | Crear actividades y competencias | `competitions.create` | Federación de destino autorizada; campos financieros legados requieren además competition-expenses.manage. | ADM, ENC, MOD, PLA |
| UC21 | Editar evento, convocatoria, pruebas y resultados | `competitions.update` | Incluye inscripción individual/colectiva, nóminas y personal; no concede edición de gastos. | ADM, ENC, MOD, PLA |
| UC22 | Conciliar logros anteriores con resultados del evento | `athletes.update` | Resultado, atleta, federación y año compatibles; la ruta de conciliación no exige competitions.update adicional. | ADM, ENC, MOD |
| UC23 | Descargar documentos de competencias | `competitions.update OR competitions.documents.view` | Documento perteneciente al evento y alcance deportivo autorizado. | ADM, ENC, MOD, FIN, PLA |
| UC24 | Exportar calendario Excel/PDF y anexos deportivos | `competitions.view` | Federación autorizada; anexos de participantes/resultados no habilitan expedientes privados. | ADM, ENC, MOD, FIN, PLA, COD |
| UC25 | Consultar gastos y financiación del evento | `competition-expenses.view OR competition-expenses.manage` | La consulta específica admite cualquiera de los dos; la vista principal exige competition-expenses.view para mostrar gastos. | ADM, ENC, FIN, PLA, COD |
| UC26 | Registrar, corregir, financiar o anular gastos | `competition-expenses.manage` | Misma federación, moneda y condición real/simulada; asignación aceptada, de cualquier año. Corrección/anulación exige motivo; falta de fondos deja pendiente. | ADM, ENC, FIN |
| UC27 | Exportar anexos financieros del calendario | `competitions.view AND competition-expenses.view` | No basta competition-expenses.manage aislado para solicitar el anexo. | ADM, ENC, FIN, PLA, COD |
| UC28 | Consultar informe anual y exportarlo Excel/PDF | `federations.view AND (reports.view-all OR vinculación federativa)` | reports.view-all habilita todas las federaciones; el alcance deportivo global por sí solo no sustituye esta condición. | ADM, ENC, MOD, FIN, PLA, COD |
| UC29 | Preparar, revisar y confirmar importación de historial | `sports-history.import AND (sports-history.import-all OR vinculación federativa)` | La confirmación y consulta de la carga corresponden a su autor; importación validada antes de escritura. | ADM, ENC, MOD |
| UC30 | Consultar asignaciones, Documento, historial institucional y PDF/impresión | `budget.view-all OR (budget.view AND vinculación federativa)` | Global para IND; propias para Encargado. Saldos resumidos visibles con permiso de consulta presupuestaria. | ADM, ENC, FIN, PLA, COD |
| UC31 | Consultar Desglose y movimientos financieros | `consulta presupuestaria AND competition-expenses.view` | Permiso de la fila anterior más consulta de gastos; Historial institucional sigue disponible sin consulta de gastos. | ADM, ENC, FIN, PLA, COD |
| UC32 | Crear asignaciones y elegir cuenta activa | `budget.create AND budget.view-all` | Seleccionar una cuenta no permite editar el catálogo bancario ni ejecuta una transferencia. | ADM, FIN |
| UC33 | Aceptar asignación propia | `budget.accept AND vinculación federativa` | Solo estado pendiente; Administrador también necesita estar asignado a la federación destinataria. | ADM, ENC |
| UC34 | Cancelar asignación | `budget.cancel AND budget.view-all` | Motivo obligatorio, registro no cancelado y consumo neto igual a cero. | ADM, FIN |

### Condiciones financieras y datos sensibles

- Los ejecutados vinculados consumen saldo mediante cargos; corregir o anular revierte los cargos anteriores y conserva auditoría. Los presupuestados y los pendientes no descuentan fondos. No se modifica el importe original de la asignación ni se descuenta nuevamente `rendered_amount`.
- Gastos de eventos reales y simulados no pueden financiarse entre sí. La asignación puede ser de otro año, pero debe estar aceptada y coincidir en federación y moneda. La insuficiencia de saldo produce una fila pendiente; una validación inválida rechaza el lote.
- El historial de estados de la asignación requiere consulta presupuestaria. Sus cargos/reversiones y el Desglose requieren además `competition-expenses.view`. Las referencias actuales y las instantáneas históricas son consultas distintas.
- Los importes financieros legados del calendario también exigen permisos de gastos para consulta o escritura. Editar la actividad no habilita su modificación.
- Los anexos de calendario no incluyen cédulas ni fechas de nacimiento. Consultar un expediente o su PDF no revela identificación/documentos privados sin `athletes.update`.
- El informe anual contiene agregados de presupuesto y financiación. Acceder al informe no concede acceso a los gastos individuales, movimientos auditables o acciones financieras.

### Capacidades del catálogo que no son un control adicional

`federations.assign` existe en el catálogo de permisos, pero el formulario administrativo de usuarios sincroniza federaciones, roles y permisos directos bajo `users.create` o `users.update`, según la operación. No aplica un requisito adicional de `federations.assign` ni `roles.manage` en ese formulario. `roles.manage` sí protege la administración del catálogo de roles. Esta descripción refleja el código y no introduce nuevas reglas de autorización.

## Funciones pendientes o externas

- No existe un procedimiento de aprobación institucional del calendario. Codirección dispone de consulta; no se representa un caso de autorización o rechazo de cambios.
- Crear o aceptar una asignación no ejecuta una transferencia bancaria. El sistema registra información y auditoría; no integra banca para mover fondos.
- Los nombres de perfiles son técnicos. Roles personalizados y decisiones institucionales futuras requieren volver a contrastar los diagramas con la implementación.

## Fuentes y mantenimiento

| Fuente del repositorio | Comprobación documentada |
| --- | --- |
| `app/Support/RoleCatalog.php` y `PermissionCatalog.php` | Seis perfiles predeterminados y nombres de permisos. |
| `database/seeders/UseCaseRoleSeeder.php` y `EventPermissionSeeder.php` | Incorporación de perfiles/permisos y conservación de ajustes existentes. |
| `routes/web.php`, `FederationAccess` y `EnsureFederationAccess` | Autenticación, permisos de rutas y alcance federativo. |
| `NationalTeam*Request`, `FederationCatalogController`, `CompetitionRecordRequest` y `BulkCompetitionParticipationRequest` | Selecciones, catálogos, convocatorias y resultados. |
| `AthleteController`, `SportsDocumentController` y `CalendarExportController` | Expedientes, documentos privados y anexos autorizados. |
| `FederationReportController` y `FederationBankAccountsController` | Informes, importaciones y gestión bancaria. |
| `BudgetAllocationPolicy`, `BudgetAllocationRequest`, `BudgetAllocationController` y `EventExpenseFunding` | Consulta, aceptación, cancelación, financiación y bitácora. |
| `Admin/UserController`, `Admin/RoleController` y rutas administrativas | Gestión de cuentas y asignación de accesos. |

Al modificar permisos, rutas, políticas o condiciones, actualizar la matriz y los siete diagramas conjuntamente. Verificar tanto los accesos permitidos como las operaciones ausentes de cada perfil. No usar únicamente la visibilidad de botones como evidencia de autorización.

Documentación relacionada: [Roles y usuarios](ROLES_Y_USUARIOS.md), [Arquitectura](ARCHITECTURE.md) y [Esquema de base de datos](DATABASE_SCHEMA.md).
