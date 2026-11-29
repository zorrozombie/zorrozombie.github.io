/* ============================================================
   CONFIGURACIÓN — aquí personalizas todo sin tocar el resto
   ============================================================ */
window.CONFIG = {
  // El nombre lo escribe el jugador al firmar el contrato (prólogo).
  // Aquí puedes dejar uno sugerido (opcional). También sirve ?nombre=Lucía en la URL.
  nombre: "",

  // Quién felicita (firma del mensaje final).
  de: "Tu nombre",

  // Número de velas en la tarta (1 a 12).
  edad: 5,

  // Pétalos de toda la partida.
  petalos: 3,

  // Mensaje final (cada elemento es un párrafo).
  mensajeFinal: [
    "Que este año te traiga aventuras, risas y una buena dosis de magia.",
    "Gracias por jugar hasta el final. Y recuerda: los mejores deseos son los que se piden en voz baja."
  ],

  // Carpeta de las imágenes. Si no puedes subirlas a GitHub, pon aquí la URL
  // base donde las alojes, por ejemplo: "https://mi-cdn.com/caraval/"
  imageBase: "assets/img/",

  // Extensiones que probará (en este orden).
  bgExt: ["webp", "jpg", "png"],     // fondos (bg/) e ilustraciones (cg/)
  charExt: ["png", "webp"],          // sprites (char/) e interfaz (ui/)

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
  musica: ""
};
