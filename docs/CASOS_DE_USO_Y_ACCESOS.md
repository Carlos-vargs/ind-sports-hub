# Casos de uso y accesos por rol

Revisión: 9 de octubre de 2026. Describe los seis perfiles **predeterminados del código**, no una certificación de las cuentas o roles personalizados de una base local.

## Notación UML y lectura

Las **19 láminas** sustituyen los siete diagramas anteriores. Se conserva Mermaid como fuente editable, con notación visual de casos de uso UML: actores humanos fuera del sistema, nombre debajo de la figura, óvalos individuales y asociaciones continuas sin flechas. El rectángulo «Sistema IND» delimita el sistema. Los diagramas muestran acceso a funciones; no representan secuencias de ejecución.

Cada óvalo corresponde a un código UC de la matriz. Los nombres breves no eliminan sus operaciones: «mantener» comprende registrar/editar y, para catálogos, desactivar; «gestionar gastos» comprende registro, corrección, financiación y anulación. Los detalles y condiciones se conservan en la matriz.

No se usan relaciones `«include»` o `«extend»` para representar permisos. Las restricciones se presentan como texto y notas al pie. Los permisos efectivos, el alcance federativo, las políticas y las validaciones de Laravel continúan siendo la fuente de verdad.

- **Perfiles:** varios roles y permisos directos pueden ampliar accesos. Los seeders conservan ajustes manuales; el nombre de un rol no garantiza que una cuenta tenga exactamente las capacidades documentadas.
- **Alcance deportivo:** `federations.access-all` o pertenencia a la federación mediante la relación usuario–federación. El alcance global no concede acciones.
- **Alcances específicos:** presupuesto, informes e importaciones mantienen sus comprobaciones propias.
- **Acceso común:** sesión, perfil propio y preferencias no requieren un rol operativo. Dashboard requiere autenticación y correo verificado. Se omiten de las láminas para evitar repetición.
- **Datos privados:** consultar una selección o un participante no concede acceso al expediente privado del atleta.

## Formatos y reproducción

Cada lámina incluye una fuente `.mmd`, un **SVG autocontenido** y un **PNG para A4 a 300 píxeles por pulgada**. El resumen utiliza orientación horizontal; las otras 18 láminas, vertical. Las imágenes no necesitan conexión ni paquetes de iconos para visualizarse.

Los visores que rendericen directamente `.mmd` deben admitir las formas de icono de Mermaid y registrar el paquete local `ind`, disponible en `actor-icon.json`. Las exportaciones usan Mermaid **11.17.2**, convierten los óvalos a elipses SVG, uniforman los textos y ajustan la composición a A4. El generador conserva todos los casos y asociaciones; no añade relaciones funcionales. Para una entrega académica, insertar el SVG o PNG exportado sin deformar sus proporciones.

[Fuentes, icono y guía de regeneración](diagrams/use-cases/README.md). Diseño basado en la [referencia de Creately](https://creately.com/diagram/example/fzj79cMCpmW/ejemplo-de-diagrama-de-caso-de-uso), utilizando el [soporte de iconos de Mermaid](https://mermaid.js.org/syntax/flowchart.html#icon-shape).

## Resumen general

Presenta seis actores y nueve casos representativos de consulta: UC01, UC05, UC10, UC14, UC16, UC19, UC25, UC28 y UC30. No sustituye las láminas detalladas ni concede funciones adicionales.

![Sistema IND — Resumen general de casos de uso](diagrams/use-cases/general.svg)

[Fuente Mermaid](diagrams/use-cases/general.mmd) · [SVG](diagrams/use-cases/general.svg) · [PNG A4](diagrams/use-cases/general.png)

## Láminas por perfil

Cada perfil se divide en Administración y catálogos (UC01–UC09, UC16–UC18), Actividad deportiva (UC10–UC15, UC19–UC24) e Informes y presupuesto (UC25–UC34). Cada lámina muestra únicamente los casos autorizados. Por ejemplo, la lámina de informes del Moderador no incluye acceso al presupuesto.

### Administrador

Todas las federaciones para el alcance deportivo, informes e importaciones. Aceptar una asignación sigue limitado a federaciones asignadas. No hay un bypass por nombre de rol.

#### Administración y catálogos

![Administrador — Administración y catálogos](diagrams/use-cases/administrador-administracion.svg)

[Fuente Mermaid](diagrams/use-cases/administrador-administracion.mmd) · [SVG](diagrams/use-cases/administrador-administracion.svg) · [PNG A4](diagrams/use-cases/administrador-administracion.png)

#### Actividad deportiva

![Administrador — Actividad deportiva](diagrams/use-cases/administrador-deportes.svg)

[Fuente Mermaid](diagrams/use-cases/administrador-deportes.mmd) · [SVG](diagrams/use-cases/administrador-deportes.svg) · [PNG A4](diagrams/use-cases/administrador-deportes.png)

#### Informes y presupuesto

![Administrador — Informes y presupuesto](diagrams/use-cases/administrador-informes.svg)

[Fuente Mermaid](diagrams/use-cases/administrador-informes.mmd) · [SVG](diagrams/use-cases/administrador-informes.svg) · [PNG A4](diagrams/use-cases/administrador-informes.png)

### Encargado de federación

Solo federaciones asignadas. Mantiene información deportiva e institucional, gastos y cuentas; acepta asignaciones propias y no crea ni cancela asignaciones IND.

#### Administración y catálogos

![Encargado de federación — Administración y catálogos](diagrams/use-cases/encargado-administracion.svg)

[Fuente Mermaid](diagrams/use-cases/encargado-administracion.mmd) · [SVG](diagrams/use-cases/encargado-administracion.svg) · [PNG A4](diagrams/use-cases/encargado-administracion.png)

#### Actividad deportiva

![Encargado de federación — Actividad deportiva](diagrams/use-cases/encargado-deportes.svg)

[Fuente Mermaid](diagrams/use-cases/encargado-deportes.mmd) · [SVG](diagrams/use-cases/encargado-deportes.svg) · [PNG A4](diagrams/use-cases/encargado-deportes.png)

#### Informes y presupuesto

![Encargado de federación — Informes y presupuesto](diagrams/use-cases/encargado-informes.svg)

[Fuente Mermaid](diagrams/use-cases/encargado-informes.mmd) · [SVG](diagrams/use-cases/encargado-informes.svg) · [PNG A4](diagrams/use-cases/encargado-informes.png)

### Moderador de federación

Solo federaciones asignadas. Mantiene información deportiva e importa historial. No consulta ni gestiona gastos, presupuestos, bancos, documentos federativos o administración de usuarios.

#### Administración y catálogos

![Moderador de federación — Administración y catálogos](diagrams/use-cases/moderador-administracion.svg)

[Fuente Mermaid](diagrams/use-cases/moderador-administracion.mmd) · [SVG](diagrams/use-cases/moderador-administracion.svg) · [PNG A4](diagrams/use-cases/moderador-administracion.png)

#### Actividad deportiva

![Moderador de federación — Actividad deportiva](diagrams/use-cases/moderador-deportes.svg)

[Fuente Mermaid](diagrams/use-cases/moderador-deportes.mmd) · [SVG](diagrams/use-cases/moderador-deportes.svg) · [PNG A4](diagrams/use-cases/moderador-deportes.png)

#### Informes y presupuesto

![Moderador de federación — Informes y presupuesto](diagrams/use-cases/moderador-informes.svg)

[Fuente Mermaid](diagrams/use-cases/moderador-informes.mmd) · [SVG](diagrams/use-cases/moderador-informes.svg) · [PNG A4](diagrams/use-cases/moderador-informes.png)

### Responsable financiero IND

Todas las federaciones. Consulta selecciones y catálogos, participantes/resultados y documentos de eventos. Gestiona gastos y asignaciones IND; no consulta expedientes de atletas ni modifica datos deportivos o cuentas bancarias.

#### Administración y catálogos

![Responsable financiero IND — Administración y catálogos](diagrams/use-cases/finanzas-administracion.svg)

[Fuente Mermaid](diagrams/use-cases/finanzas-administracion.mmd) · [SVG](diagrams/use-cases/finanzas-administracion.svg) · [PNG A4](diagrams/use-cases/finanzas-administracion.png)

#### Actividad deportiva

![Responsable financiero IND — Actividad deportiva](diagrams/use-cases/finanzas-deportes.svg)

[Fuente Mermaid](diagrams/use-cases/finanzas-deportes.mmd) · [SVG](diagrams/use-cases/finanzas-deportes.svg) · [PNG A4](diagrams/use-cases/finanzas-deportes.png)

#### Informes y presupuesto

![Responsable financiero IND — Informes y presupuesto](diagrams/use-cases/finanzas-informes.svg)

[Fuente Mermaid](diagrams/use-cases/finanzas-informes.mmd) · [SVG](diagrams/use-cases/finanzas-informes.svg) · [PNG A4](diagrams/use-cases/finanzas-informes.png)

### Planificación IND

Todas las federaciones. Consulta expedientes sin identificación/documentos privados, selecciones y categorías. Edita eventos, convocatoria, resultados y modalidades; no modifica membresías, categorías, gastos ni asignaciones.

#### Administración y catálogos

![Planificación IND — Administración y catálogos](diagrams/use-cases/planificacion-administracion.svg)

[Fuente Mermaid](diagrams/use-cases/planificacion-administracion.mmd) · [SVG](diagrams/use-cases/planificacion-administracion.svg) · [PNG A4](diagrams/use-cases/planificacion-administracion.png)

#### Actividad deportiva

![Planificación IND — Actividad deportiva](diagrams/use-cases/planificacion-deportes.svg)

[Fuente Mermaid](diagrams/use-cases/planificacion-deportes.mmd) · [SVG](diagrams/use-cases/planificacion-deportes.svg) · [PNG A4](diagrams/use-cases/planificacion-deportes.png)

#### Informes y presupuesto

![Planificación IND — Informes y presupuesto](diagrams/use-cases/planificacion-informes.svg)

[Fuente Mermaid](diagrams/use-cases/planificacion-informes.mmd) · [SVG](diagrams/use-cases/planificacion-informes.svg) · [PNG A4](diagrams/use-cases/planificacion-informes.png)

### Codirección IND

Todas las federaciones. Consulta información deportiva, selecciones, catálogos, gastos, informes y presupuestos. No escribe registros operativos, no descarga documentos deportivos privados y no aprueba cambios del calendario.

#### Administración y catálogos

![Codirección IND — Administración y catálogos](diagrams/use-cases/codireccion-administracion.svg)

[Fuente Mermaid](diagrams/use-cases/codireccion-administracion.mmd) · [SVG](diagrams/use-cases/codireccion-administracion.svg) · [PNG A4](diagrams/use-cases/codireccion-administracion.png)

#### Actividad deportiva

![Codirección IND — Actividad deportiva](diagrams/use-cases/codireccion-deportes.svg)

[Fuente Mermaid](diagrams/use-cases/codireccion-deportes.mmd) · [SVG](diagrams/use-cases/codireccion-deportes.svg) · [PNG A4](diagrams/use-cases/codireccion-deportes.png)

#### Informes y presupuesto

![Codirección IND — Informes y presupuesto](diagrams/use-cases/codireccion-informes.svg)

[Fuente Mermaid](diagrams/use-cases/codireccion-informes.mmd) · [SVG](diagrams/use-cases/codireccion-informes.svg) · [PNG A4](diagrams/use-cases/codireccion-informes.png)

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

Al modificar permisos, rutas, políticas o condiciones, actualizar la matriz y las 19 láminas y sus fuentes Mermaid conjuntamente. Verificar tanto los accesos permitidos como las operaciones ausentes de cada perfil. No usar únicamente la visibilidad de botones como evidencia de autorización.

Documentación relacionada: [Roles y usuarios](ROLES_Y_USUARIOS.md), [Arquitectura](ARCHITECTURE.md) y [Esquema de base de datos](DATABASE_SCHEMA.md).
