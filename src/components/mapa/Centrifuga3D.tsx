"use client";

// Centrífuga vertical de cesta en 3D: se gira, se ve en corte, se separan sus piezas y se sigue el ciclo de trabajo.

import { useFrame, useThree } from "@react-three/fiber";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ACERO, AZUL, CORTE, Ctx, Grupo, LIQUIDO, Lienzo, Marca, Material, Particulas, REALCE_MARCA, Rev, SIN_CORTE, TORTA, rect, type P2, type P3, type PropsModelo, type Vista } from "./base3d";
import type { Fase } from "./ciclos";

const ACERO_CESTA = { color: "#8791a0", metal: 0.65, rug: 0.4 };

// ── Secciones [radio, altura] ──
const PARED = rect(0.68, 0.7, 0.34, 1.25);
const FONDO = rect(0.285, 0.68, 0.34, 0.36);
const BRIDA = rect(0.7, 0.76, 1.22, 1.25);
const FALDON = rect(0.6, 0.62, 0.28, 0.34);
const TOLVA: P2[] = [[0.27, -0.16], [0.285, -0.16], [0.285, 0.3], [0.475, 0.5], [0.46, 0.5], [0.27, 0.31]];
const BRIDA_TOLVA = rect(0.285, 0.33, -0.16, -0.13);
const CHARCO: P2[] = [[0.345, 0.361], [0.679, 0.361], [0.679, 0.42], [0.402, 0.42]];
const CESTA_PARED = rect(0.5, 0.515, 0.55, 1.1);
const CESTA_LABIO = rect(0.39, 0.515, 1.1, 1.118);
const CESTA_ARO = rect(0.455, 0.515, 0.532, 0.55);
const CUBO: P2[] = [[0, 0.5], [0.085, 0.5], [0.085, 0.6], [0.05, 0.64], [0, 0.64]];
const TELA = rect(0.491, 0.499, 0.551, 1.099);
const TAPA: P2[] = [[0, 1.33], [0.5, 1.31], [0.76, 1.252], [0.76, 1.275], [0.5, 1.332], [0, 1.352]];
const BIDON_PARED = rect(0.232, 0.24, -0.6, -0.2);
const MOTOR: P2[] = [[0, 0.28], [0.17, 0.28], [0.17, 0.78], [0.15, 0.82], [0, 0.82]];
const GROSOR = 0.12;

/** Cuánto sube (y) o se aparta (x) cada grupo al separar las piezas. */
const SEPARADO: Record<"carcasa" | "cesta" | "tela" | "torta" | "tapa" | "rascador" | "tubo" | "motor", P3> = {
  carcasa: [0, 0, 0],
  cesta: [0, 1.0, 0],
  tela: [0, 1.66, 0],
  torta: [0, 2.32, 0],
  tapa: [0, 2.35, 0],
  rascador: [0.12, 3.15, 0],
  tubo: [0, 3.0, 0],
  motor: [-0.45, 0, 0],
};

/** Agujeros de la cesta: discos oscuros por fuera de la pared. */
function Agujeros() {
  const { corte } = useContext(Ctx);
  const ref = useRef<THREE.InstancedMesh>(null);
  const filas = 9;
  const col = 44;
  useEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    let n = 0;
    for (let f = 0; f < filas; f++) {
      for (let c = 0; c < col; c++) {
        const a = ((c + (f % 2) / 2) / col) * Math.PI * 2;
        o.position.set(Math.cos(a) * 0.517, 0.59 + f * 0.058, Math.sin(a) * 0.517);
        o.rotation.set(0, Math.PI / 2 - a, 0);
        o.updateMatrix();
        m.setMatrixAt(n++, o.matrix);
      }
    }
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, filas * col]} raycast={() => null}>
      <circleGeometry args={[0.013, 10]} />
      <meshBasicMaterial color="#1d232d" side={THREE.DoubleSide} clippingPlanes={corte ? CORTE : SIN_CORTE} clipIntersection />
    </instancedMesh>
  );
}

/** Gotas que salen de la cesta hacia la carcasa. */
const salpicar = (t: number, s: number, i: number): P3 => {
  const k = (t * 1.9 + s) % 1;
  // Junto a las dos caras del corte, que es donde se ven
  const lado = ((i * 0.77) % 1) * 0.16 + 0.015;
  const a = i % 2 ? -lado : Math.PI / 2 + lado;
  const r = 0.525 + k * 0.15;
  return [Math.cos(a) * r, 0.58 + ((i * 0.37) % 1) * 0.5 - k * k * 0.12, Math.sin(a) * r];
};
/** Chorro que cae del tubo y sale hacia la pared. */
const chorro = (t: number, s: number, i: number): P3 => {
  const k = (t * 1.5 + s) % 1;
  return [-0.07 + ((i % 5) - 2) * 0.006, 0.8 - k * k * 0.12, 0.33 + k * 0.14];
};
/** Torta que se despega y cae por la tolva al bidón. */
const caer = (t: number, s: number, i: number): P3 => {
  const k = (t * 0.75 + s) % 1;
  const y0 = 0.6 + ((i * 0.53) % 1) * 0.45;
  const y = y0 - k * (y0 + 0.4);
  const r = y > 0.5 ? 0.34 : y > 0.3 ? 0.2 + ((y - 0.3) / 0.2) * 0.14 : 0.2;
  const a = ((i * 0.29) % 1) * 1.3 - 0.35;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
};
/** Nitrógeno que llena la carcasa. */
const gas = (t: number, s: number, i: number): P3 => {
  const a = i * 2.399 + t * 0.25;
  const r = 0.08 + ((i * 0.71) % 1) * 0.36;
  return [Math.cos(a) * r, 1.22 - ((t * 0.14 + s) % 1) * 0.62, Math.sin(a) * r];
};

const GIRO: Partial<Record<Fase, number>> = { inertizar: 0, alimentar: 2, centrifugar: 11, lavar: 7, escurrir: 14, descargar: 1.2 };
const ESCURRE: Fase[] = ["alimentar", "centrifugar", "lavar", "escurrir"];

function Maquina({ sep, fase, animar }: { sep: number; fase: Fase | null; animar: boolean }) {
  const { corte, sel } = useContext(Ctx);
  // Grosor de la torta en 20 pasos: crece al alimentar y baja al descargar, donde queda una capa fina
  const destino = fase === null || ESCURRE.includes(fase) ? 20 : fase === "descargar" ? 2 : 0;
  const [nivel, setNivel] = useState(20);
  const acumulado = useRef(20);
  const giro = useRef<THREE.Group>(null);
  const hoja = useRef<THREE.Group>(null);
  const vel = useRef(0);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => invalidate(), [corte, sel, invalidate]);
  useEffect(() => {
    if (fase === "alimentar") acumulado.current = 0;
    else if (fase === "descargar") acumulado.current = 20;
    else acumulado.current = destino;
    if (!animar) acumulado.current = destino;
    setNivel(Math.round(acumulado.current));
    invalidate();
  }, [fase, destino, animar, invalidate]);

  useFrame((_, dt0) => {
    const dt = Math.min(dt0, 0.1);
    const meta = fase && animar ? (GIRO[fase] ?? 0) : 0;
    vel.current += (meta - vel.current) * Math.min(1, dt * 1.6);
    if (giro.current) giro.current.rotation.y += vel.current * dt;
    if (animar && (fase === "alimentar" || fase === "descargar") && acumulado.current !== destino) {
      const signo = Math.sign(destino - acumulado.current);
      acumulado.current += signo * dt * 2.6;
      if (signo * (destino - acumulado.current) < 0) acumulado.current = destino;
      const v = Math.round(acumulado.current);
      if (v !== nivel) setNivel(v);
    }
    if (hoja.current) {
      // La rasqueta espera cerca del centro y, al descargar, sigue la cara de la torta
      const x = fase === "descargar" ? 0.49 - (nivel / 20) * GROSOR - 0.115 : 0.16;
      hoja.current.position.x += (x - hoja.current.position.x) * (animar ? Math.min(1, dt * 4) : 1);
    }
  });

  const g = (nivel / 20) * GROSOR;
  const torta = useMemo(() => rect(0.49 - g, 0.49, 0.552, 1.098), [g]);
  const mojado = useMemo(() => rect(0.465 - g, 0.4895 - g, 0.56, 1.09), [g]);
  const enBidon = useMemo(() => rect(0, 0.23, -0.595, -0.595 + 0.03 + (1 - nivel / 20) * 0.3), [nivel]);
  const tubo = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.07, 1.72, 0.2),
          new THREE.Vector3(-0.07, 1.4, 0.2),
          new THREE.Vector3(-0.07, 0.95, 0.2),
          new THREE.Vector3(-0.07, 0.85, 0.23),
          new THREE.Vector3(-0.07, 0.81, 0.32),
        ]),
        40,
        0.032,
        16,
      ),
    [],
  );
  const bancada = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.32, -0.62).lineTo(0.78, -0.62).lineTo(0.78, 0.62).lineTo(-1.32, 0.62).closePath();
    const h = new THREE.Path();
    h.absarc(0, 0, 0.36, 0, Math.PI * 2, true);
    s.holes.push(h);
    return new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false, curveSegments: 40 });
  }, []);


  // Con la máquina entera y cerrada, lo de dentro no se ve: sus números tampoco
  const dentro = !corte && sep < 0.3;
  const moviendo = animar && fase !== null && sep === 0;
  const m = { sep, suave: animar };
  return (
    <group>
      {/* Suelo, patas con amortiguadores y bancada */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.2, -0.605, 0]} raycast={() => null}>
        <circleGeometry args={[1.7, 64]} />
        <meshStandardMaterial color="#8c97a8" transparent opacity={0.22} roughness={1} />
      </mesh>
      {[[-1.2, -0.5], [-1.2, 0.5], [0.66, -0.5], [0.66, 0.5]].map(([x, z]) => (
        <group key={`${x},${z}`} position={[x, 0, z]} userData={{ entero: true }}>
          <mesh position={[0, -0.24, 0]}>
            <cylinderGeometry args={[0.05, 0.06, 0.72, 20]} />
            <Material {...ACERO} entero />
          </mesh>
          {[0.13, 0.155, 0.18, 0.205].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.055, 0.012, 8, 24]} />
              <Material color="#2a2f38" rug={0.7} entero />
            </mesh>
          ))}
        </group>
      ))}
      <mesh geometry={bancada} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.28, 0]} userData={{ entero: true }}>
        <Material {...AZUL} entero />
      </mesh>

      <Grupo d={SEPARADO.carcasa} {...m}>
        {[PARED, FONDO, BRIDA, FALDON].map((p, i) => (
          <Rev key={i} perfil={p} {...ACERO} />
        ))}
        {(fase === null || ESCURRE.includes(fase)) && <Rev perfil={CHARCO} color={LIQUIDO} rug={0.15} />}
        {/* Salida del líquido */}
        <group userData={{ pieza: 5, entero: true }} rotation={[0, -1.95, 0]}>
          <mesh position={[0.8, 0.41, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.045, 0.24, 24]} />
            <Material {...ACERO} pieza={5} entero />
          </mesh>
          <mesh position={[0.92, 0.28, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.34, 24]} />
            <Material {...ACERO} pieza={5} entero />
          </mesh>
          <mesh position={[0.92, 0.12, 0]}>
            <cylinderGeometry args={[0.075, 0.075, 0.025, 24]} />
            <Material {...ACERO} pieza={5} entero />
          </mesh>
          <Marca i={5} p={[0.95, 0.42, 0]} />
        </group>
        {/* Descarga del sólido y bidón */}
        <group userData={{ pieza: 7 }}>
          <Rev perfil={TOLVA} {...ACERO} pieza={7} />
          <Rev perfil={BRIDA_TOLVA} {...ACERO} pieza={7} />
          <Marca i={7} p={[0.3, -0.05, 0.12]} />
        </group>
        <Rev perfil={BIDON_PARED} color="#4a6fb5" rug={0.5} />
        {fase === "descargar" && <Rev perfil={enBidon} color={TORTA} rug={0.95} />}
      </Grupo>

      <Grupo d={SEPARADO.cesta} {...m}>
        <group ref={giro} userData={{ pieza: 2 }}>
          {[-Math.PI / 4, Math.PI / 4].map((a) => (
            <mesh key={a} position={[0, 0.541, 0]} rotation={[0, a, 0]} userData={{ entero: true }}>
              <boxGeometry args={[0.96, 0.03, 0.05]} />
              <Material {...ACERO_CESTA} pieza={2} entero />
            </mesh>
          ))}
          <Agujeros />
          {/* Marca en el labio, para que se note que gira */}
          <mesh position={[-0.45, 1.122, 0]} userData={{ entero: true }}>
            <boxGeometry args={[0.1, 0.008, 0.05]} />
            <Material color={REALCE_MARCA} />
          </mesh>
        </group>
        <group userData={{ pieza: 2 }}>
          {[CESTA_PARED, CESTA_LABIO, CESTA_ARO].map((p, i) => (
            <Rev key={i} perfil={p} {...ACERO_CESTA} pieza={2} />
          ))}
          <Rev perfil={CUBO} {...ACERO_CESTA} pieza={2} seg={32} />
          <mesh position={[0, 0.3, 0]} userData={{ entero: true }}>
            <cylinderGeometry args={[0.045, 0.045, 0.42, 24]} />
            <Material {...ACERO_CESTA} pieza={2} entero />
          </mesh>
          <Marca i={2} p={[0, 1.14, 0.5]} oculta={dentro} />
        </group>
      </Grupo>

      <Grupo d={SEPARADO.tela} {...m}>
        <group userData={{ pieza: 2 }}>
          <Rev perfil={TELA} color="#3f63d6" rug={0.9} pieza={2} />
        </group>
      </Grupo>

      <Grupo d={SEPARADO.torta} {...m}>
        {nivel > 0 && (
          <group userData={{ pieza: 3 }}>
            <Rev perfil={torta} color={TORTA} rug={0.95} pieza={3} />
          </group>
        )}
        {(fase === "alimentar" || fase === "lavar") && <Rev perfil={mojado} color={LIQUIDO} rug={0.1} opacidad={0.55} />}
        <Marca i={3} p={[0.44, 0.92, 0.02]} oculta={dentro || nivel === 0} />
      </Grupo>

      <Grupo d={SEPARADO.tapa} {...m}>
        <group userData={{ pieza: 1 }}>
          <Rev perfil={TAPA} {...ACERO} pieza={1} />
          {/* Mirilla y pernos (los del cuarto quitado no se dibujan) */}
          <mesh position={[-0.33, 1.345, -0.2]} userData={{ entero: true }}>
            <cylinderGeometry args={[0.1, 0.1, 0.05, 32]} />
            <Material {...AZUL} pieza={1} entero />
          </mesh>
          <mesh position={[-0.33, 1.372, -0.2]}>
            <cylinderGeometry args={[0.07, 0.07, 0.01, 32]} />
            <Material color="#bcd2e6" rug={0.05} />
          </mesh>
          {Array.from({ length: 16 }, (_, i) => ((i + 0.5) / 16) * Math.PI * 2)
            .filter((a) => !corte || !(Math.cos(a) > 0 && Math.sin(a) > 0))
            .map((a) => (
              <mesh key={a} position={[Math.cos(a) * 0.73, 1.275, Math.sin(a) * 0.73]} userData={{ entero: true }}>
                <cylinderGeometry args={[0.02, 0.02, 0.05, 6]} />
                <Material color="#5d6673" metal={0.5} rug={0.5} entero />
              </mesh>
            ))}
          {/* Enclavamiento de la tapa */}
          <mesh position={[-0.34, 1.29, 0.73]} rotation={[0, 0.43, 0]} userData={{ entero: true }}>
            <boxGeometry args={[0.16, 0.13, 0.09]} />
            <Material {...AZUL} pieza={1} entero />
          </mesh>
          <Marca i={1} p={[-0.34, 1.42, 0.7]} />
        </group>
      </Grupo>

      <Grupo d={SEPARADO.tubo} {...m}>
        <group userData={{ pieza: 0, entero: true }}>
          <mesh geometry={tubo}>
            <Material {...ACERO} pieza={0} entero />
          </mesh>
          <mesh position={[-0.07, 1.72, 0.2]}>
            <cylinderGeometry args={[0.065, 0.065, 0.03, 24]} />
            <Material {...ACERO} pieza={0} entero />
          </mesh>
          <Marca i={0} p={[-0.07, 1.6, 0.24]} />
        </group>
      </Grupo>

      <Grupo d={SEPARADO.rascador} {...m}>
        <group ref={hoja} position={[0.16, 0, -0.045]} userData={{ pieza: 4, entero: true }}>
          <mesh position={[0, 1.15, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 1.1, 16]} />
            <Material {...ACERO} pieza={4} entero />
          </mesh>
          <mesh position={[0.055, 0.83, 0]}>
            <boxGeometry args={[0.11, 0.48, 0.03]} />
            <Material color="#5d6673" metal={0.5} rug={0.45} pieza={4} entero />
          </mesh>
          <mesh position={[0, 1.6, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.24, 24]} />
            <Material {...AZUL} pieza={4} entero />
          </mesh>
          <Marca i={4} p={[0.02, dentro ? 1.6 : 0.72, 0.03]} />
        </group>
      </Grupo>

      <Grupo d={SEPARADO.motor} {...m}>
        <group position={[-1.02, 0, 0]} userData={{ pieza: 6, entero: true }}>
          <MotorSuelto sel={sel === 6} />
          <Marca i={6} p={[0, 0.9, 0.1]} />
        </group>
      </Grupo>
      {/* Cubrecorreas: va del motor al eje de la cesta, por debajo de la bancada */}
      <mesh position={[-0.52, 0.14, 0]} userData={{ pieza: 6, entero: true }}>
        <boxGeometry args={[1.2, 0.1, 0.24]} />
        <Material color="#39414e" rug={0.6} pieza={6} entero />
      </mesh>

      {moviendo && ESCURRE.includes(fase) && <Particulas n={fase === "escurrir" ? 60 : 170} color={LIQUIDO} tam={0.0085} paso={salpicar} />}
      {moviendo && (fase === "alimentar" || fase === "lavar") && (
        <Particulas n={70} color={fase === "alimentar" ? "#cfd9ea" : LIQUIDO} tam={0.013} paso={chorro} />
      )}
      {moviendo && fase === "descargar" && nivel > 2 && <Particulas n={90} color={TORTA} tam={0.017} paso={caer} />}
      {moviendo && fase === "inertizar" && <Particulas n={110} color="#8a7cc8" tam={0.009} paso={gas} />}
    </group>
  );
}

/** El motor es de revolución, pero no está en el eje de la máquina: no se corta. */
function MotorSuelto({ sel }: { sel: boolean }) {
  return (
    <Ctx.Provider value={{ corte: false, sel: sel ? 6 : null }}>
      <Rev perfil={MOTOR} {...AZUL} pieza={6} seg={40} />
      {Array.from({ length: 20 }, (_, i) => (i / 20) * Math.PI * 2).map((a) => (
        <mesh key={a} position={[Math.cos(a) * 0.178, 0.54, Math.sin(a) * 0.178]} rotation={[0, -a, 0]}>
          <boxGeometry args={[0.03, 0.4, 0.008]} />
          <Material {...AZUL} pieza={6} />
        </mesh>
      ))}
    </Ctx.Provider>
  );
}

const VISTA: Vista = { x: [-0.16, -0.16], y: [0.5, 2.25], d: [5.4, 11.4] };

export default function Centrifuga3D(p: PropsModelo) {
  return (
    <Lienzo {...p} titulo="centrífuga vertical de cesta" piezas={8} vista={VISTA}>
      <Maquina sep={p.sep} fase={p.fase} animar={p.animar} />
    </Lienzo>
  );
}
