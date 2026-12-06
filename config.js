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

  // Número de velas de la tarta (1 a 12). Número de velas si tarta.velas.cantidad es 0.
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

  // Usar las imágenes ui/u01 (cuaderno) y ui/u02 (tarjeta de pista) como fondo de las notas.
  // Por defecto false: se ven con el estilo sencillo y se leen bien.
  fondoNotas: false,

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
     LA TARTA (en capas: cada pieza es una imagen en assets/img/tarta/)
       tarta/base      piso de abajo
       tarta/arriba    piso de arriba
       tarta/vela      una vela (se repite para todas)
       tarta/llama1, llama2, llama3 … (hasta llama8)  fuego: mínimo 3 fotogramas
     Si falta alguna se dibuja una silueta con el nombre del archivo.
     «¡Feliz cumpleaños, Estela!» se escribe arriba, fuera de la tarta.
     Todo en porcentajes → se adapta a cualquier pantalla.
     Con ?debug=1 en la URL se ven las cajas de cada pieza para ajustar.
     ---------------------------------------------------------- */
  tarta: {
    // Piso de arriba: ancho respecto a la base (%) y cuánto se hunde en ella (% del alto de la BASE)
    arriba: { ancho: 70, solape: 20 },
    // Velas: cantidad (0 = usa "edad"), x1..x2 = tramo horizontal sobre el piso de arriba (%),
    // y = altura de su base sobre el piso (% desde su borde superior), curva = arco, alto = % del ancho del piso
    velas: { cantidad: 3, x1: 30, x2: 70, y: 24, curva: 3, alto: 22 },
    // Llama: alto respecto a la vela (%) y cuánto se hunde en la mecha (%)
    llama: { alto: 60, baja: 14 },
    // Color del título
    titulo: { color: "#f7d98a" }
  }
};
