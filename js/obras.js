/* La galería. Para añadir una obra, guarda el archivo en /obras y copia una línea:
     { titulo: "Título", tipo: "fotorrealista", imagen: "obras/archivo.jpg", alt: "Qué se ve" }
     { titulo: "Título", tipo: "video", video: "obras/archivo.mp4", portada: "obras/archivo.jpg", alt: "Qué se ve" }
   tipo: "fotorrealista", "artistica" o "video".   ancha: true ocupa el doble.
   Las que llevan "muestra" son provisionales y se borran cuando lleguen las reales. */
const OBRAS = [
  { titulo: "Dunas al atardecer", tipo: "fotorrealista", muestra: 1, ancha: true, alt: "Capas de dunas rojizas bajo un sol bajo" },
  { titulo: "Flor de papel", tipo: "artistica", muestra: 2, alt: "Flor de pétalos rojizos sobre fondo cobalto" },
  { titulo: "Mármol líquido", tipo: "artistica", muestra: 4, alt: "Vetas de tinta de colores que se mezclan" },
  { titulo: "Luna sobre el agua", tipo: "video", muestra: 3, ancha: true, alt: "Luna clara reflejada en un mar oscuro" },
  { titulo: "Nubes de verano", tipo: "fotorrealista", muestra: 5, ancha: true, alt: "Nubes blancas iluminadas en un cielo azul" },
  { titulo: "Tela al viento", tipo: "video", muestra: 0, alt: "Pliegues de seda cobalto y rojiza" },
];
