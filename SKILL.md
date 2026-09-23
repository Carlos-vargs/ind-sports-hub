# SKILL.md — Sistema IND: Desarrollo con Laravel + Inertia + React

## 1. Propósito de esta skill

Esta skill define el contexto funcional, técnico y operativo que Codex debe seguir para desarrollar el proyecto:

**Sistema web para la gestión de procesos relacionados con las federaciones deportivas y el análisis del rendimiento de atletas de élite en el Instituto Nicaragüense de Deportes (IND).**

El objetivo inmediato es construir una base funcional y demostrable para presentar avances el **miércoles 23 de septiembre de 2026**, sin inventar requerimientos que todavía deban validarse con el IND.

Codex debe priorizar:

1. Arquitectura sólida.
2. Avances demostrables.
3. Diseño empresarial moderno.
4. Código mantenible.
5. Seguridad y trazabilidad.
6. No sobrepasar el alcance académico definido.
7. Preparar el sistema para crecer durante los siguientes sprints.

## 2. Contexto del proyecto

Actualmente parte de la información relacionada con federaciones deportivas y atletas se maneja mediante documentos físicos, hojas de cálculo independientes, reportes enviados por distintos medios, registros no estandarizados y mecanismos de comunicación dispersos.

Esto genera dificultades para mantener datos actualizados, consultar información rápidamente, consolidar registros institucionales, dar seguimiento a atletas de élite, consultar juntas directivas, registrar disciplinas, consultar participaciones competitivas, registrar resultados y marcas, generar reportes y realizar análisis descriptivos básicos.

El sistema debe centralizar la información deportiva institucional en una sola aplicación web.

## 3. Objetivo funcional general

Implementar un sistema web que apoye:

- registro;
- actualización;
- consulta;
- organización;
- trazabilidad;
- generación de reportes;
- seguimiento básico del rendimiento de atletas de élite.

El sistema debe servir como una fuente centralizada de información para el IND y las federaciones deportivas autorizadas.

## 4. Alcance funcional inicial

### Federaciones deportivas

Cada federación podrá manejar información relacionada con:

- información general;
- disciplina o disciplinas deportivas;
- estado;
- responsables;
- estructura organizativa;
- junta directiva;
- atletas;
- participación institucional;
- información administrativa autorizada.

### Atletas

El expediente deportivo de un atleta podrá incluir:

- datos de identificación;
- federación;
- disciplina;
- categoría;
- estado;
- participaciones;
- competencias;
- resultados;
- marcas deportivas;
- evaluaciones deportivas autorizadas;
- evolución básica del rendimiento.

### Competencias

El sistema debe permitir modelar posteriormente:

- competencias nacionales;
- competencias internacionales;
- participación de atletas;
- disciplina;
- categoría;
- fecha;
- resultado;
- marca obtenida;
- posición cuando corresponda.

### Resultados y rendimiento

Debe permitir almacenar información suficiente para construir análisis descriptivos como:

- historial de resultados;
- marcas por atleta;
- mejor marca;
- evolución temporal;
- participación por período;
- resultados por disciplina;
- resultados por federación.

No implementar modelos predictivos en la primera etapa.

## 5. Funcionalidades fuera del alcance inicial

No implementar por defecto:

- diagnósticos médicos;
- expedientes clínicos;
- biometría;
- resultados antidopaje;
- datos médicos sensibles;
- vigilancia de atletas;
- predicciones de rendimiento mediante IA;
- funcionalidades legales de firma electrónica.

Estas funcionalidades requieren validación institucional, autorización específica y controles adicionales.

## 6. Arquitectura objetivo

El proyecto será un **monolito moderno**.

No crear un frontend separado ni una API REST solamente para comunicar Laravel con React.

```text
Browser
   │
   ▼
React + TypeScript
   │
   ▼
Inertia
   │
   ▼
Laravel
   ├── Routes
   ├── Controllers
   ├── Form Requests
   ├── Policies
   ├── Actions / Services
   ├── Models
   ├── Events
   ├── Jobs
   └── Database
```

Laravel será responsable de autenticación, autorización, reglas de negocio, validaciones, acceso a datos, auditoría, filtros institucionales, generación de reportes y persistencia.

React será responsable de interfaz, experiencia de usuario, visualización, tablas, formularios, gráficos e interacción cliente.

Inertia será el puente entre ambos.

## 7. Stack técnico

### Backend

- Laravel 13.
- PHP 8.4 o versión compatible disponible en el entorno.
- PostgreSQL preferentemente.
- Laravel authentication starter kit.
- Inertia.
- Wayfinder.
- Spatie Laravel Permission para roles y permisos.
- Pest para pruebas.

### Frontend

- React 19.
- TypeScript.
- Tailwind CSS 4.
- shadcn/ui.
- Base UI cuando sea necesario.
- Lucide React.
- TanStack Table.
- Recharts.
- Sonner para notificaciones.
- Boneyard (`boneyard-js`) para generar skeleton loading screens automáticamente a partir de la UI real.

Evitar agregar dependencias si shadcn/ui, Laravel o una dependencia ya instalada resuelve el problema, con excepción de Boneyard, que forma parte explícita de la estrategia de loading states del proyecto.

## 8. Referencia visual

La principal referencia visual será:

**shadcndashboard/shadcndashboard**

Repositorio:

https://github.com/shadcndashboard/shadcndashboard

La plantilla debe utilizarse como **referencia de diseño**, no como arquitectura de aplicación.

Tomar de ella principalmente:

- sidebar;
- header;
- navegación;
- dark/light mode;
- cards;
- dashboard;
- charts;
- data tables;
- forms;
- dropdowns;
- dialogs;
- command palette;
- layouts;
- skeletons;
- estados vacíos;
- estilos empresariales.

No copiar directamente:

- React Router como sistema principal de navegación;
- capa API pensada para un backend independiente;
- mocks que sustituyan a Laravel;
- estructura incompatible con Inertia.

Adaptar todos los componentes necesarios al proyecto Laravel + Inertia.

## 9. Estructura frontend esperada

```text
resources/js/
├── components/
│   ├── ui/
│   ├── app/
│   ├── data-table/
│   └── charts/
├── layouts/
│   ├── app-layout.tsx
│   ├── auth-layout.tsx
│   └── settings-layout.tsx
├── pages/
│   ├── dashboard/
│   ├── federations/
│   ├── athletes/
│   ├── competitions/
│   ├── reports/
│   ├── users/
│   └── settings/
├── hooks/
├── lib/
├── bones/                  # generado por Boneyard; no editar manualmente
├── types/
└── app.tsx
```

No duplicar componentes que ya existan en `components/ui`.

## 10. Wayfinder

Utilizar Wayfinder para conectar Laravel con React.

Evitar URLs escritas manualmente como:

```tsx
router.get(`/federations/${id}`)
```

Siempre que Wayfinder pueda resolver la ruta, utilizar acciones/rutas generadas.

Ejemplo conceptual:

```tsx
import { show } from '@/actions/App/Http/Controllers/FederationController'

<Link href={show(federation.id)}>
    Ver federación
</Link>
```

Beneficios buscados:

- rutas tipadas;
- menor uso de strings mágicos;
- autocompletado;
- refactors más seguros;
- mejor integración PHP/TypeScript.

## 11. Modelo conceptual inicial

Este modelo todavía no representa el esquema definitivo de la base de datos.

```text
IND
│
├── Federation
│   ├── Board
│   ├── Discipline
│   └── Athlete
│
├── Athlete
│   ├── Category
│   ├── Participation
│   ├── Result
│   ├── Mark
│   └── Evaluation
│
├── Competition
│   ├── Participation
│   └── Result
│
└── Security
    ├── User
    ├── Role
    ├── Permission
    └── AuditLog
```

Antes de crear una tabla, Codex debe preguntarse si la entidad está respaldada por el alcance del proyecto, tiene responsabilidades claras, necesita persistencia propia y no puede resolverse mejor mediante una relación o catálogo.

No crear tablas solamente porque el concepto aparece en el lenguaje del dominio.

## 12. Multi-federación

No implementar multi-tenancy físico por ahora.

Usar una aplicación, una base de datos, múltiples federaciones y control de acceso mediante autorización.

```text
IND Admin
   ├── Federación A
   ├── Federación B
   └── Federación C

Usuario de Federación A
   └── acceso autorizado a Federación A
```

Los filtros reales deberán aplicarse en backend mediante Policies, Scopes, permisos u otra estrategia centralizada.

No confiar en ocultar botones desde React como mecanismo de seguridad.

## 13. Roles y permisos

Usar Spatie Laravel Permission.

No fijar todavía un catálogo definitivo de roles institucionales.

Se puede iniciar con roles técnicos temporales para desarrollo:

- `super-admin`;
- `ind-admin`;
- `federation-manager`;
- `technical-staff`;
- `viewer`.

Permisos iniciales sugeridos:

```text
federations.view
federations.create
federations.update
federations.delete

athletes.view
athletes.create
athletes.update
athletes.delete

competitions.view
competitions.create
competitions.update
competitions.delete

results.view
results.create
results.update
results.delete

reports.view

users.view
users.create
users.update

roles.manage
```

No codificar lógica de autorización mediante comparaciones directas de strings de roles cuando pueda utilizarse una Policy o Permission.

## 14. Seguridad

El sistema manejará información personal.

Aplicar desde el inicio:

- autenticación;
- autorización;
- Policies;
- validación mediante Form Requests;
- protección CSRF;
- sesiones seguras;
- contraseñas seguras;
- mínimos privilegios;
- auditoría;
- validación de uploads;
- control de exportaciones;
- clasificación futura de información.

Laravel debe validar todas las operaciones independientemente de lo que muestre React.

## 15. Auditoría y trazabilidad

Preparar una estrategia para registrar como mínimo:

- creación;
- actualización;
- eliminación;
- usuario responsable;
- fecha;
- entidad afectada.

No es necesario construir una solución excesivamente compleja para la primera demostración.

Preferir un paquete estable o una implementación centralizada antes que observers repetidos por cada modelo.

## 16. Dashboard

No llenar el dashboard con números falsos que parezcan reales.

Durante desarrollo se permite usar seeders claramente identificados como datos demo.

Dashboard inicial previsto:

```text
┌────────────────┐
│ Federaciones   │
│ activas        │
└────────────────┘

┌────────────────┐
│ Atletas        │
│ registrados    │
└────────────────┘

┌────────────────┐
│ Competencias   │
└────────────────┘

┌────────────────┐
│ Resultados     │
└────────────────┘
```

Visualizaciones futuras:

- atletas por federación;
- atletas por disciplina;
- participación por período;
- competencias nacionales/internacionales;
- evolución de resultados;
- mejores marcas;
- registros recientes.

Todo indicador debe poder explicar qué mide, fuente, período y filtros aplicados.

## 17. UI/UX

El proyecto debe sentirse como una aplicación empresarial moderna.

Características:

- sidebar colapsable;
- diseño responsive;
- dark mode;
- breadcrumbs;
- command palette si aporta valor;
- tablas con filtros;
- búsqueda;
- paginación;
- estados vacíos;
- loading states;
- skeletons generados con Boneyard a partir de la UI real;
- dialogs de confirmación;
- toasts;
- formularios claros;
- validaciones visibles;
- accesibilidad básica;
- navegación coherente.

Evitar interfaces excesivamente cargadas.

## 18. Skeletons automáticos con Boneyard

Usar como herramienta oficial para skeleton loading screens:

**0xGF/boneyard**

Repositorio:

https://github.com/0xGF/boneyard

Boneyard genera skeletons a partir del layout real de los componentes. Su objetivo en este proyecto es evitar placeholders dibujados y mantenidos manualmente que terminen desalineados respecto a la interfaz final.

Principio:

```text
UI real
   ↓
Boneyard captura el layout
   ↓
genera *.bones.json
   ↓
registry
   ↓
Skeleton responsive consistente con la UI real
```

### Instalación

Usar el paquete oficial:

```bash
pnpm add boneyard-js
```

El proyecto usa Vite, por lo que se debe preferir la integración oficial mediante el plugin de Vite en lugar de mantener un segundo proceso manual cuando sea viable:

```ts
import { boneyardPlugin } from 'boneyard-js/vite'
```

Agregar `boneyardPlugin()` a la configuración existente de Vite sin eliminar ni reemplazar los plugins necesarios de Laravel y React.

### Configuración del proyecto

Como la estructura Laravel no utiliza `src/`, configurar explícitamente la salida en:

```text
resources/js/bones
```

Crear `boneyard.config.json` con una configuración inicial equivalente a:

```json
{
  "breakpoints": [375, 768, 1280],
  "out": "./resources/js/bones",
  "wait": 800,
  "animate": "pulse"
}
```

Los breakpoints o tiempos pueden ajustarse posteriormente si la interfaz real lo requiere.

Importar el registro generado una sola vez desde el entry point de React:

```ts
import './bones/registry'
```

### Uso en React

Utilizar el componente oficial:

```tsx
import { Skeleton } from 'boneyard-js/react'
```

Ejemplo conceptual:

```tsx
<Skeleton name="federations-table" loading={isLoading}>
    <FederationsTable />
</Skeleton>
```

Cada `name` debe:

- ser único;
- describir el bloque real;
- permanecer estable mientras represente el mismo componente;
- evitar nombres genéricos como `loading-1`.

Ejemplos:

```text
dashboard-stats
dashboard-athletes-chart
federations-table
federation-details
athletes-table
athlete-profile
athlete-results
```

### Cuándo utilizarlo

Priorizar Boneyard en componentes donde exista un estado de carga real, por ejemplo:

- datos diferidos;
- contenido cargado posteriormente;
- tablas durante recargas o filtros cuando el flujo realmente quede esperando;
- widgets de dashboard con datos asincrónicos;
- vistas o secciones que deban mostrar un placeholder mientras se resuelve información;
- componentes compatibles con `Suspense` cuando se adopte ese patrón.

No introducir estados de carga artificiales solamente para mostrar un skeleton.

Para formularios enviados mediante Inertia, normalmente es preferible utilizar estados `processing`, botones deshabilitados, indicadores de progreso o feedback específico; no sustituir automáticamente todos esos estados con skeletons.

### Generación

Boneyard puede generar los bones mediante:

```bash
npx boneyard-js build
```

y también soporta watch mode:

```bash
npx boneyard-js build --watch
```

Sin embargo, para este proyecto se debe intentar primero la integración de Vite, que puede volver a capturar los skeletons durante el desarrollo/HMR.

La herramienta utiliza un navegador headless para recorrer la aplicación y capturar componentes `<Skeleton name="...">` en distintos breakpoints.

### Rutas autenticadas de Inertia

Gran parte del sistema IND estará protegida por autenticación.

Codex debe comprobar que Boneyard pueda alcanzar las vistas necesarias durante el desarrollo. Si una pantalla autenticada no puede ser capturada directamente:

1. no desactivar la seguridad real de la aplicación;
2. no hacer públicas rutas productivas solamente para generar skeletons;
3. utilizar una estrategia de desarrollo segura y reversible;
4. considerar `fixture` para proporcionar contenido de captura cuando corresponda;
5. documentar cualquier ruta o mecanismo de preview utilizado únicamente durante desarrollo.

Nunca comprometer credenciales en archivos de configuración, fixtures o repositorio.

### Fuente de verdad

Los skeletons deben derivarse de la UI real.

Evitar:

```tsx
<div className="animate-pulse ...">
```

con dimensiones mantenidas manualmente para componentes que Boneyard pueda capturar correctamente.

Los archivos generados dentro de:

```text
resources/js/bones/
```

no deben editarse a mano.

Cuando cambie significativamente el layout de un componente con skeleton:

1. regenerar sus bones;
2. verificar desktop;
3. verificar tablet;
4. verificar mobile;
5. comprobar dark mode;
6. ejecutar build.

### Integración con Shadcn Dashboard

Boneyard no reemplaza shadcn/ui ni los skeleton primitives existentes.

La regla será:

- **Boneyard** para skeletons que representen layouts reales y complejos.
- **shadcn/ui Skeleton** solamente para casos mínimos, estáticos o donde Boneyard no aporte valor.

No mantener dos skeletons diferentes para el mismo componente.

### Criterio de terminado para loading states

Cuando una feature posea un estado de carga visible y Boneyard sea apropiado:

- el skeleton debe provenir de la UI real;
- debe tener nombre estable;
- sus bones deben estar generados;
- debe responder a los breakpoints configurados;
- no debe producir layout shift evidente;
- debe funcionar en light/dark mode;
- no debe romper `pnpm build`.

## 19. Data tables

Las vistas de federaciones y atletas deben utilizar un componente de tabla reutilizable.

Funcionalidades objetivo:

- paginación desde servidor;
- búsqueda;
- filtros;
- ordenamiento;
- acciones por registro;
- selección cuando sea necesaria;
- estados vacíos;
- loading;
- permisos por acción.

No descargar miles de registros para paginar exclusivamente en cliente.

## 20. Formularios

Usar validación Laravel como fuente de verdad.

El frontend debe representar claramente errores devueltos por Inertia.

Los formularios deben soportar create, edit, dirty state cuando tenga sentido, loading state, disable mientras envía, mensajes de éxito y confirmaciones para acciones destructivas.

## 21. Convenciones backend

Mantener Controllers pequeños.

Preferir:

```text
Controller
   ↓
FormRequest
   ↓
Action / Service si existe lógica relevante
   ↓
Model
```

No crear Service classes vacías solamente para aparentar arquitectura.

Utilizar Policies, Form Requests, Enums cuando aporten valor, casts, scopes y resources/DTOs solamente cuando simplifiquen realmente el código.

Seguir SOLID y DRY sin sobrearquitectura.

## 22. Pruebas

Priorizar pruebas funcionales de backend.

Cobertura inicial:

- autenticación;
- autorización;
- federaciones;
- atletas;
- aislamiento por federación;
- validaciones;
- rutas críticas.

Usar Pest.

## 23. Seeders

Crear seeders útiles para demostración.

Datos demo:

- varias federaciones;
- disciplinas;
- usuarios;
- atletas;
- algunas competencias;
- resultados.

Los datos deben ser claramente ficticios.

No usar datos reales de atletas sin autorización.

## 24. Orden de implementación

### Fase 0 — Inspección

Antes de modificar:

1. revisar el proyecto;
2. detectar versión de Laravel;
3. revisar dependencias;
4. revisar estructura frontend;
5. ejecutar tests existentes;
6. ejecutar build;
7. identificar deuda o conflictos.

Documentar lo encontrado.

### Fase 1 — Base técnica

Objetivo:

- Laravel + Inertia funcionando;
- React + TypeScript;
- Wayfinder;
- auth;
- shadcn/ui;
- layout empresarial;
- navegación principal;
- dark mode;
- permisos;
- Boneyard integrado con Vite;
- registro de bones cargado desde el entry point;
- primeros skeletons automáticos para los bloques que realmente tengan estados de carga.

Menú inicial:

```text
Dashboard

Gestión deportiva
├── Federaciones
├── Atletas
├── Competencias
└── Resultados

Reportes

Administración
├── Usuarios
├── Roles y permisos
└── Configuración
```

### Fase 2 — Federación

Construir primer módulo completo:

- listado;
- búsqueda;
- paginación;
- creación;
- edición;
- detalle;
- estado;
- autorización;
- pruebas.

Esta feature servirá como patrón arquitectónico para las siguientes.

### Fase 3 — Atletas

Construir:

- listado;
- creación;
- edición;
- detalle;
- relación con federación;
- disciplina;
- categoría básica;
- estado;
- autorización;
- pruebas.

Diseñar el detalle del atleta con estructura de expediente, aunque inicialmente algunas secciones estén vacías.

Tabs sugeridos:

```text
Resumen
Información
Participaciones
Resultados
Marcas
Actividad
```

No implementar información médica.

### Fase 4 — Dashboard inicial

Con datos demo reales de la base:

- total federaciones;
- total atletas;
- atletas por federación;
- atletas por disciplina;
- actividad reciente.

Usar Recharts para al menos una visualización útil.

### Fase 5 — Competencias y resultados

Después de estabilizar federaciones y atletas.

No bloquear el avance del miércoles por este módulo.

## 25. Meta para el miércoles 23 de septiembre de 2026

### Obligatorio

1. Login funcional.
2. Layout Shadcn Dashboard adaptado a Inertia.
3. Sidebar empresarial.
4. Dashboard básico.
5. Listado de federaciones.
6. Crear federación.
7. Editar federación.
8. Ver federación.
9. Listado de atletas.
10. Crear atleta.
11. Editar atleta.
12. Ver expediente básico del atleta.
13. Relación atleta → federación.
14. Roles/permisos básicos.
15. Datos demo mediante seeders.
16. Aplicación responsive.
17. Dark mode si la adaptación del template lo permite sin retrasar funcionalidades críticas.
18. Boneyard integrado y al menos un skeleton automático demostrable en una sección con carga real.

### Deseable

- primer gráfico;
- filtros;
- auditoría básica;
- página de usuarios;
- actividad reciente;
- breadcrumbs;
- command palette.

### No priorizar antes de la presentación

- reportes PDF complejos;
- Excel;
- documentos;
- competencias completas;
- evaluaciones avanzadas;
- notificaciones;
- integración externa;
- IA;
- datos médicos;
- optimizaciones prematuras.

## 26. Qué presentar el miércoles

La demo debe contar una historia:

```text
1. Iniciar sesión.
2. Mostrar dashboard centralizado.
3. Entrar a Federaciones.
4. Registrar o editar una federación.
5. Ver su expediente.
6. Entrar a Atletas.
7. Registrar un atleta asociado a una federación.
8. Abrir el expediente del atleta.
9. Mostrar la base preparada para resultados y rendimiento.
10. Mostrar control de roles/permisos.
```

La explicación debe enfatizar que el sistema se está construyendo para reemplazar información dispersa por una plataforma centralizada.

## 27. Estrategia de commits

Realizar commits pequeños y lógicos.

Ejemplos:

```text
chore: initialize project dependencies
feat: add inertia application layout
feat: integrate dashboard navigation
feat: configure roles and permissions
feat: add federation management
test: cover federation authorization
feat: add athlete management
feat: add dashboard statistics
```

No realizar un único commit con todo el proyecto.

Firmar commits solamente cuando el entorno ya tenga configurada la firma correctamente.

Nunca incluir secretos en commits.

## 28. Reglas para Codex

Codex DEBE:

- inspeccionar antes de modificar;
- mantener una lista de tareas;
- trabajar incrementalmente;
- ejecutar tests;
- ejecutar build;
- corregir errores antes de continuar;
- preservar decisiones anteriores;
- reutilizar componentes;
- usar Boneyard para skeletons de layouts reales cuando exista un estado de carga;
- regenerar bones cuando cambie de forma relevante el layout capturado;
- mantener consistencia visual;
- respetar permisos;
- explicar cambios importantes;
- dejar el proyecto ejecutable después de cada bloque lógico.

Codex NO DEBE:

- inventar requerimientos institucionales;
- agregar campos médicos;
- implementar multi-tenancy sin aprobación;
- separar React como SPA independiente;
- crear una API REST innecesaria;
- usar React Router como router principal;
- escribir URLs manualmente cuando Wayfinder pueda resolverlas;
- colocar reglas de seguridad solamente en frontend;
- llenar el dashboard con datos falsos no identificados;
- instalar dependencias sin necesidad;
- hacer refactors masivos sin relación con el objetivo;
- cambiar el diseño hacia otro template;
- mantener skeletons complejos dibujados manualmente si Boneyard puede generarlos a partir de la UI real;
- hacer públicas rutas protegidas únicamente para que Boneyard pueda capturarlas;
- guardar credenciales reales en fixtures o configuración de Boneyard.

## 29. Manejo de incertidumbre

### Puede decidir técnicamente

- nombre de un componente;
- extracción de un hook;
- ubicación interna de un helper;
- nombre y ubicación de un skeleton generado con Boneyard;
- estrategia de paginación.

### Debe documentar y continuar con una solución reversible

- campos básicos provisionales;
- nombres temporales de roles;
- catálogos iniciales.

### Debe detenerse y preguntar

- datos sensibles;
- flujos oficiales de aprobación;
- información legal;
- eliminación definitiva de expedientes;
- permisos institucionales ambiguos;
- cambios grandes de alcance.

## 30. Definición de terminado

Una feature se considera terminada cuando:

- funciona visualmente;
- funciona en backend;
- está autorizada;
- valida datos;
- maneja errores;
- posee estados de carga;
- tiene pruebas razonables;
- no rompe el build;
- no rompe tests;
- respeta el diseño elegido;
- usa Inertia correctamente;
- usa Wayfinder cuando corresponde;
- si existe un loading state compatible con Boneyard, sus bones están generados y verificados.

## 31. Primer prompt para Codex

> Lee completamente `SKILL.md`. Inspecciona el repositorio actual y compara su estado con la arquitectura y el objetivo de presentación definidos en la skill. No implementes todavía funcionalidades de negocio que no estén respaldadas por el alcance. Primero genera un plan de trabajo priorizado para llegar a la demo del miércoles, indicando qué existe, qué falta, dependencias, riesgos y el orden exacto de implementación. Después inicia la Fase 0 y continúa de forma incremental hasta completar el alcance obligatorio. Ejecuta tests y build después de cada bloque importante. Integra Boneyard como parte de la base frontend y úsalo para generar skeletons desde la UI real en los estados de carga donde corresponda, sin debilitar rutas autenticadas ni inventar loaders artificiales.

## 32. Principio rector

El proyecto no es un dashboard genérico.

Es un sistema institucional para centralizar y gobernar información deportiva.

Cada decisión técnica debe apoyar al menos uno de estos objetivos:

- centralización;
- trazabilidad;
- seguridad;
- calidad de datos;
- facilidad de consulta;
- seguimiento deportivo;
- generación de información útil;
- mantenibilidad.

Si una funcionalidad no contribuye claramente a uno de estos objetivos o no forma parte del alcance validado, no debe ser priorizada.
