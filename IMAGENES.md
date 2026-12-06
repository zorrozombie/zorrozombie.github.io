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

## Lo que el juego usa de verdad: 17 fondos (+1 opcional) + 7 CG + 44 sprites + 7 de interfaz + 6 de tarta = 81 imágenes (+ b18 y llamas 4–8 y u05 opcionales) 

### Fondos: 17 de 17

| Archivo | Escena donde sale |
|---|---|
| `bg/b01` | Prólogo: terraza Dragna (cartas, castigo del gobernador) |
| `bg/b02` | Prólogo: playa del Ojo (recuerdo), sueño de la abuela, barca e isla |
| `bg/b03` | Prólogo: casa de las torretas, Jovan, Rupert y firma del contrato |
| `bg/b04` | Noche 1: exterior de La Serpiente de Cristal |
| `bg/b05` | Noche 1: habitación revuelta (y elección 1) · Noche 2: vuelta a la posada · Noche 4: cuarto con el conde |
| `bg/b06` | Noche 2: Taberna de Cristal (y elección 2) |
| `bg/b07` | Noche 2: calle de gofres y tiovivo de rosas |
| `bg/b08` | Noche 2: tienda de cristal y balanza |
| `bg/b09` | Noche 3: carpa de Nigel (y elección 3) |
| `bg/b10` | Noche 3: patio de las carpas (carpa de los besos) |
| `bg/b11` | Noche 4: pasillos del castillo (el gobernador y el conde los alcanzan) |
| `bg/b12` | Noche 5: balcón de estrellas (y elección 5) |
| `bg/b13` | Noche 5: calle al amanecer (tras el salto de fe) |
| `bg/b14` | Final: sala de baile, **detrás de la tarta** |
| `bg/b15` | **Nuevo** · Prólogo: tienda de relojes abandonada con chimenea (isla de los Sueños; ropa seca, rosas y nota de Legend) |
| `bg/b16` | **Nuevo** · Noche 4: **interior** de la sombrerería (sombreros de colores, pajareras de cintas, botones de oro; aparece Legend) |
| `bg/b18` | **Opcional** · Noche 4: **exterior** de la sombrerería (cuando Scarlett y Julián llegan): edificio con forma de sombrero de copa, flores negras y lluvia de plata. Si no lo subes, se ve un degradado con el nombre; o usa `alias: { b18: "bg/b16" }` |
| `bg/b17` | **Nuevo** · Noche 5: túneles oscuros bajo el castillo (Scarlett sigue a Julián; aparece Legend) |

Si quieres generar menos: `b10` y `b13` se pueden sustituir con
`alias: { b10: "bg/b09", b13: "cg/cg06" }` en `config.js`.

### Ilustraciones CG: 7 de 7

| Archivo | Escena |
|---|---|
| `cg/cg01` | Prólogo: las cartas sin respuesta y el sobre dorado con las tres entradas |
| `cg/cg02` | Prólogo: Scarlett despierta en la barca, en el mar rosa, con Julián |
| `cg/cg03` | Noche 3: el humo de incienso de Nigel mientras Scarlett responde (tu CG de la visión de Nigel) |
| `cg/cg04` | Noche 4: el gobernador hiere a Julián (y elección 4) |
| `cg/cg05` | Noche 5: Tella en el borde del balcón (y elección 5) |
| `cg/cg06` | Noche 5: Scarlett le da su sangre a Tella al amanecer |
| `cg/cg07` | Final: reunión de todos, antes de la tarta |

### La tarta en capas: 6 imágenes (carpeta `assets/img/tarta/`, PNG transparente)

| Archivo | Qué es |
|---|---|
| `tarta/base` | Piso de abajo (recortado, sin fondo) |
| `tarta/arriba` | Piso de arriba (sin fondo) |
| `tarta/vela` | Una sola vela, vertical y sin llama (el juego la repite en todas) |
| `tarta/llama1` | Fuego, fotograma 1 (reposo) |
| `tarta/llama2` | Fuego, fotograma 2 (ligeramente distinto) |
| `tarta/llama3` | Fuego, fotograma 3 (ligeramente distinto) |
| `tarta/llama4` … `llama8` | **Opcional:** más fotogramas para un movimiento más fluido |

Las llamas deben tener la base (la mecha) centrada abajo. El título «¡Feliz cumpleaños, NOMBRE!» lo escribe el código arriba, así que **no lo incluyas en la imagen**. Colocación: ver el README (`?ir=cake&debug=1`).

### Sprites de personajes: 44 de 49

| Personaje | Archivos | Dónde |
|---|---|---|
| Scarlett (8) | `s01` neutral · `s02` asustada · `s03` decidida · `s04` llorando · `s05` sonrisa tímida · `s06` con nota · `s07` tendiendo la mano · `s08` mordiéndose el dedo | todo el juego |
| Tella (6) | `t01` traviesa · `t02` exclamando · `t03` abrazando · `t04` asustada · `t05` llorando · `t06` incorporándose | prólogo, noche 5 |
| Julián (7) | `j01` descarado · `j02` en guardia · `j03` herido · `j04` débil · `j05` preocupado · `j06` guiño · `j07` de reojo | prólogo, noches 1–5 |
| Legend (3) | `l01` sonrisa afilada · `l04` fría · `l06` inclinando la cabeza | noche 5, final |
| Dante (3) | `d01` reverencia · `d02` sonrisa torcida · `d04` mano tendida | noche 1 |
| Aiko (4) | `a01` enigmática · `a02` ofreciendo · `a03` azúcar · `a04` sujetando | noche 2 |
| Nigel (3) | `n01` sentado · `n02` señalando · `n03` intenso | noche 3 |
| Rupert (3) | `r01` saludo teatral · `r02` entregando contrato · `r03` empujando carrito | prólogo, final |
| Jovan (2) | `jo1` saludando · `jo2` señalando el camino | noche 1 |
| Gobernador (3) | `g01` amenazante · `g02` sonrisa fría · `g03` retrocediendo | prólogo, noches 4–5 |
| Conde d'Arcy (1) | `c01` impasible | noche 4 |
| Paloma (1) | `p01` recuerdo (sale translúcida) | prólogo |

**No se usan (5), puedes ignorarlos:** `l02` Legend de espaldas, `l03` Legend teatral,
`l05` Legend risa maliciosa, `d03` Dante serio, `c02` Conde negando.
La abuela y las voces sin cuerpo (dependienta, cerrojo, reloj) no llevan sprite: salen como texto.
(Tu pack decía 52 sprites, pero al sumar las poses de la lista salen 49.)

### Interfaz: 7 (+1 opcional)

| Archivo | Uso |
|---|---|
| `ui/u01` | **Opcional** · Fondo del cuaderno de pistas. Solo se usa si pones `fondoNotas: true` en `config.js` |
| `ui/u02` | **Opcional** · Fondo de la tarjeta de pista. Solo se usa con `fondoNotas: true` |
| `ui/petalo1` | Pétalo 1 (contador y pétalos que caen al final) |
| `ui/petalo2` | Pétalo 2 |
| `ui/petalo3` | Pétalo 3 |
| `ui/u06` | Fondo de la pantalla «El reloj de arena se ha agotado» |
| `ui/u05` | **Opcional:** marco del cuadro de diálogo. Solo se usa si pones `marcoDialogo: true`; por defecto el marco se dibuja con CSS, que se adapta mejor a cualquier pantalla |

### Fondos: ¿por qué 17?

Cada lugar distinto de la historia tiene ya su propio fondo, sin reutilizar uno en un sitio equivocado: terraza de Dragna (b01), playa y mar (b02), balcón de Rupert (b03), exterior de la Serpiente (b04), habitación (b05), taberna (b06), calle de gofres/tiovivo (b07), tienda de cristal (b08), carpa de Nigel (b09), patio de carpas (b10), pasillos del castillo (b11), balcón de estrellas (b12), calle al amanecer (b13), sala de baile (b14), **tienda de relojes (b15)**, **sombrerería (b16)** y **túneles (b17)**.

Si todavía no tienes b15, b16 o b17, el juego usa un degradado con el nombre del archivo y sigue funcionando; o puedes reutilizar otro fondo con `alias`, por ejemplo `alias: { b15: "bg/b02", b16: "bg/b08", b17: "bg/b11" }`.

### No hacen falta

- Las **12 hojas de referencia** de personajes: solo servían para generar los sprites.
- 5 sprites sobrantes y, salvo que lo actives, `U05`.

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
