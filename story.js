/* ============================================================
   CARAVAL: CINCO NOCHES — historia, pistas y mapa de imágenes
   {n} = nombre que escribe el jugador.

   Tipos de nodo:
     normal   { who, text, next }
     elección { text, choices:[{t,next}] }       (3 opciones, 1 correcta)
     fallo    { fail:true, text, moral, retry }  (cuesta 1 pétalo)
     nombre   { input:true, next }               (pide el nombre)
     tarta    { type:"cake", hint:[..], after }
     fin      { type:"end" }
   Propiedades de escena (se conservan hasta que cambian):
     bg, cg, left, right, night, pal, start, clue, flash, sfx

   IMÁGENES (se buscan en assets/img/ ):
     fondos     bg/b01 … b14         (.webp/.jpg/.png)
     CG         cg/cg01 … cg07       (.webp/.jpg/.png)
     sprites    char/s01, t02, j03…  (.png/.webp)
     interfaz   ui/u01 … u06         (.png/.webp)
   ============================================================ */

window.ASSETS = {
  bg: {
    b01: "Terraza Dragna", b02: "Mar y barca", b03: "Balcón de Rupert",
    b04: "La Serpiente de Cristal (exterior)", b05: "Habitación revuelta",
    b06: "Taberna de Cristal", b07: "Calle de gofres y tiovivo de rosas",
    b08: "Tienda de cristal de tres pisos", b09: "Carpa de Nigel",
    b10: "Carpa de los besos (exterior)", b11: "Pasillos del Castillo Maldito",
    b12: "Balcón de estrellas", b13: "Calle al amanecer", b14: "Sala de baile"
  },
  bgc: {
    b01: ["#2a1a3a", "#6b4a7a"], b02: ["#10315a", "#d46a9a"], b03: ["#3a0d1a", "#8a2a3a"],
    b04: ["#0d2a4a", "#6f8fb8"], b05: ["#2a1020", "#7a2d4a"], b06: ["#3a2410", "#c98a3a"],
    b07: ["#3a1030", "#d06a7a"], b08: ["#2a2a4a", "#c9a6d6"], b09: ["#1a0a2a", "#4a2060"],
    b10: ["#0a3a2a", "#2a8a6a"], b11: ["#2a0508", "#7a1018"], b12: ["#050a2a", "#1a2a7a"],
    b13: ["#5a2a3a", "#f2c46d"], b14: ["#2a1020", "#7a2d4a"]
  },
  cg: {
    cg01: "La invitación", cg02: "En la barca", cg03: "Visión de Nigel",
    cg04: "Julián herido", cg05: "Tella en el borde", cg06: "La sangre", cg07: "Reunión"
  },
  ui: {
    u01: "Cuaderno de pistas", u02: "Tarjeta de pista", u03: "Pétalo lleno",
    u04: "Pétalo vacío", u05: "Marco de diálogo", u06: "Pantalla de fracaso"
  },
  poses: {
    s01: ["Scarlett", "Neutral"], s02: ["Scarlett", "Asustada"], s03: ["Scarlett", "Decidida"],
    s04: ["Scarlett", "Llorando"], s05: ["Scarlett", "Sonrisa tímida"], s06: ["Scarlett", "Con nota"],
    s07: ["Scarlett", "Tendiendo la mano"], s08: ["Scarlett", "Mordiéndose el dedo"],
    t01: ["Tella", "Traviesa"], t02: ["Tella", "Exclamando"], t03: ["Tella", "Abrazando"],
    t04: ["Tella", "Asustada"], t05: ["Tella", "Llorando"], t06: ["Tella", "Incorporándose"],
    j01: ["Julián", "Descarado"], j02: ["Julián", "En guardia"], j03: ["Julián", "Herido"],
    j04: ["Julián", "Débil"], j05: ["Julián", "Preocupado"], j06: ["Julián", "Guiño"], j07: ["Julián", "De reojo"],
    l01: ["Legend", "Sonrisa afilada"], l02: ["Legend", "De espaldas"], l03: ["Legend", "Teatral"],
    l04: ["Legend", "Fría"], l05: ["Legend", "Risa maliciosa"], l06: ["Legend", "Inclinando la cabeza"],
    d01: ["Dante", "Reverencia"], d02: ["Dante", "Sonrisa torcida"], d03: ["Dante", "Serio"], d04: ["Dante", "Mano tendida"],
    a01: ["Aiko", "Enigmática"], a02: ["Aiko", "Ofreciendo"], a03: ["Aiko", "Azúcar"], a04: ["Aiko", "Sujetando"],
    n01: ["Nigel", "Sentado"], n02: ["Nigel", "Señalando"], n03: ["Nigel", "Intenso"],
    r01: ["Rupert", "Saludo teatral"], r02: ["Rupert", "Entregando contrato"], r03: ["Rupert", "Empujando carrito"],
    jo1: ["Jovan", "Saludando"], jo2: ["Jovan", "Señalando el camino"],
    g01: ["Gobernador", "Amenazante"], g02: ["Gobernador", "Sonrisa fría"], g03: ["Gobernador", "Retrocediendo"],
    c01: ["Conde d'Arcy", "Impasible"], c02: ["Conde d'Arcy", "Negando"],
    p01: ["Paloma", "Recuerdo"]
  }
};

window.NIGHTS = {
  1: "La Serpiente de Cristal",
  2: "Aiko y el cuaderno",
  3: "Nigel y el futuro",
  4: "El precio",
  5: "El salto de fe"
};

window.CLUES = [
  { title: "Pista 1",                              text: "CON LEGEND FUE VISTA LA CHICA POR ÚLTIMA VEZ." },
  { title: "Pista 2 · Los despojos de su partida", text: "El vestido y el cuaderno de Aiko." },
  { title: "Pista 3",                              text: "La tercera te la habrás de ganar." },
  { title: "Pista 4",                              text: "La cuarta te costará algo muy valioso." },
  { title: "Pista 5 · Salto de fe",                text: "La quinta exigirá un salto de fe." }
];

window.STORY = {

  /* ============================ PRÓLOGO ============================ */
  p1: {
    bg: "b01", cg: "cg01", left: null, right: null, pal: "0",
    text: "Durante siete años, Scarlett escribió cartas que nunca tuvieron respuesta. Hasta esta noche.",
    next: "p2"
  },
  p2: {
    cg: null, left: "s01", right: "t02", who: "Tella",
    text: "¡Scar, ha llegado! Tres entradas para Caraval. ¡Madre del amor hermoso!",
    next: "p3"
  },
  p3: {
    who: "Scarlett", left: "s01", right: "t02",
    text: "En dos semanas me caso con un hombre al que no conozco. No puedo ir.",
    next: "p4"
  },
  p4: {
    who: "Tella", left: "p01", right: "t01",
    text: "Ya, pero Padre tampoco puede encerrarnos si estamos en el mar. Piensa en mamá. Piensa en todo lo que perdimos aquí.",
    next: "p5"
  },
  p5: {
    who: null, left: "s01", right: "g02",
    text: "Sale el Gobernador Dragna por la puerta. Silencio. Tella sonríe como si nada.",
    next: "p6"
  },
  p6: {
    bg: "b02", cg: "cg02", left: null, right: null,
    text: "Scarlett cambió de idea esa misma noche. Cruzaron el agua con Julián, un marinero que sonreía demasiado.",
    next: "p7"
  },
  p7: {
    cg: null, left: "s01", right: "j01", who: "Julián",
    text: "Cálmate, Crimson. Solo es un viaje.",
    next: "p8"
  },
  p8: {
    bg: "b03", left: null, right: null, who: null, sfx: "una puerta se abre sola",
    text: "Los farolillos de colores del puerto de Caraval se encienden. Una puerta se abre sola.",
    next: "p8b"
  },
  p8b: {
    right: "r01", who: "Rupert",
    text: "¡Bienvenidos, bienvenidos a Caraval! Aquí hay un misterio que resolver. Un solo premio, una sola noche de gloria.",
    next: "p9"
  },
  p9: {
    right: "r02", who: "Rupert", input: true,
    text: "Primero, el contrato. Un pinchacito y tu nombre, nada más. ¿Cómo te llamas?",
    next: "p10"
  },
  p10: {
    right: "r02", who: "Rupert", flash: "gold",
    text: "Encantado, {n}. Una gota en el papel... y el mundo se vuelve más luminoso. ¿Sientes ese sabor? Tarta de chocolate empapada en vino.",
    next: "p11"
  },
  p11: {
    right: "l02", who: null, flash: "red", sfx: "estruendo",
    text: "Estalla un estruendo. En lo alto, la silueta de Legend. Se oye el grito de Tella.",
    next: "p12"
  },
  p12: {
    right: null, who: "Cartel de luces",
    text: "TIENES CINCO NOCHES PARA ENCONTRAR A LA CHICA. ALGUNAS PISTAS TE HARÁN DUDAR DE TU CORDURA.",
    next: "p13"
  },
  p13: {
    left: "s02", who: "Scarlett",
    text: "Si no la encuentro, desaparecerá como mamá. Tengo que jugar.",
    next: "p14"
  },
  p14: {
    right: "r01", who: "Rupert",
    text: "Y recuerda: «solo es un juego…»",
    next: "n1a"
  },

  /* ============================ NOCHE 1 ============================ */
  n1a: {
    bg: "b04", cg: null, night: 1, start: true, left: "s01", right: "jo1", who: "Jovan",
    text: "¡Hola, viajeros! Soy Jo, de la organización. La Serpiente de Cristal está al final de esta calle.",
    next: "n1a2"
  },
  n1a2: {
    right: "jo2", who: "Jovan",
    text: "¡Por aquí, rápido! Antes de que amanezca.",
    next: "n1b"
  },
  n1b: {
    right: "j01", who: "Julián",
    text: "Nos dieron una sola tarjeta: La Serpiente de Cristal. Si no llegamos antes del amanecer, no hay habitación, ni pista.",
    next: "n1c"
  },
  n1c: {
    bg: "b05", left: "s01", right: null, who: null, flash: "red",
    text: "Llegan a la habitación de Scarlett. La puerta está abierta: un grupo de participantes revuelve las pertenencias de Tella.",
    next: "n1d"
  },
  n1d: {
    who: "Participante",
    text: "¡Mira, es otra pista!",
    next: "n1e"
  },
  n1e: {
    left: "s03", who: "Scarlett",
    text: "¡Eso no son pistas! Son las cosas de mi hermana.",
    next: "n1f"
  },
  n1f: {
    left: "s01", right: "d01", who: "Dante",
    text: "Perdona el escándalo, señorita. Mi hermana y yo estamos en la habitación de al lado.",
    next: "n1g"
  },
  n1g: {
    right: "d04", who: "Dante",
    text: "Si quieres, tengo sitio, y yo sé algo que tú no.",
    next: "n1h"
  },
  n1h: {
    right: "j07", who: "Julián",
    text: "Qué detalle. Yo soy su prometido. Gracias por el ofrecimiento.",
    next: "n1i"
  },
  n1i: {
    left: "s01", right: null, who: null,
    text: "En el suelo, entre pétalos rojos y blancos, brilla una nota. Amanece pronto. Hay que decidir ya.",
    next: "c1"
  },
  c1: {
    bg: "b05", cg: null, left: "s01", right: null, who: null,
    text: "ELECCIÓN 1 — ¿Qué haría Scarlett?",
    choices: [
      { t: "Aceptar la invitación de Dante y seguirlo a su habitación para sacarle información.", next: "f1a" },
      { t: "Quedarse, defender las cosas de Tella y recoger la nota de la habitación.",            next: "g1" },
      { t: "Salir corriendo a las calles a buscar a Tella ya mismo.",                              next: "f1c" }
    ]
  },
  f1a: {
    fail: true, left: null, right: "d02",
    text: "Dante sonríe, la lleva por un pasillo de espejos... y cuando Scarlett vuelve, la habitación está vacía y la nota ha desaparecido.",
    moral: "Scarlett nunca se fía de un desconocido tan amable.",
    retry: "c1"
  },
  f1c: {
    fail: true, left: null, right: null,
    text: "Scarlett corre. Suena la campana del alba y la puerta de La Serpiente se cierra.",
    moral: "Scarlett no abandona lo que debe proteger.",
    retry: "c1"
  },
  g1: {
    left: "s03", right: "j01", who: null, flash: "blue",
    text: "Scarlett planta cara a la multitud con un valor que ni ella sabía que tenía. Julián la mira con aprobación.",
    next: "g1b"
  },
  g1b: {
    left: "s06", right: "j01", who: null, clue: 1,
    text: "Scarlett desdobla la nota con cuidado. Es la primera pista.",
    next: "g1c"
  },
  g1c: {
    left: "s06", right: "j06", who: "Julián",
    text: "Mi pequeña mentirosa, tu hermana tiene más suerte de la que merece.",
    next: "n2a"
  },

  /* ============================ NOCHE 2 ============================ */
  n2a: {
    bg: "b06", night: 2, start: true, left: "s01", right: null, who: null,
    text: "Esa noche, Scarlett despertó con cuatro rosas de pétalos blancos y puntas rojas sobre la mesa. Una por cada noche que quedaba.",
    next: "n2b"
  },
  n2b: {
    right: "a01", who: null,
    text: "Scarlett se sienta en la taberna a esperar a Julián. Una joven con un vestido que cambia de color le sirve una copa.",
    next: "n2c"
  },
  n2c: {
    who: "Aiko",
    text: "Puedes llamarme Aiko. Y quizá no quiera nada de ti.",
    next: "n2d"
  },
  n2d: {
    who: "Scarlett",
    text: "Busco a mi hermana. Tengo cuatro noches.",
    next: "n2e"
  },
  n2e: {
    who: "Aiko",
    text: "Y llevas una esperando aquí. Eso no es jugar, es mirar. En Caraval la gente viaja de muy lejos para que le pasen cosas. ¿Eres de las que se sientan o de las que se levantan?",
    next: "n2f"
  },
  n2f: {
    right: "a02", who: "Aiko",
    text: "Hay quien llama a esto un cuento. Yo lo llamo mapa. ¿Quieres mirarlo? Te recomiendo decir que sí.",
    next: "n2g"
  },
  n2g: {
    left: "s05", right: "a02", who: null, flash: "rose",
    text: "Aiko sostiene un cuaderno gastado; algunas páginas muestran a Scarlett y a Julián en una barca. Scarlett tiene muchas razones para negarse. Pero también, por primera vez, hay colores en su mundo.",
    next: "c2"
  },
  c2: {
    bg: "b06", left: "s05", right: "a02", who: null,
    text: "ELECCIÓN 2 — ¿Qué haría Scarlett?",
    choices: [
      { t: "Quedarse en la taberna, esperando a que Julián o Dante vuelvan.",          next: "f2a" },
      { t: "Aceptar la propuesta de Aiko, decir «sí» y seguirla por las calles.",      next: "g2" },
      { t: "Arrebatarle el cuaderno a Aiko cuando se descuide.",                       next: "f2c" }
    ]
  },
  f2a: {
    fail: true, left: "s01", right: null,
    text: "Pasan las horas, la taberna se vacía. Aiko se ha marchado con el cuaderno.",
    moral: "Esperar fue lo que Scarlett hizo toda su vida. Ya no.",
    retry: "c2"
  },
  f2c: {
    fail: true, left: "s01", right: "a01",
    text: "Aiko lo suelta sin esfuerzo. Las páginas se transforman en pétalos negros entre los dedos de Scarlett.",
    moral: "Scarlett no roba. Negocia.",
    retry: "c2"
  },
  g2: {
    bg: "b07", left: "s05", right: "a01", who: null,
    text: "Aiko la guía entre puestos de gofres y un tiovivo de rosas.",
    next: "g2b"
  },
  g2b: {
    bg: "b08", who: null,
    text: "Entran en una tienda de cristal de tres pisos donde un vestido elige a quien lo lleva.",
    next: "g2c"
  },
  g2c: {
    left: "s02", right: null, who: "Scarlett", flash: "rose",
    text: "El vestido... me está cambiando de color.",
    next: "g2d"
  },
  g2d: {
    right: "a03", who: "Aiko",
    text: "Los vestidos de aquí sienten lo que tú escondes. Mantente despierta, {n}. Muerde esto.",
    next: "g2e"
  },
  g2e: {
    right: "a04", who: null, flash: "bw",
    text: "Aiko le mete un terrón de azúcar en la boca justo cuando Scarlett se tambalea. El mundo se vuelve blanco y negro... y poco a poco recupera el color.",
    next: "g2f"
  },
  g2f: {
    right: "a04", who: "Aiko", clue: 2,
    text: "Lo recordarás. Estás hecha para ganar esto.",
    next: "n3a"
  },

  /* ============================ NOCHE 3 ============================ */
  n3a: {
    bg: "b10", night: 3, start: true, left: "s01", right: "j01", who: null,
    text: "Sobre los tejados de la ciudad, los relojes de arena de Caraval consumen las horas. Julián espera a las puertas de la carpa de los besos.",
    next: "n3b"
  },
  n3b: {
    who: "Julián",
    text: "Yo prefiero que mi futuro siga siendo una sorpresa. Entra tú. Te espero aquí, Crimson.",
    next: "n3c"
  },
  n3c: {
    bg: "b09", left: "s01", right: "n01", who: null,
    text: "Un hombre tatuado de pies a cabeza la recibe: un gato sobre el brazo, un dragón sobre el muslo.",
    next: "n3d"
  },
  n3d: {
    who: "Nigel",
    text: "Me llamo Nigel. Siéntate. Tus ojos dicen que temes más de lo que deseas.",
    next: "n3e"
  },
  n3e: {
    who: "Scarlett",
    text: "Busco a mi hermana. Dicen que aquí se gana una pista.",
    next: "n3f"
  },
  n3f: {
    right: "n02", who: "Nigel",
    text: "No es destino lo que leo, solo futuro. El futuro mira hacia donde el miedo no se atreve. Si quieres lo que sé, tendrás que ganártelo. ¿Cuánto vale para ti?",
    next: "n3g"
  },
  n3g: {
    who: null,
    text: "Scarlett recuerda a Tella perdiendo un trato por no cerrarlo. Desde otras carpas llegan risas.",
    next: "c3"
  },
  c3: {
    bg: "b09", cg: null, left: "s01", right: "n02", who: null,
    text: "ELECCIÓN 3 — ¿Qué haría Scarlett?",
    choices: [
      { t: "Rechazar el trato y marcharse: no negocia con adivinos.",                                  next: "f3a" },
      { t: "Mirar a Nigel a los ojos, aceptar el trato y preguntar por el paradero de Tella.",         next: "g3" },
      { t: "Salir de la carpa y pedirle a Julián que negocie por ella.",                               next: "f3c" }
    ]
  },
  f3a: {
    fail: true, bg: "b10", left: "s01", right: null,
    text: "Scarlett sale, y la carpa se desvanece detrás de ella como humo.",
    moral: "Scarlett lleva años huyendo de los tratos... y hoy no puede.",
    retry: "c3"
  },
  f3c: {
    fail: true, bg: "b10", left: "s01", right: "j01",
    text: "Julián se encoge de hombros: «Esto es cosa tuya.» Cuando Scarlett vuelve a mirar, Nigel ya no está.",
    retry: "c3"
  },
  g3: {
    bg: "b09", left: "s03", right: "n01", who: null,
    text: "Scarlett respira. La voz le tiembla, pero no se detiene.",
    next: "g3b"
  },
  g3b: {
    who: "Scarlett",
    text: "Quiero ver el futuro, el que sea. Y la verdad sobre quién es Legend.",
    next: "g3c"
  },
  g3c: {
    right: "n03", who: "Nigel",
    text: "Los que cierran el trato son los que ganan. Muy bien, {n}. Mira.",
    next: "g3d"
  },
  g3d: {
    cg: "cg03", who: null, flash: "violet",
    text: "En la niebla, rosas negras caen sobre un cortejo fúnebre. Un balcón de estrellas. Legend, de espaldas.",
    next: "g3e"
  },
  g3e: {
    cg: "cg03", who: "Nigel", clue: 3,
    text: "Hay un corazón negro en esta historia. No te dejes engañar por el alambre de espino: no siempre es el corazón.",
    next: "n4a"
  },

  /* ============================ NOCHE 4 ============================ */
  n4a: {
    bg: "b11", cg: null, night: 4, start: true, left: "s01", right: null, who: null,
    text: "Al salir de la posada, ya no hay olor a perfume del Gobernador. Pero la sensación de que alguien las vigila no se ha ido.",
    next: "n4b"
  },
  n4b: {
    left: "c01", right: "g01", who: null, sfx: "pasos y una puerta que se cierra",
    text: "Entran el Gobernador Dragna y el conde Nicolas d'Arcy. Scarlett se queda inmóvil.",
    next: "n4c"
  },
  n4c: {
    who: "Gobernador",
    text: "Mis hijas no se pierden. Se encuentran.",
    next: "n4d"
  },
  n4d: {
    left: "s02", right: "j02", who: "Julián",
    text: "Si le toca un pelo, gobernador, no le gustará ver lo que pasa después.",
    next: "n4e"
  },
  n4e: {
    right: "j03", who: null, flash: "red", sfx: "golpe seco",
    text: "Forcejeo. Julián cae. Sangre sobre la manga blanca de Scarlett.",
    next: "n4f"
  },
  n4f: {
    right: "j04", who: "Julián",
    text: "Crimson... salta por la ventana. Hay un barco... mi reloj de bolsillo...",
    next: "n4g"
  },
  n4g: {
    left: null, right: null, who: "Voz de Legend", sfx: "una voz grabada suena desde un reloj",
    text: "Nunca ha sido solo un juego.",
    next: "n4h"
  },
  n4h: {
    who: null,
    text: "Un jarrón de rosas negras. Una cuenta atrás: tres relojes de arena casi vacíos.",
    next: "n4i"
  },
  n4i: {
    cg: "cg04", who: null,
    text: "Una gota de sangre equivale a un día de vida. En Caraval, la sangre es magia. Y la pista exige un precio.",
    next: "c4"
  },
  c4: {
    bg: "b11", cg: "cg04", who: null,
    text: "ELECCIÓN 4 — ¿Qué haría Scarlett?",
    choices: [
      { t: "Dejar que Julián pague el precio con su propia sangre y seguir buscando a Tella.",           next: "f4a" },
      { t: "Entregar su propia sangre para sostener a Julián, aunque le cueste días de su vida.",        next: "g4" },
      { t: "Rendirse y entregarle la pista a su padre para que se detenga.",                             next: "f4c" }
    ]
  },
  f4a: {
    fail: true, cg: "cg04",
    text: "Julián intenta sonreír, pero la sonrisa se le apaga.",
    moral: "Scarlett jamás deja que otro pague por ella.",
    retry: "c4"
  },
  f4c: {
    fail: true, cg: null, bg: "b11", left: "s02", right: "g02",
    text: "El Gobernador sonríe con una calma que da miedo.",
    moral: "Scarlett llevó dieciocho años obedeciendo. Esta noche, no.",
    retry: "c4"
  },
  g4: {
    cg: null, bg: "b11", left: "s08", right: "j04", who: null, flash: "red",
    text: "Scarlett se muerde el dedo y coloca la gota sobre los labios de Julián. Los colores del mundo se vuelven más lentos.",
    next: "g4b"
  },
  g4b: {
    who: "Scarlett",
    text: "No pienso perderte a ti también.",
    next: "g4c"
  },
  g4c: {
    who: "Julián",
    text: "Mi pequeña mentirosa... dices que no te importo.",
    next: "g4d"
  },
  g4d: {
    right: "g03", who: null, flash: "gold", clue: 4,
    text: "La pantalla se tiñe de rojo y luego de dorado. El Gobernador retrocede.",
    next: "n5a"
  },

  /* ============================ NOCHE 5 ============================ */
  n5a: {
    bg: "b12", cg: null, night: 5, start: true, left: "s01", right: "t03", who: null,
    text: "Luz de estrellas por todas partes. Una prisión disfrazada de suite con vistas.",
    next: "n5b"
  },
  n5b: {
    who: "Tella",
    text: "¡Scar! Qué bien que has llegado. ¡Madre del amor hermoso! ¿Eso es sangre?",
    next: "n5c"
  },
  n5c: {
    who: "Scarlett",
    text: "No es mía. Tella, tenemos que irnos. Padre está aquí.",
    next: "n5d"
  },
  n5d: {
    right: "l01", who: null,
    text: "Entra Legend, de negro, con una sonrisa afilada. Junto a él, el Gobernador y el Conde.",
    next: "n5e"
  },
  n5e: {
    who: "Legend",
    text: "Bienvenida a la última noche, {n}. Parece que Scarlett encontró lo que buscaba.",
    next: "n5f"
  },
  n5f: {
    right: "t04", who: null,
    text: "Tella retrocede hacia el borde del balcón.",
    next: "n5g"
  },
  n5g: {
    right: "t05", who: "Tella",
    text: "Dijiste que me querías.",
    next: "n5h"
  },
  n5h: {
    right: "l04", who: "Legend",
    text: "Mentí.",
    next: "n5i"
  },
  n5i: {
    cg: "cg05", who: null,
    text: "Silencio. El talón de Tella pisa el vacío.",
    next: "n5j"
  },
  n5j: {
    who: "Tella",
    text: "Si alguno se acerca a mi hermana, salto.",
    next: "n5k"
  },
  n5k: {
    who: "Scarlett",
    text: "Tella, por favor, confía en mí. Hay una manera de salvarnos a las dos.",
    next: "c5"
  },
  c5: {
    bg: "b12", cg: "cg05", who: null,
    text: "ELECCIÓN 5 — ¿Qué haría Scarlett?",
    choices: [
      { t: "Aceptar la oferta de su padre para que Tella vuelva a casa.",                                    next: "f5a" },
      { t: "Tender la mano a Tella y confiar en la magia de Caraval, aunque no haya garantías.",             next: "g5" },
      { t: "Suplicar a Legend que detenga el juego.",                                                        next: "f5c" }
    ]
  },
  f5a: {
    fail: true, cg: null, bg: "b12", left: "s04", right: "g02",
    text: "El Gobernador sonríe con frialdad y extiende la mano enguantada. La jaula vuelve a cerrarse.",
    moral: "Scarlett prefería morir antes que volver a ser su prisionera.",
    retry: "c5"
  },
  f5c: {
    fail: true, cg: null, bg: "b12", left: "s04", right: "l06",
    text: "Legend ladea la cabeza, divertido, y no mueve un dedo.",
    moral: "Rogarle a un mentiroso es perder el juego.",
    retry: "c5"
  },
  g5: {
    cg: null, bg: "b12", left: "s07", right: "t04", who: null,
    text: "Scarlett extiende el brazo. Tella da un paso hacia atrás. El mundo se detiene.",
    next: "g5b"
  },
  g5b: {
    who: "Scarlett",
    text: "Si las dos creemos que la magia existe... existe.",
    next: "g5c"
  },
  g5c: {
    cg: "cg06", who: null, flash: "white",
    text: "Tella cae. Scarlett corre escaleras abajo, abre el pecho al miedo y se muerde el dedo. Cae de rodillas junto a su hermana y le acerca la sangre a los labios.",
    next: "g5d"
  },
  g5d: {
    who: "Scarlett",
    text: "Tella, bebe. Tú misma me dijiste que había algo más en la vida.",
    next: "g5e"
  },
  g5e: {
    cg: null, bg: "b13", left: "s04", right: "t06", who: null, flash: "gold", sfx: "aplausos y fuegos artificiales",
    text: "Pausa. Las luces del castillo parpadean. Sale el sol. Aplausos del público de Caraval, fuegos artificiales.",
    next: "g5f"
  },
  g5f: {
    who: "Tella",
    text: "Scar... ¿qué día es hoy?",
    next: "g5g"
  },
  g5g: {
    who: "Scarlett", clue: 5,
    text: "El último. Y lo hemos ganado.",
    next: "fin1"
  },

  /* ============================ FINAL ============================ */
  fin1: {
    bg: "b14", cg: null, pal: "final", left: null, right: null, who: null,
    text: "Caraval termina cada año con un deseo. Pero este año, el premio es distinto.",
    next: "fin2"
  },
  fin2: {
    cg: "cg07", who: null,
    text: "Entran Rupert, Aiko, Nigel, Jovan, Tella, Scarlett y Julián. Legend aparece al fondo, apoyado en una columna, con media sonrisa.",
    next: "fin3"
  },
  fin3: {
    who: "Tella",
    text: "Ahora que hemos jugado, hay que celebrarlo. ¡Un pastel!",
    next: "fin4"
  },
  fin4: {
    cg: null, left: null, right: "r03", who: "Rupert",
    text: "Para quien ha cruzado las cinco noches. Y ha acertado como lo habría hecho Scarlett.",
    next: "fin5"
  },
  fin5: {
    right: null, who: null,
    text: "Sobre el carrito, una gran tarta de chocolate empapada en vino, con rosas rojas y blancas de azúcar. En la cobertura, letras doradas: ¡FELIZ CUMPLEAÑOS, {n}!",
    next: "cake"
  },

  cake: {
    type: "cake",
    hint: [
      "Aiko: «Pide un deseo, {n}. Pero recuerda: dilo en voz baja.»",
      "Acerca el cursor a las llamas… y cuando quieras, sopla."
    ],
    after: "fin6"
  },

  fin6: {
    cg: "cg07", who: "Nigel", sfx: "campanillas",
    text: "Yo ya veo tu futuro. Va a estar lleno de tarta.",
    next: "fin7"
  },
  fin7: {
    who: "Julián",
    text: "Y de aventuras.",
    next: "fin8"
  },
  fin8: {
    who: "Legend",
    text: "Felicidades. Has jugado mejor que la mayoría. Recuerda, solo es un juego... pero este lo ganaste tú.",
    next: "fin9"
  },
  fin9: {
    cg: null, bg: "b14", left: "s05", right: null, who: "Scarlett",
    text: "Gracias por jugar con nosotras, {n}. Ojalá este año tenga la mitad de magia que estas cinco noches.",
    next: "end"
  },

  end: { type: "end" }
};
