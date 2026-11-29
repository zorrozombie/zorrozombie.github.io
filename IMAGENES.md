# Imágenes de la web

Todas las imágenes van en la carpeta `assets/img/` (créala en tu repositorio).
Mientras falte alguna, la web funciona igual: usa un degradado de color y una silueta
con una etiqueta «falta imagen: …» para que sepas qué archivo es.
Cuando las tengas todas, pon `placeholders: false` en `config.js`.

> Importante: GitHub Pages distingue mayúsculas y minúsculas. Usa **minúsculas**,
> sin espacios ni tildes, exactamente con estos nombres.

## Fondos (16:9, 1920×1080, `.webp` o `.jpg`, idealmente < 400 KB cada uno)

| Archivo | Escena |
|---|---|
| `bg_titulo.webp` | Pantalla de título (la isla de Caraval de noche, con farolillos) |
| `bg_habitacion.webp` | Habitación de noche, ventana con tormenta |
| `bg_carta.webp` | Sobre negro con sello rojo / carta de invitación |
| `bg_barco.webp` | Bote sobre agua negra rumbo a la isla |
| `bg_puerta.webp` | Muelle y portón de hierro con rostro pintado |
| `bg_mercado.webp` | Mercado mágico con puestos y farolillos |
| `bg_baile.webp` | Salón de baile de máscaras |
| `bg_espejos.webp` | Pasillo de espejos |
| `bg_torre.webp` | Lo alto de la torre con tres puertas |
| `bg_salon-tarta.webp` | Salón final, cálido y festivo (detrás de la tarta) |

## Personajes (PNG con fondo transparente, ~900×1400, cuerpo entero o medio cuerpo)

| Archivo | Personaje |
|---|---|
| `char_julian.png` | Julian |
| `char_legend.png` | Legend |
| `char_tella.png` | Tella |
| `char_scarlett.png` | Scarlett |
| `char_guardian.png` | El Guardián del portón |
| `char_vendedora.png` | La Vendedora del mercado |

Los personajes se colocan a izquierda o derecha, cortados por el cuadro de diálogo,
así que importa más la parte de arriba (cara y torso).

Si quieres usar otras extensiones, se prueban en este orden:
fondos `webp → jpg → png`, personajes `png → webp`.

---

## Si no puedes subir las imágenes a GitHub

Opciones, de la más sencilla a la más rara:

1. **Subirlas desde la web de GitHub.** En tu repo: *Add file → Upload files* y arrastra
   la carpeta. Límite: 25 MB por archivo en el navegador y 100 MB por archivo con git.
   Casi seguro que te basta si las pasas a WebP.
2. **Comprimirlas.** Si son demasiado grandes, conviértelas a WebP en
   <https://squoosh.app> (calidad 70–80). Un fondo de 1920×1080 queda en 150–400 KB.
3. **Alojarlas fuera y enlazarlas.** Sube las imágenes a otro sitio que las sirva
   públicamente (Cloudinary, Cloudflare Pages/R2, Netlify, otro repo de GitHub con Pages…)
   y cambia en `config.js`:
   ```js
   imageBase: "https://tu-sitio.com/caraval/",
   ```
   Los nombres de archivo siguen siendo los mismos. Evita servicios que bloquean el
   enlace directo (por ejemplo, la mayoría de álbumes tipo Imgur o Google Fotos).
4. **Un segundo repositorio solo para imágenes.** Crea `zorrozombie/caraval-img`,
   actívale GitHub Pages y usa
   `imageBase: "https://zorrozombie.github.io/caraval-img/"`.
5. **Incrustarlas en el código (base64).** Solo para imágenes pequeñas (< 100 KB):
   se convierten en texto y van dentro de un `.js`. Es incómodo y pesa un 33 % más,
   así que déjalo como último recurso.
6. **Sin imágenes.** La web ya funciona solo con los degradados y las siluetas.
   Puedes dejarla así, o mejorar los degradados editando `bgc` en `story.js`.
