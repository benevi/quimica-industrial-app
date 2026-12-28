"use client";

// Filtro-secador agitado en 3D: la placa con su tela hace de suelo; encima se forma la torta y debajo sale el líquido.

import { useFrame, useThree } from "@react-three/fiber";
import { useContext, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  ACERO, AZUL, Cil, Ctx, GRIS, Grupo, LIQUIDO, Lienzo, Marca, Material, Particulas, Patas, Rev, Suelo, TORTA, Tuberia, Valvula, rect, useRampa,
  type P2, type P3, type PropsModelo, type Vista,
} from "./base3d";
import type { Fase } from "./ciclos";

const SUELO = -0.3;
const R = 0.84;
/** Cara de arriba de la tela: ahí empieza la torta. */
const Y0 = 0.785;
const ALTO = 0.3;
const SUSPENSION = "#b9cbe6";

const elipse = (r: number, h: number, y: number, r0: number, n = 14): P2[] => {
  const a0 = Math.asin(r0 / r);
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + (i / n) * (Math.PI / 2 - a0);
    return [r * Math.sin(a), y + h * Math.cos(a)];
  });
};
const FONDO: P2[] = [...elipse(R, -0.2, 0.7, 0.05), [R, 0.72], [R + 0.03, 0.72], ...elipse(R + 0.03, -0.23, 0.7, 0.05).reverse()];
const FONDO_BRIDA = rect(R + 0.03, 0.97, 0.675, 0.72);
const FILTRADO: P2[] = [...elipse(R - 0.004, -0.196, 0.7, 0.05), [R - 0.004, 0.716], [0.05, 0.716]];
const PLACA = rect(0, 0.95, 0.722, 0.762);
const TELA = rect(0, R - 0.002, 0.766, Y0 - 0.001);
const PARED = rect(R, R + 0.03, 0.766, 1.8);
const BRIDA_BAJA = rect(R + 0.03, 0.97, 0.766, 0.8);
const BRIDA_ALTA = rect(R + 0.03, 0.97, 1.76, 1.8);
const CAMISA: P2[] = [[R + 0.03, 0.87], [R + 0.13, 0.87], [R + 0.13, 1.66], [R + 0.03, 1.66], [R + 0.03, 1.635], [R + 0.105, 1.635], [R + 0.105, 0.895], [R + 0.03, 0.895]];
const FLUIDO = rect(R + 0.031, R + 0.104, 0.896, 1.634);
const TAPA: P2[] = [...elipse(R + 0.03, 0.3, 1.84, 0.06), [R, 1.84], ...elipse(R, 0.27, 1.84, 0.06).reverse()];
const TAPA_BRIDA = rect(R, 0.97, 1.805, 1.845);
const yTapa = (x: number, z: number) => 1.84 + 0.3 * Math.sqrt(1 - (x * x + z * z) / (R + 0.03) ** 2);

const SEPARADO: Record<"placa" | "tela" | "torta" | "cuerpo" | "tapa" | "agitador", P3> = {
  placa: [0, 0.4, 0],
  tela: [0, 0.75, 0],
  torta: [0, 1.05, 0],
  cuerpo: [0, 1.6, 0],
  tapa: [0, 3.05, 0],
  agitador: [0, 2.75, 0],
};

type Tramo = [number, number, number];
/** Espesor de la torta, líquido que hay encima y altura de las palas en cada paso: de dónde a dónde y en cuántos segundos. */
const PASOS: Partial<Record<Fase, { torta: Tramo; liquido: Tramo; palas: Tramo }>> = {
  cargar: { torta: [0, 0.03, 7], liquido: [0, 0.5, 7], palas: [1.42, 1.42, 1] },
  filtrar: { torta: [0.03, ALTO, 9], liquido: [0.5, 0, 9], palas: [1.42, 1.42, 1] },
  alisar: { torta: [ALTO, ALTO - 0.02, 5], liquido: [0, 0, 1], palas: [1.42, Y0 + ALTO + 0.03, 3] },
  lavar: { torta: [ALTO - 0.02, ALTO - 0.02, 1], liquido: [0.2, 0, 8], palas: [1.42, 1.42, 1] },
  secar: { torta: [ALTO - 0.02, ALTO - 0.05, 8], liquido: [0, 0, 1], palas: [1.3, Y0 + 0.12, 4] },
  descargar: { torta: [ALTO - 0.05, 0.02, 10], liquido: [0, 0, 1], palas: [Y0 + ALTO, Y0 + 0.05, 10] },
};
const QUIETO = { torta: [ALTO, ALTO, 1] as Tramo, liquido: [0, 0, 1] as Tramo, palas: [1.32, 1.32, 1] as Tramo };
/** Vueltas de las palas (rad/s): alisar en un sentido, remover en el otro. */
const GIRO: Partial<Record<Fase, number>> = { alisar: 1.6, secar: -1.1, descargar: -1.6 };

/** La descarga lateral mira casi de frente, justo fuera del cuarto que se quita. */
const LADO = (103 * Math.PI) / 180;

const goteo = (t: number, s: number, i: number): P3 => {
  const k = (t * 1.1 + s) % 1;
  // Fuera del cuarto quitado, y más cerca de sus caras, que es donde se ve
  const lado = 0.02 + ((i * 0.77) % 1) * 0.25;
  const a = i % 2 ? -lado : Math.PI / 2 + lado;
  const r = 0.06 + ((i * 0.37) % 1) * 0.6;
  return [Math.cos(a) * r, 0.71 - k * k * 0.16, Math.sin(a) * r];
};
const lluvia = (t: number, s: number, i: number): P3 => {
  const k = (t * 0.9 + s) % 1;
  const a = i * 2.399;
  const r = (0.12 + Math.sqrt((i * 0.37) % 1) * 0.62) * (0.35 + 0.65 * Math.sqrt(k));
  return [Math.cos(a) * r, 1.85 - k * 0.65, Math.sin(a) * r];
};
const empuje = (t: number, s: number, i: number): P3 => {
  const a = Math.PI / 2 + 0.04 + ((i * 0.618) % 1) * (Math.PI * 1.5 - 0.08);
  const r = 0.1 + Math.sqrt((i * 0.37) % 1) * 0.68;
  return [Math.cos(a) * r, 1.8 - ((t * 0.3 + s) % 1) * 0.4, Math.sin(a) * r];
};
const vapor = (t: number, s: number, i: number): P3 => {
  const a = Math.PI / 2 + 0.04 + ((i * 0.618) % 1) * (Math.PI * 1.5 - 0.08);
  const r = 0.1 + Math.sqrt((i * 0.37) % 1) * 0.62;
  return [Math.cos(a) * r, 1.08 + ((t * 0.22 + s) % 1) * 0.85, Math.sin(a) * r];
};
const alBidon = (t: number, s: number, i: number): P3 => {
  const k = (t * 0.7 + s) % 1;
  const r = k < 0.45 ? 0.4 + (k / 0.45) * 0.75 : 1.15 + (k - 0.45) * 0.12;
  const y = k < 0.45 ? 0.86 : 0.86 - ((k - 0.45) / 0.55) ** 2 * 0.95;
  const a = LADO + ((i % 7) - 3) * 0.018;
  return [Math.cos(a) * r, y + (i % 3) * 0.02, Math.sin(a) * r];
};

/** Agujeros de la placa, que se ven al separar las piezas. */
function Agujeros() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const pts = useMemo(() => {
    const l: P2[] = [];
    for (let i = -11; i <= 11; i++)
      for (let k = -11; k <= 11; k++) {
        const x = i * 0.07;
        const z = k * 0.07;
        if (Math.hypot(x, z) < 0.8 && !(x > -0.03 && z > -0.03)) l.push([x, z]);
      }
    return l;
  }, []);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    pts.forEach(([x, z], i) => {
      o.position.set(x, 0.764, z);
      o.rotation.set(-Math.PI / 2, 0, 0);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    invalidate();
  }, [pts, invalidate]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, pts.length]} frustumCulled={false} raycast={() => null}>
      <circleGeometry args={[0.016, 10]} />
      <meshBasicMaterial color="#1d232d" />
    </instancedMesh>
  );
}

function Agitador({ y, giro }: { y: number; giro: number }) {
  const ref = useRef<THREE.Group>(null);
  const vel = useRef(0);
  useFrame((_, dt) => {
    vel.current += (giro - vel.current) * Math.min(1, dt * 2);
    if (ref.current) ref.current.rotation.y += vel.current * Math.min(dt, 0.1);
  });
  // Dos brazos en forma de S
  const brazo = useMemo(() => {
    const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.03, 0, 0), new THREE.Vector3(0.42, 0, 0.3), new THREE.Vector3(0.8, 0, 0.02));
    return new THREE.TubeGeometry(c, 28, 0.028, 12);
  }, []);
  return (
    <group userData={{ pieza: 1, entero: true }}>
      {/* Eje, palas y motor suben y bajan juntos; los cilindros hidráulicos quedan fijos a la tapa */}
      <group position={[0, y, 0]}>
        <group ref={ref}>
          <Cil p={[0, 0.62, 0]} r={0.045} h={1.24} {...ACERO} pieza={1} />
          <Cil p={[0, 0, 0]} r={0.075} h={0.1} {...ACERO} pieza={1} />
          {[0, Math.PI].map((a) => (
            <mesh key={a} geometry={brazo} rotation={[0, a, 0]} scale={[1, 1.5, 1]} userData={{ entero: true }}>
              <Material {...GRIS} pieza={1} entero />
            </mesh>
          ))}
        </group>
        <mesh position={[0, 1.27, 0]} userData={{ entero: true }}>
          <boxGeometry args={[0.72, 0.05, 0.2]} />
          <Material {...ACERO} pieza={1} entero />
        </mesh>
        <Cil p={[0, 1.38, 0]} r={0.13} h={0.18} {...AZUL} pieza={1} />
        <Cil p={[0, 1.6, 0]} r={0.12} h={0.28} {...AZUL} pieza={1} />
        <Marca i={1} p={[0.04, 1.6, 0.13]} />
      </group>
      {[-0.29, 0.29].map((x) => (
        <group key={x}>
          <Cil p={[x, 2.2, 0]} r={0.05} h={0.34} {...AZUL} pieza={1} />
          <Cil p={[x, (2.2 + y + 1.27) / 2, 0]} r={0.022} h={Math.max(0.05, y + 1.27 - 2.2)} {...ACERO} pieza={1} />
        </group>
      ))}
    </group>
  );
}

const N2: P3[] = [[-0.45, 2.0, 0.22], [-0.45, 2.62, 0.22], [-0.95, 2.62, 0.22]];
const SALE: P3[] = [[0, 0.52, 0], [0, 0.1, 0], [0.62, 0.1, 0.62]];
const CAM_1: P3[] = [[0.92, 1.5, -0.3], [1.3, 1.5, -0.42]];
const CAM_2: P3[] = [[0.92, 1.0, -0.3], [1.3, 1.0, -0.42]];

function Equipo({ sep, fase, animar }: { sep: number; fase: Fase | null; animar: boolean }) {
  const { corte } = useContext(Ctx);
  const p = (fase && PASOS[fase]) || QUIETO;
  const h = useRampa(fase, animar, p.torta);
  const liq = useRampa(fase, animar, p.liquido);
  const y = useRampa(fase, animar, p.palas);
  const torta = useMemo(() => rect(0, R - 0.003, Y0, Y0 + Math.max(0.004, h)), [h]);
  const encima = useMemo(() => rect(0, R - 0.004, Y0 + h + 0.001, Y0 + h + 0.001 + Math.max(0.004, liq)), [h, liq]);
  const dentro = !corte && sep < 0.3;
  const moviendo = animar && fase !== null && sep === 0;
  const sale = fase === "filtrar" || fase === "lavar";
  const abierta = fase === "descargar";
  const g = { sep, suave: animar };
  const seca = fase === "secar" || fase === "descargar";
  return (
    <>
      <Suelo y={SUELO} />
      <Patas r={1.0} y0={SUELO} y1={0.65} />

      {/* Fondo, por donde sale el líquido */}
      <Rev perfil={FONDO} {...ACERO} />
      <Rev perfil={FONDO_BRIDA} {...ACERO} />
      {(fase === null || sale) && <Rev perfil={FILTRADO} color={LIQUIDO} rug={0.15} opacidad={sale ? 0.5 : 0.75} />}
      <group userData={{ pieza: 5, entero: true }}>
        <Tuberia pts={SALE} r={0.045} {...ACERO} pieza={5} />
        <Valvula p={[0, 0.3, 0]} r={0.07} pieza={5} />
        <Marca i={5} p={[0.62, 0.12, 0.64]} />
      </group>

      <Grupo d={SEPARADO.placa} {...g}>
        <Rev perfil={PLACA} color="#8791a0" metal={0.6} rug={0.4} />
        {sep > 0 && <Agujeros />}
      </Grupo>
      <Grupo d={SEPARADO.tela} {...g}>
        <group userData={{ pieza: 3 }}>
          <Rev perfil={TELA} color="#3f63d6" rug={0.9} pieza={3} />
          <Marca i={3} p={sep > 0.3 ? [0.8, 0.78, -0.05] : [0.03, 0.775, 0.3]} oculta={dentro} />
        </group>
      </Grupo>
      <Grupo d={SEPARADO.torta} {...g}>
        <group userData={{ pieza: 2 }}>
          {h > 0.005 && <Rev perfil={torta} color={seca ? "#f3ecdc" : TORTA} rug={0.95} pieza={2} />}
          <Marca i={2} p={[0.62, Y0 + Math.max(0.03, h / 2), 0.02]} oculta={dentro || h < 0.015} />
        </group>
        {liq > 0.005 && <Rev perfil={encima} color={fase === "lavar" ? LIQUIDO : SUSPENSION} rug={0.2} opacidad={0.66} />}
      </Grupo>

      {/* Cuerpo con su camisa y la descarga lateral */}
      <Grupo d={SEPARADO.cuerpo} {...g}>
        {[PARED, BRIDA_BAJA, BRIDA_ALTA].map((q, i) => (
          <Rev key={i} perfil={q} {...ACERO} />
        ))}
        <group userData={{ pieza: 4 }}>
          <Rev perfil={CAMISA} {...ACERO} pieza={4} />
          <Tuberia pts={CAM_1} r={0.04} {...ACERO} pieza={4} />
          <Tuberia pts={CAM_2} r={0.04} {...ACERO} pieza={4} />
          <Valvula p={[1.3, 1.5, -0.42]} r={0.06} eje="x" pieza={4} />
          <Valvula p={[1.3, 1.0, -0.42]} r={0.06} eje="x" pieza={4} />
          <Marca i={4} p={[0.98, 1.4, 0.02]} />
        </group>
        <Rev perfil={FLUIDO} color={seca && fase === "secar" ? "#d98a80" : "#86b6ee"} rug={0.3} />
        <group rotation={[0, -LADO, 0]} userData={{ pieza: 6, entero: true }}>
          <mesh position={[1.0, 0.93, 0]} userData={{ entero: true }}>
            <boxGeometry args={[0.26, 0.26, 0.34]} />
            <Material {...ACERO} pieza={6} entero />
          </mesh>
          {/* Tapón de la válvula: al abrir se retira hacia fuera */}
          <Cil p={[abierta ? 1.42 : 1.22, 0.95, 0]} r={0.1} h={0.2} eje="x" {...AZUL} pieza={6} />
          <mesh position={[1.13, 0.75, 0]} userData={{ entero: true }}>
            <boxGeometry args={[0.16, 0.18, 0.22]} />
            <Material {...ACERO} pieza={6} entero />
          </mesh>
          <Marca i={6} p={[1.2, 1.08, 0]} />
        </group>
      </Grupo>
      {/* Bidón bajo la descarga */}
      <group position={[Math.cos(LADO) * 1.18, 0, Math.sin(LADO) * 1.18]}>
        <Cil p={[0, 0.05, 0]} r={0.2} h={0.68} color="#4a6fb5" rug={0.5} />
        <Cil p={[0, 0.4, 0]} r={0.21} h={0.03} color="#2a2f38" rug={0.6} />
        <Cil p={[0, 0.5, 0]} r={0.1} r2={0.12} h={0.2} color="#c9d6ea" rug={0.4} opacidad={0.6} />
      </group>

      <Grupo d={SEPARADO.tapa} {...g}>
        <Rev perfil={TAPA} {...ACERO} />
        <Rev perfil={TAPA_BRIDA} {...ACERO} />
        {Array.from({ length: 20 }, (_, i) => ((i + 0.5) / 20) * Math.PI * 2)
          .filter((a) => !corte || !(Math.cos(a) > 0 && Math.sin(a) > 0))
          .map((a) => (
            <Cil key={a} p={[Math.cos(a) * 0.925, 1.86, Math.sin(a) * 0.925]} r={0.02} h={0.05} {...GRIS} />
          ))}
        <group userData={{ pieza: 0, entero: true }}>
          <Cil p={[-0.45, yTapa(-0.45, 0.22) + 0.08, 0.22]} r={0.08} h={0.025} {...ACERO} pieza={0} />
          <Tuberia pts={N2} r={0.035} {...ACERO} pieza={0} />
          <Valvula p={[-0.45, 2.36, 0.22]} r={0.055} pieza={0} />
          <Marca i={0} p={[-0.62, 2.64, 0.24]} />
        </group>
        {/* Mirilla */}
        <Cil p={[-0.2, yTapa(-0.2, -0.5) + 0.03, -0.5]} r={0.1} h={0.1} {...AZUL} />
      </Grupo>

      <Grupo d={SEPARADO.agitador} {...g}>
        <Agitador y={y} giro={moviendo ? (GIRO[fase] ?? 0) : 0} />
      </Grupo>

      {moviendo && fase === "cargar" && <Particulas n={120} color="#cfd9ea" tam={0.014} paso={lluvia} />}
      {moviendo && fase === "lavar" && liq > 0.02 && <Particulas n={150} color={LIQUIDO} tam={0.011} paso={lluvia} />}
      {moviendo && fase === "filtrar" && <Particulas n={110} color="#8a7cc8" tam={0.01} paso={empuje} />}
      {moviendo && sale && liq > 0 && <Particulas n={120} color={LIQUIDO} tam={0.01} paso={goteo} />}
      {moviendo && fase === "secar" && <Particulas n={90} color="#9db4d6" tam={0.011} paso={vapor} />}
      {moviendo && fase === "descargar" && h > 0.03 && <Particulas n={110} color={TORTA} tam={0.018} paso={alBidon} />}
    </>
  );
}

const VISTA: Vista = { x: [0, 0], y: [1.28, 2.75], d: [7.3, 13.2] };

export default function FiltroSecador3D(p: PropsModelo) {
  return (
    <Lienzo {...p} titulo="filtro-secador agitado" piezas={7} vista={VISTA}>
      <Equipo sep={p.sep} fase={p.fase} animar={p.animar} />
    </Lienzo>
  );
}
