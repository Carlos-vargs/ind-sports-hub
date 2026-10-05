# Roles, módulos y usuarios de demostración

Revisión: 4 de octubre de 2026. Los perfiles son configuraciones técnicas de acceso; sus nombres no constituyen un catálogo oficial de cargos del IND.

## Evidencia y decisiones

Se revisaron los tres DOCX de entrevistas y sus respuestas asentadas en `entrevistas/TRAZABILIDAD.md`. Los ejemplos escritos en la columna de profundización de las guías no se trataron como respuestas.

| Fuente | Evidencia registrada | Aplicación |
| --- | --- | --- |
| Calendario, pregunta 3; A11 00:30–00:49 | Participan Codirección y Planificación; Codirección autoriza cambios. Se menciona DAF sin desarrollar la sigla. | Perfiles «Planificación IND» y «Codirección IND». Planificación puede registrar/editar competencias. Codirección consulta; queda pendiente el procedimiento de aprobación. |
| Calendario, pregunta 8; A11 01:21–01:38 | Fotografías y documentación de pagos a cargo del área administrativa/financiera. | «Responsable financiero IND» puede consultar las evidencias de competencias sin obtener permiso de edición del calendario. |
| Atletas, pregunta 3; A06 00:05–00:14 | La federación registra al atleta o proporciona el aval. | Ambos perfiles federativos mantienen registros deportivos dentro de sus federaciones asignadas. |
| Federaciones, pregunta 4; A03 00:00–00:22 | No se detallan responsables de revisión ni procedimiento de vigencia documental. | No se inventa un rol certificador ni una aprobación documental. |
| Solicitud del usuario, 4 de octubre | Dos perfiles por federación: encargado y otro tipo moderador; usuario que envía dinero. | Nombres provisionales «Encargado de federación», «Moderador de federación» y perfil operativo financiero. La distinción entre ambos perfiles federativos es una propuesta técnica; no consta en las entrevistas. |

El encargado administra el perfil institucional, sus cuentas bancarias y acepta asignaciones. El moderador registra atletas, temporadas, resultados, categorías, competencias e historial Excel. No administra bancos, dinero, usuarios ni roles. Ambos consultan el informe anual de su federación. Los alcances pueden modificarse desde Administración → Roles; los seeders incrementales conservan esas modificaciones.

El perfil financiero registra y cancela asignaciones en el sistema. Esto no ejecuta transferencias bancarias. La recepción corresponde al encargado de la federación destinataria, con auditoría. Planificación y Codirección consultan el presupuesto institucional sin registrar, aceptar o cancelar movimientos.

## Matriz por módulo

«Propias» significa únicamente federaciones asignadas en la relación usuario–federación.

| Perfil | Federaciones | Atletas / rendimiento / categorías | Calendario | Informe anual / Excel | Asignaciones | Bancos y cuentas | Usuarios / roles |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Administrador | Crear, consultar y editar todas | Consultar y mantener todos | Consultar y mantener todo | Consultar e importar todas | Consultar, registrar, cancelar; aceptación solo con federación asignada | Administrar todas | Administrar |
| Encargado de federación | Consultar y editar propias | Consultar y mantener propios | Consultar y mantener propio | Consultar e importar propias | Consultar y aceptar propias | Administrar propias | Sin acceso |
| Moderador de federación | Consultar propias | Consultar y mantener propios | Consultar y mantener propio | Consultar e importar propias | Sin acceso al módulo | Sin acceso | Sin acceso |
| Responsable financiero IND | Consultar todas | Sin acceso a expedientes | Consultar todas y descargar evidencias | Consultar todas; sin importación | Consultar, registrar y cancelar todas | Seleccionar cuenta activa para una asignación; sin editar catálogo | Sin acceso |
| Planificación IND | Consultar todas | Consultar todos | Consultar, registrar y editar todas | Consultar todas; sin importación | Consultar todas | Sin edición | Sin acceso |
| Codirección IND | Consultar todas | Consultar todos | Consultar todas | Consultar todas; sin importación | Consultar todas | Sin edición | Sin acceso |

El informe anual incluye totales agregados de presupuesto aceptado. Consultarlo no habilita acceso al detalle de movimientos ni a las acciones financieras.

Los expedientes/documentos de atletas siguen requiriendo `athletes.update` para consultar identificación y descargar documentos privados. Finanzas y los perfiles de consulta no reciben ese permiso. Los documentos de competencias requieren `competitions.update` o el permiso independiente `competitions.documents.view`.

## Vistas y aislamiento

- El menú utiliza los permisos efectivos del usuario. La lista lateral de federaciones contiene únicamente las autorizadas.
- El dashboard muestra el rol y su alcance. Los perfiles financieros ven el resumen de asignaciones sin recibir registros individuales de atletas.
- Listados, filtros, selectores, paginación, dashboard y rutas directas respetan las federaciones asignadas.
- Laravel verifica las rutas de lectura, edición, documentos, categorías, temporadas, resultados, importaciones y las reasignaciones de competencias. Alterar la URL o `federation_id` no amplía el acceso.
- El permiso `federations.access-all` amplía el alcance deportivo a todas las federaciones; no concede acciones por sí mismo. Presupuesto, informes e importaciones mantienen sus permisos institucionales específicos.
- Una cuenta sin federaciones asignadas ni alcance institucional obtiene listas vacías y no puede abrir registros deportivos.
- Ningún perfil operativo recibe permisos para asignarse roles o federaciones desde su perfil.

Las vistas comparten la arquitectura Inertia y los componentes existentes. No se crean aplicaciones independientes por rol. No se implementa una aprobación formal de calendario: falta confirmar solicitud, autorizador, estados, rechazo y auditoría de ese proceso.

## Cuentas locales de demostración

La contraseña inicial se obtiene de `DEMO_USER_PASSWORD`, configurada únicamente en el entorno local. El repositorio no contiene su valor; sin configuración, el seeder crea los roles y omite los usuarios. Estas cuentas ficticias se crean exclusivamente en entornos `local` y `testing`.

| Cuenta | Perfil | Federación |
| --- | --- | --- |
| demo@ind-sports-hub.test | Administrador existente | Acceso institucional |
| finanzas@ind-sports-hub.test | Responsable financiero IND | Acceso institucional |
| planificacion@ind-sports-hub.test | Planificación IND | Acceso institucional |
| codireccion@ind-sports-hub.test | Codirección IND | Acceso institucional |
| encargado.fda@ind-sports-hub.test | Encargado | FDA |
| moderador.fda@ind-sports-hub.test | Moderador | FDA |
| encargado.fdb@ind-sports-hub.test | Encargado | FDB |
| moderador.fdb@ind-sports-hub.test | Moderador | FDB |
| encargado.fdbe@ind-sports-hub.test | Encargado | FDBE |
| moderador.fdbe@ind-sports-hub.test | Moderador | FDBE |
| encargado.fdn@ind-sports-hub.test | Encargado | FDN |
| moderador.fdn@ind-sports-hub.test | Moderador | FDN |
| encargado.fdt@ind-sports-hub.test | Encargado | FDT |
| moderador.fdt@ind-sports-hub.test | Moderador | FDT |
| encargado.fdv@ind-sports-hub.test | Encargado | FDV |
| moderador.fdv@ind-sports-hub.test | Moderador | FDV |

`UseCaseUserSeeder` añade tres cuentas IND y dos por cada una de las seis federaciones ficticias conocidas, sin crear usuarios para otras instituciones. Repetirlo no restablece contraseñas, datos, roles o asignaciones de cuentas existentes. `UseCaseRoleSeeder` añade los perfiles ausentes sin sustituir los permisos de perfiles previamente editados. La incorporación inicial del alcance institucional amplía el Administrador existente una sola vez.

Para incorporar estas cuentas a una base local ya existente, ejecutar desde `/var/www/ind-sports-hub` dentro del workspace Laradock:

```bash
php artisan db:seed --class=UseCaseUserSeeder
php artisan permission:cache-reset
```

El `DatabaseSeeder` también incluye estos perfiles para instalaciones nuevas. No es necesario ejecutar `migrate:fresh` ni volver a sembrar los datos deportivos existentes.

El menú «Informes anuales» abre una vista por año con las federaciones autorizadas y enlaces a sus informes; reemplaza el antiguo botón deshabilitado de reportes.

## Validación realizada

- Pint, `pnpm lint` y `pnpm build` (TypeScript y Vite): correctos.
- Pruebas nuevas de perfiles y aislamiento: 13 correctas, 358 aserciones.
- Suite completa final: 119 correctas, 1 fallo preexistente, 1352 aserciones. El fallo está en `tests/Feature/Auth/AuthenticationTest.php`, prueba `users can logout`: espera `/` y el controlador redirige a `/login`.
- Navegador: inicio de sesión como Finanzas, Moderador FDA y Encargado FDA; menú financiero sin módulo Atletas; botón de nueva asignación; informe e importación propios del moderador; federación ajena rechazada con 403; configuración bancaria disponible para el encargado; vista de informes a 390 px sin desbordamiento horizontal. Sin errores de JavaScript observados.
- Se conservan los cambios anteriores del repositorio. No se crearon commits.


Actualización de formularios, 2026-10-04: las cuentas federativas no muestran el filtro institucional de federación en Atletas. Finanzas puede seleccionar cuentas activas configuradas NIO o USD; la moneda del movimiento deriva de la cuenta en el servidor. Los montos admiten solo decimales y los totales del informe anual se presentan separados por moneda.
