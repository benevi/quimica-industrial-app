// Modelos de Blender de la planta de vidrio (public/planta/*.glb, hechos con scripts/blender/planta_vidrio.py).
// Sus materiales llevan nombre y se cambian por los de comun.ts, para que la luz y los colores sean los de la escena.
// Sin compresión Draco ni meshopt: three.js los cargaría desde una CDN y la CSP solo deja cargar lo propio.

import { useGLTF } from "@react-three/drei";
import { createElement, useMemo } from "react";
import * as THREE from "three";
import { pub } from "@/lib/ruta";
import { AZUL_EQUIPO, AZUL_PTFE, INOX, JUNTA, NEGRO } from "./comun";

export const MODELOS = { r501: "r501.glb", esfera: "esfera.glb", equipos: "equipos.glb" } as const;

const MATERIAL: Record<string, THREE.Material> = { inox: INOX, azul: AZUL_EQUIPO, azul_ptfe: AZUL_PTFE, junta: JUNTA, negro: NEGRO };

const ruta = (archivo: string) => pub(`/planta/${archivo}`);

function prepararEscena(raiz: THREE.Object3D) {
  raiz.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const nombre = (m.material as THREE.Material).name;
    const nuevo = MATERIAL[nombre];
    if (nuevo) m.material = nuevo;
  });
}

/** Nodos de un modelo por nombre (los nombres son los ids de la planta: R-501, M-501, esfera…). */
export function useModelo(clave: keyof typeof MODELOS): Record<string, THREE.Object3D> {
  const g = useGLTF(ruta(MODELOS[clave]), false, false);
  return useMemo(() => {
    prepararEscena(g.scene);
    return g.nodes;
  }, [g]);
}

/**
 * Pieza de equipos.glb (E-521, E-521-bastidor, D-524, FN-551, C-552, T-541, P-531), en las coordenadas del grupo que la
 * contiene. Cada nodo se usa una sola vez en la escena; va dentro de un Suspense.
 */
export function Pieza({ nodo, ...props }: { nodo: string } & Record<string, unknown>) {
  const n = useModelo("equipos");
  const o = n[nodo];
  return o ? createElement("primitive", { object: o, ...props }) : null;
}

/** Copia de un nodo (comparte mallas y materiales), para usar el mismo modelo varias veces. */
export function useCopia(nodo: THREE.Object3D | undefined): THREE.Object3D | null {
  return useMemo(() => (nodo ? nodo.clone(true) : null), [nodo]);
}

for (const a of Object.values(MODELOS)) useGLTF.preload(ruta(a), false, false);
