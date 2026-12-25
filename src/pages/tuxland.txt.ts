// Lo que devuelve `curl gul.uc3m.es/tuxland`: nginx lo sirve cuando pide la terminal
import datos from "../datos.json";
const dia = new Date(datos.fechaISO).toLocaleDateString("es", { weekday: "long", timeZone: "UTC" });
export const GET = () => new Response(String.raw`
      .--.      TUXLAND
     |o_o |     la LAN party de la UC3M
     |:_/ |
    //   \ \    ${dia} ${datos.fecha} de ${datos.fechaISO.slice(0, 4)}
   (|     | )   aula ${datos.aula}, ${datos.campus}
  /'\_   _/'\   entrada gratuita
  \___)=(___/

${datos.juegos.map((j) => "  - " + j.nombre).join("\n")}

  ${datos.web}
`);
