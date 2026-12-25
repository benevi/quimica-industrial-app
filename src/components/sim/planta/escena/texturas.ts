// Luz y texturas de la escena 3D: entorno HDRI de una nave y texturas PBR, todo CC0 de Poly Haven y guardado en
// public/planta (la CSP solo deja cargar lo propio). Créditos en `texturas3d` de src/content/media.ts.
//
// Las texturas se cuelgan de los materiales compartidos de comun.ts al importar este módulo (antes del primer
// render), para que los clones que hacen las piezas (p. ej. la camisa del R-501) las hereden. Las imágenes llegan
// después: `alCargar` avisa para pintar otra vez (la escena pinta a demanda).

import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { pub } from "@/lib/ruta";
import { ACERO, ACERO_OSCURO, CHAPA, ESTRUCTURA, PINTURA, SUELO } from "./comun";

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
  chapaNormal: "chapa-normal.jpg",
  luzSuelo: "luz-suelo.jpg",
  luzChapa: "luz-chapa.jpg",
} as const;

/**
 * Luz precalculada (scripts/blender/hornear_luz.py): zonas de la escena que cubre cada imagen (x y z mínimos y
 * medidas en metros). Tienen que ser las mismas que ZONAS en el script.
 */
const LUZ = {
  suelo: { archivo: ARCHIVOS_PLANTA.luzSuelo, min: [-8, -5.9], tam: [16, 13] },
  chapa: { archivo: ARCHIVOS_PLANTA.luzChapa, min: [-4.4, -2.45], tam: [8.8, 4.85] },
} as const;

/** Cuánto oscurece la luz precalculada (1 = toda): algo menos de la calculada, para no esconder lo que hay debajo. */
const FUERZA_LUZ = 0.85;

/** Paso del mosaico de la chapa lagrimada (m): el doble del real, para que se vea desde la cámara. */
const MOSAICO_CHAPA = 0.24;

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

function cargar(archivo: string, opciones: { color?: boolean; repetir?: [number, number] } = {}, listo?: () => void): THREE.Texture {
  const t = new THREE.TextureLoader().load(pub(DIR + archivo), () => {
    listo?.();
    avisar();
  });
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  if (opciones.color) t.colorSpace = THREE.SRGBColorSpace;
  if (opciones.repetir) t.repeat.set(...opciones.repetir);
  return t;
}

/**
 * Multiplica la luz de un material por su imagen de luz precalculada, que se busca por la x y la z de cada punto (no
 * hacen falta UV). Se engancha al llegar la imagen; hasta entonces el material se ve sin ella.
 */
function luzHorneada(m: THREE.MeshStandardMaterial, zona: (typeof LUZ)[keyof typeof LUZ]) {
  const tex = cargar(zona.archivo, {}, () => {
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uLuz = { value: tex };
      sh.uniforms.uLuzMin = { value: new THREE.Vector2(zona.min[0], zona.min[1]) };
      sh.uniforms.uLuzTam = { value: new THREE.Vector2(zona.tam[0], zona.tam[1]) };
      sh.vertexShader = `uniform vec2 uLuzMin;\nuniform vec2 uLuzTam;\nvarying vec2 vLuzUv;\n${sh.vertexShader}`.replace(
        "#include <project_vertex>",
        "#include <project_vertex>\n  vLuzUv = ((modelMatrix * vec4(transformed, 1.0)).xz - uLuzMin) / uLuzTam;",
      );
      sh.fragmentShader = `uniform sampler2D uLuz;\nvarying vec2 vLuzUv;\n${sh.fragmentShader}`.replace(
        "#include <opaque_fragment>",
        `outgoingLight *= mix(1.0, texture2D(uLuz, vLuzUv).r, ${FUERZA_LUZ.toFixed(2)});\n#include <opaque_fragment>`,
      );
    };
    m.customProgramCacheKey = () => `luz:${zona.archivo}`;
    m.needsUpdate = true;
  });
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.NoColorSpace;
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

  // Chapa lagrimada de la entreplanta: relieve de las lágrimas (sus UV van en metros) y rayado del acero
  const rc = 1 / MOSAICO_CHAPA;
  CHAPA.normalMap = cargar(ARCHIVOS_PLANTA.chapaNormal, { repetir: [rc, rc] });
  CHAPA.normalScale.set(0.9, 0.9);
  const chapaRug = aceroRug.clone();
  chapaRug.repeat.set(0.5, 0.5);
  CHAPA.roughnessMap = chapaRug;
  CHAPA.roughness = CHAPA.roughness / MEDIA.acero;

  // Luz precalculada: sombra de los equipos en el suelo y en la chapa
  luzHorneada(SUELO, LUZ.suelo);
  luzHorneada(CHAPA, LUZ.chapa);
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
