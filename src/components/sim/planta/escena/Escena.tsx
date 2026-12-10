"use client";

// Lienzo 3D de la planta. Se carga solo en el navegador (next/dynamic sin SSR). Pinta a demanda: cuando cambia el
// estado y, si hay animaciones (y no se ha pedido reducir movimiento), unas 30 veces por segundo.

import { CameraControls } from "@react-three/drei";
import { Canvas, useThree, type ThreeEvent } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { flujos, type State } from "@/sim/vidrio";
import { Equipos3D } from "./Equipos3D";
import { Etiquetas, Proyector } from "./Etiquetas";
import { Reactor3D } from "./Reactor3D";
import { Tuberias3D } from "./Tuberias3D";
import { Valvulas3D } from "./Valvulas3D";
import { Vidrio3D } from "./Vidrio3D";
import { VALVULAS_3D, VISTA_GENERAL, type V3, type Vista } from "./disposicion";
import { alCargar, cargarEntorno } from "./texturas";
import type { PropsPulsar } from "./tipos";

export type PropsEscena = {
  s: State;
  vivo: React.RefObject<State | null>;
  tick: number;
  /** Vista pedida (cambia `n` para volver a moverse aunque sea la misma). */
  vista: { v: Vista; n: number } | null;
  seleccion: string | null;
  objetivo: string | null;
  equipoVisible: (id: string) => boolean;
  valvulaVisible: (id: string) => boolean;
  /** Rótulos de las redes de servicios. */
  redes: boolean;
  detalle: (id: string) => boolean;
  onElegir: (id: string | null) => void;
  animar: boolean;
  mirar: boolean;
  /** Luz de la mirilla del R-501 encendida (estado de la pantalla, no del motor). */
  luz: boolean;
  /** Chapa de la entreplanta a la vista (se puede ocultar para ver la planta baja desde arriba). */
  chapa: boolean;
};

/** Fondo de la escena: gris azulado oscuro y mate, para que la planta no deslumbre (Victor: «está todo muy blanco»). */
const FONDO = { claro: { arriba: "#46515f", abajo: "#262e38", niebla: "#2f3843" }, oscuro: { arriba: "#2a323d", abajo: "#141a21", niebla: "#1b222b" } };

function useOscuro() {
  const [v, setV] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-color-scheme: dark)");
    setV(m.matches);
    const f = () => setV(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return v;
}

/**
 * Reflejos: mientras llega el HDRI de la nave (public/planta) se usa la sala genérica de three.js; luego, la nave.
 * También repinta cuando termina de llegar cada textura.
 */
function Entorno() {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const sala = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = sala;
    scene.environmentIntensity = 0.38;
    const soltar = cargarEntorno(gl, (nave) => {
      scene.environment = nave;
      scene.environmentIntensity = INTENSIDAD_NAVE;
      sala.dispose();
      invalidate();
    });
    const baja = alCargar(invalidate);
    return () => {
      baja();
      soltar();
      scene.environment = null;
      sala.dispose();
      pm.dispose();
    };
  }, [gl, scene, invalidate]);
  return null;
}

/**
 * Solo con `?hornear` en la dirección: deja en `window.__plantaExportar` una función que exporta a glTF lo opaco de la
 * escena, para precalcular en Blender la luz del suelo y de la entreplanta (scripts/blender/exportar-escena.mjs y
 * hornear_luz.py). El exportador se descarga solo entonces.
 */
function ExportarParaHornear() {
  const scene = useThree((st) => st.scene);
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("hornear")) return;
    const w = window as unknown as { __plantaExportar?: () => Promise<string> };
    w.__plantaExportar = async () => {
      const { GLTFExporter } = await import("three/examples/jsm/exporters/GLTFExporter.js");
      scene.updateMatrixWorld(true);
      const copia = new THREE.Scene();
      const gris = new THREE.MeshStandardMaterial({ color: "#8a8f96", roughness: 0.8 });
      scene.traverseVisible((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh || (o as THREE.InstancedMesh).isInstancedMesh || o.name === "suelo") return;
        const mat = m.material as THREE.Material;
        if (Array.isArray(m.material) || mat.transparent || !mat.colorWrite) return;
        const c = new THREE.Mesh(m.geometry, gris);
        c.name = o.name;
        m.matrixWorld.decompose(c.position, c.quaternion, c.scale);
        copia.add(c);
      });
      const glb = (await new GLTFExporter().parseAsync(copia, { binary: true })) as ArrayBuffer;
      let bin = "";
      const b = new Uint8Array(glb);
      for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode(...b.subarray(i, i + 0x8000));
      return btoa(bin);
    };
    return () => {
      delete w.__plantaExportar;
    };
  }, [scene]);
  return null;
}

/** Fuerza de los reflejos de la nave: tenue, para que el acero no brille más que antes (Victor: «muy blanco»). */
const INTENSIDAD_NAVE = 0.55;

/** Pide fotogramas mientras haya animación (unos 30 por segundo) y cuando cambia algo que mueve las etiquetas. */
function Latido({ animar, tick, cambio }: { animar: boolean; tick: number; cambio: string }) {
  const invalidate = useThree((st) => st.invalidate);
  useEffect(() => {
    invalidate();
  }, [tick, cambio, invalidate]);
  useEffect(() => {
    if (!animar) return;
    const id = window.setInterval(() => invalidate(), 33);
    return () => window.clearInterval(id);
  }, [animar, invalidate]);
  return null;
}

function Camara({ vista, animar }: { vista: PropsEscena["vista"]; animar: boolean }) {
  const ref = useRef<CameraControls>(null);
  const primera = useRef(true);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const v = vista?.v ?? VISTA_GENERAL;
    c.setLookAt(v.pos[0], v.pos[1], v.pos[2], v.mira[0], v.mira[1], v.mira[2], animar && !primera.current);
    primera.current = false;
  }, [vista, animar]);
  return (
    <CameraControls
      ref={ref}
      makeDefault
      minDistance={2.5}
      maxDistance={22}
      maxPolarAngle={1.52}
      smoothTime={animar ? 0.45 : 0}
      draggingSmoothTime={animar ? 0.12 : 0}
    />
  );
}


/** Píxeles alrededor del volante en los que un clic cuenta como pulsar esa válvula. */
const RADIO_VALVULA_PX = 22;
const _v = new THREE.Vector3();
const _rayo = new THREE.Raycaster();
const VALVULA_IDS = new Set<string>(VALVULAS_3D.map((v) => v.id));

/**
 * Las válvulas son pequeñas y suelen estar pegadas a una tubería, a la chapa de la entreplanta o a otra válvula: si el
 * clic cae sobre el volante en la pantalla, gana la válvula aunque haya otra pieza justo delante. Si hay varias cerca,
 * la que esté más cerca del punto pulsado. Devuelve null si no hay ninguna.
 */
function valvulaBajoPuntero(e: ThreeEvent<MouseEvent | PointerEvent>): { id: string; p: V3 } | null {
  const lienzo = e.nativeEvent.target as HTMLElement | null;
  if (!lienzo?.getBoundingClientRect) return null;
  const r = lienzo.getBoundingClientRect();
  const x = e.nativeEvent.clientX - r.left;
  const y = e.nativeEvent.clientY - r.top;
  const cerca: { id: string; p: V3; d: number }[] = [];
  for (const v of VALVULAS_3D) {
    _v.set(...v.p).project(e.camera);
    if (_v.z > 1) continue; // detrás de la cámara
    const d = Math.hypot(((_v.x + 1) / 2) * r.width - x, ((1 - _v.y) / 2) * r.height - y);
    if (d < RADIO_VALVULA_PX) cerca.push({ id: v.id, p: v.p, d });
  }
  if (!cerca.length) return null;
  cerca.sort((a, b) => a.d - b.d);
  // Una válvula detrás de un equipo opaco no se pulsa a través de él. No cuentan como tapa las demás válvulas (gana la
  // más cercana al clic en la pantalla) ni la entreplanta (su línea guía señala la de fondo HV-506 por debajo de la chapa).
  let escena: THREE.Object3D = e.object;
  while (escena.parent) escena = escena.parent;
  for (const c of cerca) if (!tapadaPorEquipo(escena, e.camera, new THREE.Vector3(...c.p))) return { id: c.id, p: c.p };
  return null;
}

function noTapa(o: THREE.Object3D | null): boolean {
  for (; o; o = o.parent) if (o.userData.noTapaValvulas) return true;
  return false;
}

function tapadaPorEquipo(escena: THREE.Object3D, camara: THREE.Camera, p: THREE.Vector3): boolean {
  const dir = p.clone().sub(camara.position);
  const dist = dir.length();
  _rayo.set(camara.position, dir.normalize());
  _rayo.far = dist;
  for (const h of _rayo.intersectObject(escena, true)) {
    if (h.distance > dist - 0.3) return false; // lo pegado a la válvula es su propia tubería
    const o = h.object as THREE.Mesh;
    if (!o.isMesh || !o.visible || noTapa(o)) continue;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!m || (m.transparent && m.opacity < 0.95)) continue; // vidrio y líquidos: se ve a través
    return true;
  }
  return false;
}

export default function Escena({ s, vivo, tick, vista, seleccion, objetivo, equipoVisible, valvulaVisible, redes, detalle, onElegir, animar, mirar, luz, chapa }: PropsEscena) {
  const [sobre, setSobre] = useState<string | null>(null);
  // Punto 3D donde está el ratón (o donde se pulsó): ahí sale el nombre de lo que no tiene etiqueta propia.
  const [puntoSobre, setPuntoSobre] = useState<V3 | null>(null);
  const [puntoSel, setPuntoSel] = useState<{ id: string; p: V3 } | null>(null);
  const oscuro = useOscuro();
  const fondo = oscuro ? FONDO.oscuro : FONDO.claro;
  useEffect(() => {
    document.body.style.cursor = sobre ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [sobre]);

  const pulsar = useCallback(
    (id: string): PropsPulsar => ({
      onClick: (e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (e.delta > 6) return; // era un arrastre de cámara
        const v = valvulaBajoPuntero(e);
        if (v) {
          setPuntoSel({ id: v.id, p: v.p });
          onElegir(v.id);
          return;
        }
        setPuntoSel({ id, p: [e.point.x, e.point.y, e.point.z] });
        onElegir(id);
      },
      onPointerOver: (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        const v = valvulaBajoPuntero(e);
        setSobre(v ? v.id : id);
        setPuntoSobre(v ? v.p : [e.point.x, e.point.y, e.point.z]);
      },
      // Al mover el ratón por encima de una pieza, el nombre cambia a la válvula en cuanto se pasa por su volante
      onPointerMove: (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        const v = valvulaBajoPuntero(e);
        const nuevo = v ? v.id : id;
        setSobre((x) => {
          if (x !== nuevo) setPuntoSobre(v ? v.p : [e.point.x, e.point.y, e.point.z]);
          return nuevo;
        });
      },
      onPointerOut: () => setSobre((x) => (x === id || VALVULA_IDS.has(x ?? "") ? null : x)),
    }),
    [onElegir],
  );

  const fl = flujos(s);
  const realce = useCallback((id: string) => id === seleccion || id === objetivo || id === sobre, [seleccion, objetivo, sobre]);
  const visible = useCallback((id: string) => valvulaVisible(id) || id === sobre, [valvulaVisible, sobre]);
  const equipoVis = useCallback((id: string) => equipoVisible(id) || id === sobre, [equipoVisible, sobre]);
  const capa = useRef<HTMLDivElement>(null);
  const gl = useMemo(
    () => ({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance" as const,
      preserveDrawingBuffer: false,
    }),
    [],
  );

  return (
    <div className="relative h-full w-full">
      <Canvas
        frameloop="demand"
        dpr={[1, 1.5]}
        gl={gl}
        camera={{ position: VISTA_GENERAL.pos, fov: 40, near: 0.1, far: 80 }}
        onCreated={({ gl: r }) => {
          r.toneMapping = THREE.ACESFilmicToneMapping;
          r.toneMappingExposure = 0.85;
          r.setClearColor(0x000000, 0);
        }}
        onPointerMissed={() => onElegir(null)}
        style={{ background: `linear-gradient(180deg, ${fondo.arriba} 0%, ${fondo.abajo} 100%)` }}
      >
        <Latido animar={animar} tick={tick} cambio={`${sobre}|${seleccion}|${objetivo}|${redes}|${luz}|${chapa}`} />
        <Entorno />
        <fog attach="fog" args={[fondo.niebla, 26, 52]} />
        <hemisphereLight args={["#dfe6ef", "#3a4250", 0.7]} />
        <directionalLight position={[6, 12, 8]} intensity={1.15} />
        <directionalLight position={[-8, 6, -4]} intensity={0.35} />
        <Camara vista={vista} animar={animar} />
        <Equipos3D s={s} animar={animar} pulsar={pulsar} chapa={chapa} />
        <Reactor3D s={s} vivo={vivo} animar={animar} pulsar={pulsar} luz={luz} />
        <Vidrio3D s={s} animar={animar} pulsar={pulsar} />
        <Tuberias3D fl={fl} animar={animar} pulsar={pulsar} />
        <Valvulas3D s={s} realce={realce} pulsar={pulsar} />
        {/* La sombra de los equipos en el suelo y en la entreplanta está precalculada (texturas.ts) */}
        <ExportarParaHornear />
        <Proyector capa={capa} />
      </Canvas>
      <div ref={capa} className="pointer-events-none absolute inset-0 overflow-hidden">
        <Etiquetas
          s={s}
          equipoVisible={equipoVis}
          valvulaVisible={visible}
          redes={redes}
          seleccion={seleccion}
          objetivo={objetivo}
          onElegir={onElegir}
          animar={animar}
          mirar={mirar}
          detalle={detalle}
          sobre={sobre ? { id: sobre, p: puntoSobre } : null}
          puntoSel={puntoSel && puntoSel.id === seleccion ? puntoSel.p : null}
          luz={luz}
        />
      </div>
    </div>
  );
}
