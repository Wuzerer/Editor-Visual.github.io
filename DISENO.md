# Dirección artística — Landing de RynEditor

## Idea

**Sala de guion.** La página se ve como la mesa de trabajo de alguien que escribe una novela visual de noche: tinta cálida, la luz naranja de RynEditor y el `script.rpy` real como textura. El héroe muestra la captura real del editor y, superpuesto como un papel de guion, el fragmento que la app exporta. La mascota Ryn-chan aparece una sola vez, como anfitriona de la descarga.

No usa la receta espacial/futurista de la landing anterior (Orbitron, Exo 2, estrellas animadas, Font Awesome) ni el kit genérico de tarjetas con sombra suave.

## Paleta

| Token | Valor | Uso |
|---|---|---|
| `--ink` | `#0B0A09` | Fondo base |
| `--ink-2` | `#100E0C` | Bandas y pie |
| `--panel` | `#17130F` | Paneles y superficies |
| `--line` | `#2B2520` | Separadores finos |
| `--text` | `#FFF8F0` | Texto principal |
| `--muted` | `#C9BDB1` | Texto de apoyo |
| `--faint` | `#A09489` | Texto tenue (≥ 5.8:1 sobre cualquier superficie) |
| `--orange` | `#FF6B35` | Acento principal, tomado del tema Rynchan de la app |
| `--orange-hover` | `#FF8253` | Hover del botón primario |
| `--ember` | `#F7931E` | Secundario del tema Rynchan |
| `--amber` | `#FFB27A` | Enlaces de código, foco |
| `--blue` | `#4A9EFF` | Acento del confeti y de la app |
| `--green` | `#10B981` | Confeti y tipos de elemento |
| `--pink` | `#FF4A9E` | Confeti y tipos de elemento |
| `--on-orange` | `#1C0C05` | Texto sobre naranja (contraste 6.7:1; el blanco sobre naranja no llega a 3:1) |

## Tipografía

- **Sans del sistema** para títulos y texto: coincide con la app, no descarga fuentes y da carácter directo. Títulos en peso 800 con tracking cerrado (-0.03em); texto en 17 px con línea 1.65.
- **Monoespaciada del sistema** para código, metadatos, rótulos de tipo de elemento y números. Dos familias bien distintas, sin terceras.

## Espaciado, radios y profundidad

- Escala: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 72 · 112 px. Contenedor de 1160 px, margen de 20 px en celular.
- Radios: `3px` en marcas de confeti y acentos, `8px` en controles, `12px` en capturas y recortes, `16px` en el héroe, `999px` solo en botones.
- Profundidad: una sola luz, un halo naranja muy suave detrás de la captura principal; sombras amplias y oscuras en el marco y en el papel de `script.rpy`. Sin glassmorphism salvo el header al hacer scroll.

## Movimiento

- Una única entrada coreografiada en el héroe: el título sube 10 px y la captura se asienta 14 px; el resto de la página queda quieto.
- El movimiento responde a la acción: hover de botones (1–2 px, cambio de luz), apertura del visor y del menú móvil.
- `prefers-reduced-motion` desactiva animaciones, transiciones y desplazamiento suave.

## Detalles de firma

- **Confeti de cuatro colores** (naranja, azul, verde, rosa), tomado de la ilustración de Ryn-chan, como marcas de 5–6 px que señalan secciones y el estado "en desarrollo".
- **El papel de `script.rpy`** inclinado 1.1° sobre el borde inferior de la captura del héroe, con el código real que exporta la app.
- **La grilla de 15 elementos** ordena los tipos reales con un punto de color por categoría, sin tarjetas ni bordes completos: solo líneas superiores finas.
- **Ryn-chan** recortada en círculo con un anillo naranja, como cierre de la página antes del pie.

## Accesibilidad

- Foco visible en todos los controles con `outline: 3px solid var(--amber)` y offset de 3 px.
- Objetivos táctiles de 44 px como mínimo en enlaces y botones.
- Texto con contraste ≥ 4.5:1 sobre todas las superficies.
- Menú móvil con `aria-expanded`, cierre con `Esc` y foco devuelto al botón.
- Visor de capturas con `<dialog>`, flechas de teclado, cierre con `Esc` y foco devuelto al botón que lo abrió.
- Textos alternativos descriptivos en todas las capturas e ilustración.
