"use client";

// Reactor vitrificado en 3D: acero por fuera, vidrio azul por dentro, camisa alrededor y esfera de adición al lado.

import { useFrame } from "@react-three/fiber";
import { useContext, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  ACERO, AZUL, Cil, Ctx, GRIS, Grupo, LIQUIDO, Lienzo, Marca, Material, Particulas, Patas, Rev, Suelo, TORTA, Tuberia, Valvula, rect, useRampa,
  type P2, type P3, type PropsModelo, type Vista,
} from "./base3d";
import type { Fase } from "./ciclos";

const VITRIFICADO = { color: "#27479c", metal: 0.05, rug: 0.18 };
const VIDRIO = { color: "#a9c6e8", metal: 0, rug: 0.05, opacidad: 0.3 };
const VAPOR = "#d98a80";
const AGUA = "#86b6ee";
const SUELO = -0.3;

/** Radio interior del vaso, altura donde empieza el fondo curvo y cuánto baja. */
const RI = 0.66;
const YB = 1.05;
const HB = 0.34;
const YT = 2.05;

/** Curva de un fondo o una tapa: de `r0` al radio `r`, con `h` de altura (negativa hacia abajo). */
const curva = (r: number, h: number, y: number, r0: number, n = 14): P2[] => {
  const a0 = Math.asin(r0 / r);
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + (i / n) * (Math.PI / 2 - a0);
    return [r * Math.sin(a), y + h * Math.cos(a)];
  });
};
/** Vaso de fondo curvo entre dos pieles, con agujero de radio `r0` abajo. */
const cuenco = (ri: number, re: number, hi: number, he: number, y1: number, r0: number): P2[] => [
  ...curva(ri, -hi, YB, r0),
  [ri, y1],
  [re, y1],
  ...curva(re, -he, YB, r0).reverse(),
];
const FORRO = cuenco(RI, RI + 0.016, HB, HB + 0.016, YT, 0.05);
const CASCO = cuenco(RI + 0.016, RI + 0.05, HB + 0.016, HB + 0.05, YT, 0.05);
const FLUIDO = cuenco(RI + 0.052, RI + 0.125, HB + 0.052, HB + 0.125, 1.82, 0.13);
const CAMISA: P2[] = [
  ...curva(RI + 0.127, -(HB + 0.127), YB, 0.13),
  [RI + 0.127, 1.82],
  [RI + 0.052, 1.82],
  [RI + 0.052, 1.85],
  [RI + 0.157, 1.85],
  ...curva(RI + 0.157, -(HB + 0.157), YB, 0.13).reverse(),
];
const BRIDA = rect(RI + 0.05, 0.8, YT - 0.045, YT);
const HT = 0.33;
const TAPA: P2[] = [...curva(RI + 0.05, HT + 0.03, YT + 0.05, 0.07), [RI + 0.016, YT + 0.05], ...curva(RI + 0.016, HT, YT + 0.05, 0.07).reverse()];
const TAPA_FORRO: P2[] = [...curva(RI + 0.016, HT, YT + 0.05, 0.07), [RI, YT + 0.05], ...curva(RI, HT - 0.016, YT + 0.05, 0.07).reverse()];
const TAPA_BRIDA = rect(RI, 0.8, YT + 0.005, YT + 0.05);
/** Altura de la tapa a una distancia del eje. */
const yTapa = (x: number, z: number) => YT + 0.05 + (HT + 0.03) * Math.sqrt(1 - (x * x + z * z) / (RI + 0.05) ** 2);

/** Líquido hasta la altura `y`. */
function seccionLiquido(y: number): P2[] {
  const r = RI - 0.003;
  const h = HB - 0.003;
  if (y >= YB) return [...curva(r, -h, YB, 0.002), [r, y], [0, y]];
  const k = Math.sqrt(1 - ((YB - y) / h) ** 2); // radio relativo a esa altura
  const a = Math.asin(Math.max(0.05, k));
  const arco: P2[] = Array.from({ length: 11 }, (_, i) => [r * Math.sin((a * i) / 10), YB - h * Math.cos((a * i) / 10)]);
  return [...arco, [0, arco[10][1]]];
}

const ESF: P3 = [-1.28, 2.98, -0.1];
const RE = 0.29;
const esferaVidrio: P2[] = [
  ...Array.from({ length: 29 }, (_, i): P2 => {
    const a = 0.12 + (i / 28) * (Math.PI - 0.24);
    return [RE * Math.sin(a), -RE * Math.cos(a)];
  }),
  ...Array.from({ length: 29 }, (_, i): P2 => {
    const a = Math.PI - 0.12 - (i / 28) * (Math.PI - 0.24);
    return [(RE - 0.012) * Math.sin(a), -(RE - 0.012) * Math.cos(a)];
  }),
];
/** Líquido de la esfera, llena hasta la fracción `f` de su altura. */
function seccionEsfera(f: number): P2[] {
  const r = RE - 0.016;
  const a = Math.acos(1 - 2 * Math.max(0.03, f));
  const arco: P2[] = Array.from({ length: 17 }, (_, i) => [r * Math.sin((a * i) / 16), -r * Math.cos((a * i) / 16)]);
  return [...arco, [0, arco[16][1]]];
}

const SEPARADO: Record<"vaso" | "tapa" | "agitador" | "esfera", P3> = {
  vaso: [0, 1.5, 0],
  tapa: [0, 3.0, 0],
  agitador: [1.75, 0.6, -0.3],
  esfera: [-0.55, 0.2, 0],
};

/** Altura del líquido (m) y llenado de la esfera (0 a 1): de dónde a dónde van en cada paso y en cuántos segundos. */
const VACIO = 0.76;
const NIVEL: Partial<Record<Fase, [number, number, number]>> = {
  inertizar: [VACIO, VACIO, 1],
  cargar: [VACIO, 1.62, 7],
  calentar: [1.62, 1.62, 1],
  anadir: [1.62, 1.76, 9],
  enfriar: [1.76, 1.76, 1],
  descargar: [1.76, VACIO, 9],
};
const ESFERA: Partial<Record<Fase, [number, number, number]>> = { anadir: [0.8, 0.04, 9], enfriar: [0.04, 0.04, 1], descargar: [0.04, 0.04, 1] };
const AGITA: Fase[] = ["calentar", "anadir", "enfriar"];
/** Nivel mínimo de agitación: el que cubre las palas. */
const Y_MIN = 1.12;

/** Ángulo fuera del cuarto que se quita (entre 0° y 90°). */
const fuera = (v: number) => Math.PI / 2 + 0.05 + (((v % 1) + 1) % 1) * (Math.PI * 1.5 - 0.1);
const cristales = (t: number, s: number, i: number): P3 => {
  const a = fuera(s + t * 0.16);
  const r = 0.08 + ((i * 0.37) % 1) * 0.54;
  return [Math.cos(a) * r, 1.02 + ((i * 0.71) % 1) * 0.68 + Math.sin(t * 1.3 + i) * 0.03, Math.sin(a) * r];
};
const nitrogeno = (t: number, s: number, i: number): P3 => {
  const a = i * 2.399 + t * 0.25;
  const r = 0.08 + ((i * 0.71) % 1) * 0.5;
  return [Math.cos(a) * r, 2.1 - ((t * 0.14 + s) % 1) * 1.1, Math.sin(a) * r];
};
/** Lo que entra por la tapa: el disolvente en chorro y el reactivo de la esfera gota a gota, cada uno por su boca. */
const chorro = (t: number, s: number, i: number): P3 => {
  const k = (t * 1.1 + s) % 1;
  return [0.27 + ((i % 5) - 2) * 0.008, 2.28 - k * k * 0.72, 0.03 + ((i % 3) - 1) * 0.008];
};
const goteo = (t: number, s: number): P3 => {
  const k = (t * 1.1 + s) % 1;
  return [-0.42, 2.32 - k * k * 0.62, -0.24];
};
/** El fluido corre por la camisa: burbujas de vapor hacia abajo, agua hacia arriba. */
const corriente = (sentido: 1 | -1) => (t: number, s: number, i: number): P3 => {
  const k = (t * 0.22 * sentido + s + 100) % 1;
  const a = i % 2 ? -0.02 - (i % 7) * 0.03 : Math.PI / 2 + 0.02 + (i % 7) * 0.03;
  const r = RI + 0.09;
  return [Math.cos(a) * r, 1.0 + k * 0.8, Math.sin(a) * r];
};
const BAJAR = corriente(-1);
const SUBIR = corriente(1);
const salida = (t: number, s: number, i: number): P3 => {
  const k = (t * 1.2 + s) % 1;
  return [((i % 5) - 2) * 0.012, 0.12 - k * 0.38, ((i % 3) - 1) * 0.014];
};

/** Agitador de tres palas curvadas hacia atrás, vitrificado, con su eje, el cierre y el motor. */
function Agitador({ gira }: { gira: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const vel = useRef(0);
  useFrame((_, dt) => {
    vel.current += ((gira ? 4.5 : 0) - vel.current) * Math.min(1, dt * 1.6);
    if (ref.current) ref.current.rotation.y += vel.current * Math.min(dt, 0.1);
  });
  const pala = useMemo(() => {
    const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.02, 0, 0), new THREE.Vector3(0.34, 0.01, 0.02), new THREE.Vector3(0.4, 0.07, 0.3));
    return new THREE.TubeGeometry(c, 24, 0.03, 12);
  }, []);
  return (
    <group userData={{ pieza: 0, entero: true }}>
      <group ref={ref}>
        <Cil p={[0, 1.68, 0]} r={0.035} h={1.62} {...VITRIFICADO} pieza={0} />
        <Cil p={[0, 0.9, 0]} r={0.065} h={0.13} {...VITRIFICADO} pieza={0} />
        {[0, 1, 2].map((k) => (
          <mesh key={k} geometry={pala} position={[0, 0.89, 0]} rotation={[0, (k * Math.PI * 2) / 3, 0]} scale={[1, 1.7, 1]} userData={{ entero: true }}>
            <Material {...VITRIFICADO} pieza={0} entero />
          </mesh>
        ))}
        {/* Acoplamiento, a la vista entre el cierre y el motor: se nota si gira */}
        <mesh position={[0, 2.68, 0]} userData={{ entero: true }}>
          <boxGeometry args={[0.13, 0.08, 0.13]} />
          <Material {...GRIS} pieza={0} entero />
        </mesh>
      </group>
      <Cil p={[0, 2.5, 0]} r={0.1} h={0.13} {...ACERO} pieza={0} />
      <Cil p={[0, 2.575, 0]} r={0.15} h={0.025} {...ACERO} pieza={0} />
      {[0, 1, 2, 3].map((k) => (
        <Cil key={k} p={[Math.cos(k * 1.571 + 0.785) * 0.125, 2.68, Math.sin(k * 1.571 + 0.785) * 0.125]} r={0.014} h={0.2} {...ACERO} pieza={0} />
      ))}
      <Cil p={[0, 2.79, 0]} r={0.16} h={0.03} {...ACERO} pieza={0} />
      <Cil p={[0, 2.9, 0]} r={0.13} h={0.2} {...AZUL} pieza={0} />
      <Cil p={[0, 3.18, 0]} r={0.15} h={0.36} {...AZUL} pieza={0} />
      {Array.from({ length: 18 }, (_, i) => (i / 18) * Math.PI * 2).map((a) => (
        <mesh key={a} position={[Math.cos(a) * 0.155, 3.17, Math.sin(a) * 0.155]} rotation={[0, -a, 0]} userData={{ entero: true }}>
          <boxGeometry args={[0.025, 0.3, 0.007]} />
          <Material {...AZUL} pieza={0} entero />
        </mesh>
      ))}
      <Cil p={[0, 3.39, 0]} r={0.15} r2={0.12} h={0.06} {...AZUL} pieza={0} />
      <Marca i={0} p={[0.05, 3.1, 0.16]} />
    </group>
  );
}

/** Boca de la tapa con su brida, recta hacia arriba. */
function Boca({ x, z, r, alto = 0.12, pieza }: { x: number; z: number; r: number; alto?: number; pieza?: number }) {
  const y = yTapa(x, z);
  return (
    <>
      <Cil p={[x, y + alto / 2 - 0.05, z]} r={r} h={alto + 0.1} {...ACERO} pieza={pieza} />
      <Cil p={[x, y + alto, z]} r={r * 1.45} h={0.025} {...ACERO} pieza={pieza} />
    </>
  );
}

const CAIDA: P3[] = [
  [ESF[0], ESF[1] - RE + 0.02, ESF[2]],
  [ESF[0], 2.52, ESF[2]],
  [-0.42, 2.52, -0.24],
  [-0.42, 2.25, -0.24],
];
const ENTRADA_CAMISA: P3[] = [[0.76, 1.68, -0.24], [1.18, 1.68, -0.38]];
const SALIDA_CAMISA: P3[] = [[0.7, 1.0, -0.24], [1.18, 1.0, -0.38]];
const ALIVIO: P3[] = [[0.3, 2.72, -0.34], [0.3, 2.72, -0.72], [0.3, 3.05, -0.72]];

function Equipo({ sep, fase, animar }: { sep: number; fase: Fase | null; animar: boolean }) {
  const { corte } = useContext(Ctx);
  const y = useRampa(fase, animar, (fase && NIVEL[fase]) || [1.62, 1.62, 1]);
  const f = useRampa(fase, animar, (fase && ESFERA[fase]) || [0.8, 0.8, 1]);
  const liquido = useMemo(() => seccionLiquido(y), [y]);
  const enEsfera = useMemo(() => seccionEsfera(f), [f]);
  const dentro = !corte && sep < 0.3;
  const moviendo = animar && fase !== null && sep === 0;
  const gira = moviendo && (AGITA.includes(fase) || ((fase === "cargar" || fase === "descargar") && y > Y_MIN));
  const conCristales = fase === "enfriar" || fase === "descargar";
  const g = { sep, suave: animar };
  return (
    <>
      <Suelo y={SUELO} x={-0.2} r={1.9} />
      <Patas r={0.92} y0={SUELO} y1={1.3} />

      {/* Camisa, con lo que pasa por ella */}
      <group userData={{ pieza: 6 }}>
        <Rev perfil={CAMISA} {...ACERO} pieza={6} />
        <Tuberia pts={ENTRADA_CAMISA} r={0.045} {...ACERO} pieza={6} />
        <Tuberia pts={SALIDA_CAMISA} r={0.045} {...ACERO} pieza={6} />
        <Valvula p={[1.18, 1.68, -0.38]} eje="x" pieza={6} />
        <Valvula p={[1.18, 1.0, -0.38]} eje="x" pieza={6} />
        <Marca i={6} p={[0.83, 1.4, 0.02]} />
      </group>
      <Rev perfil={FLUIDO} color={fase === "calentar" ? VAPOR : AGUA} rug={0.3} />

      {/* Válvula de fondo */}
      <group userData={{ pieza: 7, entero: true }}>
        <Cil p={[0, 0.58, 0]} r={0.06} h={0.3} {...ACERO} pieza={7} />
        <Cil p={[0, 0.45, 0]} r={0.12} h={0.035} {...ACERO} pieza={7} />
        <Valvula p={[0, 0.32, 0]} r={0.095} pieza={7} />
        <Cil p={[0, 0.16, 0]} r={0.05} h={0.14} {...ACERO} pieza={7} />
        <Marca i={7} p={[0.3, 0.3, 0.12]} />
      </group>

      {/* Vaso: acero por fuera y vidrio por dentro */}
      <Grupo d={SEPARADO.vaso} {...g}>
        <Rev perfil={CASCO} {...ACERO} />
        <Rev perfil={BRIDA} {...ACERO} />
        <Rev perfil={FORRO} {...VITRIFICADO} />
        {y > VACIO + 0.01 && <Rev perfil={liquido} color={conCristales ? "#a9c3ea" : LIQUIDO} rug={0.15} opacidad={0.62} />}
      </Grupo>

      {/* Tapa con sus bocas */}
      <Grupo d={SEPARADO.tapa} {...g}>
        <Rev perfil={TAPA} {...ACERO} />
        <Rev perfil={TAPA_FORRO} {...VITRIFICADO} />
        <Rev perfil={TAPA_BRIDA} {...ACERO} />
        {/* Grapas que aprietan la tapa contra el vaso */}
        {Array.from({ length: 18 }, (_, i) => ((i + 0.5) / 18) * Math.PI * 2)
          .filter((a) => !corte || !(Math.cos(a) > 0 && Math.sin(a) > 0))
          .map((a) => (
            <mesh key={a} position={[Math.cos(a) * 0.79, YT + 0.005, Math.sin(a) * 0.79]} rotation={[0, -a, 0]} userData={{ entero: true }}>
              <boxGeometry args={[0.07, 0.16, 0.05]} />
              <Material {...GRIS} entero />
            </mesh>
          ))}
        <group userData={{ pieza: 2, entero: true }}>
          <Boca x={-0.36} z={0.2} r={0.13} pieza={2} />
          <Cil p={[-0.36, yTapa(-0.36, 0.2) + 0.15, 0.2]} r={0.19} h={0.035} {...AZUL} pieza={2} />
          <Marca i={2} p={[-0.36, yTapa(-0.36, 0.2) + 0.2, 0.24]} />
        </group>
        <group userData={{ pieza: 3, entero: true }}>
          <Boca x={0.3} z={-0.34} r={0.05} pieza={3} />
          <Cil p={[0.3, 2.62, -0.34]} r={0.06} h={0.3} {...ACERO} pieza={3} />
          <Cil p={[0.3, 2.87, -0.34]} r={0.055} r2={0.04} h={0.22} {...AZUL} pieza={3} />
          <Tuberia pts={ALIVIO} r={0.035} {...ACERO} pieza={3} />
          <Marca i={3} p={[0.34, 2.88, -0.3]} />
        </group>
        {/* Deflector y sonda: cuelgan de la tapa, junto a las caras del corte */}
        <group userData={{ pieza: 4, entero: true }}>
          <Cil p={[0.52, 1.72, 0.04]} r={0.04} h={1.25} {...VITRIFICADO} pieza={4} />
          <Cil p={[0.52, 2.38, 0.04]} r={0.09} h={0.08} {...ACERO} pieza={4} />
          <Marca i={4} p={[0.53, 1.9, 0.08]} oculta={dentro} />
        </group>
        <group userData={{ pieza: 5, entero: true }}>
          <Cil p={[0.04, 1.66, 0.55]} r={0.02} h={1.3} {...ACERO} pieza={5} />
          <Cil p={[0.04, 2.36, 0.55]} r={0.06} h={0.03} {...ACERO} pieza={5} />
          <Cil p={[0.04, 2.46, 0.55]} r={0.05} h={0.12} {...AZUL} pieza={5} />
          <Marca i={5} p={[0.04, dentro ? 2.46 : 1.42, 0.58]} />
        </group>
        <Boca x={-0.42} z={-0.24} r={0.04} />
      </Grupo>

      <Grupo d={SEPARADO.agitador} {...g}>
        <Agitador gira={gira} />
      </Grupo>

      {/* Esfera de adición, su soporte y la bajante con la válvula */}
      <Grupo d={SEPARADO.esfera} {...g}>
        <group userData={{ pieza: 1, entero: true }}>
          <group position={ESF}>
            <Rev perfil={enEsfera} color={LIQUIDO} rug={0.15} pieza={1} />
            <Rev perfil={esferaVidrio} {...VIDRIO} pieza={1} />
            <Cil p={[0, RE + 0.03, 0]} r={0.06} h={0.08} {...ACERO} pieza={1} />
            <Cil p={[0, -RE - 0.02, 0]} r={0.05} h={0.07} {...ACERO} pieza={1} />
            <mesh rotation={[Math.PI / 2, 0, 0]} userData={{ entero: true }}>
              <torusGeometry args={[RE + 0.02, 0.014, 10, 48]} />
              <Material {...GRIS} entero />
            </mesh>
          </group>
          <Tuberia pts={CAIDA} r={0.026} color="#a9c6e8" rug={0.1} pieza={1} />
          <Valvula p={[-0.85, 2.52, -0.168]} r={0.05} eje="x" pieza={1} />
          <Marca i={1} p={[ESF[0], ESF[1] + 0.12, ESF[2] + RE]} />
        </group>
        <Cil p={[ESF[0] - 0.42, (ESF[1] + SUELO) / 2, ESF[2]]} r={0.04} h={ESF[1] - SUELO} {...GRIS} />
        <Cil p={[ESF[0] - 0.37, ESF[1], ESF[2]]} r={0.025} h={0.14} eje="x" {...GRIS} />
        <Cil p={[ESF[0] - 0.42, SUELO + 0.015, ESF[2]]} r={0.13} h={0.03} {...GRIS} />
      </Grupo>

      {moviendo && fase === "inertizar" && <Particulas n={130} color="#8a7cc8" tam={0.01} paso={nitrogeno} />}
      {moviendo && (fase === "cargar" || fase === "anadir") && <Particulas n={fase === "cargar" ? 90 : 7} color={fase === "cargar" ? LIQUIDO : "#cfe0fb"} tam={0.02} paso={fase === "cargar" ? chorro : goteo} />}
      {moviendo && fase === "calentar" && <Particulas n={60} color="#ffffff" tam={0.011} paso={BAJAR} />}
      {moviendo && (fase === "anadir" || fase === "enfriar") && <Particulas n={60} color="#ffffff" tam={0.011} paso={SUBIR} />}
      {moviendo && fase === "enfriar" && <Particulas n={260} color={TORTA} tam={0.013} paso={cristales} />}
      {moviendo && fase === "descargar" && y > VACIO + 0.02 && <Particulas n={60} color="#cfd9ea" tam={0.018} paso={salida} />}
    </>
  );
}

const VISTA: Vista = { x: [-0.25, 0.15], y: [1.45, 2.85], d: [7.4, 12.6] };

export default function Reactor3D(p: PropsModelo) {
  return (
    <Lienzo {...p} titulo="reactor vitrificado con su esfera de adición" piezas={8} vista={VISTA}>
      <Equipo sep={p.sep} fase={p.fase} animar={p.animar} />
    </Lienzo>
  );
}
