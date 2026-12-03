/* ============================================================
   CONFIGURACIÓN — aquí personalizas todo sin tocar el resto
   (el README.md explica cada opción con detalle)
   ============================================================ */
window.CONFIG = {
  // Nombre que aparece ya escrito al firmar el contrato (prólogo).
  // La persona puede cambiarlo. También sirve ?nombre=Otro en la URL.
  nombre: "Estela",

  // Quién ha creado el juego (sale al final).
  creadoPor: "Juan Cruz",

  // A quién está dedicado el juego. Sale en la pantalla de inicio:
  // «Este juego está dedicado a Estela ♥». Déjalo vacío ("") para ocultarlo.
  dedicatoria: "Estela",

  // Número de velas de la tarta (1 a 12). Solo se usa en la tarta dibujada por código.
  edad: 5,

  // Pétalos de toda la partida.
  petalos: 3,

  // Mensaje final (cada elemento es un párrafo).
  mensajeFinal: [
    "De parte de un novio que desea que tengas un muy feliz cumpleaños (aunque quizás me he pasado haciéndote esto aparte de todo el resto de cosas pero bueno)."
  ],

  // Carpeta de las imágenes. Si no puedes subirlas a GitHub, pon aquí la URL
  // base donde las alojes, por ejemplo: "https://mi-cdn.com/caraval/"
  imageBase: "assets/img/",

  // Extensiones que probará (en este orden).
  bgExt: ["webp", "jpg", "png"],     // fondos (bg/) e ilustraciones (cg/)
  charExt: ["png", "webp"],          // sprites (char/) e interfaz (ui/)

  // Punto del fondo que debe quedar visible cuando la pantalla es estrecha
  // (por defecto el centro). Formato CSS "x y". Ejemplo: { b05: "35% 50%" }
  fondoFoco: {},

  // Si te falta una imagen de fondo, usa otra en su lugar. Ejemplo:
  //   alias: { b13: "cg/cg06", b10: "bg/b09" }
  alias: {},

  // Muestra la etiqueta "falta imagen: ..." mientras falten imágenes.
  // Ponlo en false cuando ya estén todas.
  placeholders: true,

  // Usar la imagen ui/u05 como marco del cuadro de diálogo (por defecto se dibuja con CSS).
  marcoDialogo: false,

  // Velocidad del texto (milisegundos por letra; más bajo = más rápido).
  velocidad: 24,

  // Música de fondo opcional (ruta a un .mp3). Déjalo vacío para no usar música.
  musica: "",

  /* ----------------------------------------------------------
     LA TARTA
     Si existe la imagen  cg/cg08  (tarta con las velas encendidas),
     el juego la usa. Si no existe, dibuja la tarta por código.
     Recomendado además:  cg/cg08_off  (la misma tarta con las velas apagadas).
     ---------------------------------------------------------- */
  tarta: {
    // "auto" = imagen si existe, si no código · "imagen" · "codigo"
    modo: "auto",

    // Dónde se escribe "¡Feliz cumpleaños, Estela!" sobre la imagen.
    // x, y y ancho son porcentajes de la imagen (0-100). rotacion en grados.
    nombre: { mostrar: true, x: 50, y: 56, ancho: 34, rotacion: 0, color: "#f7d98a" },

    // Posición de cada mecha (porcentajes de la imagen). OPCIONAL:
    // con esto se añade un brillo que parpadea y humo al soplar.
    // Ejemplo: [{ x: 41, y: 38 }, { x: 46, y: 36 }, { x: 50, y: 35 }, { x: 54, y: 36 }, { x: 59, y: 38 }]
    velas: [],

    // En el móvil en vertical la imagen se amplía (1 = entera, 2 = más cerca)
    // y "foco" es el punto horizontal de la imagen que queda centrado (0-100).
    zoomMovil: 1.9,
    foco: 50
  }
};
