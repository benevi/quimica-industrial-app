"use client";

// Equipos de vidrio: las esferas de adición HV-511 y HV-512 (graduadas), el condensador de serpentín E-521, los tramos
// de vidrio SG-522 y SG-523 con sus gotas, el goteo bajo las esferas y el receptor D-524.

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { flujos, niveles, type State } from "@/sim/vidrio";
import { ACERO, ACERO_OSCURO, VIDRIO, VIDRIO_BORDE } from "./comun";
import { EQ, GOTEO, Y_ENTREPLANTA, type V3 } from "./disposicion";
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

function Condensador({ agua, vapores, animar, pulsar }: { agua: boolean; vapores: number; animar: boolean; pulsar: Pulsar }) {
  const c = EQ.e521;
  const serpentin = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const vueltas = 11;
    for (let i = 0; i <= vueltas * 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      pts.push(new THREE.Vector3(0.19 * Math.cos(a), -0.8 + (1.6 * i) / (vueltas * 24), 0.19 * Math.sin(a)));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), vueltas * 24, 0.022, 6, false);
  }, []);
  const matSerp = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.2, transparent: true }), []);
  matSerp.color.set(agua ? "#2f7de1" : "#b8c7d8");
  matSerp.opacity = agua ? 0.95 : 0.55;
  matSerp.emissive.set(agua ? "#1c4fa8" : "#000000");
  matSerp.emissiveIntensity = agua ? 0.45 : 0;
  const matNiebla = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, depthWrite: false, roughness: 1 }), []);
  matNiebla.opacity = Math.min(0.45, vapores * 0.002);
  return (
    <group position={c} {...pulsar("E-521")}>
      <mesh material={VIDRIO}>
        <cylinderGeometry args={[0.3, 0.3, 1.8, 28, 1, true]} />
      </mesh>
      <mesh material={VIDRIO_BORDE} scale={[1.03, 1, 1.03]}>
        <cylinderGeometry args={[0.3, 0.3, 1.8, 28, 1, true]} />
      </mesh>
      {[0.9, -0.9].map((y) => (
        <mesh key={y} material={ACERO} position={[0, y, 0]}>
          <cylinderGeometry args={[0.34, 0.34, 0.06, 28]} />
        </mesh>
      ))}
      <mesh geometry={serpentin} material={matSerp} />
      {vapores > 1 && (
        <mesh material={matNiebla} position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.27, 0.27, 1.2, 20]} />
        </mesh>
      )}
      {vapores > 1 && <TuboVidrio top={[0, 0.85, 0]} bot={[0, -0.85, 0]} aspecto={vapores > 300 ? "chorro" : "gotas"} animar={animar} r={0.001} />}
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
