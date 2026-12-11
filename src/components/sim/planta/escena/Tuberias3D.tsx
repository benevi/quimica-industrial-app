"use client";

// Tuberías: cada tramo recto es un cilindro. En reposo se ven de acero con un tinte del servicio que llevan; cuando el
// motor dice que por esa línea pasa algo (`flujos`), se encienden con el color del fluido y unas rayas que corren en el
// sentido del flujo.

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Flujo, LineaId } from "@/sim/vidrio";
import { COLOR } from "./comun";
import { TUBOS, type Servicio, type Tubo, type V3 } from "./disposicion";
import type { Pulsar } from "./tipos";

let _rayasV: THREE.CanvasTexture | null = null;
function rayasV(): THREE.CanvasTexture {
  if (_rayasV) return _rayasV;
  const c = document.createElement("canvas");
  c.width = 8;
  c.height = 64;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 8, 64);
    g.fillStyle = "#7d8594";
    g.fillRect(0, 0, 8, 20);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  _rayasV = t;
  return t;
}

const ACERO_BASE = new THREE.Color("#848e9b");
const matReposo = new Map<Servicio, THREE.MeshStandardMaterial>();
function reposo(tipo: Servicio) {
  let m = matReposo.get(tipo);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: ACERO_BASE.clone().lerp(new THREE.Color(COLOR[tipo]), 0.32), metalness: 0.4, roughness: 0.55 });
    matReposo.set(tipo, m);
  }
  return m;
}

type Seg = { p: V3; q: THREE.Quaternion; len: number };

function segmentos(pts: V3[]): Seg[] {
  const out: Seg[] = [];
  const Y = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = new THREE.Vector3(...pts[i]);
    const b = new THREE.Vector3(...pts[i + 1]);
    const d = b.clone().sub(a);
    const len = d.length();
    if (len < 1e-4) continue;
    const q = new THREE.Quaternion().setFromUnitVectors(Y, d.normalize());
    const m = a.clone().add(b).multiplyScalar(0.5);
    out.push({ p: [m.x, m.y, m.z], q, len });
  }
  return out;
}

function Tuberia({ t, activo, animar, pulsar }: { t: Tubo; activo: boolean; animar: boolean; pulsar: Pulsar }) {
  const r = t.r ?? 0.04;
  const segs = useMemo(() => segmentos(t.pts), [t.pts]);
  const codos = useMemo(() => t.pts.slice(1, -1), [t.pts]);
  const mats = useMemo(() => {
    if (!activo) return null;
    return segs.map((s) => {
      const tex = rayasV().clone();
      tex.needsUpdate = true;
      tex.repeat.set(1, Math.max(1, s.len / 0.32));
      const color = new THREE.Color(COLOR[t.tipo]);
      return new THREE.MeshStandardMaterial({ color, map: tex, emissive: color, emissiveIntensity: 0.3, roughness: 0.45, metalness: 0.1 });
    });
  }, [activo, segs, t.tipo]);
  const matCodo = useMemo(() => (activo ? new THREE.MeshStandardMaterial({ color: COLOR[t.tipo], emissive: COLOR[t.tipo], emissiveIntensity: 0.3, roughness: 0.45 }) : reposo(t.tipo)), [activo, t.tipo]);
  useEffect(
    () => () => {
      mats?.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
      if (activo) matCodo.dispose();
    },
    [mats, matCodo, activo],
  );
  const off = useRef(0);
  useFrame((_, dt) => {
    if (!mats || !animar) return;
    off.current = (off.current - dt * 1.4) % 1;
    for (const m of mats) if (m.map) m.map.offset.y = off.current;
  });
  return (
    <group {...pulsar(t.id.startsWith("red-") ? "servicios" : `tubo:${t.id}`)}>
      {segs.map((s, i) => (
        <mesh key={i} position={s.p} quaternion={s.q} material={mats ? mats[i] : reposo(t.tipo)}>
          <cylinderGeometry args={[r, r, s.len, 10, 1, true]} />
        </mesh>
      ))}
      {codos.map((p, i) => (
        <mesh key={`c${i}`} position={p} material={matCodo}>
          <sphereGeometry args={[r * 1.02, 10, 8]} />
        </mesh>
      ))}
    </group>
  );
}

export function Tuberias3D({ fl, animar, pulsar }: { fl: Record<LineaId, Flujo>; animar: boolean; pulsar: Pulsar }) {
  return (
    <group>
      {TUBOS.map((t) => (
        <Tuberia key={t.id} t={t} activo={t.lineas.some((l) => fl[l]?.activo)} animar={animar} pulsar={pulsar} />
      ))}
    </group>
  );
}
