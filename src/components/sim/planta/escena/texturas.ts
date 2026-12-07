// Luz y texturas de la escena 3D: entorno HDRI de una nave y texturas PBR, todo CC0 de Poly Haven y guardado en
// public/planta (la CSP solo deja cargar lo propio). Créditos en `texturas3d` de src/content/media.ts.
//
// Las texturas se cuelgan de los materiales compartidos de comun.ts al importar este módulo (antes del primer
// render), para que los clones que hacen las piezas (p. ej. la camisa del R-501) las hereden. Las imágenes llegan
// después: `alCargar` avisa para pintar otra vez (la escena pinta a demanda).

import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { pub } from "@/lib/ruta";
import { ACERO, ACERO_OSCURO, ESTRUCTURA, PINTURA, SUELO } from "./comun";

const DIR = "/planta/";

/** Archivos de public/planta (los comprueba `npm run check:media`). */
export const ARCHIVOS_PLANTA = {
  hdri: "nave-hdri-512.hdr",
  sueloColor: "suelo-color.jpg",
  sueloNormal: "suelo-normal.jpg",
  sueloArm: "suelo-arm.jpg",
  pinturaNormal: "pintura-normal.jpg",
  pinturaArm: "pintura-arm.jpg",
  aceroRugosidad: "acero-rugosidad.jpg",
} as const;

/** Medida del suelo en metros (la del plano de Equipos3D) y de un mosaico de la textura. */
const SUELO_M: [number, number] = [16, 13];
const MOSAICO_SUELO = 2;

/**
 * Media del canal de rugosidad de cada mapa (medida en las imágenes): la rugosidad del material se divide por ella
 * para que, de media, la pieza quede igual de mate que antes y la textura solo añada variación.
 */
const MEDIA = { suelo: 0.506, pintura: 0.286, acero: 0.522 };

let avisos: (() => void)[] = [];
let preparado = false;

/** Pide un repintado cuando termine de llegar cada imagen. Devuelve cómo darse de baja. */
export function alCargar(fn: () => void): () => void {
  avisos.push(fn);
  return () => {
    avisos = avisos.filter((f) => f !== fn);
  };
}
const avisar = () => avisos.forEach((f) => f());

function cargar(archivo: string, opciones: { color?: boolean; repetir?: [number, number] } = {}): THREE.Texture {
  const t = new THREE.TextureLoader().load(pub(DIR + archivo), avisar);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  if (opciones.color) t.colorSpace = THREE.SRGBColorSpace;
  if (opciones.repetir) t.repeat.set(...opciones.repetir);
  return t;
}

/** Cuelga las texturas de los materiales compartidos. Solo una vez y solo en el navegador. */
function prepararMateriales() {
  if (preparado || typeof window === "undefined") return;
  preparado = true;

  // Suelo de hormigón pintado: color, relieve y rugosidad (canal G del mapa ARM)
  const rep: [number, number] = [SUELO_M[0] / MOSAICO_SUELO, SUELO_M[1] / MOSAICO_SUELO];
  SUELO.map = cargar(ARCHIVOS_PLANTA.sueloColor, { color: true, repetir: rep });
  SUELO.normalMap = cargar(ARCHIVOS_PLANTA.sueloNormal, { repetir: rep });
  SUELO.normalScale.set(0.6, 0.6);
  SUELO.roughnessMap = cargar(ARCHIVOS_PLANTA.sueloArm, { repetir: rep });
  SUELO.color.set("#d4dbe6");
  SUELO.roughness = 0.92 / MEDIA.suelo;

  // Acero pintado (camisas, motores, soportes): arañazos y juntas de chapa suaves, sin cambiar el color
  const pinturaNormal = cargar(ARCHIVOS_PLANTA.pinturaNormal);
  const pinturaArm = cargar(ARCHIVOS_PLANTA.pinturaArm);
  for (const m of [PINTURA, ACERO_OSCURO]) {
    m.normalMap = pinturaNormal;
    m.normalScale.set(0.35, 0.35);
    m.roughnessMap = pinturaArm;
    m.roughness = m.roughness / MEDIA.pintura;
  }

  // Acero inoxidable o galvanizado: rayado fino del laminado en la rugosidad
  const aceroRug = cargar(ARCHIVOS_PLANTA.aceroRugosidad);
  for (const m of [ACERO, ESTRUCTURA]) {
    m.roughnessMap = aceroRug;
    m.roughness = m.roughness / MEDIA.acero;
  }
}

prepararMateriales();

/** Entorno HDRI de la nave para los reflejos (no se ve como fondo). */
export function cargarEntorno(gl: THREE.WebGLRenderer, listo: (t: THREE.Texture) => void): () => void {
  let vivo = true;
  let env: THREE.Texture | null = null;
  const pm = new THREE.PMREMGenerator(gl);
  new HDRLoader().load(pub(DIR + ARCHIVOS_PLANTA.hdri), (hdr) => {
    if (!vivo) {
      hdr.dispose();
      return;
    }
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    env = pm.fromEquirectangular(hdr).texture;
    hdr.dispose();
    listo(env);
  });
  return () => {
    vivo = false;
    env?.dispose();
    pm.dispose();
  };
}
