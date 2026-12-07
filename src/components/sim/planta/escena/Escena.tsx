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
import { VISTA_GENERAL, type Vista } from "./disposicion";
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
};

function Entorno() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.55;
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

export default function Escena({ s, vivo, tick, vista, seleccion, objetivo, equipoVisible, valvulaVisible, redes, detalle, onElegir, animar, mirar }: PropsEscena) {
  const [sobre, setSobre] = useState<string | null>(null);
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
        onElegir(id);
      },
      onPointerOver: (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setSobre(id);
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
          r.toneMappingExposure = 1.05;
        }}
        onPointerMissed={() => onElegir(null)}
        style={{ background: "#dde3ea" }}
      >
        <Latido animar={animar} tick={tick} cambio={`${sobre}|${seleccion}|${objetivo}|${redes}`} />
        <Entorno />
        <fog attach="fog" args={["#dde3ea", 24, 48]} />
        <hemisphereLight args={["#ffffff", "#9aa5b5", 0.9]} />
        <directionalLight position={[6, 12, 8]} intensity={1.6} />
        <directionalLight position={[-8, 6, -4]} intensity={0.45} />
        <Camara vista={vista} animar={animar} />
        <Equipos3D s={s} animar={animar} pulsar={pulsar} />
        <Reactor3D s={s} vivo={vivo} animar={animar} pulsar={pulsar} />
        <Vidrio3D s={s} animar={animar} pulsar={pulsar} />
        <Tuberias3D fl={fl} animar={animar} />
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
        />
      </div>
    </div>
  );
}
