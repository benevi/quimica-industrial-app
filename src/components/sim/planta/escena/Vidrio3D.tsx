"use client";

// Equipos de vidrio: las esferas de adición HV-511 y HV-512 (graduadas), el condensador horizontal de haz tubular E-521, los tramos
// de vidrio SG-522 y SG-523 con sus gotas, el goteo bajo las esferas y el receptor D-524.

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { flujos, niveles, type State } from "@/sim/vidrio";
import { ACERO, ACERO_OSCURO, VIDRIO, VIDRIO_BORDE } from "./comun";
import { E521, EQ, GOTEO, Y_ENTREPLANTA, type V3 } from "./disposicion";
import type { Pulsar } from "./tipos";

/** Altura del líquido en una esfera de radio r con una fracción de volumen f. */
function alturaEsfera(f: number, r: number) {
  const V = f * (4 / 3) * Math.PI * r ** 3;
  let lo = 0;
  let hi = 2 * r;
  for (let i = 0; i < 30; i++) {
    const h = (lo + hi) / 2;
    if ((Math.PI * h * h * (3 * r - h)) / 3 < V) lo = h;
    else hi = h;
  }
  return (lo + hi) / 2;
}

const FONDO_TUBO = new THREE.MeshStandardMaterial({ color: "#9fb4cc", transparent: true, opacity: 0.35, side: THREE.BackSide, depthWrite: false });

/** Dónde van los números de la graduación (coordenadas de la escena), para las etiquetas HTML de encima. */
export function marcasVidrio(): { equipo: string; p: V3; texto: string }[] {
  const out: { equipo: string; p: V3; texto: string }[] = [];
  const ri = EQ.rEsfera * 0.965;
  for (const [equipo, c] of [["HV-511", EQ.hv511], ["HV-512", EQ.hv512]] as const) {
    for (const L of [50, 100, 150, 200]) {
      const hh = alturaEsfera(L / 200, ri);
      const rr = Math.sqrt(Math.max(0.0004, ri * ri - (hh - ri) ** 2));
      out.push({ equipo, p: [c[0] + rr * 0.72, c[1] + hh - ri, c[2] + rr * 0.72], texto: `${L} L` });
    }
  }
  const b = EQ.d524;
  for (const L of [250, 500, 750, 1000]) out.push({ equipo: "D-524", p: [b[0] + EQ.rD524 * 0.74, b[1] + (L / 1000) * EQ.hD524, b[2] + EQ.rD524 * 0.74], texto: `${L} L` });
  return out;
}

function Esfera({ id, c, litros, color, pulsar }: { id: string; c: V3; litros: number; color: string; pulsar: Pulsar }) {
  const r = EQ.rEsfera;
  const ri = r * 0.965;
  const f = Math.min(1, litros / 200);
  const h = Math.round(alturaEsfera(f, ri) * 200) / 200;
  const liq = useMemo(() => {
    if (h < 0.004) return null;
    const t0 = Math.acos(Math.max(-1, Math.min(1, (h - ri) / ri)));
    const casquete = new THREE.SphereGeometry(ri, 32, 20, 0, Math.PI * 2, t0, Math.PI - t0);
    const rs = Math.sqrt(Math.max(0, ri * ri - (h - ri) ** 2));
    const tapa = new THREE.CircleGeometry(rs, 32);
    return { casquete, tapa, rs };
  }, [h, ri]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.78, roughness: 0.2, depthWrite: false }), [color]);
  const marcas = useMemo(
    () =>
      [50, 100, 150, 200].map((L) => {
        const hh = alturaEsfera(L / 200, ri);
        return { L, y: hh - ri, rr: Math.sqrt(Math.max(0.0004, ri * ri - (hh - ri) ** 2)) };
      }),
    [ri],
  );
  return (
    <group position={c}>
      <group {...pulsar(id)}>
        <mesh material={VIDRIO}>
          <sphereGeometry args={[r, 40, 28]} />
        </mesh>
        <mesh material={VIDRIO_BORDE} scale={1.012}>
          <sphereGeometry args={[r, 32, 20]} />
        </mesh>
        {liq && (
          <group>
            <mesh geometry={liq.casquete} material={mat} renderOrder={2} />
            <mesh geometry={liq.tapa} material={mat} position={[0, h - ri, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2} />
          </group>
        )}
        {/* Cuello de arriba y salida de abajo */}
        <mesh material={VIDRIO} position={[0, r + 0.05, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.14, 16, 1, true]} />
        </mesh>
        <mesh material={ACERO} position={[0, r + 0.12, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.03, 20]} />
        </mesh>
        <mesh material={VIDRIO} position={[0, -r - 0.04, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.1, 12, 1, true]} />
        </mesh>
      </group>
      {/* Graduación (media vuelta por delante) */}
      {marcas.map((m) => (
        <group key={m.L} position={[0, m.y, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[m.rr + 0.004, 0.004, 4, 40, Math.PI]} />
            <meshBasicMaterial color="#3d4a5f" />
          </mesh>
        </group>
      ))}
      {/* Soporte: anillo y patas hasta la entreplanta */}
      <mesh material={ACERO_OSCURO} position={[0, -r * 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[r * 0.84, 0.02, 6, 32]} />
      </mesh>
      {[0, 1, 2, 3].map((k) => {
        const a = (k * Math.PI) / 2 + Math.PI / 4;
        const largo = c[1] - r * 0.55 - Y_ENTREPLANTA;
        return (
          <mesh key={k} material={ACERO_OSCURO} position={[0.62 * Math.cos(a), -r * 0.55 - largo / 2, 0.62 * Math.sin(a)]}>
            <boxGeometry args={[0.05, largo, 0.05]} />
          </mesh>
        );
      })}
      {[0, 1, 2, 3].map((k) => {
        const a = (k * Math.PI) / 2 + Math.PI / 4;
        return (
          <mesh key={`b${k}`} material={ACERO_OSCURO} position={[0.5 * Math.cos(a), -r * 0.55, 0.5 * Math.sin(a)]} rotation={[0, -a, 0]}>
            <boxGeometry args={[0.28, 0.03, 0.03]} />
          </mesh>
        );
      })}
    </group>
  );
}

type Aspecto = "nada" | "gotas" | "chorro" | "empañado";

/** Tramo de vidrio vertical con las gotas o el chorro que lo atraviesan. */
export function TuboVidrio({ top, bot, aspecto, animar, color = "#1f6fd6", id, pulsar, r = 0.055 }: { top: V3; bot: V3; aspecto: Aspecto; animar: boolean; color?: string; id?: string; pulsar?: Pulsar; r?: number }) {
  const largo = top[1] - bot[1];
  const centro: V3 = [top[0], (top[1] + bot[1]) / 2, top[2]];
  const gotas = useRef<(THREE.Mesh | null)[]>([]);
  const fase = useRef(0);
  const n = 7;
  const visibles = aspecto === "gotas" ? 3 : aspecto === "chorro" ? 7 : 0;
  const vel = aspecto === "chorro" ? 1.6 : 0.55;
  const matGota = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.1, emissive: color, emissiveIntensity: 0.35 }), [color]);
  const matEmp = useMemo(() => new THREE.MeshStandardMaterial({ color: "#eef2f6", transparent: true, opacity: 0.9, roughness: 0.9 }), []);
  useFrame((_, dt) => {
    if (animar) fase.current = (fase.current + dt * vel) % 1;
    for (let i = 0; i < n; i++) {
      const g = gotas.current[i];
      if (!g) continue;
      g.visible = i < visibles;
      if (!g.visible) continue;
      const k = ((fase.current + i / visibles) % 1 + 1) % 1;
      g.position.y = largo / 2 - k * largo;
    }
  });
  const props = id && pulsar ? pulsar(id) : {};
  return (
    <group position={centro} {...props}>
      <mesh material={aspecto === "empañado" ? matEmp : VIDRIO}>
        <cylinderGeometry args={[r, r, largo, 16, 1, true]} />
      </mesh>
      <mesh material={FONDO_TUBO}>
        <cylinderGeometry args={[r * 0.97, r * 0.97, largo, 16, 1, true]} />
      </mesh>
      <mesh material={VIDRIO_BORDE} scale={[1.04, 1, 1.04]}>
        <cylinderGeometry args={[r, r, largo, 16, 1, true]} />
      </mesh>
      {[1, -1].map((sg) => (
        <mesh key={sg} material={ACERO} position={[0, (sg * largo) / 2, 0]}>
          <cylinderGeometry args={[r + 0.025, r + 0.025, 0.035, 16]} />
        </mesh>
      ))}
      {aspecto === "chorro" && (
        <mesh material={matGota}>
          <cylinderGeometry args={[0.016, 0.016, largo, 8]} />
        </mesh>
      )}
      {aspecto !== "empañado" &&
        Array.from({ length: n }, (_, i) => (
          <mesh key={i} ref={(m) => void (gotas.current[i] = m)} material={matGota} visible={false} scale={[1, 1.5, 1]}>
            <sphereGeometry args={[0.026, 10, 8]} />
          </mesh>
        ))}
    </group>
  );
}

/** Posiciones (y, z) de los tubos del haz: malla triangular dentro de la carcasa. */
function haz(rMax: number, paso: number): [number, number][] {
  const out: [number, number][] = [];
  for (let i = -8; i <= 8; i++) {
    for (let j = -8; j <= 8; j++) {
      const y = i * paso * 0.866;
      const z = j * paso + (i % 2 ? paso / 2 : 0);
      if (Math.hypot(y, z) <= rMax) out.push([y, z]);
    }
  }
  return out;
}

const PTFE = new THREE.MeshStandardMaterial({ color: "#eef0f2", roughness: 0.7, transparent: true, opacity: 0.55, depthWrite: false });
const CABEZAL = new THREE.MeshStandardMaterial({ color: "#c9d2dc", metalness: 0.35, roughness: 0.4 });

/** Gotas de condensado que caen del haz al fondo de la carcasa (coordenadas locales del condensador). */
function GotasCondensado({ n, animar }: { n: number; animar: boolean }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const fase = useRef(0);
  const total = 9;
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1f6fd6", roughness: 0.1, emissive: "#1f6fd6", emissiveIntensity: 0.35 }), []);
  useFrame((_, dt) => {
    if (animar) fase.current = (fase.current + dt * 0.7) % 1;
    for (let i = 0; i < total; i++) {
      const g = refs.current[i];
      if (!g) continue;
      g.visible = i < n;
      if (!g.visible) continue;
      const k = (fase.current + (i * 0.37) % 1) % 1;
      g.position.y = 0.2 - k * 0.44;
    }
  });
  return (
    <group>
      {Array.from({ length: total }, (_, i) => (
        <mesh key={i} ref={(m) => void (refs.current[i] = m)} material={mat} visible={false} position={[-1.2 + (i * 2.5) / total, 0, ((i * 7) % 5) * 0.06 - 0.12]} scale={[1, 1.5, 1]}>
          <sphereGeometry args={[0.024, 8, 6]} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Condensador E-521: intercambiador de haz tubular horizontal, con carcasa de vidrio (los vapores de IPA condensan por
 * fuera de los tubos, donde se ve) y el agua de torre por dentro de los tubos, que entra y sale por los cabezales.
 * Inclinado hacia la salida de condensado y apoyado en su bastidor sobre la entreplanta.
 */
function Condensador({ agua, vapores, animar, pulsar }: { agua: boolean; vapores: number; animar: boolean; pulsar: Pulsar }) {
  const c = EQ.e521;
  const { largo, r, incl } = E521;
  const L2 = largo / 2;
  const tubos = useMemo(() => haz(r * 0.74, 0.062), [r]);
  const tuboRef = useRef<THREE.InstancedMesh>(null);
  const matTubo = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.25, transparent: true }), []);
  matTubo.color.set(agua ? "#2f7de1" : "#b8c7d8");
  matTubo.opacity = agua ? 0.92 : 0.6;
  matTubo.emissive.set(agua ? "#1c4fa8" : "#000000");
  matTubo.emissiveIntensity = agua ? 0.4 : 0;
  const matNiebla = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, depthWrite: false, roughness: 1 }), []);
  matNiebla.opacity = Math.min(0.4, vapores * 0.002);
  const gotas = vapores > 1 ? (vapores > 300 ? 9 : 4) : 0;
  useEffect(() => {
    const m = tuboRef.current;
    if (!m) return;
    const o = new THREE.Object3D();
    tubos.forEach(([y, z], i) => {
      o.position.set(0, y, z);
      o.rotation.set(0, 0, Math.PI / 2);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, [tubos]);
  const eje = [0, 0, Math.PI / 2] as const;
  // Bastidor: dos pórticos (en x = 1,35 y 2,65) con columnas desde la entreplanta y una cuna bajo la carcasa
  const xs = [1.35, 2.65];
  const yViga = 6.72;
  return (
    <group>
      <group position={c} rotation={[0, 0, -incl]} {...pulsar("E-521")}>
        {/* Carcasa de vidrio */}
        <mesh material={VIDRIO} rotation={[...eje]}>
          <cylinderGeometry args={[r, r, largo, 36, 1, true]} />
        </mesh>
        <mesh material={VIDRIO_BORDE} rotation={[...eje]} scale={[1.03, 1, 1.03]}>
          <cylinderGeometry args={[r, r, largo, 36, 1, true]} />
        </mesh>
        {/* Haz de tubos (con agua de torre, azul) */}
        <instancedMesh ref={tuboRef} args={[undefined, undefined, tubos.length]} material={matTubo}>
          <cylinderGeometry args={[0.013, 0.013, largo, 6]} />
        </instancedMesh>
        {/* Placas tubulares, bridas y deflectores */}
        {[-L2, L2].map((x) => (
          <group key={x}>
            <mesh material={ACERO} position={[x, 0, 0]} rotation={[...eje]}>
              <cylinderGeometry args={[r + 0.06, r + 0.06, 0.07, 36]} />
            </mesh>
          </group>
        ))}
        {[-0.75, 0, 0.75].map((x, i) => (
          <mesh key={x} material={PTFE} position={[x, i % 2 ? -0.03 : 0.03, 0]} rotation={[0, Math.PI / 2, 0]}>
            <circleGeometry args={[r * 0.9, 28, i % 2 ? 0 : Math.PI, Math.PI]} />
          </mesh>
        ))}
        {/* Cabezales del agua (abombados) */}
        {[-1, 1].map((sg) => (
          <mesh key={sg} material={CABEZAL} position={[sg * (L2 + 0.035), 0, 0]} rotation={[0, 0, (-sg * Math.PI) / 2]} scale={[1, 0.65, 1]}>
            <sphereGeometry args={[r + 0.04, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
        ))}
        {/* Bocas: entrada de vapores (arriba, extremo alto), venteo (arriba, extremo bajo), salida de condensado (abajo) */}
        <mesh material={VIDRIO} position={[E521.xVapor, r + 0.05, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.12, 18, 1, true]} />
        </mesh>
        <mesh material={ACERO} position={[E521.xVapor, r + 0.1, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.03, 18]} />
        </mesh>
        <mesh material={VIDRIO} position={[E521.xVenteo, r + 0.03, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.08, 12, 1, true]} />
        </mesh>
        <mesh material={VIDRIO} position={[E521.xSalida, -r - 0.04, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.1, 12, 1, true]} />
        </mesh>
        {[-1, 1].map((sg) => (
          <mesh key={`a${sg}`} material={ACERO} position={[sg * (E521.xCabezal + 0.03), sg * -0.1, 0]} rotation={[...eje]}>
            <cylinderGeometry args={[0.045, 0.045, 0.1, 12]} />
          </mesh>
        ))}
        {/* Vapores que condensan y gotas que caen al fondo */}
        {vapores > 1 && (
          <mesh material={matNiebla} rotation={[...eje]} position={[-0.25, 0.05, 0]}>
            <cylinderGeometry args={[r * 0.92, r * 0.92, largo * 0.8, 24]} />
          </mesh>
        )}
        <GotasCondensado n={gotas} animar={animar} />
      </group>
      {/* Cunas y bastidor */}
      <group {...pulsar("E-521")}>
        {xs.map((x) => {
          const yFondo = c[1] - (x - c[0]) * Math.tan(incl) - r;
          const h = yFondo - yViga;
          return (
            <group key={x}>
              <mesh material={ACERO_OSCURO} position={[x, yViga + h / 2, c[2]]}>
                <boxGeometry args={[0.12, h, r * 1.5]} />
              </mesh>
              <mesh material={ACERO_OSCURO} position={[x, yViga, c[2]]}>
                <boxGeometry args={[0.1, 0.1, 0.8]} />
              </mesh>
              {[-0.38, 0.38].map((dz) => (
                <mesh key={dz} material={ACERO_OSCURO} position={[x, (yViga + Y_ENTREPLANTA) / 2, c[2] + dz]}>
                  <boxGeometry args={[0.08, yViga - Y_ENTREPLANTA, 0.08]} />
                </mesh>
              ))}
            </group>
          );
        })}
        {[-0.38, 0.38].map((dz) => (
          <mesh key={dz} material={ACERO_OSCURO} position={[(xs[0] + xs[1]) / 2, yViga, c[2] + dz]}>
            <boxGeometry args={[xs[1] - xs[0] + 0.08, 0.08, 0.08]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Receptor({ litros, pulsar }: { litros: number; pulsar: Pulsar }) {
  const b = EQ.d524;
  const r = EQ.rD524;
  const hh = EQ.hD524;
  const h = Math.max(0, Math.min(hh, (litros / 1000) * hh));
  const hq = Math.round(h * 200) / 200;
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8fcff5", transparent: true, opacity: 0.75, roughness: 0.2, depthWrite: false }), []);
  return (
    <group position={b}>
      <group {...pulsar("D-524")}>
        <mesh material={VIDRIO} position={[0, hh / 2, 0]}>
          <cylinderGeometry args={[r, r, hh, 32, 1, true]} />
        </mesh>
        <mesh material={VIDRIO_BORDE} position={[0, hh / 2, 0]} scale={[1.02, 1, 1.02]}>
          <cylinderGeometry args={[r, r, hh, 32, 1, true]} />
        </mesh>
        {[0, hh].map((y) => (
          <mesh key={y} material={ACERO} position={[0, y, 0]}>
            <cylinderGeometry args={[r + 0.04, r + 0.04, 0.05, 32]} />
          </mesh>
        ))}
        {hq > 0.003 && (
          <mesh material={mat} position={[0, hq / 2 + 0.02, 0]} renderOrder={2}>
            <cylinderGeometry args={[r * 0.97, r * 0.97, hq, 32]} />
          </mesh>
        )}
      </group>
      {[250, 500, 750, 1000].map((L) => (
        <group key={L} position={[0, (L / 1000) * hh, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r + 0.005, 0.005, 4, 40, Math.PI]} />
            <meshBasicMaterial color="#3d4a5f" />
          </mesh>
        </group>
      ))}
      {[0, 1, 2].map((k) => {
        const a = (k * 2 * Math.PI) / 3;
        return (
          <mesh key={k} material={ACERO_OSCURO} position={[(r + 0.02) * Math.cos(a), -0.08, (r + 0.02) * Math.sin(a)]}>
            <boxGeometry args={[0.05, 0.2, 0.05]} />
          </mesh>
        );
      })}
    </group>
  );
}

export function Vidrio3D({ s, animar, pulsar }: { s: State; animar: boolean; pulsar: Pulsar }) {
  const nv = niveles(s);
  const fl = flujos(s);
  return (
    <group>
      <Esfera id="HV-511" c={EQ.hv511} litros={nv["HV-511"].litros} color="#b4a2ee" pulsar={pulsar} />
      <Esfera id="HV-512" c={EQ.hv512} litros={nv["HV-512"].litros} color="#5aa0f0" pulsar={pulsar} />
      <TuboVidrio top={GOTEO["HV-511"].top} bot={GOTEO["HV-511"].bot} aspecto={fl["HV511-R501"].aspecto ?? "nada"} animar={animar} color="#9b86ec" id="HV-511" pulsar={pulsar} />
      <TuboVidrio top={GOTEO["HV-512"].top} bot={GOTEO["HV-512"].bot} aspecto={fl["HV512-R501"].aspecto ?? "nada"} animar={animar} color="#3f8ff0" id="HV-512" pulsar={pulsar} />
      <Condensador agua={fl["AGUA-E521"].activo} vapores={fl["R501-E521"].caudal} animar={animar} pulsar={pulsar} />
      <TuboVidrio top={EQ.sg522} bot={[EQ.sg522[0], EQ.sg522[1] - 0.5, EQ.sg522[2]]} aspecto={fl["SG522-R501"].aspecto ?? "nada"} animar={animar} id="SG-522" pulsar={pulsar} r={0.075} />
      <TuboVidrio top={EQ.sg523} bot={[EQ.sg523[0], EQ.sg523[1] - 0.75, EQ.sg523[2]]} aspecto={fl["SG523-D524"].aspecto ?? "nada"} animar={animar} id="SG-523" pulsar={pulsar} r={0.075} />
      <Receptor litros={nv["D-524"].litros} pulsar={pulsar} />
    </group>
  );
}
