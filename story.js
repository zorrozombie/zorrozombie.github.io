/* ============================================================
   HISTORIA — escenas, personajes y decisiones
   {n} se sustituye por el nombre configurado.
   Tipos de nodo:
     · normal:  { who, text, next }
     · elección:{ who, text, choices:[{t, next}] }
     · fallo:   { fail:true, text, retry:"idDeLaElección" }
   Propiedades de escena (se conservan hasta que cambian):
     bg, bgc (colores de reserva), left, right, night, clue
   ============================================================ */

window.CHARS = {
  julian:    { name: "Julian",       color: "#d08a3c" },
  legend:    { name: "Legend",       color: "#7a35b8" },
  tella:     { name: "Tella",        color: "#e2467f" },
  scarlett:  { name: "Scarlett",     color: "#4f7fe0" },
  guardian:  { name: "El Guardián",  color: "#8a8a9a" },
  vendedora: { name: "La Vendedora", color: "#2fa99f" }
};

window.STORY = {

  /* ---------- PRÓLOGO ---------- */
  intro1: {
    bg: "habitacion", bgc: ["#150c2e", "#35194d"],
    text: "Es casi medianoche. Fuera, el viento huele a azúcar quemado y a tormenta de verano.",
    next: "intro2"
  },
  intro2: {
    text: "Sobre tu almohada hay un sobre negro con un sello de cera roja. Nadie lo dejó ahí. Nadie ha entrado.",
    next: "intro3"
  },
  intro3: {
    bg: "carta", bgc: ["#2a0f2e", "#7a1d46"],
    who: "La carta",
    text: "«{n}: este año el Maestro de Caraval te invita a un juego distinto. Cinco noches, cinco pistas y un único premio. Para llegar al final bastará con elegir bien… y con creer un poquito.»",
    next: "c1"
  },
  c1: {
    text: "El sello de cera late como si tuviera corazón. ¿Qué haces?",
    choices: [
      { t: "Romper el sello con cuidado", next: "boat1" },
      { t: "Tirar el sobre a la basura y fingir que no existe", next: "f1" }
    ]
  },
  f1: {
    fail: true,
    text: "El sobre reaparece sobre tu almohada, ahora con aire ofendido. Caraval no acepta un «no» como respuesta.",
    retry: "c1"
  },

  /* ---------- LLEGADA ---------- */
  boat1: {
    bg: "barco", bgc: ["#061a38", "#0e5370"],
    text: "Al romper el sello, la habitación se llena de niebla de colores. Cuando se disipa, vas en un bote que se desliza sobre un agua negra y brillante, rumbo a una isla cuajada de farolillos."
  , next: "boat2"
  },
  boat2: {
    left: "julian",
    who: "Julian",
    text: "Llegas justo a tiempo, {n}. Yo soy Julian. Me encargo de que los viajeros no se pierdan… o de que se pierdan bien.",
    next: "boat3"
  },
  boat3: {
    who: "Julian",
    text: "Una regla antes de desembarcar: aquí casi todo parece real y casi nada lo es. Casi. Lo que sientes sí cuenta.",
    next: "gate1"
  },

  /* ---------- NOCHE 1 ---------- */
  gate1: {
    bg: "puerta", bgc: ["#1a1030", "#4a2a5e"],
    night: 1, left: null, right: "guardian",
    who: "El Guardián",
    text: "En el muelle, un portón de hierro con un rostro pintado te cierra el paso. «¿A qué vienes a Caraval?»",
    choices: [
      { t: "A ganar el gran premio",                 next: "f2" },
      { t: "A vivir la historia hasta el final",      next: "g1" },
      { t: "A mirar desde lejos, por si acaso",       next: "f3" }
    ]
  },
  f2: {
    fail: true,
    text: "El guardián se ríe hasta que se le descascarilla la pintura. «Todos vienen a ganar. Prueba otra vez.»",
    retry: "gate1"
  },
  f3: {
    fail: true,
    text: "«Desde lejos solo se ve el humo», murmura el guardián, y el portón se queda sordo. Tendrás que contestar otra cosa.",
    retry: "gate1"
  },
  g1: {
    clue: "Llave de cristal",
    who: null,
    text: "El portón se abre con un suspiro dorado y algo frío cae en tu mano: una llave de cristal. Primera pista conseguida.",
    next: "m1"
  },

  /* ---------- NOCHE 2 ---------- */
  m1: {
    bg: "mercado", bgc: ["#3a1250", "#b0396b"],
    night: 2, left: "julian", right: "vendedora",
    who: "Julian",
    text: "Segunda noche. El mercado de las maravillas: aquí se venden perfumes que curan, sombreros que cuentan chistes y recuerdos en frascos.",
    next: "m2"
  },
  m2: {
    who: "La Vendedora",
    text: "Solo puedes llevarte una cosa, y cada cosa cobra a su manera. Elige con el corazón; la cartera es lo de menos.",
    next: "c2"
  },
  c2: {
    who: null,
    text: "Sobre el mostrador brillan tres tesoros. ¿Cuál eliges?",
    choices: [
      { t: "Un frasco que promete ganar siempre sin esfuerzo",          next: "f4" },
      { t: "Un reloj que detiene la noche para siempre",                next: "f5" },
      { t: "Una cajita de música con un recuerdo feliz dentro",         next: "g2" }
    ]
  },
  f4: {
    fail: true,
    text: "Al destaparlo solo sale humo y una risa hueca. Ganar sin esfuerzo no sabe a nada. Prueba con otra cosa.",
    retry: "c2"
  },
  f5: {
    fail: true,
    text: "El reloj detiene la noche… y a ti con ella. Pasas una eternidad mirando un farolillo sin moverse. Mejor otra opción.",
    retry: "c2"
  },
  g2: {
    clue: "Caja de música",
    text: "La tapa se abre y suena una melodía que te recuerda a alguien que te quiere. Segunda pista conseguida.",
    next: "b1"
  },

  /* ---------- NOCHE 3 ---------- */
  b1: {
    bg: "baile", bgc: ["#2a0a3a", "#8a2a5f"],
    night: 3, left: "tella", right: null,
    who: "Tella",
    text: "¡Pasa, pasa! Esta noche el baile es de máscaras y de verdades vestidas de mentira. Yo soy Tella, y hoy te toca bailar con quien se atreva.",
    next: "b2"
  },
  b2: {
    right: "legend",
    who: "Legend",
    text: "Todos bailan por algo, {n}. Dime por qué bailas tú y te diré hacia dónde sigue el camino.",
    next: "c3"
  },
  c3: {
    who: "Legend",
    text: "La orquesta contiene el aliento. Esperan tu respuesta.",
    choices: [
      { t: "Bailo por el poder: quiero mandar en este juego",          next: "f6" },
      { t: "Bailo para no pensar en nada",                             next: "f7" },
      { t: "Bailo por las personas que me esperan al otro lado",       next: "g3" }
    ]
  },
  f6: {
    fail: true,
    text: "Legend sonríe… y la sala entera te hace una reverencia burlona. Mandar en un sueño no te lleva a ninguna parte. Otra vez.",
    retry: "c3"
  },
  f7: {
    fail: true,
    text: "La música se vuelve borrosa y el salón se llena de niebla. Cuando se despeja, estás de nuevo en la puerta. Prueba con otra respuesta.",
    retry: "c3"
  },
  g3: {
    clue: "Máscara de plata",
    who: "Legend",
    text: "Legend asiente despacio. «La respuesta buena casi nunca es la más brillante.» Una máscara de plata aparece en tus manos. Tercera pista.",
    next: "mir1"
  },

  /* ---------- NOCHE 4 ---------- */
  mir1: {
    bg: "espejos", bgc: ["#0c1b3a", "#5a4a8a"],
    night: 4, left: "scarlett", right: null,
    who: "Scarlett",
    text: "Cuatro noches y sigues en pie. Este pasillo de espejos enseña versiones de ti, y no todas son verdad. Elige el cristal que vas a atravesar.",
    next: "c4"
  },
  c4: {
    who: null,
    text: "Tres espejos, tres reflejos. Solo uno es un hogar.",
    choices: [
      { t: "El espejo donde lo tienes todo y nadie más está contigo",          next: "f8" },
      { t: "El espejo donde todo el mundo te aplaude, pero nadie te conoce",   next: "f9" },
      { t: "El espejo donde eres tú, con la gente que quieres riendo alrededor", next: "g4" }
    ]
  },
  f8: {
    fail: true,
    text: "El cristal se cierra tras de ti como un abrigo frío. Un eco te devuelve a la sala: ese espejo no era un hogar.",
    retry: "c4"
  },
  f9: {
    fail: true,
    text: "Los aplausos suenan a lata vacía. Vuelves tosiendo purpurina. Ese reflejo tampoco.",
    retry: "c4"
  },
  g4: {
    clue: "Fragmento de espejo",
    text: "Lo atraviesas como quien cruza una puerta abierta. Cuarta pista conseguida: un fragmento de espejo con tu nombre grabado.",
    next: "t1"
  },

  /* ---------- NOCHE 5 ---------- */
  t1: {
    bg: "torre", bgc: ["#120a2a", "#3b2063"],
    night: 5, left: "julian", right: "legend",
    who: "Julian",
    text: "Última noche. En lo alto de la torre hay tres puertas. Dicen que la buena huele a vainilla y a deseos.",
    next: "t2"
  },
  t2: {
    who: "Legend",
    text: "Las otras dos prometen mucho. La verdadera no promete nada: simplemente te espera.",
    next: "c5"
  },
  c5: {
    who: null,
    text: "Tres puertas. Cinco noches. Un último paso.",
    choices: [
      { t: "La puerta dorada (huele a monedas)",                 next: "f10" },
      { t: "La puerta roja (huele a humo)",                      next: "f11" },
      { t: "La puerta de glaseado rosa (huele a vainilla)",      next: "g5" }
    ]
  },
  f10: {
    fail: true,
    text: "La puerta dorada da a una habitación llena de monedas… y de silencio. Qué frío hace tanto oro. Vuelve a elegir.",
    retry: "c5"
  },
  f11: {
    fail: true,
    text: "La puerta roja te escupe una nube de humo y una tos muy teatral. Mejor probar con otra.",
    retry: "c5"
  },
  g5: {
    clue: "La última llave",
    text: "La puerta de glaseado cede con un crujido dulce. Quinta y última pista conseguida: ya solo queda lo mejor.",
    next: "fin1"
  },

  /* ---------- FINAL ---------- */
  fin1: {
    bg: "salon-tarta", bgc: ["#2a1020", "#7a2d4a"],
    left: "legend", right: "julian",
    who: "Legend",
    text: "Muy bien, {n}. Cinco noches, cinco pistas y un solo premio. El juego nunca fue ganar: era llegar hasta aquí y que supieras cuánto te quieren.",
    next: "fin2"
  },
  fin2: {
    who: "Julian",
    text: "Pero los premios hay que pedirlos como se debe. Hay una tarta, unas velas y un deseo que no se pide a medias.",
    next: "cake"
  },

  cake: { type: "cake" },

  fin3: {
    who: null,
    text: "Las velas se apagan y el humo dibuja en el aire una palabra que solo tú puedes leer. Tu deseo sale volando por la ventana, camino de las estrellas.",
    next: "fin4"
  },
  fin4: {
    who: "Legend",
    text: "Premio entregado. Caraval ha terminado… hasta el año que viene.",
    next: "end"
  },

  end: { type: "end" }
};
