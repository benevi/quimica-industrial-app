// Ciclo de trabajo de la centrífuga vertical, con los mismos pasos que la lección `centrifuga`.

export type Fase = "inertizar" | "alimentar" | "centrifugar" | "lavar" | "escurrir" | "descargar";

export const CICLO: { id: Fase; nombre: string; en: string; que: string }[] = [
  { id: "inertizar", nombre: "Inertizar", en: "Inerting", que: "Con la cesta parada y la tapa cerrada, el nitrógeno echa el aire. Con el oxígeno por debajo del límite, el vapor del disolvente no puede arder." },
  { id: "alimentar", nombre: "Alimentar", en: "Feed", que: "La cesta gira despacio y la suspensión entra por el tubo. El sólido se queda en la tela y la torta va creciendo." },
  { id: "centrifugar", nombre: "Centrifugar", en: "Spin", que: "La cesta acelera. Las aguas madres atraviesan la torta y la tela, chocan con la carcasa y salen por abajo." },
  { id: "lavar", nombre: "Lavar", en: "Cake wash", que: "Entra disolvente limpio, que cruza la torta y arrastra las impurezas que quedaban entre los cristales." },
  { id: "escurrir", nombre: "Escurrir", en: "Spin dry", que: "A la velocidad más alta del ciclo sale el líquido que queda. La torta sigue húmeda: falta secarla." },
  { id: "descargar", nombre: "Descargar", en: "Discharge", que: "La cesta gira despacio, el rascador despega la torta y esta cae por el fondo. Queda una capa fina para no rozar la tela." },
];
