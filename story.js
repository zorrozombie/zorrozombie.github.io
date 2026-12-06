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
     fondos     bg/b01 … b18         (.webp/.jpg/.png)
     CG         cg/cg01 … cg07       (.webp/.jpg/.png)
     sprites    char/s01, t02, j03…  (.png/.webp)
     interfaz   ui/u01, u02, u05, u06, petalo1, petalo2, petalo3  (.png/.webp)
     tarta      tarta/base, arriba, vela, llama1 … llama3 (hasta llama8)  (.png/.webp)
   ============================================================ */

window.ASSETS = {
  bg: {
    b01: "Terraza Dragna", b02: "Mar y barca (playa del Ojo y sueño)", b03: "Balcón de Rupert",
    b04: "La Serpiente de Cristal (exterior)", b05: "Habitación revuelta",
    b06: "Taberna de Cristal", b07: "Calle de gofres y tiovivo de rosas",
    b08: "Tienda de cristal", b09: "Carpa de Nigel",
    b10: "Patio de las carpas (carpa de los besos)", b11: "Pasillos del Castillo Maldito",
    b12: "Balcón de estrellas", b13: "Calle al amanecer", b14: "Sala de baile",
    b15: "Tienda de relojes abandonada (isla de los Sueños)", b16: "Sombrerería (interior)",
    b17: "Túneles bajo el castillo (noche 5)", b18: "Sombrerería (exterior, opcional)"
  },
  bgc: {
    b01: ["#2a1a3a", "#6b4a7a"], b02: ["#10315a", "#d46a9a"], b03: ["#3a0d1a", "#8a2a3a"],
    b04: ["#0d2a4a", "#6f8fb8"], b05: ["#2a1020", "#7a2d4a"], b06: ["#3a2410", "#c98a3a"],
    b07: ["#3a1030", "#d06a7a"], b08: ["#2a2a4a", "#c9a6d6"], b09: ["#1a0a2a", "#4a2060"],
    b10: ["#0a3a2a", "#2a8a6a"], b11: ["#2a0508", "#7a1018"], b12: ["#050a2a", "#1a2a7a"],
    b13: ["#5a2a3a", "#f2c46d"], b14: ["#2a1020", "#7a2d4a"],
    b15: ["#2a1608", "#c98a3a"], b16: ["#1a1a3a", "#9a6ad6"], b17: ["#05030a", "#3a1a2a"], b18: ["#10102a", "#6a4a9a"]
  },
  cg: {
    cg01: "Las cartas y la invitación", cg02: "En la barca", cg03: "El humo de Nigel",
    cg04: "Julián herido", cg05: "Tella en el borde", cg06: "La sangre al amanecer", cg07: "Reunión"
  },
  ui: {
    u01: "Cuaderno de pistas", u02: "Tarjeta de pista", petalo1: "Pétalo 1", petalo2: "Pétalo 2", petalo3: "Pétalo 3", u05: "Marco de diálogo", u06: "Pantalla de fracaso"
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
  { title: "Pista 1 · Con Legend",             text: "CON LEGEND FUE VISTA LA CHICA POR ÚLTIMA VEZ. Y entre los restos del cuarto de Tella, una estampa suya: la segunda pista del concurso." },
  { title: "Pista 2 · El cuaderno de Aiko",    text: "El cuaderno de Aiko y el precio de la balanza: dos días de vida por un vestido." },
  { title: "Pista 3 · Ganada con una verdad",  text: "«Sigue al chico del corazón negro.» Dos candidatos: el tatuaje de rosa negra de Dante… y el joven que espera junto a la carpa de los besos." },
  { title: "Pista 4 · El precio",              text: "La cuarta te costará algo muy valioso. Su precio fue su promesa: Scarlett ha renunciado a su salida segura, el matrimonio con el conde." },
  { title: "Pista 5 · Salto de fe",            text: "La quinta exigirá un salto de fe." }
];

window.STORY = {

  p1: {
    bg: "b01",
    cg: null,
    pal: "0",
    left: null,
    right: null,
    who: null,
    text: "En la isla de Trisda el aire huele a pescado y a ron. Aquí manda un solo hombre: el gobernador Marcello Dragna, padre de dos hijas a las que casi nunca deja salir de la hacienda.",
    next: "p2"
  },
  p2: {
    left: "s01",
    who: null,
    text: "Scarlett, la mayor, ve sus emociones como colores. Cuando tiene miedo, el mundo se le vuelve gris.",
    next: "p3"
  },
  p3: {
    right: "p01",
    who: null,
    text: "Hace siete años, su madre, Paloma, desapareció sin una nota ni una despedida. Solo le dejó unos pendientes de cristal rojo, las «piedras de escarlata».",
    next: "p4"
  },
  p4: {
    right: null,
    who: null,
    text: "Desde aquel día el gobernador se volvió cruel, y la abuela empezó a contarles cuentos para dormir: los de Caraval, un espectáculo que viaja por el mundo, dirigido por el misterioso Legend, donde la magia parece de verdad.",
    next: "p5"
  },
  p5: {
    cg: "cg01",
    left: null,
    who: null,
    text: "Scarlett se agarró a esos cuentos. Con nueve años escribió a Legend para pedirle que visitara Trisda y diera a Tella un cumpleaños feliz. Después siguió escribiéndole cada año, porque soñaba con escapar. Nunca recibió respuesta.",
    next: "p6"
  },
  p6: {
    who: null,
    text: "Cartas sucesivas, cada vez más cortas, firmadas «Esperanzada en extremo». La última dice que se casa y que no hace falta que venga.",
    next: "p7"
  },
  p7: {
    who: null,
    text: "Y entonces, siete años después, Legend contestó.",
    next: "p8"
  },
  p8: {
    bg: "b01",
    cg: null,
    left: "s06",
    who: "Scarlett",
    sfx: "campanillas",
    text: "(en voz baja, temblando) Una a nombre de Tella, otra a mi nombre… y una tercera sin nombre. Dice que es para mi prometido, por si quiero llevarlo conmigo.",
    next: "p9"
  },
  p9: {
    who: null,
    text: "Scarlett está prometida a un conde al que nunca ha visto. Su padre ha tachado su nombre y hasta el sello de sus cartas.",
    next: "p10"
  },
  p10: {
    who: null,
    text: "Solo sabe que es amable por escrito y que promete llevarse también a Tella a la capital, lejos del gobernador. Ese matrimonio es su única salida.",
    next: "p11"
  },
  p11: {
    left: "s01",
    right: "t02",
    who: null,
    text: "Tella entra corriendo desde las bodegas, con Julián, un marinero de acento del sur, detrás de ella.",
    next: "p12"
  },
  p12: {
    who: "Tella",
    text: "(le arrebata una entrada) ¡Madre del amor hermoso! ¡Ha contestado!",
    next: "p13"
  },
  p13: {
    left: "s03",
    who: "Scarlett",
    text: "Chisss. Y tú, ¿qué hacías con él ahí abajo?",
    next: "p14"
  },
  p14: {
    right: "t01",
    who: "Tella",
    text: "(con una sonrisa que no llega a los ojos) Buscar la manera de salir de esta isla. Mira la fecha: las puertas de Caraval se cierran a medianoche del día trece. La isla de Legend está a dos días de viaje. Tenemos que salir mañana.",
    next: "p15"
  },
  p15: {
    left: "s02",
    who: "Scarlett",
    text: "Tella, mi boda es el día veinte. Si nos pillan, padre…",
    next: "p16"
  },
  p16: {
    right: "j01",
    who: "Julián",
    text: "(saliendo de detrás de unos barriles) Mi barco, El Beso Dorado, zarpa mañana al amanecer. Os llevo, aunque todo tiene un precio.",
    next: "p17"
  },
  p17: {
    right: "g01",
    who: null,
    sfx: "botas pesadas",
    text: "Se oyen botas pesadas bajando. Tres pares. Entra el gobernador Dragna con tres guardias.",
    next: "p18"
  },
  p18: {
    who: "Gobernador",
    text: "Qué sorpresa encontrar a mis hijas en la bodega con un marinero. (se quita los guantes color ciruela) Una de ellas se ha dejado catar. Quiero saber cuál.",
    next: "p19"
  },
  p19: {
    who: null,
    text: "Silencio. Cada vez que una hermana desobedece, el gobernador castiga a la otra. Por eso Scarlett y Tella se acusan la una a la otra para protegerse.",
    next: "p20"
  },
  p20: {
    right: "t04",
    who: null,
    flash: "red",
    sfx: "golpe seco",
    text: "Julián, que no entiende el juego, señala a Scarlett. El gobernador golpea a Tella dos veces, con sus anillos, delante de ella.",
    next: "p21"
  },
  p21: {
    right: "g01",
    who: "Gobernador",
    text: "(a Scarlett, entregándole una carta recortada del conde) La boda será el día veinte. Si algo se interpone, será algo más que el rostro de tu hermana lo que sangre.",
    next: "p22"
  },
  p22: {
    right: "t04",
    who: null,
    text: "Sale con los guardias. Tella se queda en el suelo, con la mejilla roja. Ríe bajito. Es lo que hace cuando más miedo tiene.",
    next: "p23"
  },
  p23: {
    right: "t05",
    who: "Tella",
    text: "Yo no vuelvo a esta casa, Scar. Prefiero morir ahí fuera que vivir encerrada.",
    next: "p24"
  },
  p24: {
    left: "s04",
    who: "Scarlett",
    text: "Dos años atrás intentamos huir. Padre me dejó con vida, pero castigó a quien nos ayudó. No voy a arriesgarte de nuevo. Mi boda nos salvará a las dos.",
    next: "p25"
  },
  p25: {
    right: "j01",
    who: "Julián",
    text: "(en voz baja) Cambio mi oferta, os saco gratis. Zarpo al amanecer.",
    next: "p26"
  },
  p26: {
    left: "s06",
    right: "t01",
    who: null,
    text: "Julián sube las escaleras. Tella lo mira marcharse. Scarlett aprieta las entradas contra el pecho.",
    next: "p27"
  },
  p27: {
    right: null,
    who: null,
    text: "Esa noche, Scarlett escribió una nota en la torre de los curas, donde las hermanas dejan mensajes. No la firmó. Solo dibujó un corazón.",
    next: "p28"
  },
  p28: {
    who: "Nota",
    text: "Ven a la playa del Ojo, una hora después de la medianoche. Es importante.",
    next: "p29"
  },
  p29: {
    bg: "b02",
    left: "s01",
    right: null,
    who: null,
    flash: "blue",
    text: "Pasada la medianoche, en la playa del Ojo, Scarlett espera a Julián con las entradas en la mano. La arena es negra y el mar, de un azul casi tinta.",
    next: "p30"
  },
  p30: {
    who: null,
    text: "Los guardias le dijeron de niña que la arena era negra porque eran los huesos quemados de unos piratas. Scarlett aprendió que era mentira, pero nunca dejó de sentir el escalofrío.",
    next: "p31"
  },
  p31: {
    right: "j01",
    who: null,
    text: "Esta noche, sin embargo, ha venido a negociar.",
    next: "p32"
  },
  p32: {
    left: "s03",
    who: "Scarlett",
    text: "Quédate con las tres entradas. Úsalas o véndelas. Pero zarpa sin Tella.",
    next: "p33"
  },
  p33: {
    who: "Julián",
    text: "Qué casualidad. Tu hermana me ofreció lo mismo hace un rato: que me las quedara… y que me fuera contigo.",
    next: "p34"
  },
  p34: {
    left: "s02",
    right: "t05",
    who: null,
    flash: "bw",
    text: "Scarlett se gira. Tella está detrás, envuelta en una capa. Julián le tapa la cara a Scarlett con un paño empapado. Todo da vueltas.",
    next: "p35"
  },
  p35: {
    who: "Tella",
    text: "(acariciándole la mejilla) Perdóname, hermana. En la vida hay más que mantenerse a salvo.",
    next: "p36"
  },
  p36: {
    left: null,
    right: null,
    who: null,
    flash: "blue",
    text: "Scarlett perdió el sentido. Y soñó con la voz de su abuela.",
    next: "p37"
  },
  p37: {
    who: null,
    text: "Sueño. Dos niñas en una cama de cristal; una anciana con perlas negras en el brazo.",
    next: "p38"
  },
  p38: {
    who: "Abuela",
    text: "Legend nació en una familia de actores sin talento. Se enamoró de una joven cuyo padre jamás le permitiría casarse con un pobre.",
    next: "p39"
  },
  p39: {
    who: "Abuela",
    text: "Para hacerse famoso, buscó a una mujer que entendía de hechizos y le pidió un deseo imposible: que sus espectáculos fueran legendarios.",
    next: "p40"
  },
  p40: {
    who: "Tella niña",
    text: "¿Y se lo concedió?",
    next: "p41"
  },
  p41: {
    who: "Abuela",
    text: "Sí, pero con un precio. Cuanto más actuara, más se convertiría en los papeles que interpretaba. Y no pudo tener la fama y el amor a la vez. Por eso nadie sabe cuál es su verdadero nombre. Recordad, niñas: todo deseo cobra su peso.",
    next: "p42"
  },
  p42: {
    who: null,
    text: "El sueño se disuelve. Se oye chapotear.",
    next: "p43"
  },
  p43: {
    cg: "cg02",
    who: null,
    text: "Scarlett despertó con el cuerpo meciéndose. Estaba en una barca diminuta, en mitad de un mar de color rosa.",
    next: "p44"
  },
  p44: {
    who: "Scarlett",
    sfx: "una bofetada",
    text: "(abofeteando a Julián) ¡Canalla! ¿Dónde está mi hermana?",
    next: "p45"
  },
  p45: {
    who: null,
    text: "Julián se lleva la mano a la mejilla roja. No devuelve el golpe.",
    next: "p46"
  },
  p46: {
    who: "Julián",
    text: "Jamás he pegado a una mujer. Relájate, Crimson.",
    next: "p47"
  },
  p47: {
    who: "Scarlett",
    text: "Me llamo Scarlett.",
    next: "p48"
  },
  p48: {
    who: "Julián",
    text: "(con media sonrisa) Viene a ser lo mismo. Escarlata, carmesí… dos formas de nombrar el rojo.",
    next: "p49"
  },
  p49: {
    who: null,
    text: "Desde ese momento, Julián la llamaría Crimson, como un apodo que ella fingía no soportar.",
    next: "p50"
  },
  p50: {
    who: "Julián",
    text: "Tu hermana ya está en la isla. En esta barca solo caben dos. Y antes de que estalles: Tella dejó tu cuarto patas arriba y una nota de rescate, para que tu padre crea que os han secuestrado y tarde en descubrir la verdad.",
    next: "p51"
  },
  p51: {
    who: "Scarlett",
    text: "(contando días) Hoy es día trece. La boda es el veinte. Solo puedo quedarme hasta el primer anochecer. Encuentro a Tella y volvemos.",
    next: "p52"
  },
  p52: {
    who: "Julián",
    text: "(llevándose la mano al corazón) Por mi honor.",
    next: "p53"
  },
  p53: {
    who: null,
    text: "Sobre el horizonte, entre nubes de bronce, aparece una isla de montañas verdes y una cascada azul iridiscente.",
    next: "p54"
  },
  p54: {
    who: null,
    text: "La isla de los Sueños. El hogar privado de Legend. Scarlett jamás había visto colores tan vivos. Ni tampoco tanto frío.",
    next: "p55"
  },
  p55: {
    cg: null,
    left: "s02",
    right: "j01",
    who: null,
    flash: "blue",
    text: "De pronto el mar rosa se vuelve de hielo. Algo enorme roza la barca por debajo y la madera cruje: la isla no deja entrar a nadie sin permiso.",
    next: "p56"
  },
  p56: {
    right: "j02",
    who: "Julián",
    text: "(gritando) ¡Es la isla, Crimson! ¡Los arrecifes han partido la barca! ¡Nada hacia la orilla y no sueltes las entradas!",
    next: "p57"
  },
  p57: {
    right: "j01",
    who: null,
    text: "La barca se hunde. Scarlett y Julián nadan hasta una playa de nieve intacta. Julián rasga el vestido empapado para que ella pueda moverse. Scarlett busca huellas de Tella y no las encuentra.",
    next: "p58"
  },
  p58: {
    who: "Scarlett",
    text: "No hay ni una pisada. Tella no ha pasado por aquí.",
    next: "p59"
  },
  p59: {
    who: null,
    text: "Tiritando, siguen la orilla hasta que ven una luz entre la nieve: el humo de una chimenea sale de una tienda de relojes abandonada, con la puerta entreabierta.",
    next: "p60"
  },
  p60: {
    who: "Julián",
    text: "Alguien ha encendido el fuego justo para nosotros. Eso nunca es buena señal.",
    next: "p61"
  },
  p61: {
    who: "Scarlett",
    text: "Entonces nos esperan. Y si nos quedamos aquí, nos congelamos.",
    next: "p62"
  },
  p62: {
    bg: "b15",
    who: null,
    text: "Una tienda de relojes abandonada, con chimenea encendida. Sobre la mesa: ropa seca, rosas rojas y una nota de bordes dorados.",
    next: "p63"
  },
  p63: {
    who: "Nota de Legend",
    text: "Cuánto me complace que consiguiera llegar. — Legend",
    next: "p64"
  },
  p64: {
    left: "s01",
    who: null,
    flash: "red",
    text: "El vestido beige que Scarlett se pone se transforma solo en un vestido guinda, ajustado.",
    next: "p65"
  },
  p65: {
    right: "j07",
    who: "Julián",
    text: "(guardándose un reloj de bolsillo) Haz lo que quieras, Crimson, pero ten cuidado en quién confías. Aquí casi nadie es lo que parece.",
    next: "p66"
  },
  p66: {
    bg: "b03",
    right: "jo1",
    who: null,
    text: "Anochece. En la verja de la casa de las torretas, una chica de piel oscura llega en monociclo. Los faroles se encienden, dorados y azules.",
    next: "p67"
  },
  p67: {
    who: "Jovan",
    text: "¡Bienvenidos! Llegáis justo a tiempo. Tengo que ver vuestras entradas.",
    next: "p68"
  },
  p68: {
    left: "s02",
    who: "Scarlett",
    text: "(por lo bajo) Las entradas… las llevaba Julián.",
    next: "p69"
  },
  p69: {
    right: "j01",
    who: "Julián",
    text: "(rodeándola con el brazo) No te preocupes, amor. Sígueme el juego. (a Jovan, enseñando dos entradas arrugadas) Mi prometida, la señorita Dragna, invitada especial del maestro Legend.",
    next: "p70"
  },
  p70: {
    right: "jo1",
    who: null,
    text: "Una de las entradas no lleva nombre. Scarlett la creía del conde. Julián la ha usado como pasaporte propio y se ha inventado un compromiso que ella detesta: otra mentira en una isla llena de ellas.",
    next: "p71"
  },
  p71: {
    who: "Jovan",
    text: "(sonriendo) ¡Los invitados especiales de Legend! Antes de dejaros pasar, tengo que decir el discurso. Legend quiere que se oiga dos veces.",
    next: "p72"
  },
  p72: {
    right: "jo2",
    who: null,
    text: "Jovan pedalea cada vez más rápido.",
    next: "p73"
  },
  p73: {
    who: "Jovan",
    text: "¡Bienvenidos, bienvenidos a Caraval! Aquí vais a vivir más maravillas que en toda una vida. Pero no lo olvidéis: es una representación, no la realidad. Los sueños pueden tornarse pesadillas cuando la gente no quiere despertar.",
    next: "p74"
  },
  p74: {
    who: null,
    text: "La verja se abre. Dos caminos: uno de cera plateada, a la izquierda, para los participantes; otro de farolillos naranjas, a la derecha, para los espectadores.",
    next: "p75"
  },
  p75: {
    right: "j01",
    who: "Julián",
    text: "No me digas que piensas mirar desde la barrera.",
    next: "p76"
  },
  p76: {
    left: "s03",
    who: "Scarlett",
    text: "(tras un instante) Por supuesto que no.",
    next: "p77"
  },
  p77: {
    left: "s01",
    right: "r01",
    who: null,
    text: "Cambio de plano: las cortinas del balcón se abren solas. Dentro, un niño con sombrero de copa espera junto a una mesa con dos pergaminos.",
    next: "p78"
  },
  p78: {
    who: "Rupert",
    text: "Podéis llamarme Rupert. Antes de empezar, repaso las reglas.",
    next: "p79"
  },
  p79: {
    who: "Scarlett",
    text: "Eso ya nos lo han dicho en la entrada.",
    next: "p80"
  },
  p80: {
    who: "Rupert",
    text: "(repitiendo el discurso de Jovan palabra por palabra) Legend quiere que se oiga dos veces.",
    next: "p81"
  },
  p81: {
    who: null,
    text: "Rupert explica por fin qué es Caraval: cada año, Legend monta un misterio. Los invitados, que viajan desde todos los rincones, lo resuelven a lo largo de cinco noches. Solo hay un premio: un deseo. Muy pocos lo ganan y muchos lo buscan.",
    next: "p82"
  },
  p82: {
    right: "r02",
    who: "Rupert",
    text: "Se reciben pistas por el camino. Y todos firman un contrato, con una gota de sangre al final.",
    next: "p83"
  },
  p83: {
    left: "s02",
    who: "Scarlett",
    text: "¿Sangre? ¿Para qué?",
    next: "p84"
  },
  p84: {
    who: "Rupert",
    text: "(con voz aburrida) El contrato confirma que habéis oído las normas dos veces y que ni Caraval ni el maestro Legend se hacen responsables de accidentes, demencia o muerte.",
    next: "p85"
  },
  p85: {
    who: "Scarlett",
    text: "Pero habéis dicho que nada es real.",
    next: "p86"
  },
  p86: {
    who: "Rupert",
    text: "A veces la gente confunde la fantasía con la realidad. Rara vez pasa. Si os preocupa, podéis quedaros como simples espectadores.",
    next: "p87"
  },
  p87: {
    left: "s01",
    who: null,
    text: "Julián se pincha el dedo sin pensarlo. Scarlett duda. Piensa en Tella. Piensa en su boda y en la fecha de vuelta.",
    next: "nombre"
  },
  nombre: {
    who: "Rupert",
    input: true,
    text: "(mirando de pronto a la cámara) Y tú, que miras por encima de su hombro. En Caraval hasta el que observa deja constancia. ¿Cómo te llamas?",
    next: "p89"
  },
  p89: {
    who: "Rupert",
    flash: "gold",
    text: "Encantado, {n}. El nombre aparece en el pergamino con tinta plateada. Tú aconsejarás a la señorita Dragna esta noche. Una gota para cada uno.",
    next: "p90"
  },
  p90: {
    who: null,
    flash: "gold",
    text: "Rupert pincha el dedo de Scarlett. Apaga todas las luces durante un instante. Cuando regresan, el mundo es más brillante. Scarlett saborea el rojo de las cortinas: tarta de chocolate empapada en vino.",
    next: "p91"
  },
  p91: {
    who: null,
    text: "Es el primer sorbito de magia de Caraval. Un sabor que no sabe a vino ni a chocolate, sino a pura euforia, y que nadie sabe de dónde viene.",
    next: "p92"
  },
  p92: {
    who: "Rupert",
    text: "El concurso empieza oficialmente mañana al atardecer y termina el día diecinueve al amanecer. Os doy una tarjeta a cada uno, con el nombre de vuestra posada: La Serpiente de Cristal.",
    next: "p93"
  },
  p93: {
    who: "Rupert",
    text: "Allí hallaréis vuestra primera pista, pero solo si os registráis antes del alba. Recordad: no dejéis que vuestros ojos o vuestros sentimientos os engañen.",
    next: "p94"
  },
  p94: {
    left: "s02",
    right: null,
    who: null,
    sfx: "un aleteo",
    text: "Rupert se sube a la barandilla y salta. Scarlett grita. Su frac se convierte en alas grises y planea sobre la ciudad.",
    next: "p95"
  },
  p95: {
    right: "j01",
    who: "Julián",
    text: "Tranquila. Es solo una salida teatral.",
    next: "p96"
  },
  p96: {
    who: null,
    text: "Scarlett aprendió así una norma que aún no entendía: en Caraval, todo puede ser verdad o mentira, y quien juega tiene que decidir en qué creer.",
    next: "n1a"
  },
  n1a: {
    bg: "b04",
    night: 1,
    start: true,
    left: "s01",
    right: "j01",
    who: null,
    text: "En Caraval las puertas se cierran al alba y no se abren hasta el ocaso. Un toque de queda al revés, para que de día nadie descubra los trucos. Scarlett y Julián han llegado en una barca de media luna, con los faroles de los canales apagándose sobre sus cabezas.",
    next: "n12"
  },
  n12: {
    right: null,
    who: null,
    text: "Julián empuja a Scarlett dentro de La Serpiente. La puerta se cierra de golpe, con él todavía fuera.",
    next: "n13"
  },
  n13: {
    who: "Scarlett",
    text: "(a la puerta, que tiene un cerrojo vivo en forma de serpiente) Ábrele. Está ahí fuera.",
    next: "n14"
  },
  n14: {
    who: null,
    sfx: "campanas",
    text: "Las campanas anuncian el alba. Scarlett jamás se ha atrevido a gritar a nadie, pero esta vez lo hace.",
    next: "n15"
  },
  n15: {
    left: "s03",
    who: "Scarlett",
    text: "Soy Scarlett Dragna, invitada especial de Legend de Caraval. ¡Y él es mi prometido!",
    next: "n16"
  },
  n16: {
    right: "j01",
    who: null,
    text: "El cerrojo se desliza. Julián entra tambaleándose, sin aliento.",
    next: "n17"
  },
  n17: {
    right: "j06",
    who: "Julián",
    text: "(en un susurro, rozándole el oído) Mi pequeña mentirosa. Gracias.",
    next: "n18"
  },
  n18: {
    left: "s01",
    right: null,
    who: null,
    text: "La posada reparte las llaves como si ella y Julián fueran pareja: la habitación ocho y la nueve, unidas por una puerta oculta. Scarlett se niega a dormir allí.",
    next: "n19"
  },
  n19: {
    left: "s06",
    who: null,
    text: "En la cama aparece un sobre con su nombre: la primera pista. Dentro hay una llave con el número cinco y un papel atado: Donatella Dragna.",
    next: "n110"
  },
  n110: {
    left: "s02",
    who: null,
    sfx: "golpes tras la puerta",
    text: "Scarlett corre hasta la puerta cinco. Dentro, golpes y la voz sofocada de Tella.",
    next: "n111"
  },
  n111: {
    who: "Tella (desde dentro)",
    text: "¡Scar, no entres! Si abres esa puerta, no volveré a hablarte en la vida.",
    next: "n112"
  },
  n112: {
    who: "Voz desconocida",
    text: "(de hombre, joven) Ya has oído a tu hermana.",
    next: "n113"
  },
  n113: {
    left: "s04",
    who: null,
    text: "Scarlett se retira, dolida y aliviada a la vez. Se queda dormida en el suelo del pasillo.",
    next: "n114"
  },
  n114: {
    left: "s01",
    right: "d01",
    who: null,
    text: "Una luz de lámpara. Un joven vestido de negro, con tatuajes que le suben por los brazos y una rosa negra en el dorso de la mano, la despierta con suavidad.",
    next: "n115"
  },
  n115: {
    who: "Dante",
    text: "No tienes por qué dormir aquí. Yo estoy en la once. Quédate con mi cama, yo dormiré con mi hermana. Si luego quieres cenar, me encontrarás en la Taberna de Cristal.",
    next: "n116"
  },
  n116: {
    right: null,
    who: null,
    flash: "white",
    text: "Scarlett duerme todo el día en su cuarto. Al despertar, a punto de caer la noche, nota que su vestido ha cambiado solo: blanco, con cintas rojas.",
    next: "n117"
  },
  n117: {
    bg: "b05",
    left: "s02",
    who: null,
    flash: "red",
    text: "Scarlett pasa junto a la habitación cinco. La puerta está entreabierta, con luz verde. Dentro todo está revuelto: plumas, la cama rota, el armario destrozado. Varios participantes buscan «pistas» entre las cosas de Tella.",
    next: "n118"
  },
  n118: {
    who: "Participante",
    text: "(mostrando una llave de cristal verde) ¡Mira, es otra pista!",
    next: "n119"
  },
  n119: {
    left: "s03",
    who: "Scarlett",
    text: "¡No son pistas! Son las cosas de mi hermana.",
    next: "n120"
  },
  n120: {
    who: null,
    sfx: "pasos que se alejan",
    text: "Un hombre con bombín marrón recoge del suelo unos pendientes de cristal rojo y sale corriendo. Son las piedras de escarlata de su madre.",
    next: "n121"
  },
  n121: {
    left: "s01",
    right: "d02",
    who: null,
    text: "Aparece Dante, el joven de la rosa negra, con gesto serio y preocupado. Detrás de él, Julián, apoyado en la pared.",
    next: "c1"
  },
  c1: {
    bg: "b05",
    cg: null,
    left: "s01",
    right: "d02",
    who: null,
    text: "ELECCIÓN 1 — ¿Qué haría Scarlett?",
    choices: [
      { t: "Aceptar la invitación de Dante y dejar que la gente siga buscando por su cuenta.", next: "f1a" },
      { t: "Plantar cara a los saqueadores, recoger lo que pueda de las cosas de Tella y perseguir al ladrón de los pendientes.", next: "g1_1" },
      { t: "Bajar a la taberna a preguntar por Tella, sin tocar nada.", next: "f1c" }
    ]
  },
  f1a: {
    left: "s02",
    right: "j05",
    fail: true,
    text: "Dante sonríe y la lleva por un pasillo de espejos. Al volver, el cuarto está vacío. Julián la mira con lástima.",
    moral: "Scarlett jamás deja que otros decidan por su hermana.",
    retry: "c1"
  },
  f1c: {
    left: "s04",
    right: null,
    fail: true,
    text: "En la taberna nadie sabe nada. Cuando sube, el cuarto está en silencio y las pistas se han ido.",
    moral: "Scarlett protege lo que ama, aunque sea un recuerdo.",
    retry: "c1"
  },
  g1_1: {
    left: "s03",
    right: null,
    who: null,
    flash: "blue",
    text: "Scarlett grita por primera vez en años. Recoge lo que puede y persigue al ladrón hasta la escalera, pero se le escapa entre la gente. Cuando vuelve, no queda casi nada.",
    next: "g1_2"
  },
  g1_2: {
    left: "s02",
    who: null,
    text: "Entre los restos encuentra una pequeña estampa de Tella, caída al suelo.",
    next: "g1_3"
  },
  g1_3: {
    right: "j06",
    who: "Julián",
    text: "Solo es un juego, Crimson. Pero ¿has leído tu pista de verdad?",
    next: "g1_4"
  },
  g1_4: {
    left: "s06",
    right: "j01",
    who: null,
    text: "Scarlett acerca el papel atado a la llave a una lámpara de cristales. Aparecen letras doradas.",
    next: "g1_5"
  },
  g1_5: {
    who: "Pista",
    text: "Con Legend fue vista la chica por última vez.",
    next: "g1_6"
  },
  g1_6: {
    who: null,
    text: "Las letras cambian y explican las reglas: cinco pistas, cinco noches. La segunda estaba entre lo que Tella dejó al irse, es decir, entre los restos de su cuarto.",
    next: "g1_7"
  },
  g1_7: {
    who: null,
    text: "La tercera tendrá que ganársela. La cuarta le costará algo valioso. La quinta exigirá un salto de fe.",
    next: "g1_8"
  },
  g1_8: {
    left: "s02",
    right: null,
    who: "Scarlett",
    text: "(mirando la estampa) Si no la encuentro, desaparecerá como mamá.",
    next: "g1_9"
  },
  g1_9: {
    who: null,
    clue: 1,
    text: "Scarlett acaba de entender su misión: Tella no está en su cuarto. Alguien se la ha llevado como parte del concurso. Y solo tiene hasta la última noche para encontrarla y llegar a tiempo a su boda.",
    next: "n2a"
  },
  n2a: {
    bg: "b06",
    night: 2,
    start: true,
    left: "s01",
    right: null,
    who: null,
    text: "Esa mañana, Scarlett despertó con un jarrón de cristal junto a la cama. Dentro, cuatro rosas de pétalos blancos con la punta roja: una por cada noche que queda.",
    next: "n22"
  },
  n22: {
    who: null,
    text: "Es el día quince. El concurso termina al amanecer del diecinueve y su boda es el veinte, así que ella tiene que dejar la isla, como tarde, al alba del dieciocho. El tiempo corre más rápido que ella.",
    next: "n23"
  },
  n23: {
    right: "a01",
    who: null,
    text: "Scarlett, con un vestido distinto cada vez que se emociona, espera sentada en la taberna. Se supone que Julián la buscaría allí. Una joven de ojos negros, brillantes como ópalos, se sienta a su lado con un cuaderno gastado.",
    next: "n24"
  },
  n24: {
    who: "Aiko",
    text: "Puedes llamarme Aiko. Y puede que no quiera nada de ti.",
    next: "n25"
  },
  n25: {
    who: "Scarlett",
    text: "Busco a mi hermana. Solo tengo unas pocas noches.",
    next: "n26"
  },
  n26: {
    who: "Aiko",
    text: "Y llevas una esperando aquí. La gente viene de muy lejos para que le pasen cosas, y tú te sientas a mirar. ¿Esperas a alguien que llega tarde, o es que te has adelantado tú?",
    next: "n27"
  },
  n27: {
    right: "a02",
    who: null,
    text: "Aiko pasa unas páginas del cuaderno ante los ojos de Scarlett. Dibujos de una chica en una barca, con un joven que rema.",
    next: "n28"
  },
  n28: {
    who: "Aiko",
    text: "Hay quien llama a esto un cuento. Yo lo llamo mapa. Puedo enseñártelo, pero antes tienes que levantarte. Yo creo en decir que sí siempre que se pueda.",
    next: "n29"
  },
  n29: {
    left: "s05",
    who: null,
    flash: "rose",
    text: "Scarlett tiene mil razones para negarse: no se fía de una desconocida en una isla de mentirosos. Pero los colores del mundo se agitan en su interior, como no lo hacían desde niña.",
    next: "c2"
  },
  c2: {
    bg: "b06",
    cg: null,
    left: "s05",
    right: "a02",
    who: null,
    text: "ELECCIÓN 2 — ¿Qué haría Scarlett?",
    choices: [
      { t: "Seguir esperando en la taberna a que aparezcan Julián o Dante.", next: "f2a" },
      { t: "Aceptar el trato de Aiko, decir que sí y seguirla a ver adónde la lleva.", next: "g2_1" },
      { t: "Arrebatarle el cuaderno a Aiko cuando se descuide.", next: "f2c" }
    ]
  },
  f2a: {
    left: "s01",
    right: null,
    fail: true,
    text: "Las horas pasan, la taberna se vacía y Aiko se marcha con su cuaderno.",
    moral: "Esperar fue lo que Scarlett hizo toda su vida. Esta noche no.",
    retry: "c2"
  },
  f2c: {
    left: "s02",
    right: "a01",
    fail: true,
    text: "El cuaderno se deshace en pétalos negros entre sus dedos.",
    moral: "Scarlett no roba. Negocia.",
    retry: "c2"
  },
  g2_1: {
    left: "s05",
    right: "a01",
    who: null,
    flash: "gold",
    text: "Scarlett se pone de pie. Algo, dentro de ella, se enciende.",
    next: "g2_2"
  },
  g2_2: {
    bg: "b07",
    who: null,
    text: "Aiko compra un gofre con chocolate y sigue caminando. Un tiovivo hecho de rosas rojas gira cada vez más rápido. Los pétalos caen sobre el postre, sobre el suelo, hasta cubrirlo de rojo. El tiovivo queda desnudo, solo con espinas.",
    next: "g2_3"
  },
  g2_3: {
    right: "a02",
    who: "Aiko",
    text: "Mira bien, {n}. Nadie te enseña lo que tienes delante a menos que se lo pidas. (le ofrece el cuaderno) Puedes verlo. Mi precio es pequeño: comprarte dos vestidos.",
    next: "g2_4"
  },
  g2_4: {
    who: "Scarlett",
    text: "¿Dos vestidos? ¿Qué sacas tú de eso?",
    next: "g2_5"
  },
  g2_5: {
    who: "Aiko",
    text: "Soy artista. No soporto que tu vestido cambie a mitad de escena. Con otro que escojas tú, mis dibujos no se confundirán.",
    next: "g2_6"
  },
  g2_6: {
    right: "a01",
    who: null,
    text: "Scarlett acepta. Es una tontería, se dice. Pero cada vez que Scarlett duda, el vestido cambia de color. Hoy se parece a un luto.",
    next: "g2_7"
  },
  g2_7: {
    bg: "b08",
    left: "s02",
    who: null,
    text: "Dentro de la tienda de cristal, vestidos de todos los colores, con precios extraños: un miedo, un secreto, un arrepentimiento. Una estatua de granito sujeta un cartel. Scarlett reconoce a la joven que fingía estar embarazada la noche anterior.",
    next: "g2_8"
  },
  g2_8: {
    who: "Aiko",
    text: "No te preocupes, volverá a ser carne cuando termine Caraval.",
    next: "g2_9"
  },
  g2_9: {
    who: null,
    sfx: "campanillas de plata",
    text: "Tras el mostrador, una balanza dorada con un corazón humano en un platillo. Scarlett elige un vestido rosa, y otro con cuentas color champán.",
    next: "g2_10"
  },
  g2_10: {
    who: "Dependienta (voz)",
    text: "Pagan sus vestidos con tu mayor temor y tu mayor deseo. O con tiempo: dos días de vida por vestido.",
    next: "g2_11"
  },
  g2_11: {
    left: "s02",
    who: "Scarlett",
    text: "(sujetando la balanza) Mi mayor temor es que a mi hermana le pase algo malo y yo no pueda protegerla.",
    next: "g2_12"
  },
  g2_12: {
    who: null,
    text: "La balanza se equilibra.",
    next: "g2_13"
  },
  g2_13: {
    who: "Scarlett",
    text: "Mi mayor deseo es encontrar a mi hermana.",
    next: "g2_14"
  },
  g2_14: {
    who: null,
    text: "La balanza no se mueve. Scarlett lo repite tres veces, cada vez con más fuerza.",
    next: "g2_15"
  },
  g2_15: {
    who: "Dependienta (voz)",
    text: "La balanza no miente. Si tu deseo fuera de verdad lo que dices, se equilibraría. Necesitas otra respuesta, o pagas con dos días de vida.",
    next: "g2_16"
  },
  g2_16: {
    who: null,
    text: "Scarlett aprieta los nudillos. Quiere a Tella más que a nada en el mundo, pero la balanza ha descubierto que no es lo único que desea. Y no pensaba admitirlo, ni siquiera ante sí misma.",
    next: "g2_17"
  },
  g2_17: {
    left: "s03",
    who: "Scarlett",
    text: "Muy bien. Pagaré con tiempo.",
    next: "g2_18"
  },
  g2_18: {
    left: "s02",
    who: null,
    flash: "bw",
    text: "Tres gotas de sangre sobre el corazón de la balanza. El mundo se vuelve borroso. Scarlett se tambalea.",
    next: "g2_19"
  },
  g2_19: {
    right: "a03",
    who: "Aiko",
    text: "(sujetándola, con los ojos de pronto negros) Tu cuerpo morirá hasta el ocaso del día dieciocho, pero tu mente seguirá soñando. Tienes que llegar a tu cama antes de que sea tarde. Muerde esto.",
    next: "g2_20"
  },
  g2_20: {
    right: "a04",
    who: null,
    flash: "bw",
    text: "Aiko le mete un terrón de azúcar en la boca. La pantalla se queda en blanco y negro.",
    next: "g2_21"
  },
  g2_21: {
    who: "Scarlett",
    text: "(arrastrando las palabras) Me has engañado.",
    next: "g2_22"
  },
  g2_22: {
    who: "Aiko",
    text: "Yo no sabía que no sabrías responder. Cuando despiertes, búscame en el mundo de los sueños. Ahí verás todo mi cuaderno.",
    next: "g2_23"
  },
  g2_23: {
    bg: "b05",
    left: "s04",
    right: "d04",
    who: null,
    clue: 2,
    text: "En la habitación, en penumbra, un joven recoge el vestido rosa que Scarlett ha dejado caer y la sostiene del brazo hasta la posada. Es Dante. Scarlett no recuerda nada del camino.",
    next: "n3a"
  },
  n3a: {
    bg: "b10",
    night: 3,
    start: true,
    left: "s01",
    right: null,
    who: null,
    text: "Scarlett despierta en el ocaso del día diecisiete, con el cuerpo de nuevo en su sitio. Quedan dos noches.",
    next: "n32"
  },
  n32: {
    who: null,
    text: "El dinero no sirve en Caraval: las monedas son los secretos, el tiempo y la sangre. La tercera pista no se encuentra, se gana, y Scarlett ha empezado a sospechar que lo único que Legend quiere de ella es la verdad.",
    next: "n33"
  },
  n33: {
    right: "j01",
    who: null,
    text: "Julián la espera a la salida de La Serpiente y la lleva hasta el patio de las carpas.",
    next: "n34"
  },
  n34: {
    who: "Julián",
    text: "Mira, Crimson. Carpas de todo tipo. Besos, sueños, futuros… No me digas que no te tienta ninguna.",
    next: "n35"
  },
  n35: {
    left: "s05",
    who: "Scarlett",
    text: "(sonrojándose) Solo miraba la de color ciruela.",
    next: "n36"
  },
  n36: {
    right: "j06",
    who: "Julián",
    text: "Si necesitas práctica antes de la boda, me ofrezco gratis.",
    next: "n37"
  },
  n37: {
    left: "s01",
    who: "Scarlett",
    text: "Eres insoportable.",
    next: "n38"
  },
  n38: {
    right: "j01",
    who: "Julián",
    text: "Y tu prometido, ¿lo has visto alguna vez? Podría ser realmente feo.",
    next: "n39"
  },
  n39: {
    who: "Scarlett",
    text: "Sus cartas son amables y atentas. Eso me basta.",
    next: "n310"
  },
  n310: {
    who: "Julián",
    text: "(levantando un dedo) Es conde, noble, y casa a su futura esposa sin conocerla. Alguien así no puede ser honesto.",
    next: "n311"
  },
  n311: {
    left: "s02",
    right: "j07",
    who: null,
    text: "Scarlett se calla. Odia que Julián diga justo lo que ella teme. Julián, por una vez, tampoco bromea.",
    next: "n312"
  },
  n312: {
    right: "n01",
    who: null,
    text: "Un hombre de mirada tranquila y aire misterioso sale de una carpa roja, como si llevara toda la noche esperando a Scarlett.",
    next: "n313"
  },
  n313: {
    who: "Nigel",
    text: "¿Te gustaría conocer tu futuro?",
    next: "n314"
  },
  n314: {
    right: "j01",
    who: "Julián",
    text: "Prefiero que el mío siga siendo una sorpresa. Entra tú. Te espero aquí, Crimson.",
    next: "n315"
  },
  n315: {
    right: null,
    who: null,
    text: "Scarlett duda. Pero ayer, por miedo, perdió la oportunidad de cerrar un trato. Y la pista de esta noche tiene que ganársela.",
    next: "n316"
  },
  n316: {
    bg: "b09",
    left: "s01",
    right: "n01",
    who: "Nigel",
    text: "Me llamo Nigel. Siéntate.",
    next: "n317"
  },
  n317: {
    who: "Scarlett",
    text: "Prefiero quedarme de pie. ¿Dónde está tu bola de cristal? ¿Y las cartas?",
    next: "n318"
  },
  n318: {
    right: "n02",
    who: "Nigel",
    text: "Veo miedo en tus ojos. Miras la salida sin parar, como quien se siente atrapada. Y, aunque no lo digas, deseas amor y protección.",
    next: "n319"
  },
  n319: {
    who: "Scarlett",
    text: "¿Es eso lo que quieren todas las chicas?",
    next: "n320"
  },
  n320: {
    who: "Nigel",
    text: "Unos quieren poder. Otros, placer. Tú, ninguna de las dos cosas. Yo no leo el destino, solo el futuro.",
    next: "n321"
  },
  n321: {
    who: "Nigel",
    text: "El futuro sabe lo que queremos, a menos que haya algo más grande en el camino. Cada persona puede cambiar su destino si lucha por lo que desea más que a nada.",
    next: "n322"
  },
  n322: {
    who: "Scarlett",
    text: "¿Cuánto cuesta?",
    next: "n323"
  },
  n323: {
    right: "n01",
    who: "Nigel",
    text: "Unas cuantas respuestas. Por cada una sincera que me des, te daré una a cambio.",
    next: "n324"
  },
  n324: {
    cg: "cg03",
    left: null,
    right: null,
    who: null,
    flash: "violet",
    text: "Nigel agita el humo del incienso. Scarlett nota cómo sus palabras salen solas.",
    next: "n325"
  },
  n325: {
    who: "Nigel",
    text: "Empezaré fácil. Tu acompañante. ¿Qué sientes por él?",
    next: "n326"
  },
  n326: {
    who: "Scarlett",
    text: "Que es egoísta, deshonesto y oportunista. (el humo la empuja a seguir) Y que es la persona más atractiva que he visto en mi vida.",
    next: "n327"
  },
  n327: {
    who: "Nigel",
    text: "Interesante. Ahora haz tus dos preguntas.",
    next: "n328"
  },
  n328: {
    who: "Scarlett",
    text: "(con prisa) El hombre con el que me voy a casar… ¿es bueno y honesto?",
    next: "n329"
  },
  n329: {
    who: "Nigel",
    text: "Nadie es del todo honesto, ni siquiera consigo mismo. Y «bueno» significa cosas distintas. El hombre con el que te vas a casar no es lo que tú llamarías bueno. Lo fue, pero dejó ese camino.",
    next: "n330"
  },
  n330: {
    who: null,
    text: "Scarlett se arrepiente al instante: ha gastado una pregunta en sí misma y no en Tella. Insiste en que él le debe otra respuesta.",
    next: "n331"
  },
  n331: {
    who: "Nigel",
    text: "(dándole la espalda) Yo no te debo nada.",
    next: "c3"
  },
  c3: {
    bg: "b09",
    cg: null,
    left: "s02",
    right: "n02",
    who: null,
    text: "ELECCIÓN 3 — ¿Qué haría Scarlett?",
    choices: [
      { t: "Marcharse enfadada, convencida de que todo es solo fantasía.", next: "f3a" },
      { t: "Detener a Nigel y confesarle lo que de verdad la asusta, aunque duela.", next: "g3_1" },
      { t: "Exigirle la respuesta como si se la debiera.", next: "f3c" }
    ]
  },
  f3a: {
    bg: "b10",
    left: "s01",
    right: null,
    fail: true,
    text: "Scarlett sube las escaleras y, al volverse, la carpa ya no está.",
    moral: "Scarlett lleva años huyendo de lo que le da miedo. Esta noche no puede.",
    retry: "c3"
  },
  f3c: {
    bg: "b09",
    left: "s03",
    right: "n03",
    fail: true,
    text: "Nigel levanta una ceja y sonríe. El humo se disipa.",
    moral: "Quien exige no gana. Quien confiesa, sí.",
    retry: "c3"
  },
  g3_1: {
    left: "s01",
    right: "n02",
    who: null,
    text: "Scarlett se detiene. Piensa en su boda, en la cadena que lleva años sintiendo en el cuello.",
    next: "g3_2"
  },
  g3_2: {
    left: "s05",
    who: "Scarlett",
    text: "Es el corazón. Cada vez que lo veía en tus labios pensaba en mi boda. Quiero casarme, de verdad. Pero nunca he visto a mi prometido, y no sé nada de él. (en voz baja) Estoy asustada.",
    next: "g3_3"
  },
  g3_3: {
    right: "n03",
    who: null,
    text: "Nigel se vuelve despacio. Sus ojos de estrellas negras se suavizan.",
    next: "g3_4"
  },
  g3_4: {
    who: "Nigel",
    text: "Si quieres ganar este concurso, olvídate de tu boda. Y si quieres encontrar a tu hermana, no la hallarás en este castillo. Sigue al chico del corazón negro.",
    next: "g3_5"
  },
  g3_5: {
    who: "Scarlett",
    text: "¿Es esa la tercera pista?",
    next: "g3_6"
  },
  g3_6: {
    right: null,
    who: null,
    flash: "violet",
    text: "Nigel ya no está. Solo quedan velas apagadas y una neblina violeta.",
    next: "g3_7"
  },
  g3_7: {
    bg: "b10",
    left: "s01",
    who: null,
    text: "Scarlett sube de nuevo al patio. Se ha ganado la pista a cambio de una verdad que ni ella se había atrevido a decir. Y ahora sabe que, en Caraval, decir lo que sientes es la única moneda que no se gasta.",
    next: "g3_8"
  },
  g3_8: {
    left: "s06",
    right: "j01",
    who: null,
    clue: 3,
    text: "Dos candidatos en su mente: el tatuaje de rosa negra de Dante… y el joven que la espera junto a la carpa de los besos.",
    next: "n4a"
  },
  n4a: {
    bg: "b18",
    cg: null,
    night: 4,
    start: true,
    left: "s01",
    right: "j01",
    who: null,
    text: "Al salir de la posada, el aire huele a lavanda, anís y ciruelas podridas: el perfume del gobernador. Scarlett aún no lo sabe, pero su padre ha llegado a la isla.",
    next: "n42"
  },
  n42: {
    right: "a01",
    who: null,
    text: "Scarlett y Julián se detienen ante una sombrerería con forma de sombrero de copa, rodeada de flores negras. Cae una lluvia de plata. Una figura aparece junto a ellos.",
    next: "n43"
  },
  n43: {
    who: "Aiko",
    text: "Os aconsejo que no entréis. Esta noche ahí dentro no hay ninguna ganga. Y me gusta tu vestido, Scarlett.",
    next: "n44"
  },
  n44: {
    right: "j02",
    who: "Julián",
    text: "(receloso) ¿Os conocéis?",
    next: "n45"
  },
  n45: {
    right: "a01",
    who: "Aiko",
    text: "Fuimos de compras. (mira al cielo) La lluvia se lleva la magia. Os dejo.",
    next: "n46"
  },
  n46: {
    left: "s03",
    right: "j01",
    who: "Scarlett",
    text: "(empujando la puerta) La quinta pista exige un salto de fe. Tengo que entrar.",
    next: "n47"
  },
  n47: {
    bg: "b16",
    right: "c01",
    who: null,
    text: "Dentro, sombreros de colores, pajareras de cintas y botones de oro. Junto a una pared, un caballero con frac rojo oscuro, sombrero de copa y un parche negro en el ojo. Su otro ojo es verde como una esmeralda.",
    next: "n48"
  },
  n48: {
    left: "s02",
    who: "Scarlett",
    text: "(en un suspiro) ¿Legend?",
    next: "n49"
  },
  n49: {
    who: "Conde",
    text: "Me halaga, pero creo que me confunde. (le besa la mano con una lentitud calculada)",
    next: "n410"
  },
  n410: {
    who: "Julián",
    text: "(rodeando a Scarlett con un brazo) Le agradecería que dejara de mirar así a mi prometida.",
    next: "n411"
  },
  n411: {
    who: "Conde",
    text: "Qué curioso. Yo estaba convencido de que era mía. Conde Nicolas d'Arcy, señorita Dragna.",
    next: "n412"
  },
  n412: {
    who: null,
    text: "Scarlett se queda helada. Después de siete años de cartas amables, el hombre al que iba a casarse la estaba esperando. Y no se parece nada a sus palabras.",
    next: "n413"
  },
  n413: {
    right: "g01",
    who: null,
    flash: "violet",
    sfx: "una puerta que se abre",
    text: "Se abre una puerta trasera. Entra el gobernador Dragna. Todo se vuelve morado.",
    next: "n414"
  },
  n414: {
    who: "Gobernador",
    text: "¡Haga lo que sea necesario para detenerla!",
    next: "n415"
  },
  n415: {
    right: "j02",
    who: null,
    sfx: "cristales rotos",
    text: "Julián derriba un expositor de ojos de cristal y arrastra a Scarlett por la puerta trasera hasta los canales. Su padre y el conde corren detrás.",
    next: "n416"
  },
  n416: {
    who: null,
    text: "Saltan a una barca de media luna y Julián rema entre relámpagos hacia las torres del castillo.",
    next: "n417"
  },
  n417: {
    right: "j02",
    who: "Julián",
    text: "(remando) Es lo único que se me ocurre, Crimson. Allí hay tanta gente y tantos pasillos que podremos perderlos.",
    next: "n418"
  },
  n418: {
    right: null,
    who: null,
    text: "Esa noche, Scarlett entiende por fin lo que Tella quería decirle. No se trata de huir de su padre. Se trata de no volver a elegir la jaula solo porque sea segura.",
    next: "n419"
  },
  n419: {
    bg: "b11",
    left: "s02",
    right: "j02",
    who: null,
    text: "Amarran bajo una escalera de piedra y entran por una puerta de servicio. Al fondo de un corredor del castillo, entre puestos de cosas imposibles, una vendedora con velo ofrece frascos de colores.",
    next: "n420"
  },
  n420: {
    who: "Vendedora",
    text: "Un sorbo y duerme como una piedra. Aquí no se paga con monedas: me conformo con un secreto pequeño.",
    next: "n421"
  },
  n421: {
    who: null,
    text: "Mientras Julián vigila la entrada, Scarlett le susurra algo al oído. La vendedora sonríe y le tiende un frasquito azul. Scarlett lo esconde en el bolsillo.",
    next: "n422"
  },
  n422: {
    left: "s02",
    right: "g01",
    who: null,
    flash: "red",
    text: "No hay tiempo para más. Avanzan por un pasillo dorado, entre relojes de arena rojos y flores negras, y una mano enguantada agarra a Scarlett del pelo. El gobernador y el conde los han alcanzado.",
    next: "n423"
  },
  n423: {
    who: "Gobernador",
    text: "(con un cuchillo en el cuello de Julián) Haz algo que no me guste, y lo pagará quien tú quieres.",
    next: "n424"
  },
  n424: {
    cg: "cg04",
    left: null,
    right: null,
    who: null,
    flash: "red",
    sfx: "un grito ahogado",
    text: "El gobernador hiere a Julián en el rostro, de la mandíbula al ojo. Julián no grita. Se queda. El conde sujeta a Scarlett y le susurra que todo saldrá bien, como si no viera lo que ocurre.",
    next: "n425"
  },
  n425: {
    who: "Gobernador",
    text: "Lo soltaré mañana si te portas bien. Esta noche dormirás en tu cuarto con tu prometido. Lo he pagado bien.",
    next: "n426"
  },
  n426: {
    who: null,
    text: "Cuarto de La Serpiente. Julián, herido, mira a Scarlett. Intenta decirle algo con los ojos.",
    next: "n427"
  },
  n427: {
    who: null,
    text: "La cuarta pista le costará algo muy valioso: su futuro. Para salvar a Julián, Scarlett tiene que decidir qué entrega.",
    next: "c4"
  },
  c4: {
    bg: "b05",
    cg: "cg04",
    left: null,
    right: null,
    who: null,
    text: "ELECCIÓN 4 — ¿Qué haría Scarlett?",
    choices: [
      { t: "Obedecer a su padre sin una palabra, para que no hiera más a Julián.", next: "f4a" },
      { t: "Plantar cara al conde, exigirle que libere a Julián y prometerle que será la esposa que ha pagado.", next: "g4_1" },
      { t: "Soltarse e intentar escapar sola por los túneles.", next: "f4c" }
    ]
  },
  f4a: {
    cg: "cg04",
    fail: true,
    text: "El gobernador sonríe y aprieta el cuchillo.",
    moral: "Obedecer siempre fue lo que Scarlett hizo. Julián le enseñó a no seguir.",
    retry: "c4"
  },
  f4c: {
    cg: "cg04",
    fail: true,
    text: "Scarlett corre unos pasos, pero la mano del conde la frena y el cuchillo se hunde un poco más.",
    moral: "Scarlett no abandona a quien se queda por ella.",
    retry: "c4"
  },
  g4_1: {
    cg: "cg04",
    who: null,
    text: "Scarlett mira al conde a los ojos.",
    next: "g4_2"
  },
  g4_2: {
    who: "Scarlett",
    text: "Si usas este castigo para controlarme, jamás te obedeceré. Pero si lo dejas ir, si me muestras la humanidad que había en tus cartas, seré tu esposa.",
    next: "g4_3"
  },
  g4_3: {
    who: null,
    text: "El rostro del conde se ensombrece. Algo cambia en su mirada.",
    next: "g4_4"
  },
  g4_4: {
    who: "Conde",
    text: "(entre dientes) Suéltelo, o se acaba nuestro trato.",
    next: "g4_5"
  },
  g4_5: {
    who: null,
    text: "El gobernador libera a Julián de mala gana. Scarlett no se atreve a mirarle. Acaba de pagar con su única salida.",
    next: "g4_6"
  },
  g4_6: {
    who: "Julián",
    text: "(débil) Crimson, no hagas esto por mí.",
    next: "g4_7"
  },
  g4_7: {
    who: "Scarlett",
    text: "Pero a mí sí me importa. Vete.",
    next: "g4_8"
  },
  g4_8: {
    bg: "b05",
    cg: null,
    left: "s03",
    right: "c01",
    who: null,
    text: "Cuarto de la cuarta planta. Scarlett y el conde, a solas. El conde empieza a desabrocharse el chaleco con precisión de comerciante. Scarlett aviva el fuego y coge un atizador al rojo.",
    next: "g4_9"
  },
  g4_9: {
    who: "Scarlett",
    text: "No me toques. No soy tuya.",
    next: "g4_10"
  },
  g4_10: {
    right: "j03",
    who: null,
    flash: "blue",
    sfx: "un cuerpo que cae",
    text: "Abre el armario y de él cae Julián, malherido. Scarlett saca del bolsillo un frasquito comprado en el castillo y lo vacía sobre el conde, que cae de rodillas.",
    next: "g4_11"
  },
  g4_11: {
    right: "c01",
    who: "Conde",
    text: "(arrastrando las palabras) Estás haciendo exactamente lo que quiere Legend.",
    next: "g4_12"
  },
  g4_12: {
    left: "s08",
    right: "j03",
    who: "Scarlett",
    text: "(sujetando a Julián) Desde mi punto de vista, Legend me ha hecho un favor.",
    next: "g4_13"
  },
  g4_13: {
    who: null,
    clue: 4,
    text: "Scarlett ha renunciado a su salida segura: el matrimonio con el conde. Su precio fue su promesa.",
    next: "n5a"
  },
  n5a: {
    bg: "b17",
    cg: null,
    night: 5,
    start: true,
    left: "s01",
    right: "j01",
    who: null,
    text: "Es la última noche. Scarlett ha perdido su matrimonio, su seguridad y, esta noche, a quien más temía perder. Ha seguido a Julián hasta los túneles bajo el castillo, tras la quinta pista: un salto de fe.",
    next: "n52"
  },
  n52: {
    right: "l01",
    who: null,
    sfx: "un reloj que habla",
    text: "Aparece Legend por primera vez: alto, de piel pálida, ojos oscuros, abrigo negro. Un reloj de bolsillo repite la voz de Julián.",
    next: "n53"
  },
  n53: {
    who: "Voz de Julián (en el reloj)",
    text: "No era solo un juego para mí. Espero que puedas perdonarme.",
    next: "n54"
  },
  n54: {
    right: "l04",
    who: "Legend",
    text: "(con un tic en el ojo) No recuerdo que esto formara parte del plan. ¿Quieres darme una explicación?",
    next: "n55"
  },
  n55: {
    right: "j01",
    who: "Julián",
    text: "Se explica bastante bien solo.",
    next: "n56"
  },
  n56: {
    left: "s02",
    right: "j04",
    who: null,
    flash: "red",
    sfx: "un cuchillo",
    text: "Legend saca un cuchillo y apuñala a Julián en el pecho. Scarlett corre a sostenerlo.",
    next: "n57"
  },
  n57: {
    left: "s04",
    who: "Scarlett",
    text: "¡Julián, no! Si no te mueres, te lo perdono todo.",
    next: "n58"
  },
  n58: {
    who: "Julián",
    text: "(con la sangre en los labios) Te mentí sobre muchas cosas, Crimson. Pero de verdad quería que lo lograras.",
    next: "n59"
  },
  n59: {
    who: null,
    text: "La cabeza de Julián cae hacia atrás. Scarlett repite su nombre una y otra vez, como una oración.",
    next: "n510"
  },
  n510: {
    right: null,
    who: null,
    text: "Scarlett llora hasta que ya no le quedan lágrimas. Después sube, sola, hasta el último lugar donde Legend la espera.",
    next: "n511"
  },
  n511: {
    bg: "b12",
    left: "s01",
    right: "t06",
    who: null,
    text: "Balcón de estrellas. Suelo de ónice, constelaciones desconocidas, fosos de fuego azul. Una enorme cama negra, al fondo. Una figura menuda se incorpora en la cama. Rizos rubios, sonrisa diabólica.",
    next: "n512"
  },
  n512: {
    right: "t03",
    who: "Tella",
    text: "¡Mi querida hermana! (salta de la cama y la abraza con fuerza) ¡Madre del amor hermoso! ¿Eso es sangre?",
    next: "n513"
  },
  n513: {
    left: "s02",
    who: "Scarlett",
    text: "No es mía. Tella, tenemos que irnos. Padre está aquí.",
    next: "n514"
  },
  n514: {
    right: "l01",
    who: null,
    text: "Entran Legend, el gobernador Dragna y el conde d'Arcy. Tella retrocede hasta el borde del balcón, que no tiene barandilla.",
    next: "n515"
  },
  n515: {
    who: "Legend",
    text: "(al gobernador) Se creyó capaz de matarme. Mató a Dante pensando que era yo. Pero Caraval acaba al amanecer, y entonces ya no me atarán sus reglas.",
    next: "n516"
  },
  n516: {
    right: "g03",
    who: null,
    text: "El gobernador palidece. El conde, el primero en retroceder, se limita a mirar a Scarlett con una sonrisa que dice que el juego entre ellos no ha terminado.",
    next: "n517"
  },
  n517: {
    cg: "cg05",
    left: null,
    right: null,
    who: "Tella",
    text: "(con lágrimas rodándole por las mejillas) Scar, yo no puedo más. Ojalá fuera tan fuerte como tú. Padre no nos va a soltar jamás.",
    next: "n518"
  },
  n518: {
    who: "Scarlett",
    text: "(con la voz rota) Tella, por favor. Confía en mí. Hay una manera de salvarnos las dos.",
    next: "c5"
  },
  c5: {
    bg: "b12",
    cg: "cg05",
    left: null,
    right: null,
    who: null,
    text: "ELECCIÓN 5 — ¿Qué haría Scarlett?",
    choices: [
      { t: "Aceptar la oferta de su padre para que Tella vuelva a casa.", next: "f5a" },
      { t: "Tender la mano a Tella y confiar en la magia de Caraval, aunque no haya garantías.", next: "g5_1" },
      { t: "Suplicar a Legend que detenga el juego.", next: "f5c" }
    ]
  },
  f5a: {
    bg: "b12",
    cg: null,
    left: "s04",
    right: "g02",
    fail: true,
    text: "El gobernador sonríe con frialdad y extiende la mano enguantada. La jaula vuelve a cerrarse.",
    moral: "Scarlett prefería morir antes que volver a ser su prisionera.",
    retry: "c5"
  },
  f5c: {
    bg: "b12",
    cg: null,
    left: "s04",
    right: "l06",
    fail: true,
    text: "Legend ladea la cabeza, divertido, y no mueve un dedo.",
    moral: "Rogar a un mentiroso es perder el juego.",
    retry: "c5"
  },
  g5_1: {
    bg: "b12",
    cg: null,
    left: "s07",
    right: "t04",
    who: null,
    text: "Scarlett extiende el brazo, con la mano limpia de sangre. El mundo se detiene.",
    next: "g5_2"
  },
  g5_2: {
    cg: "cg05",
    left: null,
    right: null,
    who: null,
    text: "Tella le lanza un beso con dedos temblorosos y da un paso hacia atrás.",
    next: "g5_3"
  },
  g5_3: {
    who: "Tella",
    text: "Perdóname. Te quiero.",
    next: "g5_4"
  },
  g5_4: {
    who: null,
    flash: "white",
    text: "Tella cae. Silencio. Scarlett grita.",
    next: "g5_5"
  },
  g5_5: {
    bg: "b13",
    cg: null,
    left: "s04",
    right: "t05",
    who: null,
    text: "Scarlett llega corriendo a la calle. Tella yace inmóvil entre los pétalos. Scarlett se arrodilla.",
    next: "g5_6"
  },
  g5_6: {
    left: "s08",
    who: null,
    text: "Scarlett recuerda que en Caraval una gota de sangre es un día de vida. Recuerda que Tella no es una intérprete: si muere, se queda muerta. Y recuerda la quinta pista: un salto de fe.",
    next: "g5_7"
  },
  g5_7: {
    cg: "cg06",
    left: null,
    right: null,
    who: "Scarlett",
    text: "Si Caraval es real, si la magia existe de verdad… (se muerde el dedo y acerca la sangre a los labios de Tella) Tella, bebe. Tú me dijiste que había algo más en la vida.",
    next: "g5_8"
  },
  g5_8: {
    bg: "b13",
    cg: null,
    left: "s04",
    right: "t06",
    who: null,
    flash: "gold",
    sfx: "aplausos y fuegos artificiales",
    text: "Pausa. Las luces del castillo parpadean. Sale el sol. Aplausos del público de Caraval y fuegos artificiales en el cielo.",
    next: "g5_9"
  },
  g5_9: {
    who: "Tella",
    text: "(incorporándose, aturdida) Scar… ¿qué día es hoy?",
    next: "g5_10"
  },
  g5_10: {
    left: "s05",
    who: "Scarlett",
    text: "(llorando y riendo) El último. Y lo hemos ganado.",
    next: "g5_11"
  },
  g5_11: {
    who: null,
    clue: 5,
    text: "Todas las pistas están resueltas. La quinta, un salto de fe, era la que Scarlett llevaba siete años esperando dar.",
    next: "fin1"
  },
  fin1: {
    bg: "b14",
    cg: null,
    pal: "final",
    left: null,
    right: null,
    who: null,
    text: "El juego ha terminado oficialmente al amanecer. En Caraval, los intérpretes que mueren durante el juego regresan cuando acaba. Pero las personas corrientes, no.",
    next: "fin2"
  },
  fin2: {
    who: null,
    text: "Por eso Scarlett sabe que lo que ha hecho esta noche, con su sangre y su fe, ha sido de verdad.",
    next: "fin3"
  },
  fin3: {
    left: "s05",
    right: "t03",
    who: null,
    text: "Scarlett entra en la sala con un vestido nuevo. Todos la aplauden. Tella corre a abrazarla.",
    next: "fin4"
  },
  fin4: {
    right: "t02",
    who: "Tella",
    text: "(mirándola de arriba abajo) ¡Madre del amor hermoso, qué guapa! Y no tienes que explicarme nada de Julián. Jamás hubo nada entre nosotros. Dante me lo contó todo.",
    next: "fin5"
  },
  fin5: {
    who: "Scarlett",
    text: "(roja como una amapola) Tella…",
    next: "fin6"
  },
  fin6: {
    cg: "cg07",
    left: null,
    right: null,
    who: null,
    text: "Julián, vivo, con la herida casi cerrada, se acerca. Detrás de él, Dante, con dos chicas del brazo, y Aiko, con su cuaderno.",
    next: "fin7"
  },
  fin7: {
    who: "Julián",
    text: "Algunos de los que mueren aquí regresan, Crimson. Siento no habértelo contado antes. No todo lo que te dije era mentira.",
    next: "fin8"
  },
  fin8: {
    who: "Scarlett",
    text: "Eso me pareció.",
    next: "fin9"
  },
  fin9: {
    who: "Aiko",
    text: "(guiñándole un ojo) Te lo dije: dilo siempre que sí.",
    next: "fin10"
  },
  fin10: {
    who: "Nigel",
    text: "Yo ya sabía cómo iba a acabar. El futuro lo ve todo.",
    next: "fin11"
  },
  fin11: {
    who: "Rupert",
    text: "(empujando un carrito cubierto con un paño rojo) Y ahora, la sorpresa. Una tarta para quien ha acompañado a la señorita Dragna en estas cinco noches.",
    next: "fin12"
  },
  fin12: {
    bg: "b14",
    cg: null,
    right: "r03",
    who: null,
    text: "Rupert retira el paño. Sobre el carrito, una gran tarta de chocolate empapada en vino, decorada con rosas rojas y blancas de azúcar. Sobre ella, letras doradas: ¡FELIZ CUMPLEAÑOS, {n}!",
    next: "fin13"
  },
  fin13: {
    right: "jo1",
    who: null,
    text: "Velas que se encienden solas, con llama azul. Jovan, montada en su monociclo, da vueltas alrededor de la tarta.",
    next: "fin14"
  },
  fin14: {
    who: "Jovan",
    text: "¡Pide un deseo, {n}! Dilo en voz baja, que Legend escucha todo lo que se dice en Caraval.",
    next: "cake"
  },
  cake: {
    type: "cake",
    hint: ["Jovan: «¡Pide un deseo, {n}! Dilo en voz baja, que Legend escucha todo lo que se dice en Caraval.»", "Acerca el cursor a las llamas… y cuando quieras, sopla."],
    after: "fin_1"
  },
  fin_1: {
    bg: "b14",
    cg: null,
    left: null,
    right: "l06",
    who: null,
    sfx: "campanillas",
    text: "Legend aparece en el fondo, apoyado en una columna. No sonríe del todo. Tampoco frunce el ceño.",
    next: "fin_2"
  },
  fin_2: {
    who: "Legend",
    text: "Has jugado mejor que casi todos. Te agradezco que hayas escuchado a Scarlett. Y que hayas confiado en ella cuando nadie más lo hizo.",
    next: "fin_3"
  },
  fin_3: {
    right: "l01",
    who: "Legend",
    text: "Recuerda, solo es un juego… (una pausa) …pero este lo ganaste tú.",
    next: "fin_4"
  },
  fin_4: {
    left: "s05",
    right: null,
    who: "Scarlett",
    text: "(mirando a cámara, con calidez) Gracias por acompañarme, {n}. Hace cinco noches yo solo quería llegar a salvo a una boda. Ahora sé que también quiero decidir. Feliz cumpleaños.",
    next: "end"
  },
  end: {
    type: "end"
  }
};
