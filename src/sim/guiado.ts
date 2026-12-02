// Modo guiado del lote completo FX-101: en cada etapa, qué estás haciendo y por qué, en lenguaje sencillo,
// con las lecciones que lo explican, y el paso que toca ahora («Qué hacer ahora»). Proceso y equipos ficticios;
// en planta manda el procedimiento vigente (SOP).
import * as E from "./engine";
import type { SectionId, Sim, ValveId } from "./engine";

export type Guia = { que: string; porque: string[]; lecciones: { slug: string; titulo: string }[] };

export const GUIADO: Record<SectionId, Guia> = {
  previas: {
    que: "Antes de tocar nada compruebas que el reactor está limpio y en fecha, que la báscula pesa bien y que hay servicios (glicol, vapor, nitrógeno y vacío).",
    porque: [
      "Un reactor sucio o con la limpieza caducada puede contaminar el lote con restos del producto anterior.",
      "Si la báscula no pasa la verificación con la pesa patrón, todas las pesadas del lote serían dudosas: se usa otra y se avisa.",
      "Lo que compruebas se anota en el momento y se firma: es la primera parte de la hoja de producción.",
    ],
    lecciones: [
      { slug: "balanzas-y-pesada", titulo: "Balanzas y pesada" },
      { slug: "buenas-practicas-documentacion", titulo: "Buenas prácticas de documentación" },
    ],
  },
  dispensacion: {
    que: "Eliges el lote de cada materia prima, pesas la cantidad de la hoja y pides que otra persona verifique la pesada.",
    porque: [
      "Solo vale un lote con estado «Aprobado» y dentro de fecha: los que están en cuarentena o caducados no se pueden usar.",
      "La cantidad tiene una tolerancia: fuera de ella, el balance del lote no cuadra y la reacción puede ir mal.",
      "La segunda firma (verificación) es la forma de evitar errores de lote o de peso en un paso crítico.",
    ],
    lecciones: [
      { slug: "balanzas-y-pesada", titulo: "Balanzas y pesada" },
      { slug: "buenas-practicas-documentacion", titulo: "Buenas prácticas de documentación" },
    ],
  },
  carga: {
    que: "Cargas el agua y el sólido en el reactor y lo inertizas con ciclos de vacío y nitrógeno hasta que el oxígeno baja del 2 %.",
    porque: [
      "Con vapores que pueden arder, quitar el oxígeno elimina uno de los tres lados del triángulo del fuego.",
      "Cada ciclo divide el oxígeno: con buen vacío bastan pocos ciclos; con mal vacío, no.",
      "Nunca se abren a la vez la válvula de vacío y la de nitrógeno.",
    ],
    lecciones: [
      { slug: "carga-e-inertizacion", titulo: "Carga e inertización" },
      { slug: "inertizacion-a-fondo", titulo: "Inertización a fondo" },
    ],
  },
  reaccion: {
    que: "Añades el anhídrido poco a poco sin pasar de 40 °C, calientas a 75–85 °C al menos una hora y pides el control en proceso (IPC).",
    porque: [
      "La reacción desprende calor: si añades deprisa, la temperatura se dispara antes de que la camisa la saque.",
      "Si se para el agitador, el reactivo no se mezcla y se acumula: se para la adición enseguida y no se rearranca sin el visto bueno del responsable.",
      "El IPC dice si la reacción ha terminado; si no cumple, se prolonga y se repite, no se da por bueno.",
    ],
    lecciones: [
      { slug: "calor-de-reaccion", titulo: "Calor de reacción" },
      { slug: "reactor-a-fondo", titulo: "El reactor a fondo" },
    ],
  },
  filtracion: {
    que: "Pasas la solución caliente por el filtro de cartucho F-301 hacia el cristalizador R-102, vigilando la presión diferencial.",
    porque: [
      "El filtro quita partículas que no deben acabar en el producto.",
      "Si la presión diferencial sube, el cartucho se está colmatando: se cambia según el procedimiento, no se fuerza.",
    ],
    lecciones: [{ slug: "filtros", titulo: "Filtros" }],
  },
  cristalizacion: {
    que: "Enfrías despacio, siembras a 58–62 °C y llevas la suspensión a 0–5 °C.",
    porque: [
      "La semilla hace que cristalice la forma correcta y no otra.",
      "Enfriar deprisa da cristales pequeños y sucios que luego filtran mal y retienen impurezas.",
    ],
    lecciones: [{ slug: "cristalizacion", titulo: "Cristalización" }],
  },
  centrifugacion: {
    que: "Separas los cristales en la centrífuga C-201 y los lavas con agua fría.",
    porque: [
      "El lavado arrastra las aguas madres, que llevan las impurezas disueltas.",
      "El agua debe estar fría: caliente disolvería parte del producto.",
    ],
    lecciones: [{ slug: "centrifuga", titulo: "Centrífuga" }],
  },
  secado: {
    que: "Secas la torta en el secadero de vacío SD-301 con la camisa a 55–60 °C hasta que la pérdida por secado (LOD) cumpla.",
    porque: [
      "El vacío deja evaporar el agua a menos temperatura y así no se degrada el producto.",
      "Se para cuando lo dice el LOD, no cuando parece seco.",
    ],
    lecciones: [{ slug: "secaderos", titulo: "Secaderos" }],
  },
  envasado: {
    que: "Envasas, pesas el producto seco, calculas el rendimiento y cuadras las etiquetas (emitidas, usadas, destruidas y devueltas).",
    porque: [
      "El rendimiento fuera de su rango avisa de pérdidas o errores en el proceso.",
      "La conciliación de etiquetas evita que una etiqueta suelta acabe en el envase equivocado.",
    ],
    lecciones: [{ slug: "envasado-y-etiquetado", titulo: "Envasado y etiquetado" }],
  },
  cierre: {
    que: "Dejas los equipos identificados como sucios y pedida su limpieza, y entregas la hoja para que calidad la revise.",
    porque: [
      "Un equipo vaciado no está limpio: la etiqueta «Sucio» evita que otro turno lo use sin limpiar.",
      "La limpieza también se registra y tiene caducidad: pasado ese tiempo hay que volver a limpiar antes de usarlo.",
      "Calidad revisa la hoja completa: un dato que falta o una firma ausente bloquean la liberación.",
    ],
    lecciones: [
      { slug: "limpieza-de-equipos", titulo: "Limpieza de equipos" },
      { slug: "hoja-de-produccion-a-fondo", titulo: "La hoja de producción a fondo" },
    ],
  },
};

// ---------- Paso que toca ahora («Qué hacer ahora») ----------

/** Un paso: qué hacer, con su porqué y dónde hacerlo. `valve` y `field` señalan la válvula o la casilla de la hoja. */
export type Task = { title: string; detail: string; valve?: ValveId; field?: string };
export type TaskKind = "proceso" | "hoja" | "firma" | "siguiente";

const openV = (s: Sim, v: ValveId): Task => ({
  title: `Abre la válvula ${v}`,
  detail: `${E.VALVES[v].name}. Pulsa «Abrir» en el recuadro «Válvulas» o haz clic en la válvula del dibujo de la planta: queda hueca, con el borde verde. Sin abrirla no pasa nada por esa línea.`,
  valve: v,
});
const closeV = (s: Sim, v: ValveId, why = "La operación ha terminado: se cierra para que no pase nada por esa línea sin querer."): Task => ({ title: `Cierra la válvula ${v}`, detail: `${E.VALVES[v].name}. ${why}`, valve: v });
/** Primera válvula de la etapa que se ha quedado abierta, como tarea de cierre. */
function closeLeft(s: Sim, sec: SectionId): Task | null {
  const v = E.valvesOf(sec).find((x) => s.valves[x]);
  return v ? closeV(s, v) : null;
}

/**
 * Dónde leer cada dato de la hoja y por qué se anota. Se muestra en «Qué hacer ahora» cuando toca anotarlo.
 * No da el valor: dice qué instrumento o qué pantalla hay que mirar.
 */
export const FIELD_HINT: Record<string, string> = {
  r101_estado: "Mira la etiqueta de estado del R-101 (abajo, a la izquierda). La limpieza vale el «tiempo limpio máximo» desde que terminó: suma esas horas a la hora de fin de limpieza y compáralo con el reloj de planta. Un equipo caducado no se usa: se vuelve a limpiar.",
  bascula_id: "Elige la báscula que has verificado y vas a usar (la que pone «En uso»). El equipo usado forma parte del registro del lote.",
  bascula_verif: "Copia la lectura de la báscula con la pesa patrón, tal cual, con sus dos decimales. Si estuviera fuera de 49,90–50,10 kg, se anota igual y se avisa: no se cambia el dato.",
  servicios: "Mira el recuadro «Servicios de planta»: glicol (frío), vapor (calor), nitrógeno y vacío. Si faltara alguno, no se empieza el lote.",
  lote_af: "Escribe el código del lote que has elegido, tal como está en la etiqueta (letras, guion y números).",
  peso_af: "Copia lo que marca el visor de la báscula, con dos decimales y sin redondear.",
  lote_aa: "Escribe el código del lote que has elegido, tal como está en la etiqueta.",
  peso_aa: "Copia lo que marca el visor de la báscula, con dos decimales y sin redondear.",
  lote_se: "Escribe el código del lote de la semilla, tal como está en la etiqueta.",
  peso_se: "Copia lo que marca el visor de la báscula, con dos decimales.",
  agua_l: "Lee el totalizador FQ-101 en el panel del reactor: son los litros que han entrado de verdad.",
  o2: "Lee el analizador de oxígeno AI-101 en el panel del reactor, con un decimal.",
  ini_adicion: "Pulsa «Ahora» (pone la hora del reloj de planta) y después «Registrar». La hora se anota en el momento en que pasa, no al final de la etapa: es la «C» de ALCOA+, contemporáneo. El reloj se ha parado para que te dé tiempo.",
  fin_adicion: "Pulsa «Ahora» y «Registrar»: la adición acaba de terminar. Se anota en el momento, mirando el reloj.",
  tmax_adicion: "Lee «Máx. TI-101 en la adición» en el panel del reactor: el sistema de control guarda la temperatura más alta. Se anota la de verdad, aunque se haya pasado de 40 °C (entonces, además, se avisa y se abre desviación).",
  t_reaccion: "Anota la temperatura a la que se ha mantenido la masa (TI-101) durante el calentamiento, la lectura estable, con un decimal.",
  min_reaccion: "Lee los «Minutos a 75–85 °C» en el recuadro «IPC de fin de reacción».",
  ipc_af: "Copia el resultado del último IPC tal como lo da el laboratorio, con dos decimales (% área).",
  dp_filtro: "Lee «ΔP máximo» en el panel del filtro: la presión diferencial más alta durante la transferencia, no la última.",
  cartucho: "Lee el código del cartucho en el panel del filtro (si lo has cambiado, el del cartucho nuevo).",
  t_siembra: "Copia la temperatura de siembra que pusiste en el programa de cristalización.",
  min_rampa: "Copia los minutos de rampa de enfriamiento que pusiste en el programa.",
  t_final: "Copia la temperatura final que pusiste en el programa.",
  lavados: "Cuenta los lavados que has hecho (en el panel: «Lavados hechos»).",
  torta: "Lee el peso de la torta húmeda en la báscula del panel de la centrífuga, con un decimal.",
  t_secado: "Lee «Máx. camisa» en el panel del secadero: la temperatura de camisa más alta que has usado.",
  vacio: "Lee «Peor vacío» en el panel del secadero: la presión más alta (el peor vacío) durante el secado, en mbar.",
  lod: "Copia el último resultado de LOD (abajo, en «Resultados de LOD»), con dos decimales.",
  neto: "Lee el «Peso neto total» en el panel de envasado.",
  rendimiento: "Calcúlalo tú: peso neto ÷ 138,5 kg teóricos × 100, con un decimal. Por ejemplo, 120,0 kg serían 120,0 ÷ 138,5 × 100 = 86,6 %.",
  etq_emitidas: "Lee «Etiquetas emitidas» en el panel de envasado.",
  etq_usadas: "Una etiqueta por bidón: las usadas son tantas como bidones.",
  etq_destruidas: "Lee «Destruidas» en el panel de envasado (la que salió mal impresa).",
  etq_devueltas: "Las que sobran vuelven al almacén: emitidas − usadas − destruidas. Tiene que cuadrar, para que ninguna etiqueta acabe donde no debe.",
  estado_r101_fin: "El reactor se ha vaciado pero no se ha limpiado: ¿qué etiqueta de estado le corresponde?",
  estado_c201_fin: "La centrífuga se ha vaciado pero no se ha limpiado: ¿qué etiqueta de estado le corresponde?",
  limpieza_pedida: "Al terminar se pide la limpieza de los equipos usados, para que el siguiente lote los encuentre limpios.",
};

/** Primera tarea de proceso pendiente en la etapa actual, o null si ya están hechas. */
function processTask(s: Sim): Task | null {
  const id = E.SECTIONS[s.section].id;
  const r = s.reactor;
  switch (id) {
    case "previas":
      if (!s.scaleUsed) return { title: "Verifica una báscula con la pesa patrón", detail: "Abajo, en «Verificación diaria de báscula», pulsa «Verificar y usar» en una de las dos y mira qué marca con la pesa patrón de 50,00 kg. Tolerancia ± 0,10 kg (de 49,90 a 50,10): si no cumple, esa báscula no se usa, se avisa y se verifica la otra." };
      return null;
    case "dispensacion":
      for (const m of Object.keys(E.MATERIALS) as E.MaterialId[]) {
        const mat = E.MATERIALS[m];
        if (s.verifications[m] != null) continue;
        if (!s.lotsUsed[m]) return { title: `Elige el lote de ${mat.name}`, detail: "Abajo, en el recuadro del material, marca un lote. Solo vale uno con estado «Aprobado» y dentro de fecha: «Cuarentena» (sin analizar) y «Caducado» no se pueden usar." };
        if (Math.abs(s.dosed[m] - mat.target) > mat.tol) return { title: `Pesa ${E.fmtNum(mat.target, mat.target < 1 ? 2 : 1)} kg de ${mat.name}`, detail: `Usa los botones +10, +1, +0,1 (y los de restar) del recuadro de ${mat.name} hasta que la báscula marque entre ${E.fmtNum(mat.target - mat.tol, 2)} y ${E.fmtNum(mat.target + mat.tol, 2)} kg. Fuera de esa tolerancia no cuadran las proporciones de la receta.` };
        return { title: `Anota lote y peso de ${mat.name} y pide la verificación`, detail: "En la hoja (a la derecha), escribe el código del lote y el peso exactamente como marca la báscula, con sus dos decimales, y pulsa «Registrar» en cada uno. Después pulsa «Pedir verificación»: un compañero comprueba lote y peso y firma. Es la doble verificación de los pasos críticos." };
      }
      return null;
    case "carga":
      if (s.water < 295) {
        if (!s.valves["XV-101"]) return openV(s, "XV-101");
        return { title: "Carga 300 L de agua purificada en el R-101", detail: "Pulsa «+100 L» en «Acciones» (y luego +10 L y +1 L) y mira el totalizador FQ-101, que suma el agua que entra. La hoja admite 295–305 L: si te pasas, el reactor puede llegar a desbordar." };
      }
      if (s.valves["XV-101"]) return closeV(s, "XV-101", "Ya tienes el agua: si la dejas abierta, puede seguir entrando agua al reactor.");
      if (!r.agit) return { title: "Arranca el agitador", detail: "Pulsa «Arrancar agitador» en «Acciones». Con agitación el sólido se reparte bien y la temperatura es igual en todo el reactor." };
      if (s.o2 > 2) {
        if (s.inertStep !== "vacio") {
          if (s.valves["XV-102"]) return closeV(s, "XV-102", "Para hacer vacío, el nitrógeno tiene que estar cerrado.");
          if (!s.valves["XV-103"]) return { ...openV(s, "XV-103"), title: "Inertiza (1/2): abre el vacío XV-103" };
          return { title: "Haz vacío en el R-101", detail: `Pulsa «Hacer vacío». Ciclo ${s.inertCycles + 1}: el vacío saca aire (y con él oxígeno); luego el nitrógeno vuelve a llenar. Se repite hasta que el analizador de oxígeno AI-101 marque 2,0 % o menos.` };
        }
        if (s.valves["XV-103"]) return closeV(s, "XV-103", "Antes de meter nitrógeno, cierra el vacío: si no, el N₂ se va directo a la bomba.");
        if (!s.valves["XV-102"]) return { ...openV(s, "XV-102"), title: "Inertiza (2/2): abre el nitrógeno XV-102" };
        return { title: "Rompe el vacío con nitrógeno", detail: "Pulsa «Romper con N₂». Al volver a presión atmosférica con nitrógeno, el oxígeno que queda dentro se diluye: con buen vacío, cada ciclo deja más o menos la quinta parte del anterior." };
      }
      {
        const c = closeLeft(s, "carga");
        if (c) return c;
      }
      if (!s.afCharged) return { title: "Carga el 4-aminofenol", detail: "Pulsa «Cargar sólido». El reactor ya está inerte (oxígeno ≤ 2 %): ahora el polvo que cae no encuentra oxígeno con el que arder." };
      return null;
    case "reaccion":
      if (s.events.agitador.active && s.events.agitador.resolved == null) {
        if (r.rate > 0) return { title: "Para la adición de anhídrido", detail: "Sin agitación el anhídrido no se mezcla ni reacciona: se acumula, y cuando vuelva a girar reaccionaría todo de golpe." };
        return { title: "Mantén la adición parada", detail: "Espera a que mantenimiento revise el motor del agitador. Mientras, la camisa sigue enfriando: vigila la temperatura." };
      }
      if (r.addEnd == null && r.added > 0 && !r.agit) {
        if (r.accum > 12) return { title: "Espera antes de arrancar el agitador", detail: `Quedan ${E.fmtNum(r.accum)} L de anhídrido sin reaccionar. Arrancar con tanto acumulado puede disparar la reacción: consulta con el supervisor.` };
        return { title: "Arranca de nuevo el agitador", detail: "Queda poco anhídrido acumulado. Con el agitador en marcha, sigue la adición poco a poco sin pasar de 40 °C." };
      }
      if (r.addEnd == null && !s.valves["XV-104"]) return { ...openV(s, "XV-104"), detail: "Es la válvula manual de salida del depósito D-101. La válvula automática FV-103 regula el caudal, pero sin la XV-104 abierta no pasa nada aunque el panel diga 2 L/min." };
      if (r.addStart == null) return { title: "Pon el reloj en marcha y abre la adición poco a poco", detail: "En el panel del reactor, pulsa «▶ Marcha»: el reloj de planta corre (4 minutos por segundo, se puede cambiar) y se para solo si salta una alarma o toca anotar algo. Después elige 1 o 2 L/min en «Adición FV-103». La reacción desprende calor: empieza despacio y mira cómo sube la TI-101." };
      if (r.addEnd == null) return { title: "Añade el anhídrido sin pasar de 40 °C", detail: "Si la TI-101 sube deprisa, baja la velocidad o cierra un momento («■ Cerrar»): la camisa necesita tiempo para sacar el calor. A 40 °C salta la alarma TAH-101 y a 45 °C el enclavamiento TSHH-101 cierra la válvula solo." };
      if (s.valves["XV-104"]) return closeV(s, "XV-104", "La adición ha terminado: se cierra la salida del depósito.");
      if (r.sp < 75) return { title: "Sube la consigna a 80 °C", detail: "En «Mandos», escribe 80 en la consigna TIC-101 y pulsa «Aplicar». La segunda parte de la reacción es lenta y necesita calor: 75–85 °C durante al menos 60 minutos." };
      if (r.inRange < 60) return { title: "Mantén 75–85 °C al menos 60 minutos", detail: `Llevas ${r.inRange} min en rango. Deja correr el reloj con «▶ Marcha» y vigila la gráfica: la franja marca 75–85 °C.` };
      if (!s.ipc.some((i) => i.ready <= s.clock && i.value <= 0.5)) {
        const pending = s.ipc.some((i) => i.ready > s.clock);
        return pending
          ? { title: "Espera el resultado del IPC", detail: "El laboratorio tarda 20 minutos de planta. Deja correr el reloj con «▶ Marcha»; mientras, mantén la temperatura." }
          : { title: "Toma la muestra de IPC", detail: "Pulsa «Tomar muestra» en «IPC de fin de reacción». El control en proceso (IPC, in-process control) mide por HPLC cuánto 4-aminofenol queda sin reaccionar. Especificación: ≤ 0,50 %. Si no cumple, se mantiene 30 min más y se repite, no se da por bueno." };
      }
      return null;
    case "filtracion":
      if (!s.filter.done) {
        const f = s.filter;
        const j = s.events.junta;
        if (j.active && j.resolved == null && !j.isolated) {
          const c = closeLeft(s, "filtracion");
          if (c) return { ...c, detail: `${E.VALVES[c.valve!].name}. Con una fuga se para la transferencia y se aísla el filtro antes de que nadie toque la brida.` };
        }
        if (j.active && j.resolved == null && j.notified == null) return { title: "Avisa de la fuga", detail: "Con el filtro aislado, avisa al supervisor para que mantenimiento cambie la junta." };
        const ev = s.events.filtro;
        if (ev.active && ev.resolved == null) {
          const c = closeLeft(s, "filtracion");
          if (c) return { ...c, detail: `${E.VALVES[c.valve!].name}. Para cambiar el cartucho, primero aísla el filtro cerrando la XV-105 y la XV-106.` };
          return { title: "Cambia el cartucho del filtro", detail: "Con el filtro aislado, pulsa «Parar y cambiar cartucho». Después abre de nuevo las válvulas y sigue." };
        }
        if (!s.valves["XV-105"]) return openV(s, "XV-105");
        if (!s.valves["XV-106"]) return openV(s, "XV-106");
        return { title: "Transfiere la solución por el filtro F-301 al R-102", detail: `Pulsa «Transferir (+20 %)». Llevas ${f.progress} %. Vigila la presión diferencial PDI-301 (la diferencia de presión entre la entrada y la salida del filtro): si pasa de 1,5 bar, el cartucho se está tapando: para y avisa.` };
      }
      return closeLeft(s, "filtracion");
    case "cristalizacion":
      if (!s.cryst.done) return { title: "Programa y ejecuta la cristalización", detail: "En «Programa de cristalización» comprueba que los valores cumplen la hoja: siembra a 58–62 °C, enfriamiento de al menos 120 min hasta 0–5 °C y mantener 60 min. Pulsa «Ejecutar programa». Enfriar deprisa da cristales finos que filtran mal y retienen impurezas." };
      return null;
    case "centrifugacion": {
      const c = s.centri;
      if (!c.loaded) {
        if (!s.valves["XV-201"]) return openV(s, "XV-201");
        return { title: "Carga la suspensión en la centrífuga", detail: "Pulsa «Cargar». La suspensión son los cristales flotando en el líquido; al girar, los cristales quedan en la cesta y el líquido (aguas madre) atraviesa la tela." };
      }
      if (s.valves["XV-201"]) return closeV(s, "XV-201", "Ya está cargada: cierra la alimentación antes de centrifugar.");
      if (!c.spun) return { title: "Centrifuga y escurre", detail: "Pulsa «Centrifugar»: a 1200 rpm el líquido sale por la tela filtrante y queda la torta de cristales." };
      if (c.washes < 2) {
        if (!s.valves["XV-202"]) return openV(s, "XV-202");
        return { title: `Lava la torta con agua fría (${c.washes}/2)`, detail: "Pulsa «Agua fría 5 °C». El lavado arrastra las aguas madre que mojan los cristales, que llevan las impurezas. Con agua templada o caliente se disolvería parte del producto." };
      }
      if (s.valves["XV-202"]) return closeV(s, "XV-202", "Lavados terminados: cierra el agua antes de descargar.");
      if (!c.discharged) return { title: "Descarga la torta", detail: "Pulsa «Descargar». La torta cae a la báscula: después anotarás su peso húmedo en la hoja." };
      return null;
    }
    case "secado": {
      const d = s.dryer;
      if (!d.loaded) return { title: "Carga la torta en el secadero", detail: "Pulsa «Cargar y cerrar tapa». Después harás vacío y calentarás la camisa." };
      if (!d.samples.some((x) => x.value <= 0.5) && !s.valves["XV-301"]) return { ...openV(s, "XV-301"), detail: "Vacío del secadero. Con vacío, el agua se evapora a menos temperatura y el producto no se degrada." };
      if (d.Tj < 55 || d.Tj > 60) return { title: "Pon la camisa a 55–60 °C", detail: "Pulsa «60 °C» (o 55 °C) en «T camisa». Más temperatura seca antes, pero degrada el producto: el rango de la hoja es el validado." };
      if (d.hours < 4) return { title: `Seca hasta las 4 h (${d.hours}/4)`, detail: "Pulsa «Secar 1 hora». Vigila el vacío PI-301: debe estar por debajo de 100 mbar. Con mal vacío el agua apenas se evapora." };
      if (!d.samples.some((x) => x.value <= 0.5)) return { title: "Toma muestra de LOD", detail: "Pulsa «Tomar muestra de LOD». La pérdida por secado (LOD, loss on drying) dice cuánta agua queda. Especificación ≤ 0,5 %: si no cumple, sigue secando y repite." };
      if (s.valves["XV-301"]) return closeV(s, "XV-301", "Producto seco: se cierra el vacío antes de abrir el secadero para descargar.");
      return null;
    }
    case "envasado":
      if (!s.pack.done) return { title: "Descarga y envasa el producto", detail: "Pulsa «Descargar y envasar»: doble bolsa, bidones de 25 kg, peso y etiqueta. Después anotarás el peso, el rendimiento y las etiquetas." };
      return null;
    case "cierre":
      return { title: "Repasa el registro y envíalo a QA", detail: "Puedes volver a cualquier etapa con la barra de arriba. Comprueba datos completos, firmas en todas las etapas y una desviación por cada cosa que se salió de lo normal. Después pulsa «Firmar como producción y enviar a QA»." };
  }
}


/** Primer dato de la etapa actual que falta en la hoja. */
export function nextFieldId(s: Sim): string | null {
  const id = E.SECTIONS[s.section].id;
  const f = E.FIELDS.find((x) => x.section === id && !s.entries[x.id]);
  return f ? f.id : null;
}

/**
 * Datos que se anotan en cuanto pasan, antes de seguir con el proceso (registro contemporáneo):
 * el estado del reactor antes de nada, y la hora de inicio y fin de la adición en su momento.
 */
export function urgentFieldId(s: Sim): string | null {
  const id = E.SECTIONS[s.section].id;
  const r = s.reactor;
  const missing = (f: string) => !s.entries[f];
  if (id === "previas" && missing("r101_estado")) return "r101_estado";
  if (id === "reaccion") {
    const trip = s.events.agitador;
    if (trip.active && trip.resolved == null) return null; // primero, parar la adición
    if (r.addStart != null && missing("ini_adicion")) return "ini_adicion";
    if (r.addEnd != null && missing("fin_adicion")) return "fin_adicion";
    if (r.addEnd != null && missing("tmax_adicion")) return "tmax_adicion";
  }
  return null;
}

function fieldTask(f: string, now = false): Task {
  const def = E.FIELDS.find((x) => x.id === f)!;
  const spec = def.spec ? ` Especificación: ${def.spec}${def.unit ? " " + def.unit : ""}.` : "";
  return {
    title: `${now ? "Anota ya en la hoja" : "Anota en la hoja"}: ${def.label}`,
    detail: `${FIELD_HINT[f] ?? "Escribe el valor que ves en el equipo y pulsa «Registrar»."}${spec} La casilla está resaltada en la hoja de producción.`,
    field: f,
  };
}

export function currentTask(s: Sim): Task & { kind: TaskKind } {
  const id = E.SECTIONS[s.section].id;
  const u = urgentFieldId(s);
  if (u) return { ...fieldTask(u, u !== "r101_estado"), kind: "hoja" };
  const p = processTask(s);
  if (p && id !== "cierre") return { ...p, kind: "proceso" };
  const f = nextFieldId(s);
  if (f) return { ...fieldTask(f), kind: "hoja" };
  if (id === "cierre") return { ...p!, kind: "proceso" };
  if (s.signatures[id] == null) return { title: "Firma la etapa", detail: "Pulsa «Firmar la sección», al pie de la hoja. Firmar es declarar que lo anotado es cierto y completo: repásalo antes. La firma va al final, nunca antes de hacer el trabajo.", kind: "firma" };
  return { title: "Pasa a la siguiente etapa", detail: "Pulsa «Pasar a la siguiente etapa», debajo de la hoja. Antes, mira que no queden válvulas abiertas de esta etapa.", kind: "siguiente" };
}

/** Cómo leer los códigos de la pantalla (resumen de la lección «Diagramas P&ID y nomenclatura de instrumentos»). */
export const CODIGOS: { code: string; text: string }[] = [
  { code: "TI-101", text: "T de temperatura, I de indicador: la temperatura de la masa del R-101. TI-102 es la de la camisa y TI-103, una segunda sonda de respaldo." },
  { code: "TIC-101", text: "Indicador-controlador de temperatura: el que regula. Su «consigna» es la temperatura que le pides." },
  { code: "PI-101", text: "P de presión, I de indicador." },
  { code: "AI-101", text: "A de análisis: aquí, el analizador de oxígeno." },
  { code: "FQ-101", text: "F de caudal (flow), Q de totalizador: va sumando lo que pasa, como un cuentakilómetros." },
  { code: "FV-103", text: "Válvula de control de caudal: regula cuántos litros por minuto entran." },
  { code: "PDI-301", text: "Presión diferencial: la diferencia entre la entrada y la salida del filtro. Si sube, el filtro se tapa." },
  { code: "XV-101", text: "Válvula todo/nada (abierta o cerrada). En este simulador las abres y cierras tú." },
  { code: "TAH-101", text: "Alarma (A) de temperatura alta (H, high)." },
  { code: "TSHH-101", text: "Interruptor (S, switch) de temperatura muy alta (HH): el enclavamiento que corta la adición solo." },
  { code: "R-101, F-301…", text: "Códigos de equipo: R reactor, F filtro, C centrífuga, SD secadero, D depósito. Cada empresa fija los suyos; aquí son inventados." },
];
