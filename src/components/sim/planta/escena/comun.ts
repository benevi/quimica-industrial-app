// Materiales, colores y geometrías compartidas de la escena 3D. Todo procedural: sin texturas ni modelos de fuera.

import * as THREE from "three";
import type { Servicio } from "./disposicion";

/** Colores de los fluidos. Sin verde (regla del proyecto); el ámbar queda para avisos. */
export const COLOR: Record<Servicio, string> = {
  vapor: "#d9423a",
  agua: "#2f7de1",
  n2: "#8f7fd6",
  vacio: "#5d6b82",
  proceso: "#4fb3e8",
  vaporProceso: "#e7eef7",
  condensado: "#62b6f0",
  suspension: "#e9edf3",
  aguasMadres: "#9fb6e4",
};

export const NOMBRE_SERVICIO: Record<Servicio, string> = {
  vapor: "vapor",
  agua: "agua",
  n2: "nitrógeno",
  vacio: "vacío",
  proceso: "IPA",
  vaporProceso: "vapores",
  condensado: "condensado",
  suspension: "suspensión",
  aguasMadres: "aguas madres",
};

export const ACERO = new THREE.MeshStandardMaterial({ color: "#b9c1cc", metalness: 0.55, roughness: 0.38 });
export const ACERO_OSCURO = new THREE.MeshStandardMaterial({ color: "#7b8594", metalness: 0.5, roughness: 0.45 });
export const PINTURA = new THREE.MeshStandardMaterial({ color: "#9aa6b6", metalness: 0.35, roughness: 0.45 });
export const ESMALTE = new THREE.MeshStandardMaterial({ color: "#1b3474", metalness: 0.1, roughness: 0.12, side: THREE.BackSide });
export const ESMALTE_PIEZA = new THREE.MeshStandardMaterial({ color: "#1f3c86", metalness: 0.1, roughness: 0.15 });
export const VIDRIO = new THREE.MeshStandardMaterial({
  color: "#d7e7f6",
  metalness: 0,
  roughness: 0.04,
  transparent: true,
  opacity: 0.2,
  depthWrite: false,
  side: THREE.DoubleSide,
});
export const VIDRIO_BORDE = new THREE.MeshBasicMaterial({ color: "#8fb2d6", transparent: true, opacity: 0.55, side: THREE.BackSide, depthWrite: false });
export const SUELO = new THREE.MeshStandardMaterial({ color: "#cdd3dc", metalness: 0, roughness: 0.95 });
export const REJILLA = new THREE.MeshStandardMaterial({ color: "#8e98a8", metalness: 0.3, roughness: 0.6, transparent: true, opacity: 0.3, depthWrite: false });
export const BARANDILLA = new THREE.MeshStandardMaterial({ color: "#98a3b3", metalness: 0.2, roughness: 0.6 });
export const NEGRO = new THREE.MeshStandardMaterial({ color: "#2a2f38", metalness: 0.3, roughness: 0.6 });
export const BLANCO = new THREE.MeshStandardMaterial({ color: "#f3f5f8", metalness: 0, roughness: 0.7 });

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
