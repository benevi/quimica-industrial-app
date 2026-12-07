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
import { VISTA_GENERAL, type V3, type Vista } from "./disposicion";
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

function Entorno() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.38;
    return () => {
      scene.environment = null;
      env.dispose();
      pm.dispose();
    };
  }, [gl, scene]);
  return null;
}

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

export default function Escena({ s, vivo, tick, vista, seleccion, objetivo, equipoVisible, valvulaVisible, redes, detalle, onElegir, animar, mirar, luz }: PropsEscena) {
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
        setPuntoSel({ id, p: [e.point.x, e.point.y, e.point.z] });
        onElegir(id);
      },
      onPointerOver: (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setSobre(id);
        setPuntoSobre([e.point.x, e.point.y, e.point.z]);
      },
      onPointerOut: () => setSobre((x) => (x === id ? null : x)),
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
        <Latido animar={animar} tick={tick} cambio={`${sobre}|${seleccion}|${objetivo}|${redes}|${luz}`} />
        <Entorno />
        <fog attach="fog" args={[fondo.niebla, 26, 52]} />
        <hemisphereLight args={["#dfe6ef", "#3a4250", 0.7]} />
        <directionalLight position={[6, 12, 8]} intensity={1.15} />
        <directionalLight position={[-8, 6, -4]} intensity={0.35} />
        <Camara vista={vista} animar={animar} />
        <Equipos3D s={s} animar={animar} pulsar={pulsar} />
        <Reactor3D s={s} vivo={vivo} animar={animar} pulsar={pulsar} luz={luz} />
        <Vidrio3D s={s} animar={animar} pulsar={pulsar} />
        <Tuberias3D fl={fl} animar={animar} pulsar={pulsar} />
        <Valvulas3D s={s} realce={realce} pulsar={pulsar} />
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
