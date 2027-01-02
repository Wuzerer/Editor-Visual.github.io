# Landing pública de RynEditor

Sitio estático de una sola página para **RynEditor 1.4.1**, el editor visual de novelas visuales compatible con Ren'Py. No tiene build ni dependencias: es HTML, CSS y JavaScript planos, listos para GitHub Pages.

## Qué muestra

- **Héroe**: qué hace RynEditor (compatible con Ren'Py, con RynPlayer incluido), con una captura real del editor y un fragmento del `script.rpy` que exporta.
- **Qué hace**: funciones reales del editor y lo que produce al exportar: juego jugable con RynPlayer, proyecto Ren'Py 8.0+ válido, `script.rpy` suelto y respaldo `.ryn`.
- **Dos caminos, un mismo proyecto**: las dos salidas del mismo `.ryn` (RynPlayer en navegador o PWA, y proyecto Ren'Py válido), con una captura real de la pantalla de título de RynPlayer y la nota de compatibilidad parcial.
- **34 tipos de elemento**: el catálogo real de RynEditor 1.4.1; la grilla muestra 15 entradas representativas.
- **Capturas reales**: cinco capturas de la app tomadas sobre el build de RynEditor 1.2.6 con un proyecto de ejemplo. Se amplían en un visor con teclado (flechas y `Esc`). Queda pendiente recapturarlas sobre 1.4.1.
- **En desarrollo**: colaboración en tiempo real, funciones de IA y RynPlayer para escritorio, declarados como no disponibles y sin fechas prometidas.
- **Editor en vivo**: el botón principal abre el editor real en `editor/`. En esta rama `editor/` sigue siendo el build 1.2.6; se sincroniza con el build 1.4.1 al publicar.
- **Descarga**: enlace a itch.io y enlace a la comunidad de Discord.

Todo el contenido es el estado real del producto: no hay versiones, tamaños, fechas ni características inventadas.

## Enlaces reales

- Descarga: https://bitterstudio.itch.io/ryneditor
- Comunidad: https://discord.gg/en3BEv2H

No hay enlaces al repositorio de GitHub del editor (es privado) ni a releases públicas.

## Estructura

```
index.html              Página completa
editor/                 Build de RynEditor 1.2.6 (se sincroniza con 1.4.1 al publicar)
styles.css              Tokens y estilos (dirección en DISENO.md)
script.js               Menú móvil y visor de la galería
DISENO.md               Dirección artística y tokens
README.md               Este archivo
assets/
  favicon.ico           Icono de RynEditor
  logo-mark.webp        Marca de la app (recorte del logo real)
  ryn-chan.webp         Mascota de RynEditor, recortada en círculo
  capturas/
    editor-script.webp        Captura usada en el héroe
    linea-de-tiempo.webp      Galería
    bienvenida.webp           Galería
    personajes.webp           Galería
    vista-previa.webp         Galería
    variables-y-flags.webp    Galería
    rynplayer-titulo.webp     Pantalla de título de RynPlayer («Dos caminos»)
```

Las capturas del editor salen del build real de RynEditor 1.2.6 (`editor20212/build`) servido en local, con un proyecto de ejemplo cargado en el editor; quedan pendientes de recapturar sobre 1.4.1. La captura de RynPlayer (`rynplayer-titulo.webp`) salió de la pantalla de título real del build 1.4.0. El logo y Ryn-chan vienen de `editor20212/public/`.

## Ver en local

```bash
python3 -m http.server 8080
```

Abrir `http://localhost:8080/`.

## Verificación

- Pantalla real a 390×844 (celular) y 1920×1080 (escritorio) con el navegador: sin desborde horizontal, consola sin errores.
- Menú de celular usable (abre, cierra con `Esc` y devuelve el foco).
- Visor de capturas con teclado y foco devuelto al botón que lo abrió.
- Foco visible, contraste de texto ≥ 4.5:1 y objetivos táctiles de 44 px o más.
- `prefers-reduced-motion` desactiva animaciones y desplazamiento suave.
- Sin fuentes ni íconos por CDN: tipografía del sistema e íconos SVG en línea.

## Despliegue

Publicar la raíz del repositorio con GitHub Pages. El sitio no requiere pasos de compilación.
