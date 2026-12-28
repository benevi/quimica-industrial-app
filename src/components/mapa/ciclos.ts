// Ciclo de trabajo de los equipos con modelo 3D, con los mismos pasos que sus lecciones: `centrifuga`,
// `reactor-y-servicios` y la de filtros. Tener ciclo aquí es lo que da a un equipo el botón «Modelo 3D» en el mapa.

export type Equipo3D = "centrifuga" | "reactor" | "filtro-secador";
export type Fase =
  | "inertizar"
  | "alimentar"
  | "centrifugar"
  | "lavar"
  | "escurrir"
  | "descargar"
  | "cargar"
  | "calentar"
  | "anadir"
  | "enfriar"
  | "filtrar"
  | "alisar"
  | "secar";

export type PasoCiclo = { id: Fase; nombre: string; en: string; que: string };

export const CICLOS: Record<Equipo3D, PasoCiclo[]> = {
  centrifuga: [
    { id: "inertizar", nombre: "Inertizar", en: "Inerting", que: "Con la cesta parada y la tapa cerrada, el nitrógeno echa el aire. Con el oxígeno por debajo del límite, el vapor del disolvente no puede arder." },
    { id: "alimentar", nombre: "Alimentar", en: "Feed", que: "La cesta gira despacio y la suspensión entra por el tubo. El sólido se queda en la tela y la torta va creciendo." },
    { id: "centrifugar", nombre: "Centrifugar", en: "Spin", que: "La cesta acelera. Las aguas madres atraviesan la torta y la tela, chocan con la carcasa y salen por abajo." },
    { id: "lavar", nombre: "Lavar", en: "Cake wash", que: "Entra disolvente limpio, que cruza la torta y arrastra las impurezas que quedaban entre los cristales." },
    { id: "escurrir", nombre: "Escurrir", en: "Spin dry", que: "A la velocidad más alta del ciclo sale el líquido que queda. La torta sigue húmeda: falta secarla." },
    { id: "descargar", nombre: "Descargar", en: "Discharge", que: "La cesta gira despacio, el rascador despega la torta y esta cae por el fondo. Queda una capa fina para no rozar la tela." },
  ],
  reactor: [
    { id: "inertizar", nombre: "Inertizar", en: "Inerting", que: "Con el reactor vacío y cerrado, el nitrógeno echa el aire. Se sigue cuando el oxígeno está por debajo del límite de la hoja." },
    { id: "cargar", nombre: "Cargar", en: "Charging", que: "Entra el disolvente y sube el nivel. El agitador arranca cuando el líquido cubre las palas: por debajo de ese nivel gira, pero no mezcla." },
    { id: "calentar", nombre: "Calentar", en: "Heating", que: "Por la camisa pasa vapor. El calor cruza la pared y el agitador lo reparte. Se sube poco a poco, porque un cambio brusco puede agrietar el vidrio." },
    { id: "anadir", nombre: "Añadir el reactivo", en: "Dosing", que: "El reactivo cae de la esfera poco a poco. Si la reacción da calor, por la camisa pasa agua para llevárselo. Nunca se añade más deprisa de lo que la camisa puede enfriar." },
    { id: "enfriar", nombre: "Enfriar", en: "Cooling", que: "Con agua en la camisa baja la temperatura. El líquido puede mantener disuelto menos producto y aparecen los cristales." },
    { id: "descargar", nombre: "Descargar", en: "Discharge", que: "Se abre la válvula de fondo y la mezcla baja al filtro o a la centrífuga. Se sigue agitando para que los cristales no se posen, hasta el nivel mínimo de agitación." },
  ],
  "filtro-secador": [
    { id: "cargar", nombre: "Cargar", en: "Slurry charge", que: "La suspensión llega del reactor, con el equipo ya inertizado y el agitador levantado. Así la torta se forma plana y con el mismo espesor." },
    { id: "filtrar", nombre: "Filtrar", en: "Filtration", que: "El nitrógeno empuja desde arriba. Las aguas madres cruzan la tela y salen por abajo; el sólido se queda y forma la torta." },
    { id: "alisar", nombre: "Alisar", en: "Smoothing", que: "El agitador baja hasta apoyarse en la torta y gira. Cierra las grietas y deja la superficie plana para el lavado." },
    { id: "lavar", nombre: "Lavar", en: "Cake wash", que: "El disolvente limpio cae repartido sobre la torta y la cruza. Se lleva las aguas madres que quedaban entre los cristales." },
    { id: "secar", nombre: "Secar", en: "Drying", que: "Vacío, camisa caliente y agitador girando despacio dentro del sólido. Con el vacío, el disolvente se evapora a menos temperatura." },
    { id: "descargar", nombre: "Descargar", en: "Discharge", que: "Se abre la válvula lateral y las palas bajan girando y empujan el sólido, capa a capa. Queda una capa fina, el talón: rozar la tela la rompería." },
  ],
};
