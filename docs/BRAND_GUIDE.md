# Sistema Deportivo IND Brand Guide

## Brand Foundation

The visual system is derived from the official IND logo and institutional
social-media material. It combines energetic orange with authoritative
charcoal, warm white surfaces, and restrained neutral structure.

## Core Palette

| Role | Name | Hex | Usage |
| --- | --- | --- | --- |
| Accent | IND Orange | `#F59B32` | Focus, progress, icons, borders, and small highlights |
| Anchor | IND Charcoal | `#272622` | Navigation, headings, and high-contrast surfaces |
| Surface | Warm White | `#FAF9F6` | Application background and calm work areas |
| Supporting | Stone Gray | `#6E6A63` | Secondary text and supporting information |
| Structure | Soft Border | `#DEDAD2` | Dividers, inputs, and component boundaries |

Green, red, and blue are reserved for semantic success, error, and
informational states. They must not replace IND Orange as the product accent.

## Logo

- Use `public/logo-ind.png` without changing its proportions or colors.
- Place the logo on a white backing when used over dark surfaces.
- Keep enough clear space around the mark for its text to remain legible.
- Use the complete institutional logo in authentication, navigation, and
  browser identity instead of a generic sports icon.

## Interface Application

- Primary buttons use charcoal in light mode and neutral white in dark mode.
- Active navigation uses neutral gray; orange is not used as a background fill.
- Dark mode keeps charcoal surfaces and preserves IND Orange as the action
  color.
- Status colors remain semantic and are not treated as brand colors.
- Typography remains Geist for dense, readable administrative workflows.

## Component Reference

Before implementing a new component, consult the [Shadcn Dashboard library](https://shadcndashboard.dev/components) and adapt or reuse local components.
Checkboxes follow its [standard checkbox reference](https://shadcndashboard.dev/components/checkbox): 16 px, theme colors, visible keyboard focus, checked, unchecked, indeterminate and disabled states. The installed Radix primitives use `data-state`, not `data-checked`. Use `onCheckedChange` and `checked === true` for booleans. Associate labels and validation messages; avoid nested interactive controls. Menu checkboxes retain their menu semantics.

The catalog type list uses the shared compact modal (672 px maximum on desktop), 12 px card padding and 14 px text, with two columns on desktop and one on mobile. Long labels wrap; “Añadir tipo” remains at the upper left. Other catalog cards retain their size.

Dark checkbox fills must explicitly retain the primary color for both checked
and indeterminate states (`dark:data-[state=checked]:bg-primary` and its
indeterminate equivalent). Unchecked input fills must not override them.
Menu focus styles must preserve the indicator's primary foreground contrast.

## Etiquetas de formulario

Los campos que permiten omitir información terminan en **(opcional)**. Usar
`fieldLabel` y declarar la condición explícitamente en el formulario, según las
reglas del backend. No usar “si se conoce” ni repetir el sufijo. Los campos
condicionales retiran el sufijo al ser obligatorios. Las ayudas de formato se
conservan. Permitir vaciar un selector no significa que un filtro deba llamarse
opcional: `ChoiceField.optional` y `labelOptional` tienen responsabilidades
distintas. Los booleanos con estado desconocido admitido pueden ser opcionales;
los interruptores de configuración con valor predeterminado no lo son.

La ficha presupuestaria mantiene cabecera, acciones y saldos sobre tres pestañas
con iconos de 16 px: Documento, Historial y Desglose. Documento abre por defecto.
Adaptar la referencia Shadcn Dashboard al componente local de Radix, conservando
foco, navegación por teclado, temas y distribución sin desbordamiento en móvil.

## Números en tarjetas

Usar las utilidades de `display-number` exclusivamente para valores numéricos
visibles en tarjetas: coma para miles y punto decimal (`es-NI`). Los contadores
usan `1,500`; los importes, `50,000.00` con dos decimales y moneda conservada;
las marcas usan hasta cuatro decimales, sin ceros finales innecesarios y sin
modificar unidades. Las cadenas decimales se formatean sin convertir sus cifras
a Number. Conservar cero y los textos existentes para ausencia de información.

No aplicar a inputs, opciones de selectores, filtros, series de gráficos o
exportaciones. No convertir años, fechas, identificadores, cédulas, cuentas,
categorías ni textos libres de rankings o puntuaciones. Usar `tabular-nums`
cuando ayude a comparar cifras de tarjetas.
