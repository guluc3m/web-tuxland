// Lo que leen buscadores, redes e IA. Todo sale de datos.json, para que nada se contradiga
import datos from "./datos.json";

export const titulo = "Tuxland, la LAN party gratuita de la UC3M";
const juegos = new Intl.ListFormat("es").format(datos.juegos.map((j) => j.nombre));
export const resumen = `Tuxland es la LAN party del GUL, el Grupo de Usuarios de Linux de la Universidad Carlos III de Madrid (UC3M). Hay torneos de ${juegos}. Es el ${datos.fecha}, en el aula ${datos.aula} del ${datos.campus}, y la entrada es gratuita.`;
export const descripcion = `LAN party gratuita del GUL en la UC3M, ${datos.fecha}, aula ${datos.aula} (${datos.direccion.ciudad}). Torneos de ${juegos}.`;

// Telegram, WhatsApp y los buscadores guardan la imagen y el sitemap por su dirección: si cambian, se sube este número y los vuelven a pedir
export const version = "?v=2";
export const imagen = `og.jpg${version}`;
// Lo que sale al compartir una página
export const og = (abs: (ruta: string) => string, title = titulo, description = descripcion, ruta = "") => ({ type: "website", locale: "es_ES", site_name: "Tuxland", title, description, url: abs(ruta), image: abs(imagen), "image:width": "1200", "image:height": "630", "image:alt": "Cuatro Tuxes al óleo con mandos y un teclado sobre el rótulo TUXLAND" });

export const evento = (abs: (ruta: string) => string) => ({
  "@context": "https://schema.org",
  "@type": "Event",
  name: "Tuxland",
  description: resumen,
  startDate: datos.fechaISO,
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  isAccessibleForFree: true,
  inLanguage: "es",
  image: abs(imagen),
  url: abs(""),
  location: {
    "@type": "Place",
    name: `Universidad Carlos III de Madrid, ${datos.campus}, aula ${datos.aula}`,
    address: { "@type": "PostalAddress", streetAddress: datos.direccion.calle, postalCode: datos.direccion.cp, addressLocality: datos.direccion.ciudad, addressRegion: datos.direccion.provincia, addressCountry: "ES" },
  },
  organizer: { "@type": "Organization", name: "GUL UC3M", alternateName: "Grupo de Usuarios de Linux de la UC3M", url: "https://gul.uc3m.es", sameAs: ["https://www.instagram.com/guluc3m/", "https://twitter.com/guluc3m", "https://github.com/guluc3m"] },
  offers: { "@type": "Offer", price: 0, priceCurrency: "EUR", url: datos.inscripcion ?? abs("#apuntate") },
  about: datos.juegos.map((j) => ({ "@type": "VideoGame", name: j.nombre })),
});
