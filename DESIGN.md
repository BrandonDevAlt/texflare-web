---
version: alpha
name: Texflare
description: Panel operativo para confección deportiva. Papel de lino, tinta índigo y un solo naranja de hilo.
colors:
  background: "#f4efe6"
  surface: "#fffcf7"
  ink: "#1c1917"
  ink-muted: "#57534e"
  line: "#ddd5c5"
  line-strong: "#9a8f7a"
  primary: "#1f3a6e"
  on-primary: "#ffffff"
  flare: "#f97316"
  on-flare: "#1c1917"
  danger: "#b91a24"
  success-soft: "#d1fae5"
  warning-soft: "#fef3c7"
  info-soft: "#dbeafe"
  sidebar: "#17233b"
  dark-background: "#14110e"
  dark-surface: "#1c1814"
  dark-ink: "#f4efe6"
typography:
  display:
    fontFamily: Bricolage Grotesque
    fontSize: 30px
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: -0.02em
  heading:
    fontFamily: Bricolage Grotesque
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: Instrument Sans
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Instrument Sans
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.2
  code:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: 4px
  md: 6px
  lg: 10px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
motion:
  quick:
    duration: 120ms
    timingFunction: ease-out
  panel:
    duration: 180ms
    timingFunction: ease-out
components:
  button-cta:
    backgroundColor: "{colors.flare}"
    textColor: "{colors.on-flare}"
    rounded: "{rounded.md}"
    height: 44px
  button-default:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 44px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: 44px
---

## Overview

Texflare es una herramienta de trabajo para un taller de confección: la persona que la usa está de pie, con prisa, mirando existencias y pedidos. Debe sentirse **como una libreta de taller**, no como un SaaS genérico: papel cálido, tinta oscura, bordes nítidos y un único acento de color (el naranja del hilo) reservado para la acción principal de cada pantalla.

El motivo de marca es la **costura**: líneas punteadas como puntadas, un rayado de tejido sobre el fondo oscuro y el logotipo "T" cosido. Son pocos y siempre decorativos.

Los valores normativos viven en `src/styles/globals.css`; este archivo los describe y explica el porqué.

## Colors

- **Lino** (`background`) y **papel** (`surface`) reemplazan al gris azulado que traen los paneles por defecto.
- **Tinta** (`ink`) para texto; `ink-muted` solo para ayuda y metadatos (contraste ≥ 4.5:1 sobre el fondo).
- **Índigo** (`primary`): enlaces, foco, ítem activo. **Naranja de hilo** (`flare`): **una** llamada a la acción por vista.
- Los estados (`success`, `warning`, `danger`, `info`) usan fondo suave + texto oscuro y siempre llevan palabra o icono: el color nunca es el único mensaje.
- El tema oscuro conserva el calor (marrón tinta, no azul pizarra).

## Typography

- **Bricolage Grotesque** para títulos y cifras grandes: tiene carácter y evita el aspecto de plantilla.
- **Instrument Sans** para el cuerpo; 14 px, interlineado 1.5.
- **JetBrains Mono** para SKU, códigos y cifras de inventario: se lee como etiqueta de bodega.
- Cifras con `tabular-nums` en tablas y KPI.

## Layout

Rejilla de 4 px. Cada página abre con una cabecera que termina en una **línea de puntadas** (`stitch-b`); contenido a ancho máximo 1600 px. Navegación lateral en riel de iconos (3.5 rem), expandible, agrupada por área; paleta de comandos con Ctrl/⌘ + K.

## Elevation & Depth

Sin sombras difusas. La profundidad sale de bordes de 1 px y, al pasar el cursor, de un **desplazamiento duro** (`ink-hover`: la tarjeta sube 2 px y proyecta una sombra sólida de tinta), como un sello. El botón de acción lleva un canto inferior de 2 px.

## Shapes

Esquinas contenidas: 6 px en controles, 10 px en tarjetas y paneles. Nada de píldoras salvo las etiquetas de estado.

## Motion & Micro-interaction

Transiciones de 120–180 ms, `ease-out`. Las pantallas entran con un fundido corto; los números del panel cuentan hacia arriba una vez. Todo respeta `prefers-reduced-motion`.

## Voice & Content Strategy

Español neutro y directo, en segunda persona ("Crea tu primer pedido"). Verbos concretos en los botones ("Registrar movimiento", no "Enviar"). Los errores dicen qué pasó y qué hacer, sin culpar.

## Components

- **Campos:** etiqueta visible siempre; los obligatorios llevan asterisco (derivado del esquema Zod, `shared/forms/required-fields.tsx`) y `aria-required`; cada formulario explica el asterisco una vez. Alto táctil de 44 px.
- **Vista de registro:** clientes, proveedores, materia prima, modelos y documentos (pedido, producción, entrega) tienen página propia (`/x/new`, `/x/$id`) con barra de control fija (Guardar/Descartar y acciones), botones inteligentes con contador y pestañas de relacionados. Salir con cambios sin guardar pide confirmación.
- **Diálogos:** solo para registros pequeños sin relaciones (sedes, gastos, movimientos, variantes).
- **Estados vacíos:** ilustración de carrete, borde punteado y una acción.

## Do's and Don'ts

- Haz: una sola acción naranja por vista; códigos en mono; foco visible de 2 px; texto ≥ 4.5:1.
- Haz: nombrar cada pantalla (`<title>` y `h1`) y mover el foco al contenido al navegar.
- No: degradados morado-azul, brillos que siguen al cursor, tarjetas dentro de tarjetas, tres tarjetas idénticas "de características", emojis como iconos.
- No: usar solo el color para indicar estado u obligatoriedad.
- No: Inter o Plus Jakarta Sans como tipografía de marca (son el valor por defecto de las plantillas).
