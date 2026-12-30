# Landing pública de RynEditor

Sitio estático de una sola página para **RynEditor 1.1.0**, el editor visual de novelas visuales para Ren'Py. No tiene build ni dependencias: es HTML, CSS y JavaScript planos, listos para GitHub Pages.

## Qué muestra

- **Héroe**: qué hace RynEditor, con una captura real del editor y un fragmento del `script.rpy` que exporta.
- **Qué hace**: funciones reales del editor (script visual, línea de tiempo, mapa de decisiones, variables y flags, personajes, vista previa, plantillas y guías, gestión de archivos) y lo que produce al exportar (`script.rpy`, proyecto completo de Ren'Py y respaldo `.ryn`).
- **15 tipos de elemento**: todos los tipos que trae la versión 1.1.0.
- **Capturas reales**: cinco capturas de la app tomadas sobre el build de RynEditor 1.1.0 con un proyecto de ejemplo. Se amplían en un visor con teclado (flechas y `Esc`).
- **En desarrollo**: colaboración en tiempo real y funciones de IA, declaradas como no disponibles y sin fechas prometidas.
- **Editor en vivo**: el botón principal abre el editor real en `editor/` (build de RynEditor 1.1.0 servido desde este mismo sitio, sin instalar nada).
- **Descarga**: enlace a itch.io y enlace a la comunidad de Discord.

Todo el contenido es el estado real del producto: no hay versiones, tamaños, fechas ni características inventadas.

## Enlaces reales

- Descarga: https://bitterstudio.itch.io/ryneditor
- Comunidad: https://discord.gg/en3BEv2H

No hay enlaces al repositorio de GitHub del editor (es privado) ni a releases públicas.

## Estructura

```
index.html              Página completa
editor/                 Build de RynEditor 1.1.0 (el editor funcionando en el navegador)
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
```

Las capturas salen del build real de RynEditor 1.1.0 (`editor20212/build`) servido en local, con un proyecto de ejemplo cargado en el editor. El logo y Ryn-chan vienen de `editor20212/public/`.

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
