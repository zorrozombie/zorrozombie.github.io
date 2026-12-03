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
  bg/           Fondos        b01 … b14
  cg/           Ilustraciones cg01 … cg08 (+ cg08_off)
  char/         Sprites       s01, t02, j03, …
  ui/           Interfaz      u01 … u06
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

## 4. La tarta final

### 4.1 Dos modos (automático)
| Modo | Cuándo | Qué hace |
|---|---|---|
| **Imagen** | Existe `assets/img/cg/cg08.(webp/jpg/png)` | Muestra tu ilustración, escribe «¡Feliz cumpleaños, NOMBRE!» encima y, al pulsar **Soplar**, hace un fundido a `cg08_off` (velas apagadas). Añade brillo parpadeante y humo si defines `tarta.velas`. |
| **Código** | No existe `cg08` | Dibuja una tarta en canvas con llamas que se mueven al pasar el ratón sobre ellas (física de muelle), humo y sonido de soplido. Soplar las apaga. |

Con `tarta.modo` puedes forzar `"imagen"` o `"codigo"`.

### 4.2 Colocar el nombre y las velas sobre tu imagen
Abre `https://zorrozombie.github.io/?ir=cake&debug=1`. Se dibuja una rejilla con el 10 % de separación. Mira en qué porcentaje (0–100) cae el sitio del nombre y cada mecha, y ajusta en `config.js`:

```js
tarta: {
  modo: "auto",
  nombre: { mostrar: true, x: 50, y: 56, ancho: 34, rotacion: 0, color: "#f7d98a" },
  velas: [ { x: 41, y: 38 }, { x: 46, y: 36 }, { x: 50, y: 35 }, { x: 54, y: 36 }, { x: 59, y: 38 } ],
  zoomMovil: 1.9,   // zoom en móvil vertical (1 = imagen entera)
  foco: 50          // punto horizontal que queda centrado en móvil
}
```

### 4.3 ¿Se pueden animar las llamas al pasar el ratón cambiando solo imágenes?
**Sí, es posible**, pero no con `cg08` tal como está, porque ahí las llamas ya están pintadas dentro de la tarta. Haría falta:
1. Una imagen de la tarta **sin llamas** (solo con las mechas).
2. Dos o tres imágenes PNG transparentes de una llama (por ejemplo `llama1`, `llama2`, `llama3`) con ligeras variaciones.
3. Colocar una llama sobre cada mecha (coordenadas en %, como en `tarta.velas`) y, al hacer hover (o con un temporizador), alternar `llama1 → llama2 → llama3` cada ~100 ms. Al pulsar Soplar, se ocultan las llamas.

No está implementado: la versión actual usa la imagen completa y, opcionalmente, un brillo y humo por código. Se puede añadir más adelante.

### 4.4 Guardar la tarta como imagen
El botón «Guardar la tarta como imagen» genera un PNG (`tarta-NOMBRE.png`). Con imágenes, estas deben estar en el **mismo dominio** (o en un servidor con CORS activado); si no, el navegador bloquea la exportación y se avisa con un mensaje.

## 5. Referencia de `config.js`

| Opción | Qué hace |
|---|---|
| `nombre` | Nombre por defecto («Estela»). También `?nombre=Otro` en la URL |
| `creadoPor` | Se muestra al final como «Juego creado por Juan Cruz» |
| `dedicatoria` | Sale en la pantalla de inicio: «Este juego está dedicado a Estela ♥». Vacío = oculto |
| `fondoFoco` | Qué punto de cada fondo debe verse en pantallas estrechas (por defecto el centro). Ej.: `{ b05: "35% 50%" }` |
| `mensajeFinal` | Lista de párrafos del mensaje final |
| `edad` | Número de velas de la tarta por código (1–12) |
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
- `?debug=1` — rejilla sobre la tarta (con `?ir=cake`).

## 8. Imágenes
Lista completa y nombres exactos en **IMAGENES.md**: 14 fondos, 8 CG (+`cg08_off`), 44 sprites y 5 de interfaz. Las minúsculas importan en GitHub Pages. Si falta una imagen, el juego usa degradados o siluetas con una etiqueta y sigue funcionando. Si no puedes subir imágenes a GitHub, mira las alternativas al final de IMAGENES.md (`imageBase`).

## 9. Diseño adaptable (iPhone 16 y otros)
- Probado con viewports de 393×852 (vertical) y 852×393 (horizontal) y escritorio.
- Altura con `100dvh` y ajuste a `visualViewport`, de modo que el teclado al escribir el nombre no tapa el campo.
- Márgenes de zona segura (`env(safe-area-inset-*)`) para notch e isla dinámica.
- En vertical, las ilustraciones se muestran enteras (`contain`) y la tarta se amplía (`zoomMovil`).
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
