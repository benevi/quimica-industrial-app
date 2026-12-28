// Equipos del mapa de planta (/mapa): qué es cada uno y sus piezas numeradas. El dibujo de cada id está en
// src/components/mapa/dibujos.tsx, con el mismo lienzo (360 × 280): `n` es la posición del número y `p` la de la pieza.
// Son esquemas en corte, no planos a escala. Los códigos son los del simulador de planta, todos ficticios.

export type Pieza = { nombre: string; en: string; que: string; n: [number, number]; p: [number, number] };
export type EquipoId =
  | "almacen" | "pesada" | "reactor" | "decantacion" | "destilacion" | "cristalizador" | "filtro-secador" | "centrifuga"
  | "bandejas" | "doble-cono" | "molino" | "tamiz" | "envasado" | "hplc";
export type EquipoPlanta = {
  id: EquipoId;
  nombre: string;
  en: string;
  codigo?: string;
  resumen: string;
  piezas: Pieza[];
};

export const EQUIPOS_PLANTA: Record<EquipoId, EquipoPlanta> = {
  almacen: {
    id: "almacen",
    nombre: "Almacén de materias primas",
    en: "Raw materials warehouse",
    resumen: "Lo recién llegado y lo ya aprobado están separados y etiquetados, para que nadie use un material sin analizar.",
    piezas: [
      { nombre: "Zona de cuarentena", en: "Quarantine area", que: "Aquí espera lo que acaba de llegar. No se puede usar hasta que Calidad lo apruebe.", n: [22, 34], p: [66, 58] },
      { nombre: "Etiqueta de estado", en: "Status label", que: "Dice si el material está en cuarentena, aprobado o rechazado. Es lo primero que miras antes de cogerlo.", n: [150, 30], p: [122, 82] },
      { nombre: "Zona de aprobado", en: "Released area", que: "Material analizado y aceptado. Aun así compruebas el lote y la fecha contra la hoja.", n: [338, 34], p: [296, 58] },
      { nombre: "Bidones sobre palet", en: "Drums on a pallet", que: "Los sólidos suelen venir en bidones con bolsa interior. Miras que lleguen cerrados, limpios y sin golpes.", n: [22, 150], p: [52, 178] },
      { nombre: "Contenedor de líquidos", en: "IBC (intermediate bulk container)", que: "Cubo de plástico o de acero para unos 1000 L de líquido. Los disolventes inflamables van a su propio almacén.", n: [338, 150], p: [296, 188] },
    ],
  },
  pesada: {
    id: "pesada",
    nombre: "Cabina de pesada",
    en: "Weighing booth",
    resumen: "Un puesto ventilado donde se pesa cada materia prima. El aire baja y se lleva el polvo lejos de tu cara.",
    piezas: [
      { nombre: "Filtros del techo", en: "Supply filters", que: "Por aquí entra el aire limpio, que baja despacio sobre el puesto de pesada.", n: [22, 34], p: [110, 40] },
      { nombre: "Aire hacia abajo", en: "Downflow", que: "Empuja el polvo hacia el suelo. Si trabajas con la cara encima del bidón, cortas esa corriente y respiras el polvo.", n: [22, 104], p: [100, 104] },
      { nombre: "Rejilla de extracción", en: "Extraction grille", que: "Se lleva el aire con polvo hacia los filtros. No se tapa con bidones ni con bolsas.", n: [22, 206], p: [74, 214] },
      { nombre: "Báscula", en: "Floor scale", que: "Pesa el bidón. Antes de usarla miras que esté limpia, a cero, nivelada y con la verificación del día hecha.", n: [180, 272], p: [180, 246] },
      { nombre: "Indicador e impresora", en: "Display and printer", que: "Da el peso y saca el ticket. Un segundo operador comprueba material, lote y peso.", n: [338, 104], p: [290, 124] },
      { nombre: "Bidón con bolsa interior", en: "Drum with liner", que: "El producto toca la bolsa, no el bidón. Se etiqueta en cuanto se cierra.", n: [338, 192], p: [212, 192] },
    ],
  },
  reactor: {
    id: "reactor",
    nombre: "Reactor vitrificado",
    en: "Glass-lined reactor",
    codigo: "R-501",
    resumen: "Un depósito de acero forrado de vidrio por dentro. Aquí se mezclan los materiales, reaccionan y se calientan o se enfrían.",
    piezas: [
      { nombre: "Motor y agitador", en: "Drive and agitator", que: "El motor gira el eje y las palas mezclan. Sin agitación el calor no se reparte y el reactivo se acumula.", n: [250, 22], p: [204, 30] },
      { nombre: "Esfera de adición", en: "Addition vessel", que: "Depósito de vidrio graduado (HV-511) que deja caer el reactivo por gravedad, poco a poco.", n: [22, 80], p: [48, 50] },
      { nombre: "Boca de carga", en: "Manway", que: "Tapa por la que se carga el sólido y se inspecciona el interior. Se abre solo cuando lo dice la hoja.", n: [22, 118], p: [158, 72] },
      { nombre: "Válvula de seguridad", en: "Safety valve", que: "Se abre sola si la presión sube demasiado y protege el equipo. Nunca se bloquea.", n: [338, 58], p: [246, 58] },
      { nombre: "Deflector", en: "Baffle", que: "Pieza fija que rompe el remolino, para que la mezcla sea buena de arriba abajo.", n: [338, 94], p: [234, 108] },
      { nombre: "Sonda de temperatura", en: "Temperature probe", que: "Mide la temperatura de la masa, que no es la misma que la de la camisa.", n: [22, 162], p: [152, 168] },
      { nombre: "Camisa", en: "Jacket", que: "Doble pared por la que pasa vapor para calentar o agua para enfriar. El líquido de la camisa no toca el producto.", n: [338, 172], p: [257, 172] },
      { nombre: "Válvula de fondo", en: "Bottom outlet valve", que: "Vacía el reactor hacia el filtro o la centrífuga. Antes de cargar compruebas que está cerrada.", n: [338, 232], p: [196, 242] },
    ],
  },
  decantacion: {
    id: "decantacion",
    nombre: "Separación de fases",
    en: "Phase separation",
    resumen: "Dos líquidos que no se mezclan reposan hasta separarse en capas. El más denso queda abajo y sale primero.",
    piezas: [
      { nombre: "Agitador parado", en: "Agitator stopped", que: "Primero se agita para lavar y luego se para. Las capas solo se forman en reposo.", n: [338, 34], p: [184, 34] },
      { nombre: "Fase ligera", en: "Light phase", que: "El líquido menos denso. El tolueno, por ejemplo, flota sobre el agua.", n: [22, 80], p: [148, 88] },
      { nombre: "Interfase", en: "Interface", que: "La línea entre las dos capas. Si está turbia o hay espuma, esperas y avisas: puede ser una emulsión.", n: [338, 112], p: [212, 112] },
      { nombre: "Fase densa", en: "Heavy phase", que: "La capa de abajo. No siempre es el agua: el diclorometano, por ejemplo, pesa más que ella.", n: [22, 140], p: [148, 134] },
      { nombre: "Visor de fondo", en: "Sight glass", que: "Trozo de vidrio donde ves pasar el corte entre una fase y otra. Aquí se cierra la válvula despacio.", n: [338, 180], p: [188, 184] },
      { nombre: "Válvulas de reparto", en: "Diverter valves", que: "Mandan cada fase a su depósito. Se identifican los dos antes de abrir, porque un cruce puede perder el lote.", n: [22, 200], p: [146, 212] },
    ],
  },
  destilacion: {
    id: "destilacion",
    nombre: "Destilación a vacío",
    en: "Vacuum distillation",
    codigo: "R-501 y E-521",
    resumen: "El disolvente hierve en el reactor, sube como vapor, se vuelve líquido en el condensador y cae al receptor.",
    piezas: [
      { nombre: "Reactor", en: "Reactor", que: "Aquí hierve la mezcla. Vigilas la temperatura, la espuma y hasta qué volumen se concentra.", n: [22, 130], p: [50, 196] },
      { nombre: "Línea de vapores", en: "Vapour line", que: "Lleva el vapor del reactor al condensador.", n: [120, 12], p: [120, 30] },
      { nombre: "Condensador", en: "Condenser", que: "El E-521: el vapor toca un serpentín frío y se hace líquido. Sin agua, el vapor se escapa.", n: [262, 46], p: [200, 66] },
      { nombre: "Agua del condensador", en: "Cooling water", que: "Entra por abajo y sale por arriba. Se abre antes de empezar a calentar.", n: [262, 100], p: [226, 114] },
      { nombre: "Retorno", en: "Reflux line", que: "Devuelve el líquido al reactor. A eso se le llama reflujo. Para destilar se cierra.", n: [146, 130], p: [146, 154] },
      { nombre: "Receptor", en: "Receiver", que: "El D-524 recoge el destilado. Su nivel dice cuánto disolvente has quitado.", n: [168, 232], p: [214, 222] },
      { nombre: "Bomba de vacío", en: "Vacuum pump", que: "La P-531 baja la presión y así el disolvente hierve a menos temperatura, lo que cuida el producto.", n: [338, 166], p: [318, 222] },
    ],
  },
  cristalizador: {
    id: "cristalizador",
    nombre: "Cristalización en el reactor",
    en: "Crystallisation",
    codigo: "R-501",
    resumen: "El mismo reactor, ahora enfriando. El producto ya no cabe disuelto y sale en forma de cristales.",
    piezas: [
      { nombre: "Agitación suave", en: "Gentle stirring", que: "La justa para que los cristales no se posen. Si es demasiada, los rompe y luego filtran mal.", n: [250, 22], p: [204, 30] },
      { nombre: "Esfera del antidisolvente", en: "Antisolvent vessel", que: "La HV-512 añade despacio agua u otro líquido en el que el producto casi no se disuelve.", n: [22, 80], p: [48, 50] },
      { nombre: "Siembra", en: "Seeding", que: "Un poco de cristal bueno, cargado por la boca, que sirve de molde para que los demás crezcan igual.", n: [22, 118], p: [158, 72] },
      { nombre: "Cristales", en: "Crystals", que: "Nadan en el líquido y forman la suspensión. Con un enfriamiento lento salen más grandes y más puros.", n: [22, 176], p: [154, 180] },
      { nombre: "Sonda de temperatura", en: "Temperature probe", que: "Con ella sigues la rampa, por ejemplo los grados que se bajan cada hora.", n: [338, 94], p: [228, 110] },
      { nombre: "Agua en la camisa", en: "Cooling water in the jacket", que: "Entra por abajo y sale por arriba. Se enfría poco a poco para no provocar una nube de cristales finos.", n: [338, 176], p: [257, 172] },
    ],
  },
  "filtro-secador": {
    id: "filtro-secador",
    nombre: "Filtro-secador agitado",
    en: "Agitated Nutsche filter dryer",
    codigo: "FN-551",
    resumen: "Filtra, lava y seca en el mismo equipo cerrado. El nitrógeno empuja el líquido a través de la tela y el sólido se queda encima.",
    piezas: [
      { nombre: "Entrada de nitrógeno", en: "Nitrogen inlet", que: "La presión de N₂ empuja el líquido a través de la torta. También inertiza y sopla.", n: [22, 34], p: [122, 46] },
      { nombre: "Agitador que sube y baja", en: "Lifting agitator", que: "Alisa la torta, la remueve mientras se seca y al final la empuja hacia la salida.", n: [338, 34], p: [180, 60] },
      { nombre: "Torta", en: "Filter cake", que: "El sólido retenido. No debe agrietarse antes del lavado: el líquido se iría por las grietas.", n: [22, 112], p: [116, 162] },
      { nombre: "Tela filtrante", en: "Filter cloth", que: "Deja pasar el líquido y retiene el cristal. Se revisa entre lotes: si está rota, el sólido se va con las aguas madres.", n: [22, 172], p: [100, 180] },
      { nombre: "Camisa", en: "Jacket", que: "Agua caliente alrededor para secar la torta a vacío.", n: [338, 104], p: [272, 120] },
      { nombre: "Salida del filtrado", en: "Filtrate outlet", que: "Por aquí salen las aguas madres y los lavados hacia el tanque T-541.", n: [22, 232], p: [176, 226] },
      { nombre: "Descarga lateral", en: "Side discharge valve", que: "Al terminar se abre y las palas empujan el producto seco hacia el bidón.", n: [338, 164], p: [296, 164] },
    ],
  },
  centrifuga: {
    id: "centrifuga",
    nombre: "Centrífuga vertical de cesta",
    en: "Vertical basket centrifuge",
    codigo: "C-552",
    resumen: "Funciona como el centrifugado de una lavadora: la cesta gira, el líquido atraviesa la tela y el sólido se queda en la pared.",
    piezas: [
      { nombre: "Tubo de alimentación", en: "Feed pipe", que: "Reparte la suspensión con la cesta girando despacio. Si se reparte mal, la máquina vibra.", n: [22, 34], p: [154, 54] },
      { nombre: "Tapa con enclavamiento", en: "Interlocked lid", que: "No se puede abrir mientras gira y la cesta no arranca si está abierta. Nunca se puentea.", n: [338, 34], p: [240, 72] },
      { nombre: "Cesta y tela", en: "Basket and cloth", que: "Cilindro con agujeros, forrado por dentro con la tela filtrante. Es la parte que gira.", n: [22, 92], p: [118, 116] },
      { nombre: "Torta", en: "Cake", que: "El sólido, pegado a la pared por el giro. Se lava y se escurre antes de sacarlo.", n: [338, 92], p: [232, 116] },
      { nombre: "Rascador", en: "Scraper", que: "Despega la torta con la cesta girando despacio. En la C-552 del simulador va directa al filtro-secador.", n: [22, 146], p: [205, 140] },
      { nombre: "Salida del líquido", en: "Filtrate outlet", que: "El líquido escurrido sale entre la cesta y la carcasa, hacia el tanque de aguas madres.", n: [22, 200], p: [80, 194] },
      { nombre: "Motor y correas", en: "Motor and belts", que: "Hacen girar la cesta. Más vueltas escurren más, hasta el máximo que marca el equipo.", n: [338, 160], p: [302, 184] },
      { nombre: "Descarga del sólido", en: "Solids outlet", que: "La torta húmeda cae por el centro del fondo a un recipiente cerrado o al secadero.", n: [250, 272], p: [180, 238] },
    ],
  },
  bandejas: {
    id: "bandejas",
    nombre: "Estufa de bandejas a vacío",
    en: "Vacuum tray dryer",
    resumen: "Un armario caliente y sin aire donde el sólido se seca extendido en capas finas.",
    piezas: [
      { nombre: "Toma de vacío", en: "Vacuum connection", que: "Quita el aire y los vapores: el disolvente se evapora a menos temperatura.", n: [338, 34], p: [214, 28] },
      { nombre: "Entrada de nitrógeno", en: "Nitrogen inlet", que: "El vacío se rompe con N₂, no con aire, si dentro hay disolvente inflamable.", n: [22, 34], p: [142, 28] },
      { nombre: "Bandejas", en: "Trays", que: "El sólido se extiende en capa fina y uniforme. Una capa gruesa tarda mucho más en secar.", n: [22, 96], p: [132, 98] },
      { nombre: "Placas calefactoras", en: "Heated shelves", que: "Por dentro lleva agua caliente. Calientan la bandeja por contacto.", n: [22, 160], p: [122, 146] },
      { nombre: "Sonda del producto", en: "Product probe", que: "Mide la temperatura del sólido, que tiene un máximo para no degradarlo.", n: [338, 96], p: [214, 134] },
      { nombre: "Puerta con junta", en: "Door with gasket", que: "Tiene que cerrar bien o no hay vacío. Solo se abre con el equipo frío y a presión atmosférica.", n: [338, 176], p: [278, 176] },
    ],
  },
  "doble-cono": {
    id: "doble-cono",
    nombre: "Secadero de doble cono",
    en: "Double-cone dryer",
    resumen: "Un recipiente con camisa que gira despacio. El sólido cae sobre sí mismo y se seca a vacío sin palas.",
    piezas: [
      { nombre: "Boca de carga y descarga", en: "Loading and discharge port", que: "Se carga con la boca arriba y se descarga con la boca abajo, sobre el bidón.", n: [250, 22], p: [196, 42] },
      { nombre: "Camisa", en: "Jacket", que: "Agua caliente entre las dos paredes. El calor pasa al sólido por contacto.", n: [22, 60], p: [134, 78] },
      { nombre: "Sólido en movimiento", en: "Tumbling solid", que: "Solo se llena en parte, para que el producto pueda caer y mezclarse al girar.", n: [338, 80], p: [222, 142] },
      { nombre: "Eje hueco", en: "Hollow trunnion", que: "Por dentro pasan el vacío y el agua caliente mientras el equipo gira.", n: [338, 172], p: [285, 132] },
      { nombre: "Filtro del vacío", en: "Vacuum filter", que: "Evita que el polvo se vaya con los vapores. Si se tapa, el secado se alarga.", n: [22, 126], p: [178, 108] },
      { nombre: "Zona de giro", en: "Guarded area", que: "Todo el recipiente gira. Lleva valla con enclavamiento: nadie entra con el equipo en marcha.", n: [22, 178], p: [40, 206] },
    ],
  },
  molino: {
    id: "molino",
    nombre: "Molino cónico",
    en: "Cone mill",
    resumen: "Rompe los grumos y deja el polvo con un tamaño parecido, empujándolo por los agujeros de una criba.",
    piezas: [
      { nombre: "Tolva de alimentación", en: "Feed hopper", que: "Por ella cae el producto seco. Se alimenta a un ritmo constante, sin atascarla.", n: [22, 34], p: [128, 48] },
      { nombre: "Rotor", en: "Impeller", que: "Gira dentro del cono y empuja el sólido contra la criba. No llega a tocarla.", n: [22, 104], p: [166, 112] },
      { nombre: "Criba", en: "Screen", que: "El tamaño de sus agujeros decide el tamaño final. Se revisa entera antes y después: un trozo roto acaba en el producto.", n: [22, 146], p: [153, 136] },
      { nombre: "Motor", en: "Motor", que: "Mueve el rotor. La velocidad está fijada en la hoja porque también cambia el tamaño.", n: [338, 80], p: [270, 102] },
      { nombre: "Conexión estanca", en: "Contained connection", que: "Une el molino con el bidón sin dejar salir polvo a la sala.", n: [338, 160], p: [198, 180] },
      { nombre: "Pinza de tierra", en: "Grounding clamp", que: "Descarga la electricidad estática. Una chispa en una nube de polvo puede hacerla explotar.", n: [338, 226], p: [222, 214] },
    ],
  },
  tamiz: {
    id: "tamiz",
    nombre: "Tamiz vibratorio",
    en: "Vibrating sieve",
    resumen: "Una malla que vibra: lo fino la atraviesa y lo grueso sale por un lado.",
    piezas: [
      { nombre: "Entrada de producto", en: "Product inlet", que: "El polvo cae en el centro de la malla.", n: [22, 34], p: [170, 48] },
      { nombre: "Tapa", en: "Lid", que: "Cierra el equipo para que el polvo no salga a la sala.", n: [338, 34], p: [240, 78] },
      { nombre: "Malla", en: "Mesh", que: "Decide qué pasa y qué no. Su número tiene que ser el de la hoja y no puede estar rota ni destensada.", n: [22, 92], p: [118, 106] },
      { nombre: "Salida de gruesos", en: "Oversize outlet", que: "Por aquí salen los grumos y cualquier cuerpo extraño. Se pesan y se anotan.", n: [338, 92], p: [288, 118] },
      { nombre: "Salida de finos", en: "Undersize outlet", que: "El producto bueno, que ha pasado la malla.", n: [22, 160], p: [76, 156] },
      { nombre: "Motor y muelles", en: "Motor and springs", que: "El motor hace vibrar el tamiz y los muelles evitan que la vibración pase al suelo.", n: [180, 270], p: [180, 204] },
    ],
  },
  envasado: {
    id: "envasado",
    nombre: "Puesto de envasado",
    en: "Packaging station",
    resumen: "El producto final cae en bolsas dentro de un bidón, se pesa, se cierra y se etiqueta.",
    piezas: [
      { nombre: "Boca de llenado", en: "Filling head", que: "Se une a la bolsa para que el polvo caiga dentro y no a la sala.", n: [22, 34], p: [154, 52] },
      { nombre: "Doble bolsa", en: "Double liner", que: "Se cierran por separado, primero la de dentro. Son el envase que de verdad toca y protege el producto.", n: [22, 116], p: [152, 104] },
      { nombre: "Bidón", en: "Drum", que: "Protege las bolsas de golpes, luz y humedad durante el transporte.", n: [22, 180], p: [130, 180] },
      { nombre: "Báscula", en: "Scale", que: "Da el peso neto, es decir, el producto sin contar el envase (la tara).", n: [22, 232], p: [122, 242] },
      { nombre: "Etiqueta", en: "Label", que: "Producto, lote, peso y condiciones. Se cuentan las impresas, las usadas y las destruidas, y tiene que cuadrar.", n: [338, 104], p: [214, 190] },
      { nombre: "Precinto", en: "Tamper-evident seal", que: "Va numerado. Si llega roto, el cliente sabe que alguien lo ha abierto.", n: [338, 160], p: [306, 196] },
    ],
  },
  hplc: {
    id: "hplc",
    nombre: "Cromatógrafo de líquidos",
    en: "HPLC",
    resumen: "El equipo del laboratorio que separa los componentes de tu muestra y dice cuánto hay de cada uno.",
    piezas: [
      { nombre: "Fase móvil", en: "Mobile phase", que: "Los líquidos que arrastran la muestra por el equipo.", n: [22, 34], p: [76, 44] },
      { nombre: "Bomba", en: "Pump", que: "Empuja la fase móvil a caudal constante y a mucha presión.", n: [22, 222], p: [66, 222] },
      { nombre: "Inyector automático", en: "Autosampler", que: "Coge un poco de cada vial y lo inyecta. Tu muestra es uno de esos viales.", n: [22, 176], p: [66, 178] },
      { nombre: "Horno con la columna", en: "Column oven", que: "La columna es el tubo donde se separan los componentes. El horno la mantiene a temperatura fija.", n: [22, 126], p: [72, 126] },
      { nombre: "Detector", en: "Detector", que: "Ve pasar cada componente a la salida de la columna, normalmente con luz ultravioleta.", n: [22, 82], p: [66, 88] },
      { nombre: "Cromatograma", en: "Chromatogram", que: "El resultado: cada pico es un componente y su área dice cuánto hay. El pequeño puede ser una impureza.", n: [338, 80], p: [272, 126] },
    ],
  },
};
