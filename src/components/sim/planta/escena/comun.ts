// Materiales, colores y geometrías compartidas de la escena 3D. Las texturas (texturas.ts) y los modelos de Blender
// (modelos.ts) se cuelgan de estos materiales.

import * as THREE from "three";
import type { Servicio } from "./disposicion";

/** Colores de los fluidos. Sin verde (regla del proyecto); el ámbar queda para avisos. */
export const COLOR: Record<Servicio, string> = {
  vapor: "#c4483f",
  agua: "#3474c8",
  n2: "#8a7cc8",
  vacio: "#68778e",
  proceso: "#4a9fd0",
  vaporProceso: "#b9c6d6",
  condensado: "#5aa3d8",
  suspension: "#c4ccd6",
  aguasMadres: "#8ea3cc",
};

export const NOMBRE_SERVICIO: Record<Servicio, string> = {
  vapor: "vapor",
  agua: "agua",
  n2: "nitrógeno",
  vacio: "vacío",
  proceso: "líquido de proceso",
  vaporProceso: "vapores",
  condensado: "condensado",
  suspension: "suspensión",
  aguasMadres: "aguas madres",
};

export const ACERO = new THREE.MeshStandardMaterial({ color: "#8e98a5", metalness: 0.5, roughness: 0.55 });
export const ACERO_OSCURO = new THREE.MeshStandardMaterial({ color: "#5d6673", metalness: 0.45, roughness: 0.6 });
export const PINTURA = new THREE.MeshStandardMaterial({ color: "#727f90", metalness: 0.25, roughness: 0.62 });
export const ESMALTE = new THREE.MeshStandardMaterial({ color: "#1d3a80", metalness: 0.1, roughness: 0.2, side: THREE.BackSide });
export const ESMALTE_PIEZA = new THREE.MeshStandardMaterial({ color: "#1f3c86", metalness: 0.1, roughness: 0.15 });
export const VIDRIO = new THREE.MeshStandardMaterial({
  color: "#bcd2e6",
  metalness: 0,
  roughness: 0.08,
  transparent: true,
  opacity: 0.22,
  depthWrite: false,
  side: THREE.DoubleSide,
});
export const VIDRIO_BORDE = new THREE.MeshBasicMaterial({ color: "#8fb2d6", transparent: true, opacity: 0.55, side: THREE.BackSide, depthWrite: false });
export const SUELO = new THREE.MeshStandardMaterial({ color: "#4b535e", metalness: 0, roughness: 0.95 });
/** Chapa lagrimada de la entreplanta (el relieve y la luz precalculada se cuelgan en texturas.ts). */
export const CHAPA = new THREE.MeshStandardMaterial({ color: "#a3acb8", metalness: 0.55, roughness: 0.42 });
/** Pilares, barandillas y pórticos de inoxidable, como la estructura de tubo de las fotos de referencia. */
export const ESTRUCTURA = new THREE.MeshStandardMaterial({ color: "#b9c0ca", metalness: 0.8, roughness: 0.3 });
/** Piezas de los modelos de Blender (public/planta/*.glb), como en las fotos de referencia de Victor. */
export const INOX = new THREE.MeshStandardMaterial({ color: "#c3c9d1", metalness: 0.85, roughness: 0.26 });
export const AZUL_EQUIPO = new THREE.MeshStandardMaterial({ color: "#1f4fa6", metalness: 0.12, roughness: 0.32 });
export const AZUL_PTFE = new THREE.MeshStandardMaterial({ color: "#26458f", metalness: 0, roughness: 0.45 });
export const JUNTA = new THREE.MeshStandardMaterial({ color: "#e4e2dc", metalness: 0, roughness: 0.6 });
export const NEGRO = new THREE.MeshStandardMaterial({ color: "#2a2f38", metalness: 0.3, roughness: 0.6 });
export const BLANCO = new THREE.MeshStandardMaterial({ color: "#cfd3d8", metalness: 0, roughness: 0.8 });

/** Rojo (cerrada) y azul (abierta) de los volantes. */
export const ROJO = "#c52a1e";
export const AZUL = "#2f5bea";
export const AZUL_CLARO = "#6f8dff";

/** Geometría de revolución con la cuña de corte (para ver por dentro). */
export function torno(perfil: [number, number][], ini = 0, len = Math.PI * 2, seg = 48) {
  return new THREE.LatheGeometry(
    perfil.map(([r, y]) => new THREE.Vector2(Math.max(0.0001, r), y)),
    seg,
    ini,
    len,
  );
}

/** Textura de rayas para el flujo por las tuberías (se genera con un canvas: nada se descarga). */
let _rayas: THREE.CanvasTexture | null = null;
export function texturaRayas(): THREE.CanvasTexture {
  if (_rayas) return _rayas;
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 8;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 64, 8);
    g.fillStyle = "#6a7180";
    g.fillRect(0, 0, 22, 8);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  _rayas = t;
  return t;
}

/** Punto redondo para partículas (cristales, vapor). */
let _punto: THREE.CanvasTexture | null = null;
export function texturaPunto(): THREE.CanvasTexture {
  if (_punto) return _punto;
  const c = document.createElement("canvas");
  c.width = 32;
  c.height = 32;
  const g = c.getContext("2d");
  if (g) {
    const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.55, "rgba(255,255,255,0.85)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 32, 32);
  }
  _punto = new THREE.CanvasTexture(c);
  return _punto;
}

/** Números aleatorios repetibles (para colocar partículas siempre igual). */
export function azar(semilla: number) {
  let x = semilla >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return ((x >>> 0) % 100000) / 100000;
  };
}
