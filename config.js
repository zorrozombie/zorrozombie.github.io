/* ============================================================
   CONFIGURACIÓN — aquí personalizas todo sin tocar el resto
   ============================================================ */
window.CONFIG = {
  // Nombre de la persona que cumple años (aparece en la historia y en la tarta).
  // También se puede cambiar por enlace: tuweb.github.io/?nombre=Lucía
  nombre: "NOMBRE",

  // Quién felicita (firma del mensaje final).
  de: "Tu nombre",

  // Número de velas en la tarta (1 a 12).
  edad: 5,

  // Mensaje final (cada elemento es un párrafo).
  mensajeFinal: [
    "Que este año te traiga aventuras, risas y una buena dosis de magia.",
    "Gracias por jugar hasta el final. Y recuerda: los mejores deseos son los que se piden en voz baja."
  ],

  // Carpeta de las imágenes. Si no puedes subirlas a GitHub, pon aquí la URL
  // base donde las alojes, por ejemplo: "https://mi-cdn.com/caraval/"
  imageBase: "assets/img/",

  // Extensiones que probará (en este orden) para fondos y personajes.
  bgExt: ["webp", "jpg", "png"],
  charExt: ["png", "webp"],

  // Mostrar la etiqueta "falta imagen: ..." mientras no hayas subido las imágenes.
  // Ponlo en false cuando ya estén todas.
  placeholders: true,

  // Velocidad del texto (milisegundos por letra; más bajo = más rápido).
  velocidad: 24,

  // Música de fondo opcional (ruta a un .mp3). Déjalo vacío para no usar música.
  musica: ""
};
