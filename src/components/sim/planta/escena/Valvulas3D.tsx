"use client";

// Válvulas: volantes que giran al abrir (rojo cerradas, azul abiertas) y reguladoras con su actuador de membrana.
// El estado nunca va solo por color: la etiqueta dice «abierta» o «cerrada» con su forma (ver Etiquetas3D).

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { State } from "@/sim/vidrio";
import { ACERO, ACERO_OSCURO, AZUL, INOX, ROJO } from "./comun";
import { VALVULAS_3D, type Valvula3D } from "./disposicion";
import type { Pulsar } from "./tipos";

const Y = new THREE.Vector3(0, 1, 0);
export const MAT_INVISIBLE = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

function Valvula({ v, pos, obj, realce, pulsar }: { v: Valvula3D; pos: number; obj: number; realce: boolean; pulsar: Pulsar }) {
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(Y, new THREE.Vector3(...v.v).normalize()), [v.v]);
  const abierta = pos > 1;
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.2 }), []);
  mat.color.set(abierta ? AZUL : ROJO);
  mat.emissive.set(realce ? "#ffffff" : abierta ? AZUL : ROJO);
  mat.emissiveIntensity = realce ? 0.35 : 0.18;
  const volante = useRef<THREE.Group>(null);
  const objetivo = (pos / 100) * Math.PI * 5;
  useFrame((_, dt) => {
    if (!volante.current) return;
    const d = objetivo - volante.current.rotation.y;
    volante.current.rotation.y += Math.abs(d) < 0.01 ? d : d * Math.min(1, dt * 6);
  });
  const reg = v.tipo === "reguladora";
  return (
    <group position={v.p} userData={{ noTapaValvulas: true }} {...pulsar(v.id)}>
      <mesh material={MAT_INVISIBLE}>
        <sphereGeometry args={[0.2, 8, 6]} />
      </mesh>
      {/* Cuerpo */}
      <mesh material={INOX}>
        <sphereGeometry args={[reg ? 0.08 : 0.065, 14, 10]} />
      </mesh>
      <group quaternion={q}>
        {reg ? (
          <>
            <mesh material={ACERO} position={[0, 0.1, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 0.14, 8]} />
            </mesh>
            <mesh material={mat} position={[0, 0.2, 0]}>
              <cylinderGeometry args={[0.13, 0.13, 0.07, 24]} />
            </mesh>
            <mesh material={mat} position={[0, 0.25, 0]}>
              <sphereGeometry args={[0.13, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            </mesh>
            {/* Indicador de carrera */}
            <mesh material={ACERO_OSCURO} position={[0.05, 0.1 + (obj / 100) * 0.04, 0]}>
              <boxGeometry args={[0.05, 0.012, 0.012]} />
            </mesh>
          </>
        ) : (
          <>
            <mesh material={ACERO} position={[0, 0.08, 0]}>
              <cylinderGeometry args={[0.013, 0.013, 0.12, 8]} />
            </mesh>
            <group ref={volante} position={[0, 0.14, 0]}>
              <mesh material={mat} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.085, 0.016, 8, 24]} />
              </mesh>
              {[0, 1, 2].map((k) => (
                <mesh key={k} material={mat} rotation={[0, (k * Math.PI) / 3, 0]}>
                  <boxGeometry args={[0.17, 0.014, 0.014]} />
                </mesh>
              ))}
            </group>
          </>
        )}
      </group>
    </group>
  );
}

export function Valvulas3D({ s, realce, pulsar }: { s: State; realce: (id: string) => boolean; pulsar: Pulsar }) {
  return (
    <group>
      {VALVULAS_3D.map((v) => {
        const st = v.tipo === "reguladora" ? s.reguladoras[v.id as "PCV-501"] : s.valvulas[v.id as "HV-503"];
        const pos = st.pos;
        const obj = "obj" in st ? st.obj : st.pos;
        return <Valvula key={v.id} v={v} pos={pos} obj={obj} realce={realce(v.id)} pulsar={pulsar} />;
      })}
    </group>
  );
}
