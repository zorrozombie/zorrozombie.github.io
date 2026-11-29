# Imágenes de Caraval: Cinco Noches

El juego busca cada imagen **por nombre** dentro de `assets/img/`. Si falta alguna, no se rompe:
usa un degradado o una silueta con una etiqueta «falta imagen: …» para que sepas cuál es.
Cuando estén todas, pon `placeholders: false` en `config.js`.

> GitHub Pages distingue mayúsculas y minúsculas. **Todo en minúsculas**, sin espacios.

## Regla de renombrado (tus códigos → archivo)

| Tu código | Archivo | Formato |
|---|---|---|
| `B01` … `B14` | `assets/img/bg/b01.webp` … `b14.webp` | WebP/JPG/PNG, 16:9 |
| `CG01` … `CG07` | `assets/img/cg/cg01.webp` … `cg07.webp` | WebP/JPG/PNG, 16:9 |
| `S01`, `T02`, `J03`, `JO1`… | `assets/img/char/s01.png`, `t02.png`, `j03.png`, `jo1.png`… | PNG transparente (o WebP) |
| `U01` … `U06` | `assets/img/ui/u01.png` … | PNG transparente (o WebP) |

Extensiones que se prueban solas: fondos y CG `webp → jpg → png`; sprites e interfaz `png → webp`.

---

## Lo que el juego usa de verdad: 70 imágenes (71 con el marco opcional)

### Fondos: 14 de 14

| Archivo | Escena donde sale |
|---|---|
| `bg/b01` | Prólogo: terraza Dragna |
| `bg/b02` | Prólogo: la barca (Julián: «Cálmate, Crimson») |
| `bg/b03` | Prólogo: balcón de Rupert y firma del contrato |
| `bg/b04` | Noche 1: exterior de La Serpiente de Cristal |
| `bg/b05` | Noche 1: habitación revuelta (y elección 1) |
| `bg/b06` | Noche 2: Taberna de Cristal (y elección 2) |
| `bg/b07` | Noche 2: calle de gofres y tiovivo de rosas |
| `bg/b08` | Noche 2: tienda de cristal de tres pisos |
| `bg/b09` | Noche 3: carpa de Nigel (y elección 3) |
| `bg/b10` | Noche 3: carpa de los besos (entrada y fallos) |
| `bg/b11` | Noche 4: pasillos del Castillo Maldito |
| `bg/b12` | Noche 5: balcón de estrellas |
| `bg/b13` | Noche 5: calle al amanecer (tras el salto de fe) |
| `bg/b14` | Final: sala de baile, **detrás de la tarta** |

Si quieres generar menos: `b10` y `b13` se pueden sustituir con
`alias: { b10: "bg/b09", b13: "cg/cg06" }` en `config.js`.

### Ilustraciones CG: 7 de 8

| Archivo | Escena |
|---|---|
| `cg/cg01` | Prólogo: «Durante siete años, Scarlett escribió cartas…» |
| `cg/cg02` | Prólogo: cruzan el agua con Julián |
| `cg/cg03` | Noche 3: visión de Nigel |
| `cg/cg04` | Noche 4: Julián herido (y elección 4) |
| `cg/cg05` | Noche 5: Tella en el borde (y elección 5) |
| `cg/cg06` | Noche 5: la sangre al amanecer |
| `cg/cg07` | Final: reunión de todos (antes y después de la tarta) |

**No hace falta `CG08` (la tarta):** la tarta del final se dibuja por código, con velas
interactivas, el nombre del jugador y la imagen descargable. No se usa ninguna imagen.

### Sprites de personajes: 44 de 49

| Personaje | Archivos | Dónde |
|---|---|---|
| Scarlett (8) | `s01` neutral · `s02` asustada · `s03` decidida · `s04` llorando · `s05` sonrisa tímida · `s06` con nota · `s07` tendiendo la mano · `s08` mordiéndose el dedo | todo el juego |
| Tella (6) | `t01` traviesa · `t02` exclamando · `t03` abrazando · `t04` asustada · `t05` llorando · `t06` incorporándose | prólogo, noche 5 |
| Julián (6) | `j01` descarado · `j02` en guardia · `j03` herido · `j04` débil · `j06` guiño · `j07` de reojo | noches 1–4 |
| Legend (4) | `l01` sonrisa afilada · `l02` de espaldas · `l04` fría · `l06` inclinando la cabeza | prólogo, noche 5 |
| Dante (3) | `d01` reverencia · `d02` sonrisa torcida · `d04` mano tendida | noche 1 |
| Aiko (4) | `a01` enigmática · `a02` ofreciendo · `a03` azúcar · `a04` sujetando | noche 2 |
| Nigel (3) | `n01` sentado · `n02` señalando · `n03` intenso | noche 3 |
| Rupert (3) | `r01` saludo teatral · `r02` entregando contrato · `r03` empujando carrito | prólogo, final |
| Jovan (2) | `jo1` saludando · `jo2` señalando el camino | noche 1 |
| Gobernador (3) | `g01` amenazante · `g02` sonrisa fría · `g03` retrocediendo | prólogo, noches 4–5 |
| Conde d'Arcy (1) | `c01` impasible | noche 4 |
| Paloma (1) | `p01` recuerdo (sale translúcida) | prólogo |

**No se usan (5), puedes ignorarlos:** `j05` Julián preocupado, `l03` Legend teatral,
`l05` Legend risa maliciosa, `d03` Dante serio, `c02` Conde negando.
(Tu pack decía 52 sprites, pero al sumar las poses de la lista salen 49.)

### Interfaz: 5 de 6 (+1 opcional)

| Archivo | Uso |
|---|---|
| `ui/u01` | Fondo del cuaderno de pistas (botón 📖) |
| `ui/u02` | Fondo de la tarjeta de pista que aparece al conseguirla |
| `ui/u03` | Pétalo lleno (contador de pétalos) |
| `ui/u04` | Pétalo vacío |
| `ui/u06` | Fondo de la pantalla «El reloj de arena se ha agotado» |
| `ui/u05` | **Opcional:** marco del cuadro de diálogo. Solo se usa si pones `marcoDialogo: true`; por defecto el marco se dibuja con CSS, que se adapta mejor a cualquier pantalla |

### No hacen falta

- Las **12 hojas de referencia** de personajes: solo servían para generar los sprites.
- `CG08` (tarta), 5 sprites sobrantes y, salvo que lo actives, `U05`.

---

## Si no puedes subir las imágenes a GitHub

1. **Desde la web de GitHub:** *Add file → Upload files*. Arrastra la carpeta `assets`
   (se mantienen las subcarpetas `bg`, `cg`, `char`, `ui`). Límite: 25 MB por archivo.
2. **Comprimir:** convierte los fondos y CG a WebP en <https://squoosh.app> (calidad 70–80).
   Un 1536×1024 queda en 150–400 KB. Sprites PNG: bien con TinyPNG u optimizando a WebP.
3. **Alojarlas fuera:** sube la misma estructura (`bg/`, `cg/`, `char/`, `ui/`) a otro sitio
   (Cloudinary, Cloudflare Pages, Netlify…) y en `config.js` pon
   `imageBase: "https://tu-sitio.com/caraval/"`. Evita enlaces de Imgur o Google Fotos.
4. **Repositorio aparte solo para imágenes** con GitHub Pages:
   `imageBase: "https://zorrozombie.github.io/caraval-img/"`.
5. **Sin imágenes:** el juego sigue funcionando con degradados y siluetas.
