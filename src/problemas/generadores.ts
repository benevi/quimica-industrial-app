import { cient, decSig, n, red, type Azar, type Generador, type Problema } from "./tipos";

// Masas atómicas: las de la tabla de «El mol: contar moléculas pesando» (valores estándar). Siempre se dan en el enunciado.
const MA = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, Na: 22.99, S: 32.06, Cl: 35.45 } as const;
type El = keyof typeof MA;

type Sustancia = { nombre: string; formula: string; atomos: Partial<Record<El, number>> };
const masaMolar = (s: Sustancia) => Object.entries(s.atomos).reduce((t, [e, k]) => t + MA[e as El] * (k ?? 0), 0);
const datosMA = (ss: Sustancia[]) => {
  const els = [...new Set(ss.flatMap((s) => Object.keys(s.atomos)))] as El[];
  return els.map((e) => `${e} = ${n(MA[e], e === "Cl" || e === "S" ? 2 : 3)}`).join("; ") + " g/mol";
};
const desglose = (s: Sustancia) =>
  Object.entries(s.atomos)
    .map(([e, k]) => `${k} × ${n(MA[e as El], e === "Cl" || e === "S" ? 2 : 3)}`)
    .join(" + ");

const S = {
  agua: { nombre: "agua", formula: "H₂O", atomos: { H: 2, O: 1 } },
  nacl: { nombre: "cloruro de sodio", formula: "NaCl", atomos: { Na: 1, Cl: 1 } },
  naoh: { nombre: "hidróxido de sodio", formula: "NaOH", atomos: { Na: 1, O: 1, H: 1 } },
  hcl: { nombre: "cloruro de hidrógeno", formula: "HCl", atomos: { H: 1, Cl: 1 } },
  h2so4: { nombre: "ácido sulfúrico", formula: "H₂SO₄", atomos: { H: 2, S: 1, O: 4 } },
  na2so4: { nombre: "sulfato de sodio", formula: "Na₂SO₄", atomos: { Na: 2, S: 1, O: 4 } },
  acetico: { nombre: "ácido acético", formula: "CH₃COOH", atomos: { C: 2, H: 4, O: 2 } },
  etanol: { nombre: "etanol", formula: "C₂H₅OH", atomos: { C: 2, H: 6, O: 1 } },
  acetato: { nombre: "acetato de etilo", formula: "CH₃COOC₂H₅", atomos: { C: 4, H: 8, O: 2 } },
  metano: { nombre: "metano", formula: "CH₄", atomos: { C: 1, H: 4 } },
  o2: { nombre: "oxígeno", formula: "O₂", atomos: { O: 2 } },
  co2: { nombre: "dióxido de carbono", formula: "CO₂", atomos: { C: 1, O: 2 } },
  amoniaco: { nombre: "amoniaco", formula: "NH₃", atomos: { N: 1, H: 3 } },
  urea: { nombre: "urea", formula: "CH₄N₂O", atomos: { C: 1, H: 4, N: 2, O: 1 } },
  glucosa: { nombre: "glucosa", formula: "C₆H₁₂O₆", atomos: { C: 6, H: 12, O: 6 } },
  sulfato: { nombre: "sulfato de sodio", formula: "Na₂SO₄", atomos: { Na: 2, S: 1, O: 4 } },
} satisfies Record<string, Sustancia>;

/** Reacciones ajustadas: coeficientes de reactivos y productos. */
type Reaccion = { texto: string; reactivos: [Sustancia, number][]; productos: [Sustancia, number][] };
const REACCIONES: Reaccion[] = [
  { texto: "NaOH + HCl da NaCl + H₂O", reactivos: [[S.naoh, 1], [S.hcl, 1]], productos: [[S.nacl, 1], [S.agua, 1]] },
  { texto: "H₂SO₄ + 2 NaOH da Na₂SO₄ + 2 H₂O", reactivos: [[S.h2so4, 1], [S.naoh, 2]], productos: [[S.na2so4, 1], [S.agua, 2]] },
  {
    texto: "CH₃COOH + C₂H₅OH da CH₃COOC₂H₅ + H₂O",
    reactivos: [[S.acetico, 1], [S.etanol, 1]],
    productos: [[S.acetato, 1], [S.agua, 1]],
  },
  { texto: "CH₄ + 2 O₂ da CO₂ + 2 H₂O", reactivos: [[S.metano, 1], [S.o2, 2]], productos: [[S.co2, 1], [S.agua, 2]] },
];

const R_GAS = 0.08314; // L·bar/(mol·K), la de «El mol: contar moléculas pesando» (8,314 J/(mol·K))
const K = (t: number) => t + 273.15;

const p = (x: Omit<Problema, "decimales"> & { decimales?: number }): Problema => ({ decimales: 2, ...x });

// ——— Nivel 0: cuentas y unidades ———

const notacion: Generador = {
  id: "notacion-cientifica",
  titulo: "Notación científica",
  nivel: 0,
  leccion: "matematicas-utiles",
  dificultad: 1,
  generar(r) {
    const e = r.elige([-6, -5, -4, -3, 3, 4, 5, 6]);
    const m = r.num(1.1, 9.9, 2);
    const x = m * 10 ** e;
    const escrito = e < 0 ? n(x, -e + 2) : String(Math.round(x));
    return p({
      enunciado: `Escribe **${escrito}** en notación científica, como a × 10${cient(x).split("× 10")[1]}. ¿Cuánto vale a?`,
      respuesta: m,
      unidad: "",
      pasos: [
        e < 0
          ? `Para que quede un número entre 1 y 10, la coma se mueve ${-e} lugares a la derecha: el exponente es −${-e}.`
          : `Para que quede un número entre 1 y 10, la coma se mueve ${e} lugares a la izquierda: el exponente es ${e}.`,
        `${escrito} = **${n(m)}** × 10${cient(x).split("× 10")[1]}`,
      ],
    });
  },
};

const conversion: Generador = {
  id: "conversion-unidades",
  titulo: "Cambiar de unidades",
  nivel: 0,
  leccion: "unidades-y-conversiones",
  dificultad: 1,
  generar(r) {
    const caso = r.elige(["mbar-bar", "kPa-bar", "m3-L", "g-kg", "mL-L", "t-kg"] as const);
    const T = {
      "mbar-bar": { v: r.int(50, 990), de: "mbar", a: "bar", f: 1 / 1000, regla: "1 bar = 1000 mbar, así que se divide entre 1000", dec: 3 },
      "kPa-bar": { v: r.num(20, 600, 1), de: "kPa", a: "bar", f: 1 / 100, regla: "1 bar = 100 kPa, así que se divide entre 100", dec: 3 },
      "m3-L": { v: r.num(0.5, 12, 2), de: "m³", a: "L", f: 1000, regla: "1 m³ = 1000 L, así que se multiplica por 1000", dec: 0 },
      "g-kg": { v: r.int(120, 9800), de: "g", a: "kg", f: 1 / 1000, regla: "1 kg = 1000 g, así que se divide entre 1000", dec: 3 },
      "mL-L": { v: r.int(5, 950), de: "mL", a: "L", f: 1 / 1000, regla: "1 L = 1000 mL, así que se divide entre 1000", dec: 3 },
      "t-kg": { v: r.num(0.2, 9.5, 2), de: "t", a: "kg", f: 1000, regla: "1 t = 1000 kg, así que se multiplica por 1000", dec: 0 },
    }[caso];
    const res = T.v * T.f;
    const dv = caso === "kPa-bar" ? 1 : caso === "m3-L" || caso === "t-kg" ? 2 : 0;
    return p({
      enunciado: `Pasa **${n(T.v, dv)} ${T.de}** a ${T.a}.`,
      respuesta: res,
      unidad: T.a,
      decimales: T.dec,
      pasos: [T.regla + ".", `${n(T.v, dv)} ${T.de} = **${n(res, T.dec)} ${T.a}**`],
    });
  },
};

const temperatura: Generador = {
  id: "kelvin",
  titulo: "Grados Celsius y kelvin",
  nivel: 0,
  leccion: "unidades-y-conversiones",
  dificultad: 1,
  generar(r) {
    const t = r.int(-20, 140);
    return p({
      enunciado: `Un reactor está a **${t} °C**. ¿Cuál es su temperatura en kelvin?`,
      respuesta: K(t),
      unidad: "K",
      pasos: ["T (K) = t (°C) + 273,15", `T = ${t} + 273,15 = **${n(K(t))} K**`],
    });
  },
};

const densidad: Generador = {
  id: "densidad-masa",
  titulo: "Densidad: de litros a kilos",
  nivel: 0,
  leccion: "densidad",
  dificultad: 1,
  generar(r) {
    const rho = r.num(0.7, 1.6, 3);
    const v = r.int(80, 2500);
    const inv = r.int(0, 1) === 1;
    const m = rho * v;
    if (inv)
      return p({
        enunciado: `Hay que cargar **${n(m, 1)} kg** de un disolvente de densidad **${n(rho, 3)} kg/L** (valor de la etiqueta, valor de ejemplo). ¿Cuántos litros son?`,
        respuesta: v,
        unidad: "L",
        decimales: 0,
        pasos: ["V = m / ρ", `V = ${n(m, 1)} / ${n(rho, 3)} = **${n(v, 0)} L**`],
      });
    return p({
      enunciado: `Se cargan **${v} L** de un disolvente de densidad **${n(rho, 3)} kg/L** (valor de ejemplo). ¿Cuántos kilos son?`,
      respuesta: m,
      unidad: "kg",
      decimales: 1,
      pasos: ["m = ρ × V", `m = ${n(rho, 3)} × ${v} = **${n(m, 1)} kg**`],
    });
  },
};

const receta: Generador = {
  id: "escalar-receta",
  titulo: "Escalar una carga (regla de tres)",
  nivel: 0,
  leccion: "matematicas-utiles",
  dificultad: 1,
  generar(r) {
    const base = r.elige([100, 250, 500]);
    const q = r.num(3, 80, 1);
    const lote = r.int(120, 900);
    const res = (q * lote) / base;
    return p({
      enunciado: `La receta de un producto ficticio pide **${n(q, 1)} kg** de un reactivo por cada **${base} kg** de producto. ¿Cuánto reactivo hace falta para un lote de **${lote} kg**?`,
      respuesta: res,
      unidad: "kg",
      pasos: [`Regla de tres: ${n(q, 1)} kg / ${base} kg = x / ${lote} kg`, `x = ${n(q, 1)} × ${lote} / ${base} = **${n(res)} kg**`],
    });
  },
};

const porcentaje: Generador = {
  id: "porcentaje-riqueza",
  titulo: "Porcentajes: cuánto hay de verdad",
  nivel: 0,
  leccion: "matematicas-utiles",
  dificultad: 1,
  generar(r) {
    const total = r.int(25, 400);
    const pct = r.num(80, 99.5, 1);
    const res = (total * pct) / 100;
    return p({
      enunciado: `Un saco de **${total} kg** de una materia prima tiene una riqueza del **${n(pct, 1)} %**. ¿Cuántos kilos de sustancia pura contiene?`,
      respuesta: res,
      unidad: "kg",
      pasos: [`Puro = total × riqueza / 100`, `Puro = ${total} × ${n(pct, 1)} / 100 = **${n(res)} kg**`],
    });
  },
};

// ——— Nivel 1: mol, disoluciones, pH, logaritmos, calor ———

const masaMolarGen: Generador = {
  id: "masa-molar",
  titulo: "Masa molar de una sustancia",
  nivel: 1,
  leccion: "el-mol",
  dificultad: 1,
  generar(r) {
    const s = r.elige([S.agua, S.nacl, S.naoh, S.h2so4, S.acetico, S.etanol, S.co2, S.amoniaco, S.urea, S.glucosa, S.sulfato]);
    const M = masaMolar(s);
    return p({
      enunciado: `Calcula la masa molar del **${s.nombre} (${s.formula})**. Masas atómicas: ${datosMA([s])}.`,
      respuesta: M,
      unidad: "g/mol",
      pasos: ["Se suma la masa de cada átomo tantas veces como aparece en la fórmula.", `M = ${desglose(s)} = **${n(M)} g/mol**`],
    });
  },
};

const molesMasa: Generador = {
  id: "moles-masa",
  titulo: "De masa a moles y al revés",
  nivel: 1,
  leccion: "el-mol",
  dificultad: 2,
  generar(r) {
    const s = r.elige([S.naoh, S.h2so4, S.acetico, S.etanol, S.nacl, S.urea, S.glucosa]);
    const M = masaMolar(s);
    if (r.int(0, 1)) {
      const kg = r.num(2, 150, 1);
      const mol = (kg * 1000) / M;
      return p({
        enunciado: `¿Cuántos moles hay en **${n(kg, 1)} kg** de **${s.nombre} (${s.formula})**? Masas atómicas: ${datosMA([s])}.`,
        respuesta: mol,
        unidad: "mol",
        decimales: 1,
        pasos: [`M = ${desglose(s)} = ${n(M)} g/mol`, `${n(kg, 1)} kg = ${n(kg * 1000, 0)} g`, `n = m / M = ${n(kg * 1000, 0)} / ${n(M)} = **${n(mol, 1)} mol**`],
      });
    }
    const mol = r.num(5, 900, 1);
    const kg = (mol * M) / 1000;
    return p({
      enunciado: `¿Cuántos kilos pesan **${n(mol, 1)} mol** de **${s.nombre} (${s.formula})**? Masas atómicas: ${datosMA([s])}.`,
      respuesta: kg,
      unidad: "kg",
      decimales: 3,
      pasos: [`M = ${desglose(s)} = ${n(M)} g/mol`, `m = n × M = ${n(mol, 1)} × ${n(M)} = ${n(mol * M, 1)} g`, `m = **${n(kg, 3)} kg**`],
    });
  },
};

const molaridad: Generador = {
  id: "molaridad",
  titulo: "Preparar una disolución molar",
  nivel: 1,
  leccion: "disoluciones",
  dificultad: 2,
  generar(r) {
    const s = r.elige([S.naoh, S.nacl, S.sulfato, S.urea, S.glucosa]);
    const M = masaMolar(s);
    const c = r.elige([0.05, 0.1, 0.2, 0.25, 0.5, 1, 2]);
    const v = r.elige([100, 250, 500, 1000, 2000]);
    const g = c * (v / 1000) * M;
    return p({
      enunciado: `¿Cuántos gramos de **${s.nombre} (${s.formula})** hay que pesar para preparar **${v} mL** de disolución **${n(c, 2)} mol/L**? Masas atómicas: ${datosMA([s])}.`,
      respuesta: g,
      unidad: "g",
      decimales: 2,
      pasos: [
        `M = ${desglose(s)} = ${n(M)} g/mol`,
        `n = c × V = ${n(c, 2)} mol/L × ${n(v / 1000, 3)} L = ${n(c * (v / 1000), 4)} mol`,
        `m = n × M = ${n(c * (v / 1000), 4)} × ${n(M)} = **${n(g)} g**`,
      ],
    });
  },
};

const dilucion: Generador = {
  id: "dilucion",
  titulo: "Diluir: C₁ · V₁ = C₂ · V₂",
  nivel: 1,
  leccion: "disoluciones",
  dificultad: 1,
  generar(r) {
    const c1 = r.elige([1, 2, 5, 6, 10, 12]);
    const c2 = r.elige([0.05, 0.1, 0.2, 0.5].filter((x) => x < c1));
    const v2 = r.elige([100, 250, 500, 1000]);
    const v1 = (c2 * v2) / c1;
    return p({
      enunciado: `Tienes una disolución madre de **${n(c1, 0)} mol/L**. ¿Qué volumen de ella hay que llevar a **${v2} mL** para obtener una disolución de **${n(c2, 2)} mol/L**?`,
      respuesta: v1,
      unidad: "mL",
      decimales: 2,
      pasos: ["Los moles no cambian al diluir: C₁ · V₁ = C₂ · V₂", `V₁ = C₂ · V₂ / C₁ = ${n(c2, 2)} × ${v2} / ${n(c1, 0)} = **${n(v1)} mL**`],
    });
  },
};

const pctMasa: Generador = {
  id: "porcentaje-en-masa",
  titulo: "Porcentaje en masa de una disolución",
  nivel: 1,
  leccion: "disoluciones",
  dificultad: 1,
  generar(r) {
    const soluto = r.num(2, 60, 1);
    const disolvente = r.int(80, 900);
    const pct = (soluto / (soluto + disolvente)) * 100;
    return p({
      enunciado: `Se disuelven **${n(soluto, 1)} kg** de sal en **${disolvente} kg** de agua. ¿Cuál es el porcentaje en masa de sal?`,
      respuesta: pct,
      unidad: "%",
      pasos: [
        `Masa de disolución = ${n(soluto, 1)} + ${disolvente} = ${n(soluto + disolvente, 1)} kg`,
        `% = soluto / disolución × 100 = ${n(soluto, 1)} / ${n(soluto + disolvente, 1)} × 100 = **${n(pct)} %**`,
      ],
    });
  },
};

const phFuerte: Generador = {
  id: "ph-acido-fuerte",
  titulo: "pH de un ácido o una base fuerte",
  nivel: 1,
  leccion: "acidos-bases-ph",
  dificultad: 2,
  generar(r) {
    const c = r.num(1.1, 9.9, 1) * 10 ** -r.int(1, 4);
    if (r.int(0, 1)) {
      const ph = -Math.log10(c);
      return p({
        enunciado: `Una disolución de ácido clorhídrico (un ácido fuerte: se disocia entero) tiene **${cient(c, 2)} mol/L**. ¿Cuál es su pH?`,
        respuesta: ph,
        unidad: "",
        tolAbs: 0.02,
        pasos: ["Ácido fuerte: [H⁺] = concentración del ácido", `pH = −log [H⁺] = −log (${cient(c, 2)}) = **${n(ph)}**`],
      });
    }
    const poh = -Math.log10(c);
    const ph = 14 - poh;
    return p({
      enunciado: `Una disolución de hidróxido de sodio (una base fuerte) tiene **${cient(c, 2)} mol/L**. ¿Cuál es su pH a 25 °C?`,
      respuesta: ph,
      unidad: "",
      tolAbs: 0.02,
      pasos: ["Base fuerte: [OH⁻] = concentración de la base", `pOH = −log (${cient(c, 2)}) = ${n(poh)}`, `pH = 14 − pOH = 14 − ${n(poh)} = **${n(ph)}**`],
    });
  },
};

const phInverso: Generador = {
  id: "ph-a-concentracion",
  titulo: "Del pH a la concentración de H⁺",
  nivel: 1,
  leccion: "logaritmos-y-exponenciales",
  dificultad: 2,
  generar(r) {
    const ph = r.num(1.2, 6.8, 2);
    const h = 10 ** -ph;
    const e = Math.floor(Math.log10(h));
    const m = h / 10 ** e;
    return p({
      enunciado: `Una muestra tiene **pH ${n(ph)}**. Escribe [H⁺] como a × 10${cient(h).split("× 10")[1]} mol/L. ¿Cuánto vale a?`,
      respuesta: m,
      unidad: "",
      tolerancia: 0.02,
      pasos: ["[H⁺] = 10^(−pH), con la tecla 10ˣ", `[H⁺] = 10^(−${n(ph)}) = **${cient(h)}** mol/L, así que a = ${n(m)}`],
    });
  },
};

const logaritmo: Generador = {
  id: "logaritmo",
  titulo: "Logaritmos con la calculadora",
  nivel: 1,
  leccion: "logaritmos-y-exponenciales",
  dificultad: 1,
  generar(r) {
    const x = r.num(1.1, 9.9, 1) * 10 ** r.int(-4, 3);
    const l = Math.log10(x);
    const xs = Math.abs(Math.log10(x)) >= 3 ? cient(x, 2) : n(x, Math.max(0, 3 - Math.floor(Math.log10(x))));
    return p({
      enunciado: `¿Cuánto vale **log ${xs}**? (logaritmo decimal)`,
      respuesta: l,
      unidad: "",
      tolAbs: 0.002,
      pasos: ["El logaritmo decimal dice a qué potencia hay que elevar 10 para obtener el número. Tecla log.", `log ${xs} = **${n(l, 3)}**`],
      decimales: 3,
    });
  },
};

const calorSensible: Generador = {
  id: "calor-sensible",
  titulo: "Calor para calentar: Q = m · cp · ΔT",
  nivel: 1,
  leccion: "energia-y-calor",
  dificultad: 2,
  generar(r) {
    const liq = r.elige([
      { nombre: "agua", cp: 4.18 },
      { nombre: "tolueno", cp: 1.7 },
    ]);
    const m = r.int(100, 3000);
    const t1 = r.int(15, 30);
    const t2 = t1 + r.int(10, 60);
    const q = m * liq.cp * (t2 - t1);
    return p({
      enunciado: `¿Cuánto calor hace falta para calentar **${m} kg** de **${liq.nombre}** de **${t1} °C** a **${t2} °C**? Calor específico: ${n(liq.cp, 2)} kJ/(kg·K).`,
      respuesta: q,
      unidad: "kJ",
      decimales: 0,
      pasos: [`ΔT = ${t2} − ${t1} = ${t2 - t1} K`, `Q = m · cp · ΔT = ${m} × ${n(liq.cp, 2)} × ${t2 - t1} = **${n(q, 0)} kJ**`],
    });
  },
};

// ——— Nivel 2: reacciones ———

function reaccionDatos(r: Azar) {
  const rx = r.elige(REACCIONES);
  return { rx, todos: [...rx.reactivos, ...rx.productos].map(([s]) => s) };
}

const estequiometria: Generador = {
  id: "estequiometria-masa",
  titulo: "Estequiometría: cuánto producto sale",
  nivel: 2,
  leccion: "ecuaciones-y-estequiometria",
  dificultad: 2,
  generar(r) {
    const { rx, todos } = reaccionDatos(r);
    const [a, ca] = rx.reactivos[r.int(0, rx.reactivos.length - 1)];
    const [b, cb] = rx.productos[0];
    const kgA = r.num(5, 200, 1);
    const molA = (kgA * 1000) / masaMolar(a);
    const molB = (molA * cb) / ca;
    const kgB = (molB * masaMolar(b)) / 1000;
    return p({
      enunciado: `Reacción ajustada: **${rx.texto}**. Si reaccionan por completo **${n(kgA, 1)} kg** de ${a.nombre} (${a.formula}) con exceso del otro reactivo, ¿cuántos kilos de ${b.nombre} (${b.formula}) se forman? Masas atómicas: ${datosMA(todos)}.`,
      respuesta: kgB,
      unidad: "kg",
      pasos: [
        `M(${a.formula}) = ${n(masaMolar(a))} g/mol; M(${b.formula}) = ${n(masaMolar(b))} g/mol`,
        `n(${a.formula}) = ${n(kgA * 1000, 0)} g / ${n(masaMolar(a))} = ${n(molA, 1)} mol`,
        `Por la ecuación, ${ca} mol de ${a.formula} ${ca === 1 ? "da" : "dan"} ${cb} mol de ${b.formula}: n(${b.formula}) = ${n(molA, 1)} × ${cb} / ${ca} = ${n(molB, 1)} mol`,
        `m = ${n(molB, 1)} × ${n(masaMolar(b))} / 1000 = **${n(kgB)} kg**`,
      ],
    });
  },
};

const limitante: Generador = {
  id: "reactivo-limitante",
  titulo: "Reactivo limitante",
  nivel: 2,
  leccion: "ecuaciones-y-estequiometria",
  dificultad: 3,
  generar(r) {
    const { rx, todos } = reaccionDatos(r);
    const [[a, ca], [b, cb]] = rx.reactivos;
    const [prod, cp] = rx.productos[0];
    const kgA = r.num(10, 120, 1);
    const kgB = r.num(10, 120, 1);
    const molA = (kgA * 1000) / masaMolar(a);
    const molB = (kgB * 1000) / masaMolar(b);
    const vecesA = molA / ca;
    const vecesB = molB / cb;
    const lim = vecesA <= vecesB ? { s: a, c: ca, mol: molA } : { s: b, c: cb, mol: molB };
    const molP = (lim.mol * cp) / lim.c;
    const kgP = (molP * masaMolar(prod)) / 1000;
    return p({
      enunciado: `Reacción ajustada: **${rx.texto}**. Se mezclan **${n(kgA, 1)} kg** de ${a.formula} y **${n(kgB, 1)} kg** de ${b.formula}. ¿Cuántos kilos de ${prod.formula} se forman como máximo? Masas atómicas: ${datosMA(todos)}.`,
      respuesta: kgP,
      unidad: "kg",
      pasos: [
        `n(${a.formula}) = ${n(kgA * 1000, 0)} / ${n(masaMolar(a))} = ${n(molA, 1)} mol; n(${b.formula}) = ${n(kgB * 1000, 0)} / ${n(masaMolar(b))} = ${n(molB, 1)} mol`,
        `Se divide cada uno entre su coeficiente: ${a.formula} ${n(vecesA, 1)}; ${b.formula} ${n(vecesB, 1)}. El menor es el limitante: **${lim.s.formula}**.`,
        `n(${prod.formula}) = ${n(lim.mol, 1)} × ${cp} / ${lim.c} = ${n(molP, 1)} mol`,
        `m = ${n(molP, 1)} × ${n(masaMolar(prod))} / 1000 = **${n(kgP)} kg**`,
      ],
    });
  },
};

const rendimiento: Generador = {
  id: "rendimiento",
  titulo: "Rendimiento de un lote",
  nivel: 2,
  leccion: "rendimiento-y-balance",
  dificultad: 1,
  generar(r) {
    const teo = r.num(40, 400, 1);
    const real = teo * r.num(0.6, 0.97, 3);
    return p({
      enunciado: `Por estequiometría, un lote debería dar **${n(teo, 1)} kg** de producto (producto teórico). Se han obtenido **${n(real, 1)} kg** secos. ¿Cuál es el rendimiento?`,
      respuesta: (red(real, 1) / teo) * 100,
      unidad: "%",
      decimales: 1,
      pasos: [`Rendimiento = real / teórico × 100`, `Rendimiento = ${n(real, 1)} / ${n(teo, 1)} × 100 = **${n((red(real, 1) / teo) * 100, 1)} %**`],
      tolerancia: 0.005,
    });
  },
};

const gasIdeal: Generador = {
  id: "gas-ideal",
  titulo: "Gases: P · V = n · R · T",
  nivel: 2,
  leccion: "gases-a-fondo",
  dificultad: 2,
  generar(r) {
    const v = r.int(500, 8000); // L
    const pBar = r.num(1.1, 6, 1);
    const t = r.int(10, 60);
    const mol = (pBar * v) / (R_GAS * K(t));
    return p({
      enunciado: `El espacio de cabeza de un reactor tiene **${v} L** de nitrógeno a **${n(pBar, 1)} bar** absolutos y **${t} °C**. ¿Cuántos moles de nitrógeno hay? Usa R = 0,08314 L·bar/(mol·K) y trata el gas como ideal.`,
      respuesta: mol,
      unidad: "mol",
      decimales: 1,
      pasos: [`T = ${t} + 273,15 = ${n(K(t))} K`, `n = P · V / (R · T) = ${n(pBar, 1)} × ${v} / (0,08314 × ${n(K(t))}) = **${n(mol, 1)} mol**`],
    });
  },
};

const inertizacion: Generador = {
  id: "ciclos-inertizacion",
  titulo: "Oxígeno tras ciclos de presión con nitrógeno",
  nivel: 2,
  leccion: "gases-a-fondo",
  dificultad: 3,
  generar(r) {
    const pAlta = r.elige([3, 4, 5, 6]);
    const ciclos = r.int(1, 4);
    const o2 = 21 * (1 / pAlta) ** ciclos;
    return p({
      enunciado: `Un reactor con aire (21 % de O₂) a 1 bar absoluto se presuriza con nitrógeno puro hasta **${pAlta} bar** absolutos y se ventea hasta 1 bar. Se hacen **${ciclos} ciclos**. Si el gas se mezcla bien en cada ciclo, ¿qué porcentaje de oxígeno queda?`,
      respuesta: o2,
      unidad: "%",
      decimales: decSig(o2),
      tolerancia: 0.01,
      pasos: [
        `Cada ciclo multiplica la fracción de O₂ por P baja / P alta = 1 / ${pAlta}.`,
        `O₂ = 21 × (1/${pAlta})^${ciclos} = **${n(o2, decSig(o2))} %**`,
      ],
    });
  },
};

const vidaMedia: Generador = {
  id: "primer-orden",
  titulo: "Reacción de primer orden: cuánto queda",
  nivel: 2,
  leccion: "velocidad-y-catalisis",
  dificultad: 3,
  generar(r) {
    const k = r.elige([0.05, 0.08, 0.1, 0.15, 0.2]);
    const c0 = r.num(1, 10, 1);
    const t = r.int(5, 40);
    const c = c0 * Math.exp(-k * t);
    if (r.int(0, 1)) {
      const th = Math.log(2) / k;
      return p({
        enunciado: `Una reacción de primer orden tiene **k = ${n(k, 2)} min⁻¹**. ¿Cuál es su vida media?`,
        respuesta: th,
        unidad: "min",
        pasos: ["Vida media de primer orden: t½ = ln 2 / k", `t½ = 0,6931 / ${n(k, 2)} = **${n(th)} min**`],
      });
    }
    return p({
      enunciado: `Un reactivo empieza al **${n(c0, 1)} %** y se gasta con una cinética de primer orden, **k = ${n(k, 2)} min⁻¹**. ¿Qué porcentaje queda a los **${t} min**?`,
      respuesta: c,
      unidad: "%",
      decimales: decSig(c),
      pasos: ["Primer orden: C = C₀ · e^(−k·t)", `C = ${n(c0, 1)} × e^(−${n(k, 2)} × ${t}) = ${n(c0, 1)} × ${n(Math.exp(-k * t), decSig(Math.exp(-k * t), 4))} = **${n(c, decSig(c))} %**`],
    });
  },
};

const arrhenius: Generador = {
  id: "arrhenius",
  titulo: "Arrhenius: cuánto se acelera al calentar",
  nivel: 2,
  leccion: "velocidad-y-catalisis",
  dificultad: 3,
  generar(r) {
    const ea = r.elige([50, 60, 70, 80, 90, 100]);
    const t1 = r.int(20, 60);
    const t2 = t1 + r.elige([5, 10, 15, 20]);
    const f = Math.exp(((ea * 1000) / 8.314) * (1 / K(t1) - 1 / K(t2)));
    return p({
      enunciado: `Una reacción tiene una energía de activación de **${ea} kJ/mol**. ¿Por cuánto se multiplica su velocidad al pasar de **${t1} °C** a **${t2} °C**? R = 8,314 J/(mol·K).`,
      respuesta: f,
      unidad: "veces",
      pasos: [
        "k₂ / k₁ = e^[(Ea / R) · (1/T₁ − 1/T₂)]",
        `T₁ = ${n(K(t1))} K; T₂ = ${n(K(t2))} K`,
        `k₂ / k₁ = e^[(${ea * 1000} / 8,314) × (1/${n(K(t1))} − 1/${n(K(t2))})] = **${n(f)} veces**`,
      ],
    });
  },
};

// ——— Nivel 6: laboratorio ———

const valoracion: Generador = {
  id: "valoracion-acido-base",
  titulo: "Valoración ácido-base: concentración",
  nivel: 6,
  leccion: "volumetrias-acido-base",
  dificultad: 2,
  generar(r) {
    const diprotico = r.int(0, 1) === 1;
    const cNaOH = r.elige([0.1, 0.1, 0.2, 0.5]);
    const vMuestra = r.elige([10, 20, 25]);
    const vGasto = r.num(8, 24, 2);
    const molNaOH = (cNaOH * vGasto) / 1000;
    const molAc = diprotico ? molNaOH / 2 : molNaOH;
    const c = molAc / (vMuestra / 1000);
    const acido = diprotico ? "ácido sulfúrico (H₂SO₄ + 2 NaOH da Na₂SO₄ + 2 H₂O)" : "ácido clorhídrico (HCl + NaOH da NaCl + H₂O)";
    return p({
      enunciado: `Se valoran **${vMuestra} mL** de una disolución de ${acido} con NaOH **${n(cNaOH, 1)} mol/L**. El punto final llega con **${n(vGasto)} mL**. ¿Cuál es la concentración del ácido?`,
      respuesta: c,
      unidad: "mol/L",
      decimales: 4,
      pasos: [
        `n(NaOH) = ${n(cNaOH, 1)} × ${n(vGasto / 1000, 5)} L = ${n(molNaOH, 6)} mol`,
        diprotico ? `Cada H₂SO₄ gasta 2 NaOH: n(H₂SO₄) = ${n(molNaOH, 6)} / 2 = ${n(molAc, 6)} mol` : `1 a 1: n(HCl) = ${n(molAc, 6)} mol`,
        `c = n / V = ${n(molAc, 6)} / ${n(vMuestra / 1000, 3)} L = **${n(c, 4)} mol/L**`,
      ],
    });
  },
};

const riqueza: Generador = {
  id: "riqueza-valoracion",
  titulo: "Riqueza de una materia prima por valoración",
  nivel: 6,
  leccion: "volumetrias-acido-base",
  dificultad: 3,
  generar(r) {
    const pesada = r.num(0.12, 0.18, 4); // g de NaOH sólido: con HCl 0,1 mol/L el gasto queda por debajo de 50 mL
    const pureza = r.num(95, 99.5, 1);
    const c = 0.1;
    const mol = ((pesada * pureza) / 100) / masaMolar(S.naoh);
    const v = red((mol / c) * 1000, 2);
    const pur = ((v / 1000) * c * masaMolar(S.naoh) * 100) / pesada;
    return p({
      enunciado: `Se pesan **${n(pesada, 4)} g** de hidróxido de sodio comercial, se disuelven y se valoran con HCl **0,1000 mol/L**: se gastan **${n(v)} mL** (NaOH + HCl da NaCl + H₂O). ¿Cuál es la riqueza en NaOH? Masas atómicas: ${datosMA([S.naoh])}.`,
      respuesta: pur,
      unidad: "%",
      decimales: 1,
      tolerancia: 0.003,
      pasos: [
        `n(HCl) = 0,1000 × ${n(v / 1000, 5)} = ${n((v / 1000) * c, 6)} mol = n(NaOH)`,
        `m(NaOH) = ${n((v / 1000) * c, 6)} × ${n(masaMolar(S.naoh))} = ${n((v / 1000) * c * masaMolar(S.naoh), 4)} g`,
        `Riqueza = ${n((v / 1000) * c * masaMolar(S.naoh), 4)} / ${n(pesada, 4)} × 100 = **${n(pur, 1)} %**`,
      ],
    });
  },
};

const estadistica: Generador = {
  id: "media-desviacion",
  titulo: "Media, desviación típica y DER",
  nivel: 6,
  leccion: "calculo-y-expresion-de-resultados",
  dificultad: 2,
  generar(r) {
    const base = r.num(97, 101, 1);
    const xs = Array.from({ length: 5 }, () => red(base + r.num(-0.8, 0.8, 2), 2));
    const media = xs.reduce((a, b) => a + b, 0) / xs.length;
    const s = Math.sqrt(xs.reduce((a, x) => a + (x - media) ** 2, 0) / (xs.length - 1));
    const der = (s / media) * 100;
    const pideDer = r.int(0, 1) === 1;
    return p({
      enunciado: `Cinco valoraciones de la riqueza de un lote dan (%): **${xs.map((x) => n(x)).join("; ")}**. ¿Cuál es ${pideDer ? "la desviación estándar relativa (DER, en %)" : "la desviación típica de la muestra, s (con n − 1)"}?`,
      respuesta: pideDer ? der : s,
      unidad: "%",
      decimales: 3,
      tolerancia: 0.02,
      pasos: [
        `Media = (${xs.map((x) => n(x)).join(" + ")}) / 5 = ${n(media, 3)}`,
        `s = √[Σ(x − media)² / (n − 1)] = ${n(s, 3)} (DESVEST.M en la hoja de cálculo)`,
        pideDer ? `DER = s / media × 100 = ${n(s, 3)} / ${n(media, 3)} × 100 = **${n(der, 3)} %**` : `s = **${n(s, 3)} %**`,
      ],
    });
  },
};

const perdidaSecado: Generador = {
  id: "perdida-por-secado",
  titulo: "Pérdida por secado (LOD)",
  nivel: 6,
  leccion: "calculo-y-expresion-de-resultados",
  dificultad: 1,
  generar(r) {
    const antes = r.num(1.5, 3, 4);
    const lod = r.num(0.1, 4, 2);
    const despues = red(antes * (1 - lod / 100), 4);
    const res = ((antes - despues) / antes) * 100;
    return p({
      enunciado: `Una muestra pesa **${n(antes, 4)} g** antes de la estufa y **${n(despues, 4)} g** después. ¿Cuál es la pérdida por secado (LOD, *loss on drying*)?`,
      respuesta: res,
      unidad: "%",
      tolAbs: 0.01,
      pasos: [`LOD = (antes − después) / antes × 100`, `LOD = (${n(antes, 4)} − ${n(despues, 4)}) / ${n(antes, 4)} × 100 = **${n(res)} %**`],
    });
  },
};

// ——— Nivel 12: operaciones de planta ———

const balanceSecado: Generador = {
  id: "balance-secado",
  titulo: "Balance del secadero: cuánta agua se va",
  nivel: 12,
  leccion: "secaderos",
  dificultad: 2,
  generar(r) {
    const humeda = r.int(150, 900);
    const h1 = r.num(15, 40, 1);
    const h2 = r.num(0.2, 1, 1);
    const seco = humeda * (1 - h1 / 100);
    const final = seco / (1 - h2 / 100);
    const evapora = humeda - final;
    return p({
      enunciado: `Entran al secadero **${humeda} kg** de torta húmeda con un **${n(h1, 1)} %** de disolvente. Se seca hasta un **${n(h2, 1)} %**. ¿Cuántos kilos de producto salen? (El sólido seco no se pierde.)`,
      respuesta: final,
      unidad: "kg",
      decimales: 1,
      pasos: [
        `Sólido seco = ${humeda} × (1 − ${n(h1, 1)}/100) = ${n(seco, 1)} kg`,
        `A la salida ese sólido es el ${n(100 - h2, 1)} % del producto: ${n(seco, 1)} / (1 − ${n(h2, 1)}/100) = **${n(final, 1)} kg**`,
        `(Se evaporan ${n(evapora, 1)} kg de disolvente.)`,
      ],
    });
  },
};

const dosificacion: Generador = {
  id: "tiempo-dosificacion",
  titulo: "Tiempo de una adición dosificada",
  nivel: 12,
  leccion: "reactor-y-servicios",
  dificultad: 1,
  generar(r) {
    const masa = r.int(40, 600);
    const caudal = r.num(0.5, 8, 1);
    const t = masa / caudal;
    return p({
      enunciado: `Hay que añadir **${masa} kg** de un reactivo a **${n(caudal, 1)} kg/min**. ¿Cuántos minutos dura la adición?`,
      respuesta: t,
      unidad: "min",
      decimales: 1,
      pasos: ["t = masa / caudal", `t = ${masa} / ${n(caudal, 1)} = **${n(t, 1)} min**`],
    });
  },
};

// ——— Ampliación de diciembre de 2026: cuentas de operador (niveles 12, 14 y 15) ———
// Cada generador usa la fórmula y el orden de magnitud de los ejemplos de su lección (citada en el comentario).
// Los coeficientes, calores y límites son valores de ejemplo y van siempre en el enunciado.

// Fuente: «El reactor y sus servicios» (reactor-y-servicios), apartado «Calentar y enfriar por la camisa»: Q = U × A × ΔT,
// con el ejemplo U = 300 W/(m²·K), A = 12 m², ΔT = 40 °C, 144 kW, y la pregunta U = 250, A = 8, ΔT = 30, 60 kW.
const potenciaCamisa: Generador = {
  id: "potencia-camisa",
  titulo: "Calor que pasa por la camisa: Q = U · A · ΔT",
  nivel: 12,
  leccion: "reactor-y-servicios",
  dificultad: 1,
  generar(r) {
    const U = r.elige([200, 250, 300, 350, 400]);
    const A = r.int(4, 16);
    const dT = r.int(10, 50);
    const w = U * A * dT;
    const kw = w / 1000;
    return p({
      enunciado: `La camisa de un reactor tiene **U = ${U} W/(m²·K)** (valor de ejemplo) y **${A} m²** de superficie mojada. El fluido de la camisa está **${dT} °C** por encima de la masa. ¿Qué potencia pasa a la masa, en kW?`,
      respuesta: kw,
      unidad: "kW",
      decimales: 1,
      pasos: [
        "Q = U × A × ΔT (una diferencia de 1 °C es igual que una de 1 K)",
        `Q = ${U} × ${A} × ${dT} = ${w} W`,
        `1 kW = 1000 W: Q = ${w} / 1000 = **${n(kw, 1)} kW**`,
      ],
    });
  },
};

// Fuente: «El reactor y sus servicios», apartado «Cálculos del día a día»: Q = m × cp × ΔT y tiempo = calor / potencia
// (2610 kg, cp 1,7, de 20 a 70 °C, 50 kW de media: 4437 s, unos 74 min), y su pregunta de 2000 kg, cp 2,0, 40 kW, 75 min.
const tiempoCalentamiento: Generador = {
  id: "tiempo-calentamiento",
  titulo: "Tiempo para calentar un reactor",
  nivel: 12,
  leccion: "reactor-y-servicios",
  dificultad: 2,
  generar(r) {
    const m = r.int(16, 60) * 50; // 800 a 3000 kg
    const cp = r.elige([1.7, 1.8, 2.0, 2.2, 2.5]);
    const t1 = r.int(15, 30);
    const t2 = t1 + r.int(4, 12) * 5;
    const pot = r.int(6, 16) * 5; // 30 a 80 kW
    const q = m * cp * (t2 - t1);
    const s = q / pot;
    const min = s / 60;
    return p({
      enunciado: `Hay que calentar **${m} kg** de masa con **cp = ${n(cp, 1)} kJ/(kg·K)** de **${t1} a ${t2} °C**. La camisa entrega de media **${pot} kW**. ¿Cuántos minutos tarda, aproximadamente?`,
      respuesta: min,
      unidad: "min",
      decimales: 1,
      pasos: [
        `Calor: Q = m × cp × ΔT = ${m} × ${n(cp, 1)} × ${t2 - t1} = ${n(q, 0)} kJ`,
        `1 kW es 1 kJ cada segundo: tiempo = ${n(q, 0)} / ${pot} = ${n(s, 0)} s`,
        `En minutos: ${n(s, 0)} / 60 = **${n(min, 1)} min**`,
        "Es una estimación: la potencia real baja según la masa se acerca a la temperatura de la camisa.",
      ],
    });
  },
};

// Fuente: «El reactor y sus servicios», apartado «Reacciones exotérmicas y acumulación»: si la camisa retira 30 kW y cada kilo
// desprende 150 kJ, la adición no pasa de 30 / 150 = 0,2 kg/s = 12 kg/min; 600 kg, 50 minutos como mínimo.
const adicionMaxima: Generador = {
  id: "adicion-maxima",
  titulo: "Adición exotérmica: tiempo mínimo según el frío",
  nivel: 12,
  leccion: "reactor-y-servicios",
  dificultad: 2,
  generar(r) {
    const kw = r.int(4, 12) * 5; // 20 a 60 kW
    const h = r.int(10, 30) * 10; // 100 a 300 kJ/kg
    const masa = r.int(4, 20) * 50; // 200 a 1000 kg
    const kgs = kw / h;
    const kgmin = kgs * 60;
    const t = masa / kgmin;
    return p({
      enunciado: `En una adición exotérmica la camisa puede retirar como mucho **${kw} kW** y cada kilo de reactivo añadido desprende **${h} kJ** (valores de ejemplo). Hay que añadir **${masa} kg**. ¿Cuántos minutos debe durar la adición, como mínimo?`,
      respuesta: t,
      unidad: "min",
      decimales: 1,
      pasos: [
        `1 kW es 1 kJ cada segundo. Velocidad máxima: ${kw} / ${h} = ${n(kgs, 4)} kg/s`,
        `En kilos por minuto: ${n(kgs, 4)} × 60 = ${n(kgmin, 2)} kg/min`,
        `Tiempo mínimo: ${masa} / ${n(kgmin, 2)} = **${n(t, 1)} min**`,
        "En planta la hoja ya da el tiempo mínimo de adición: no se acorta.",
      ],
    });
  },
};

// Fuente: «Carga de materiales e inertización» (carga-e-inertizacion): O₂ final = O₂ inicial × (P baja / P alta)ⁿ en absoluta;
// absoluta = manométrica + atmosférica (redondeada a 1 bar); con nitrógeno impuro,
// O₂ final = O₂ del N₂ + (O₂ inicial − O₂ del N₂) × (P baja / P alta)ⁿ (ejemplo con N₂ al 0,5 % y 200 mbar abs).
const inertizacionVacio: Generador = {
  id: "inertizacion-vacio",
  titulo: "Ciclos de vacío y nitrógeno: oxígeno final",
  nivel: 12,
  leccion: "carga-e-inertizacion",
  dificultad: 3,
  generar(r) {
    const conManometro = r.int(0, 1) === 1;
    const bajaMbar = conManometro ? r.elige([100, 150, 200, 250, 300, 400, 500]) : r.elige([50, 100, 150, 200, 250, 300, 400, 500]);
    const vacuometro = (bajaMbar - 1000) / 1000; // bar g
    const ciclos = r.int(1, 4);
    const xN2 = r.elige([0, 0, 0.1, 0.2, 0.5, 1]);
    const f = bajaMbar / 1000;
    const o2 = xN2 + (21 - xN2) * f ** ciclos;
    const dec = decSig(o2);
    const datoVacio = conManometro
      ? `se hace vacío hasta que el vacuómetro (que cuenta desde el ambiente) marca **−${n(-vacuometro, 2)} bar g**`
      : `se hace vacío hasta **${bajaMbar} mbar abs**`;
    const datoN2 = xN2 === 0 ? "nitrógeno puro" : `nitrógeno de red con un **${n(xN2, 1)} % de oxígeno**`;
    const pasos = [
      ...(conManometro
        ? [`Primero, a absoluta (atmósfera = 1 bar): −${n(-vacuometro, 2)} + 1 = ${n(f, 2)} bar a = ${bajaMbar} mbar abs.`]
        : []),
      `Factor por ciclo: P baja / P alta = ${bajaMbar} / 1000 = ${n(f, 2)}`,
      xN2 === 0
        ? `O₂ final = 21 × ${n(f, 2)}^${ciclos} = **${n(o2, dec)} %**`
        : `O₂ final = ${n(xN2, 1)} + (21 − ${n(xN2, 1)}) × ${n(f, 2)}^${ciclos} = **${n(o2, dec)} %**`,
      ...(xN2 === 0 ? [] : [`Por muchos ciclos que se hagan, nunca baja del ${n(xN2, 1)} % que trae el propio nitrógeno.`]),
    ];
    return p({
      enunciado: `Un reactor lleno de aire (21 % de O₂) a 1000 mbar abs se inertiza con ciclos de vacío: ${datoVacio} y se rompe el vacío con ${datoN2} hasta 1000 mbar abs. Se hacen **${ciclos} ciclos**. Si el gas se mezcla bien, ¿qué porcentaje de oxígeno queda?`,
      respuesta: o2,
      unidad: "%",
      decimales: dec,
      pasos,
    });
  },
};

// Fuente: «La centrífuga» (centrifuga): RCF = 1,118 × 10⁻⁵ × r (cm) × rpm², con r el radio
// (cesta de 1 m a 1200 rpm, 805 g) y el cálculo inverso rpm = √(RCF / (0,00001118 × r)) (500 g, 946 rpm).
const fuerzaG: Generador = {
  id: "fuerza-g-centrifuga",
  titulo: "Fuerza G de una centrífuga",
  nivel: 12,
  leccion: "centrifuga",
  dificultad: 2,
  generar(r) {
    const d = r.elige([0.8, 1, 1.2, 1.25, 1.4, 1.6]);
    const rad = (d * 100) / 2;
    const K_RCF = 0.00001118;
    if (r.int(0, 1) === 0) {
      const rpm = r.int(6, 30) * 50; // 300 a 1500 rpm
      const g = K_RCF * rad * rpm ** 2;
      const dec = decSig(g, 3);
      return p({
        enunciado: `Una centrífuga tiene una cesta de **${n(d, 2)} m de diámetro** y gira a **${rpm} rpm**. ¿Qué fuerza G hay en la pared? Usa RCF = 0,00001118 × r (cm) × rpm².`,
        respuesta: g,
        unidad: "g",
        decimales: dec,
        pasos: [
          `El radio es la mitad del diámetro: ${n(d, 2)} m / 2 = ${n(rad, 1)} cm`,
          `rpm² = ${rpm} × ${rpm} = ${rpm ** 2}`,
          `RCF = 0,00001118 × ${n(rad, 1)} × ${rpm ** 2} = **${n(g, dec)} g**`,
        ],
      });
    }
    const objetivo = r.int(4, 20) * 50; // 200 a 1000 g
    const rpm2 = objetivo / (K_RCF * rad);
    const rpm = Math.sqrt(rpm2);
    return p({
      enunciado: `La hoja pide escurrir a **${objetivo} g** en una centrífuga con cesta de **${n(d, 2)} m de diámetro**. ¿A cuántas rpm hay que girar? Usa RCF = 0,00001118 × r (cm) × rpm².`,
      respuesta: rpm,
      unidad: "rpm",
      decimales: 0,
      pasos: [
        `El radio es la mitad del diámetro: ${n(rad, 1)} cm`,
        `Se despeja: rpm² = RCF / (0,00001118 × r) = ${objetivo} / (0,00001118 × ${n(rad, 1)}) = ${n(rpm2, 0)}`,
        `La raíz cuadrada: rpm = √${n(rpm2, 0)} = **${n(rpm, 0)} rpm**`,
      ],
    });
  },
};

// Fuente: «Filtros: Nutsche y filtro-secador» (filtros), «Cálculo 1»: volumen de torta = superficie × espesor
// (2,0 m² × 0,15 m = 300 L) y cada lavado = volúmenes de torta × volumen de torta (1,5 × 300 = 450 L; dos lavados, 900 L).
const lavadoTorta: Generador = {
  id: "lavado-torta",
  titulo: "Disolvente para lavar la torta del filtro",
  nivel: 12,
  leccion: "filtros",
  dificultad: 2,
  generar(r) {
    const area = r.int(5, 40) / 10; // 0,5 a 4,0 m²
    const cm = r.int(8, 30);
    const lavados = r.int(1, 3);
    const vols = r.elige([1, 1.5, 2]);
    const m3 = area * (cm / 100);
    const litrosTorta = m3 * 1000;
    const cada = vols * litrosTorta;
    const total = cada * lavados;
    return p({
      enunciado: `Un filtro-secador tiene **${n(area, 1)} m²** de superficie filtrante y la torta mide **${cm} cm** de espesor. La hoja pide **${lavados === 1 ? "un lavado" : `${lavados} lavados`}** de **${n(vols, 1)} volúmenes de torta**${lavados === 1 ? "" : " cada uno"}. ¿Cuántos litros de disolvente de lavado cargas en total?`,
      respuesta: total,
      unidad: "L",
      decimales: 1,
      pasos: [
        `Espesor en metros: ${cm} cm = ${n(cm / 100, 2)} m`,
        `Volumen de torta: ${n(area, 1)} m² × ${n(cm / 100, 2)} m = ${n(m3, 3)} m³ = ${n(litrosTorta, 1)} L`,
        `Cada lavado: ${n(vols, 1)} × ${n(litrosTorta, 1)} = ${n(cada, 1)} L`,
        lavados === 1 ? `Total: **${n(total, 1)} L**` : `Total: ${lavados} × ${n(cada, 1)} = **${n(total, 1)} L**`,
      ],
    });
  },
};

// Fuente: «Secaderos» (secaderos), cálculos 3 y 4: masa seca esperada = torta × (1 − LOD)
// (80 kg al 18 %: 65,6 kg) y rendimiento = descargado / esperado × 100 (64,9 / 65,6: 98,9 %).
const rendimientoSecado: Generador = {
  id: "rendimiento-secado",
  titulo: "Rendimiento del secadero con el LOD de la torta",
  nivel: 12,
  leccion: "secaderos",
  dificultad: 2,
  generar(r) {
    const torta = r.int(12, 80) * 5; // 60 a 400 kg
    const lod = r.num(10, 35, 1);
    const esperado = torta * (1 - lod / 100);
    const descargado = red(esperado * (r.num(96, 99.8, 1) / 100), 1);
    const rend = (descargado / esperado) * 100;
    return p({
      enunciado: `Cargas en el secadero **${torta} kg** de torta húmeda. El análisis de la torta da un **LOD del ${n(lod, 1)} %**. Al acabar descargas **${n(descargado, 1)} kg** de producto seco. ¿Cuál es el rendimiento del secado? (Toma el producto seco como si no le quedara humedad.)`,
      respuesta: rend,
      unidad: "%",
      decimales: 1,
      tolAbs: 0.1,
      pasos: [
        `Masa seca esperada = ${torta} × (1 − ${n(lod / 100, 3)}) = ${n(esperado, 2)} kg`,
        `Rendimiento = ${n(descargado, 1)} / ${n(esperado, 2)} × 100 = **${n(rend, 1)} %**`,
        "Lo que falta suele estar en el filtro de polvo, pegado a las paredes o en las muestras. Si la diferencia es grande, se investiga.",
      ],
    });
  },
};

// Fuente: «Aire comprimido, nitrógeno y vacío» (aire-y-nitrogeno): P1 × V1 = P2 × V2 en absoluta,
// atmósfera = 1 bar. Cuenta 2 (botella de 50 L a 200 bar a, cambio a 10 bar a, 20 L/min: 475 min), cuenta 3
// (presurizar de 0 a 2 bar g: V × (3 − 1); con líquido dentro solo cuenta el hueco de gas) y el trasvase del
// apartado de planta (3000 L empujados a 1,5 bar g: unos 7500 L de nitrógeno medidos a presión ambiente).
const nitrogeno: Generador = {
  id: "consumo-nitrogeno",
  titulo: "Nitrógeno: cuánto gas se gasta y cuánto dura una botella",
  nivel: 14,
  leccion: "aire-y-nitrogeno",
  dificultad: 2,
  generar(r) {
    const caso = r.elige(["presurizar", "botella", "trasvase"] as const);
    if (caso === "botella") {
      const vb = r.elige([40, 50]);
      const p0 = r.elige([150, 200]);
      const pmin = r.elige([10, 20, 30]);
      const c = r.int(10, 40);
      const util = (p0 - pmin) * vb;
      const t = util / c;
      return p({
        enunciado: `Una botella de nitrógeno de **${vb} L** está a **${p0} bar a**. Se cambia cuando baja a **${pmin} bar a** (valor de ejemplo). El punto de uso gasta **${c} L/min**, medidos a 1 bar a. Tratando el gas como ideal, ¿cuántos minutos dura la botella?`,
        respuesta: t,
        unidad: "min",
        decimales: 0,
        pasos: [
          "P1 × V1 = P2 × V2: cada bar a de la botella son tantos litros a 1 bar a como litros tiene la botella.",
          `Gas útil: (${p0} − ${pmin}) × ${vb} = ${util} L a 1 bar a`,
          `Duración: ${util} / ${c} = **${n(t, 0)} min**`,
        ],
      });
    }
    if (caso === "trasvase") {
      const v = r.int(10, 60) * 100;
      const pg = r.int(5, 20) / 10;
      const pa = pg + 1;
      const gas = v * pa;
      return p({
        enunciado: `Empujas con nitrógeno **${v} L** de disolución de un reactor a otro, manteniendo el reactor de origen a **${n(pg, 1)} bar g**. Cuando haya salido todo, ese hueco estará lleno de nitrógeno a esa presión. ¿Cuántos litros de nitrógeno son, medidos a 1 bar a? (Atmósfera = 1 bar.)`,
        respuesta: gas,
        unidad: "L",
        decimales: 0,
        pasos: [
          `A absoluta: ${n(pg, 1)} + 1 = ${n(pa, 1)} bar a`,
          `P1 × V1 = P2 × V2: ${n(pa, 1)} × ${v} = 1 × V2`,
          `V2 = **${n(gas, 0)} L** de nitrógeno a 1 bar a (sin contar el gas que ya había encima del líquido)`,
        ],
      });
    }
    const v = r.int(10, 80) * 100;
    const liq = r.int(0, 1) === 1 ? Math.round((v * r.int(2, 7)) / 10 / 100) * 100 : 0;
    const pg = r.int(5, 30) / 10;
    const hueco = v - liq;
    const gas = hueco * pg;
    return p({
      enunciado: `Un reactor de **${v} L**${liq ? ` con **${liq} L** de líquido dentro` : ", vacío de líquido,"} está a 0 bar g y lo presurizas con nitrógeno hasta **${n(pg, 1)} bar g**. ¿Cuántos litros de nitrógeno, medidos a 1 bar a, has añadido? (Atmósfera = 1 bar.)`,
      respuesta: gas,
      unidad: "L",
      decimales: 0,
      pasos: [
        `En absoluta pasa de 1 a ${n(pg + 1, 1)} bar a.`,
        liq ? `Solo se presuriza el hueco de gas: ${v} − ${liq} = ${hueco} L` : `El hueco de gas es todo el reactor: ${hueco} L`,
        `Gas añadido: ${hueco} × (${n(pg + 1, 1)} − 1) = **${n(gas, 0)} L** a 1 bar a`,
      ],
    });
  },
};

// Fuente: «Incendio, explosión y zonas ATEX» (incendio-y-atex), «Cuentas con el LIE»: 1 % en volumen = 10 000 ppm;
// 20 % del LIE del tolueno (1,2 %) = 0,24 % = 2400 ppm; lectura de 0,30 % = 25 % del LIE.
const porcentajeLie: Generador = {
  id: "porcentaje-lie",
  titulo: "Porcentaje del LIE y concentración de vapor",
  nivel: 15,
  leccion: "incendio-y-atex",
  dificultad: 1,
  generar(r) {
    const lie = r.elige([1, 1.2, 1.4, 1.7, 2, 2.5, 3]);
    if (r.int(0, 1) === 0) {
      const lim = r.elige([10, 20, 25, 40, 50]);
      const pct = (lie * lim) / 100;
      const ppm = pct * 10000;
      return p({
        enunciado: `El límite de alarma está en el **${lim} % del LIE** y el disolvente tiene un **LIE de ${n(lie, 1)} %** en volumen (valor de ejemplo; en planta, el de su ficha de seguridad). ¿A cuántas ppm de vapor corresponde ese límite?`,
        respuesta: ppm,
        unidad: "ppm",
        decimales: 0,
        pasos: [
          `% en volumen = LIE × ${lim} / 100 = ${n(lie, 1)} × ${lim} / 100 = ${n(pct, 3)} %`,
          `1 % en volumen son 10 000 ppm: ${n(pct, 3)} × 10 000 = **${n(ppm, 0)} ppm**`,
        ],
      });
    }
    const lectura = r.num(0.05, lie * 0.7, 2);
    const plie = (lectura / lie) * 100;
    return p({
      enunciado: `Un medidor marca **${n(lectura, 2)} %** en volumen de vapor de un disolvente con **LIE de ${n(lie, 1)} %** (valor de ejemplo). ¿Qué porcentaje del LIE es?`,
      respuesta: plie,
      unidad: "% del LIE",
      decimales: 1,
      tolAbs: 0.1,
      pasos: [`% del LIE = lectura / LIE × 100`, `${n(lectura, 2)} / ${n(lie, 1)} × 100 = **${n(plie, 1)} % del LIE**`],
    });
  },
};

// Fuente: «Exposición a productos y contención» (exposicion-y-contencion): ED = (c₁ × t₁ + c₂ × t₂ + …) / 8, con los
// tiempos de la jornada real y dividiendo siempre entre 8 (ejemplos de 42,5 mg/m³ y del turno de 12 horas, 225 mg/m³).
const exposicionDiaria: Generador = {
  id: "exposicion-diaria",
  titulo: "Exposición diaria (ED) de un turno",
  nivel: 15,
  leccion: "exposicion-y-contencion",
  dificultad: 2,
  generar(r) {
    const jornada = r.elige([8, 8, 12]);
    const t1 = r.int(1, 4);
    const t2 = r.int(1, jornada - t1 - 1);
    const t3 = jornada - t1 - t2;
    const c1 = r.int(8, 40) * 5; // 40 a 200 mg/m³
    const c2 = r.int(2, 12) * 5; // 10 a 60
    const c3 = r.elige([0, 0, 5, 10]);
    const suma = c1 * t1 + c2 * t2 + c3 * t3;
    const ed = suma / 8;
    return p({
      enunciado: `En un turno de **${jornada} horas** pasas **${t1} h** cargando un reactor a **${c1} mg/m³** de un disolvente, **${t2} h** en la sala a **${c2} mg/m³** y **${t3} h** en una zona a **${c3} mg/m³** (mediciones de ejemplo). ¿Cuál es tu exposición diaria (ED)?`,
      respuesta: ed,
      unidad: "mg/m³",
      decimales: 2,
      pasos: [
        "ED = (c₁ × t₁ + c₂ × t₂ + c₃ × t₃) / 8: los tiempos suman la jornada real y se divide siempre entre 8.",
        `Suma: ${c1} × ${t1} + ${c2} × ${t2} + ${c3} × ${t3} = ${suma}`,
        `ED = ${suma} / 8 = **${n(ed, 2)} mg/m³**`,
        "Después se compara con el VLA-ED de la ficha de seguridad, y los peores 15 minutos con el VLA-EC.",
      ],
    });
  },
};

export const GENERADORES: Generador[] = [
  notacion,
  conversion,
  temperatura,
  densidad,
  receta,
  porcentaje,
  masaMolarGen,
  molesMasa,
  molaridad,
  dilucion,
  pctMasa,
  logaritmo,
  phFuerte,
  phInverso,
  calorSensible,
  estequiometria,
  limitante,
  rendimiento,
  gasIdeal,
  inertizacion,
  vidaMedia,
  arrhenius,
  valoracion,
  riqueza,
  estadistica,
  perdidaSecado,
  balanceSecado,
  dosificacion,
  // Ampliación de diciembre de 2026 (ids nuevos, al final)
  potenciaCamisa,
  tiempoCalentamiento,
  adicionMaxima,
  inertizacionVacio,
  fuerzaG,
  lavadoTorta,
  rendimientoSecado,
  nitrogeno,
  porcentajeLie,
  exposicionDiaria,
];

export const generador = (id: string) => GENERADORES.find((g) => g.id === id);
