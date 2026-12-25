import datos from "../datos.json";
const dia = datos.fechaISO.replaceAll("-", ""), sig = new Date(Date.parse(datos.fechaISO) + 864e5).toISOString().slice(0, 10).replaceAll("-", "");
export const GET = () => new Response(["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//GUL UC3M//Tuxland//ES", "BEGIN:VEVENT", `UID:tuxland-${dia}@gul.uc3m.es`, `DTSTAMP:${dia}T000000Z`, `DTSTART;VALUE=DATE:${dia}`, `DTEND;VALUE=DATE:${sig}`, "SUMMARY:Tuxland\\, la LAN party de la UC3M", `LOCATION:Aula ${datos.aula}\\, ${datos.campus}`, "END:VEVENT", "END:VCALENDAR", ""].join("\r\n"));
