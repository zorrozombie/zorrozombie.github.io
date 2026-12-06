# Caraval: Cinco Noches

Novela gráfica interactiva (visual novel) para felicitar un cumpleaños. Sigue una historia basada en *Caraval* (Stephanie Garber): un prólogo y cinco noches, con una decisión por noche. Solo una opción es la que haría Scarlett. Si se llega al final, hay una tarta con velas que se apagan al soplar.

Es una web estática (HTML + CSS + JavaScript sin dependencias ni compilación) pensada para **GitHub Pages**.

> Proyecto de fans, sin ánimo de lucro y sin relación con la autora ni con su editorial. Basado en *Caraval* de Stephanie Garber. Los diálogos y las elecciones salen del guion proporcionado por el autor del proyecto.

---

## 1. Contenido de la carpeta

```
index.html      Estructura de la página (capas, HUD, modales, pantallas)
style.css       Estilos, paletas por noche y diseño responsive
config.js       TODA la personalización (nombre, firma, mensaje, imágenes, tarta)
story.js        El guion: nodos, elecciones, pistas, noches y lista de imágenes
game.js         El motor del juego
README.md       Este archivo
IMAGENES.md     Lista exacta de imágenes y cómo nombrarlas
assets/img/
  bg/           Fondos        b01 … b18 (b18 opcional)
  cg/           Ilustraciones cg01 … cg07
  tarta/        base, arriba, vela, llama1 … llama3
  char/         Sprites       s01, t02, j03, …
  ui/           Interfaz      u01, u02, u05, u06, petalo1 … petalo3
```

## 2. Publicarlo en GitHub Pages

1. Crea un repositorio **público** llamado exactamente `zorrozombie.github.io`.
2. Sube todo el contenido de esta carpeta a la **raíz** del repositorio (que `index.html` quede en la raíz).
3. *Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)`*.
4. Espera 1–2 minutos y abre `https://zorrozombie.github.io`.

Para probarlo en local, desde la carpeta: `python3 -m http.server 8000` y abre `http://localhost:8000`. (No lo abras con doble clic en el archivo: el navegador bloquea parte de las funciones.)

## 3. Cómo se juega

- **Avanzar:** clic, toque en pantalla, Espacio o Intro. El primer toque completa el texto; el siguiente pasa al siguiente diálogo.
- **Prólogo:** se firma el contrato. El nombre sale precargado como **Estela** y se puede cambiar.
- **Cada noche** termina con una elección de tres opciones. Solo una es la que haría Scarlett.
- **Pétalos:** hay 3 para toda la partida. Cada fallo gasta uno y muestra una frase moral con la opción de reintentar.
- **Reloj de arena:** al quedarse sin pétalos, la noche vuelve a empezar con 3 pétalos nuevos.
- **Saltar escena:** al repetir una noche aparece el botón para saltar lo ya visto.
- **Cuaderno de pistas (📖):** cada noche acertada da una pista que se guarda ahí (5 en total).
- **Aa:** alterna el texto grande.
- **Guardado automático** en el navegador (`localStorage`, clave `caraval-cinco-noches-save`). En el título aparece «Continuar». «Volver a jugar» lo reinicia.
- **Final:** tarta con velas, mensaje, firma, escena post-créditos con una carta de Tella y pétalos de rosa cayendo.

## 4. La tarta final (en capas)

La tarta se compone de **piezas independientes**, cada una con su imagen en `assets/img/tarta/` (PNG con transparencia):

| Archivo | Qué es |
|---|---|
| `tarta/base` | El piso de abajo |
| `tarta/arriba` | El piso de arriba |
| `tarta/vela` | UNA vela; se repite para todas (por defecto 3, todas del mismo tamaño; se cambia con `tarta.velas.cantidad`) |
| `tarta/llama1`, `llama2`, `llama3` | Fotogramas del fuego (mínimo 3; admite hasta `llama8`) |

- **Fuego interactivo:** al acercar el ratón (o pasar el dedo) a una llama, esta se inclina y **cambia de fotograma sin parar** (llama1 → llama3 → llama2…), simulando el movimiento. En reposo parpadea despacio. Al pulsar **Soplar** se doblan, se apagan una a una y sale humo. Cada vela es independiente.
- **El texto «¡Feliz cumpleaños, NOMBRE!»** se escribe por código **arriba y fuera de la tarta** (si no cabe en una línea, se parte en dos).
- **Si falta una imagen** se dibuja una silueta con el nombre del archivo (y una lista de lo que falta). Cuando subes el archivo, la silueta desaparece sola.
- **Adaptable:** todo se mide en porcentajes y se reescala a cada pantalla (móvil vertical y horizontal, ordenador). La tarta nunca se tapa con el título ni con el botón.

### 4.1 Ajustar la colocación
Abre `https://zorrozombie.github.io/?ir=cake&debug=1`: se dibujan las cajas de cada pieza (base, arriba, velas y llamas). Ajusta en `config.js`:

```js
tarta: {
  arriba: { ancho: 70, solape: 12 },  // ancho del piso de arriba (% de la base) y cuánto se hunde en ella (% del alto de la base)
  velas:  { cantidad: 3, x1: 30, x2: 70, y: 24, curva: 3, alto: 22 },
  llama:  { alto: 60, baja: 14 },     // alto respecto a la vela (%) y cuánto se hunde en la mecha (%)
  titulo: { color: "#f7d98a" }
}
```
El juego **recorta solo los márgenes transparentes** de cada PNG, así que las piezas encajan aunque tengan aire alrededor. No dibujes sombras sueltas en `vela` ni `arriba`: si las llevan, se verán como una mancha oscura. Las proporciones salen del tamaño real de cada imagen, así que puedes usar el tamaño que quieras.

### 4.2 Pétalos
`ui/petalo1`, `ui/petalo2`, `ui/petalo3` son tres pétalos distintos. Se usan en el **contador** (el pétalo gastado se ve apagado y en gris) y son los mismos que **caen al final** del juego. Si faltan, se ve una silueta rosa con el nombre del archivo.

### 4.3 Guardar la tarta como imagen
El botón «Guardar la tarta como imagen» genera un PNG (`tarta-NOMBRE.png`) con el título, la tarta y las velas encendidas. Las imágenes deben estar en el **mismo dominio** (o en un servidor con CORS); si no, el navegador bloquea la exportación y se avisa.

## 5. Referencia de `config.js`

| Opción | Qué hace |
|---|---|
| `nombre` | Nombre por defecto («Estela»). También `?nombre=Otro` en la URL |
| `creadoPor` | Se muestra al final como «Juego creado por Juan Cruz» |
| `dedicatoria` | Sale en la pantalla de inicio: «Este juego está dedicado a Estela ♥». Vacío = oculto |
| `fondoFoco` | Qué punto de cada fondo debe verse en pantallas estrechas (por defecto el centro). Ej.: `{ b05: "35% 50%" }` |
| `mensajeFinal` | Lista de párrafos del mensaje final |
| `edad` | Número de velas (1–12) si `tarta.velas.cantidad` es 0 |
| `petalos` | Pétalos de toda la partida (3) |
| `imageBase` | Carpeta o URL base de las imágenes (`assets/img/`) |
| `bgExt` / `charExt` | Extensiones que se prueban, en orden |
| `alias` | Sustituye una imagen por otra: `{ b13: "cg/cg06" }` |
| `placeholders` | Etiquetas «falta imagen: …». Ponlo en `false` al terminar |
| `marcoDialogo` | Usa `ui/u05` como marco del diálogo |
| `velocidad` | ms por letra del texto (menos = más rápido) |
| `musica` | Ruta a un `.mp3` opcional (botón ♪) |
| `tarta.*` | Ver sección 4 |

## 6. El guion (`story.js`)

La historia sigue el guion «Caraval: Cinco Noches» (prólogo en tres partes, cinco noches con una elección cada una y el final de la tarta). Está en `window.STORY`, un objeto de unos 290 **nodos** enlazados por `next`. Cada nodo es una línea de diálogo o narración (`who: null` = narradora). Pistas: se entrega una por noche (pista 1 al acabar la noche 1, etc.) y se guardan en el cuaderno; sus textos están en `window.CLUES`.

```js
p1: { bg: "b01", left: "s01", speaker: "Scarlett", text: "…", next: "p2" }
```

Propiedades de una escena: `bg`, `cg` (ilustración a pantalla completa), `left`/`right` (sprites), `speaker`, `text`, `night` (1–5), `pal` (paleta de color), `start:true` (muestra título de capítulo), `clue` (da una pista), `flash` (destello), `sfx` (texto de efecto de sonido), `next`.

Tipos especiales:
- **Entrada de nombre:** `input: true` (nodo `nombre`).
- **Elección** (`c1`…`c5`): tres opciones con `correct: true` en una sola; las otras llevan a un nodo de fallo.
- **Fallo** (`f…`): `fail: true`, `moral` (frase) y `retry` (nodo al que vuelve).
- **Tarta:** `{ type: "cake", hint: [...], after: "fin6" }`.
- **Fin:** `{ type: "end" }`.

Otras tablas: `ASSETS` (qué imagen corresponde a cada código), `NIGHTS` (nombre y paleta de cada noche) y `CLUES` (las 5 pistas).

Comprobar integridad tras editar: cada `next` debe existir, cada elección tener 3 opciones y una correcta, y todos los nodos ser alcanzables.

## 7. Atajos por URL (para probar)
- `?nombre=Ana` — nombre por defecto.
- `?ir=nombre` — saltar a un nodo (`c1`…`c5` elecciones, `cake` tarta, `end` final, etc.).
- `?debug=1` — cajas de cada pieza de la tarta (con `?ir=cake`).

## 8. Imágenes
Lista completa y nombres exactos en **IMAGENES.md**: 17 fondos, 7 CG, 44 sprites, 3 pétalos + 3 de interfaz y 6 piezas de tarta (base, arriba, vela, 3 llamas). Las minúsculas importan en GitHub Pages. Si falta una imagen, el juego usa degradados o siluetas con una etiqueta y sigue funcionando. Si no puedes subir imágenes a GitHub, mira las alternativas al final de IMAGENES.md (`imageBase`).

## 9. Diseño adaptable (iPhone 16 y otros)
- Probado con viewports de 393×852 (vertical) y 852×393 (horizontal) y escritorio.
- Altura con `100dvh` y ajuste a `visualViewport`, de modo que el teclado al escribir el nombre no tapa el campo.
- Márgenes de zona segura (`env(safe-area-inset-*)`) para notch e isla dinámica.
- En vertical, las ilustraciones se muestran enteras (`contain`) y la tarta se reescala para caber entre el título y el botón.
- Pantallas táctiles: botones de al menos 44 px; sin zoom por doble toque; sin rebote de scroll.
- Horizontal bajo: diálogo compacto y elecciones en dos columnas.
- Consejo: en Safari, *Compartir → Añadir a pantalla de inicio* abre el juego a pantalla completa.

### Personajes y fondos (cómo se muestran)
- **Sin «monigote» si existe la imagen:** el sprite no aparece hasta que está cargado. Solo si la imagen no existe se dibuja la silueta de relleno. Además, el juego precarga en segundo plano todas las imágenes, en el orden de la historia.
- **Fondo difuminado:** cuando hay personajes en pantalla el fondo se desenfoca y oscurece un poco para que ellos destaquen (se ajusta en `style.css`: `--bgblur`, `--bgdim`).
- **Quién habla:** su sprite se agranda, pasa delante y tiene un halo dorado; el otro se atenúa y se hace más pequeño; el nombre del cuadro de diálogo se ilumina. En la narración no se resalta a nadie. El juego reconoce al hablante por el nombre (`who`) comparándolo con el nombre del personaje del sprite.
- **Tamaño proporcional:** la altura de los personajes es un porcentaje de la pantalla, así que no se encogen al estrechar la ventana: se recortan por los lados. Un solo personaje se centra; dos, uno a cada lado.

## 10. Accesibilidad
Texto grande (Aa), contraste alto en el diálogo, botones grandes, los efectos de sonido aparecen también como texto y el juego se maneja solo con teclado.

## 11. Problemas habituales
- **No aparece una imagen:** revisa que el nombre esté en minúsculas y en la carpeta correcta.
- **Cambios que no se ven:** actualiza sin caché (Ctrl/Cmd + Shift + R) y espera un par de minutos tras subir.
- **La web da 404:** el repositorio debe llamarse exactamente `zorrozombie.github.io` y Pages debe estar activado.
- **No se guarda la tarta:** las imágenes están en otro dominio sin CORS.
- **No hay sonido:** el navegador exige un toque previo; el soplido suena tras pulsar el botón.
- **Reiniciar el progreso:** «Volver a jugar», o borra los datos del sitio en el navegador.

## 12. Créditos
Idea, guion y creación: **Juan Cruz**. Basado en *Caraval*, de Stephanie Garber.
