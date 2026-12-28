import type { Lesson } from "./types";

export const ciberseguridadOt: Lesson = {
  slug: "ciberseguridad-ot",
  level: 18,
  order: 2,
  title: "Redes industriales y ciberseguridad",
  titleEn: "OT networks and cybersecurity (IEC 62443)",
  minutes: 15,
  summary: "Cómo se protege la red de planta por capas y por zonas, qué medidas son las habituales, qué te toca a ti como usuario y cómo se sigue trabajando si un sistema se cae.",
  body: `
Un ataque informático en una planta química no solo roba datos: puede **parar la producción**, **destruir registros GMP** (los que exigen las normas de correcta fabricación) o, en el peor caso, afectar al **control del proceso**. En 2017 el *ransomware* NotPetya paralizó durante semanas la fabricación de una gran farmacéutica: no iba dirigido contra ella, entró por la red y se extendió.

### Defensa en profundidad (*defense in depth*)
No hay una sola barrera, sino **capas**: si una falla, la siguiente frena el ataque.

### Segmentar la red: el modelo Purdue
La red se divide en capas, igual que ISA-95:
- **Nivel 4–5**: red corporativa (correo, ERP o sistema de gestión de la empresa, internet).
- **Nivel 3,5: DMZ industrial**: zona intermedia. Ningún tráfico pasa **directo** de la red de oficina a la de planta; todo pasa por servidores intermedios (por ejemplo, una réplica del historiador o un servidor de salto).
- **Nivel 3**: MES (sistema de ejecución de fabricación), historiador de planta.
- **Niveles 0–2**: DCS (control distribuido), PLC (autómatas programables), SCADA (supervisión y adquisición de datos). **Sin acceso a internet**.

### Medidas típicas
- **Acceso remoto** de proveedores solo por un servidor de salto, con **doble factor** (*MFA*), por tiempo limitado y registrado.
- **Parches**: en OT (tecnología de operación: los sistemas que controlan la planta) no se instalan automáticamente. Se prueban antes, y en un sistema validado pasan por **control de cambios**.
- **Lista blanca de aplicaciones** (*application whitelisting*): en la estación solo puede ejecutarse lo autorizado.
- **Puertos USB** bloqueados en las HMI (pantallas de operación).
- **Copias de seguridad** fuera de línea, para poder recuperar tras un *ransomware*.
- **Inventario** de todos los equipos conectados.

### Lo que te toca a ti
- **Nunca** conectes un USB, un móvil (ni para cargarlo) ni un portátil a una HMI o a un equipo de planta.
- Desconfía de correos con prisa, adjuntos o enlaces raros (*phishing*) y repórtalos.
- Si una pantalla hace algo extraño (se mueve sola, pide contraseñas inesperadas, aparecen mensajes de rescate), **avisa enseguida** al supervisor y a sistemas.

### Trabajar en modo degradado
Kuphaldt pide que todo plan de respuesta a ciberataques incluya una cadena de mando, cómo restaurar los sistemas y **formas de seguir operando al mínimo** mientras no están disponibles; el anexo 11 (16) lo pide documentado y probado. Para ti significa:
- Seguir **solo** el procedimiento de contingencia: qué equipos pueden seguir en marcha, cuáles se paran, qué operaciones se suspenden.
- Registrar en las **hojas de contingencia en papel** preaprobadas, con hora de inicio y fin del modo degradado. No reconstruyas datos de memoria.
- Comprobar las lecturas importantes con los **indicadores locales** de campo cuando el procedimiento lo pida.
- No reanudar hasta que lo autoricen: sistemas comprueba los equipos y calidad evalúa los datos afectados.

Los nombres de equipos y los ejemplos de esta lección son ficticios. En planta manda siempre el procedimiento vigente (SOP).
`,
  plant: `
Un técnico externo llega para revisar la centrífuga y quiere conectar su portátil directamente al PLC "como siempre". El procedimiento lo impide: la conexión se hace desde la estación de ingeniería autorizada, con un permiso de trabajo, un cambio aprobado y la sesión registrada. Tú no lo dejas conectar por tu cuenta: avisas al supervisor.
`,
  batchRecord: `
- La ciberseguridad no aparece como un paso del lote, pero si un incidente informático afecta a la producción, se registra como **desviación** y se evalúa qué datos del lote pueden estar afectados.
`,
  terms: [
    { es: "Defensa en profundidad", en: "Defense in depth", def: "Proteger con varias capas de seguridad independientes." },
    { es: "Zona desmilitarizada industrial", en: "Industrial DMZ", def: "Red intermedia entre la red corporativa y la de planta; no se permite tráfico directo entre ambas." },
    { es: "Zonas y conductos", en: "Zones and conduits (IEC 62443)", def: "Grupos de equipos con la misma necesidad de seguridad y las comunicaciones permitidas entre ellos." },
    { es: "Secuestro de datos", en: "Ransomware", def: "Programa malicioso que cifra los datos y pide un rescate." },
    { es: "Suplantación por correo", en: "Phishing", def: "Engaño por correo o mensaje para robar contraseñas o instalar malware." },
    { es: "Modo degradado", en: "Degraded mode", def: "Forma de seguir operando al mínimo, según un procedimiento de contingencia, mientras un sistema crítico no está disponible." },
  ],
  quiz: [
    {
      kind: "choice",
      q: "¿Para qué sirve la DMZ industrial?",
      options: ["Para que los PLC puedan recibir actualizaciones directas desde internet","Para que no haya tráfico directo entre oficina y planta","Para guardar las copias de seguridad de los PLC","Para dar internet a los PLC"],
      answer: 1,
      explain: "Todo intercambio pasa por servidores intermedios controlados; así un ataque en la oficina no llega directo al control.",
    },
    {
      kind: "choice",
      q: "Tu móvil se queda sin batería y la HMI tiene un puerto USB. ¿Qué haces?",
      options: ["Lo cargo un rato si la HMI está en una sala sin producto","No lo conecto nunca a un equipo de planta","Lo conecto si el móvil está apagado","Pregunto a un compañero"],
      answer: 1,
      explain: "Cualquier dispositivo USB puede introducir malware o alterar el equipo.",
    },
  ],
};
