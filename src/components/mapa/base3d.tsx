"use client";

// Base de los modelos 3D del mapa de planta (centrífuga, reactor y filtro-secador). Todo se dibuja con código (sólidos de
// revolución), sin modelos que descargar. El corte quita un cuarto de la máquina con dos planos fijos, así lo de dentro
// puede girar y se sigue viendo. Las piezas numeradas son las de src/content/equipos-planta.ts, en el mismo orden.
// Medidas en metros, sin escala con ningún equipo real.

import { CameraControls } from "@react-three/drei";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Fase } from "./ciclos";

export type P2 = [number, number];
export type P3 = [number, number, number];

/** Se quita lo que cumple x > 0 y z > 0, el cuarto que mira a la cámara. */
export const CORTE = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)];
export const SIN_CORTE: THREE.Plane[] = [];
const REALCE = "#2f5bea";
export const Ctx = createContext<{ corte: boolean; sel: number | null }>({ corte: true, sel: null });
/** Puntos de la escena donde va cada número; `Proyector` lleva allí los botones, que están fuera del lienzo. */
type Anclas = Map<number, THREE.Object3D>;
const CtxAnclas = createContext<Anclas>(new Map());

export type Mat = { color: string; metal?: number; rug?: number; pieza?: number; opacidad?: number };

export function Material({ color, metal = 0, rug = 0.6, pieza, opacidad, entero }: Mat & { entero?: boolean }) {
  const { corte, sel } = useContext(Ctx);
  const on = pieza !== undefined && sel === pieza;
  return (
    <meshStandardMaterial
      color={on ? "#7f9bff" : color}
      metalness={on ? 0.1 : metal}
      roughness={rug}
      side={THREE.DoubleSide}
      transparent={opacidad !== undefined}
      opacity={opacidad ?? 1}
      depthWrite={opacidad === undefined}
      emissive={on ? REALCE : "#000000"}
      emissiveIntensity={on ? 0.45 : 0}
      clippingPlanes={corte && !entero ? CORTE : SIN_CORTE}
      clipIntersection
    />
  );
}

/** Pieza de revolución a partir de su sección cerrada [radio, altura]; al cortarla enseña la sección maciza. */
export function Rev({ perfil, seg = 64, ...mat }: { perfil: P2[]; seg?: number } & Mat) {
  const { corte } = useContext(Ctx);
  const { solido, tapa } = useMemo(() => {
    // Un torno por cada tramo suave de la sección: donde hay esquina se corta, para que la arista quede viva
    const n = perfil.length;
    const v = perfil.map((p) => new THREE.Vector2(...p));
    const esquina = v.map((p, i) => {
      const a = p.clone().sub(v[(i + n - 1) % n]);
      const b = v[(i + 1) % n].clone().sub(p);
      return a.dot(b) < 0.86 * a.length() * b.length();
    });
    const ini = Math.max(0, esquina.indexOf(true));
    const tramos: THREE.Vector2[][] = [];
    for (let k = 0; k < n; k++) {
      const i = (ini + k) % n;
      if (k === 0 || esquina[i]) tramos.push([v[i]]);
      tramos[tramos.length - 1].push(v[(i + 1) % n]);
    }
    const lados = tramos.map((tr) => new THREE.LatheGeometry(tr, seg));
    const solido = mergeGeometries(lados)!;
    lados.forEach((g) => g.dispose());
    return { solido, tapa: new THREE.ShapeGeometry(new THREE.Shape(perfil.map((p) => new THREE.Vector2(...p)))) };
  }, [perfil, seg]);
  useEffect(() => () => {
    solido.dispose();
    tapa.dispose();
  }, [solido, tapa]);
  return (
    <>
      <mesh geometry={solido}>
        <Material {...mat} />
      </mesh>
      {corte && (
        <>
          <mesh geometry={tapa} userData={{ entero: true }}>
            <Material {...mat} metal={0} rug={0.8} entero />
          </mesh>
          <mesh geometry={tapa} rotation={[0, -Math.PI / 2, 0]} userData={{ entero: true }}>
            <Material {...mat} metal={0} rug={0.8} entero />
          </mesh>
        </>
      )}
    </>
  );
}

export const ACERO = { color: "#c0c7d0", metal: 0.7, rug: 0.34 };
export const AZUL = { color: "#2a56ad", metal: 0.1, rug: 0.4 };
export const GRIS = { color: "#5d6673", metal: 0.5, rug: 0.5 };
export const TORTA = "#efe6d2";
export const LIQUIDO = "#5f8fe0";
export const REALCE_MARCA = REALCE;

export const rect = (r0: number, r1: number, y0: number, y1: number): P2[] => [[r0, y0], [r1, y0], [r1, y1], [r0, y1]];

/** Suelo claro bajo el equipo. */
export function Suelo({ y, x = 0, r = 1.7 }: { y: number; x?: number; r?: number }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, y, 0]} raycast={() => null}>
      <circleGeometry args={[r, 64]} />
      <meshStandardMaterial color="#8c97a8" transparent opacity={0.22} roughness={1} />
    </mesh>
  );
}

/** Cilindro que no se corta. `eje`: hacia dónde apunta. */
export function Cil({ p, r, r2, h, eje = "y", ...mat }: { p: P3; r: number; r2?: number; h: number; eje?: "x" | "y" | "z" } & Mat) {
  return (
    <mesh position={p} rotation={eje === "x" ? [0, 0, Math.PI / 2] : eje === "z" ? [Math.PI / 2, 0, 0] : [0, 0, 0]} userData={{ entero: true }}>
      <cylinderGeometry args={[r2 ?? r, r, h, 28]} />
      <Material {...mat} entero />
    </mesh>
  );
}

/** Tubo que pasa por unos puntos, con las esquinas redondeadas. */
export function Tuberia({ pts, r, ...mat }: { pts: P3[]; r: number } & Mat) {
  const geo = useMemo(() => {
    const v = pts.map((p) => new THREE.Vector3(...p));
    const c = new THREE.CurvePath<THREE.Vector3>();
    let antes = v[0];
    for (let i = 1; i < v.length - 1; i++) {
      const a = v[i].clone().lerp(v[i - 1], Math.min(0.5, (r * 2.2) / v[i].distanceTo(v[i - 1])));
      const b = v[i].clone().lerp(v[i + 1], Math.min(0.5, (r * 2.2) / v[i].distanceTo(v[i + 1])));
      if (antes.distanceTo(a) > 1e-4) c.add(new THREE.LineCurve3(antes, a));
      c.add(new THREE.QuadraticBezierCurve3(a, v[i], b));
      antes = b;
    }
    c.add(new THREE.LineCurve3(antes, v[v.length - 1]));
    return new THREE.TubeGeometry(c, v.length * 14, r, 16);
  }, [pts, r]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh geometry={geo} userData={{ entero: true }}>
      <Material {...mat} entero />
    </mesh>
  );
}

/** Válvula de campo: cuerpo azul en una tubería, con su maneta. */
export function Valvula({ p, r = 0.07, eje = "y", ...mat }: { p: P3; r?: number; eje?: "x" | "y" | "z"; pieza?: number }) {
  return (
    <group position={p} rotation={eje === "x" ? [0, 0, Math.PI / 2] : eje === "z" ? [Math.PI / 2, 0, 0] : [0, 0, 0]}>
      <Cil p={[0, 0, 0]} r={r} h={r * 1.7} {...AZUL} {...mat} />
      {[-1, 1].map((k) => (
        <Cil key={k} p={[0, k * r * 1.05, 0]} r={r * 1.35} h={r * 0.35} {...ACERO} {...mat} />
      ))}
      <Cil p={[0, 0, r * 1.35]} r={r * 0.2} h={r * 1.2} eje="z" {...GRIS} {...mat} />
      <Cil p={[r * 0.9, 0, r * 1.95]} r={r * 0.2} h={r * 2.6} eje="x" {...GRIS} {...mat} />
    </group>
  );
}

/** Cuatro patas con su placa, fuera del cuarto que se quita. */
export function Patas({ r, y0, y1 }: { r: number; y0: number; y1: number }) {
  return [-10, 100, 190, 260].map((g) => (
    <group key={g} rotation={[0, (-g * Math.PI) / 180, 0]}>
      <Cil p={[r, (y0 + y1) / 2, 0]} r={0.05} h={y1 - y0} {...ACERO} />
      <Cil p={[r, y0 + 0.015, 0]} r={0.09} h={0.03} {...ACERO} />
      <mesh position={[r - 0.05, y1, 0]} userData={{ entero: true }}>
        <boxGeometry args={[0.2, 0.05, 0.2]} />
        <Material {...ACERO} entero />
      </mesh>
    </group>
  ));
}

/** Valor que va de `a` a `b` en `seg` segundos al empezar una fase; sin animación salta al final. Avanza en 60 pasos. */
export function useRampa(fase: Fase | null, animar: boolean, [a, b, seg]: [number, number, number]) {
  const v = useRef(b);
  const [paso, setPaso] = useState(b);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    v.current = animar ? a : b;
    setPaso(v.current);
    invalidate();
  }, [fase, animar, a, b, invalidate]);
  useFrame((_, dt) => {
    if (v.current === b || !animar) return;
    const d = (Math.min(dt, 0.1) / seg) * (b - a);
    v.current = Math.abs(b - v.current) <= Math.abs(d) ? b : v.current + d;
    const q = v.current === b ? b : Math.round(v.current * 60) / 60;
    if (q !== paso) setPaso(q);
  });
  return paso;
}

/** Grupo que se mueve a su sitio cuando se separan las piezas. */
export function Grupo({ d, sep, suave, children }: { d: P3; sep: number; suave: boolean; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [sep, invalidate]);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const k = suave ? Math.min(1, dt * 7) : 1;
    let falta = 0;
    (["x", "y", "z"] as const).forEach((e, i) => {
      const meta = d[i] * sep;
      const v = g.position[e] + (meta - g.position[e]) * k;
      g.position[e] = Math.abs(meta - v) < 0.002 ? meta : v;
      falta += Math.abs(meta - g.position[e]);
    });
    if (falta > 0) invalidate();
  });
  return <group ref={ref}>{children}</group>;
}

/** Punto donde va el número de una pieza. */
export function Marca({ i, p, oculta = false }: { i: number; p: P3; oculta?: boolean }) {
  const anclas = useContext(CtxAnclas);
  return (
    <group
      position={p}
      userData={{ oculta }}
      ref={(o) => {
        if (o) anclas.set(i, o);
        else anclas.delete(i);
      }}
    />
  );
}

/** Coloca los botones de los números sobre su pieza en cada fotograma. */
function Proyector({ capa }: { capa: React.RefObject<HTMLDivElement | null> }) {
  const anclas = useContext(CtxAnclas);
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    camera.updateMatrixWorld();
    for (const el of capa.current?.children ?? []) {
      const b = el as HTMLElement;
      const o = anclas.get(Number(b.dataset.i));
      if (!o || o.userData.oculta) {
        b.style.visibility = "hidden";
        continue;
      }
      o.updateWorldMatrix(true, false);
      v.setFromMatrixPosition(o.matrixWorld).project(camera);
      b.style.visibility = "visible";
      b.style.transform = `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px) translate(-50%, -50%)`;
      b.style.zIndex = String(Math.round((1 - v.z) * 1000));
    }
  });
  return null;
}

/** Gotas o granos que se mueven según `paso`; cada uno guarda su semilla. */
export function Particulas({ n, color, tam, paso }: { n: number; color: string; tam: number; paso: (t: number, semilla: number, i: number) => P3 }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const o = useMemo(() => new THREE.Object3D(), []);
  const reloj = useRef(0);
  useFrame((_, dt) => {
    const m = ref.current;
    if (!m) return;
    reloj.current += Math.min(dt, 0.1);
    for (let i = 0; i < n; i++) {
      o.position.set(...paso(reloj.current, (i * 0.6180339) % 1, i));
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]} frustumCulled={false} raycast={() => null}>
      <sphereGeometry args={[tam, 6, 5]} />
      <meshStandardMaterial color={color} roughness={0.4} />
    </instancedMesh>
  );
}

function Luz() {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const sala = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = sala;
    scene.environmentIntensity = 0.55;
    invalidate();
    return () => {
      scene.environment = null;
      sala.dispose();
      pm.dispose();
    };
  }, [gl, scene, invalidate]);
  return null;
}

export type Orden = { tipo: "inicio" | "izquierda" | "derecha" | "acercar" | "alejar"; n: number };

/** Encuadre del equipo: hacia dónde mira la cámara (x, y) y a qué distancia, montado y con las piezas separadas. */
export type Vista = { x: [number, number]; y: [number, number]; d: [number, number] };

/** Posición de la cámara y punto al que mira para que quepa la máquina, montada (0) o separada (1). */
function encuadre({ x, y, d }: Vista, sep: number, lejos: number): [number, number, number, number, number, number] {
  const alto = y[0] + sep * (y[1] - y[0]);
  const lado = x[0] + sep * (x[1] - x[0]);
  const dist = (d[0] + sep * (d[1] - d[0])) * (sep > 0.5 ? Math.max(1, lejos * 0.9) : lejos);
  return [lado + dist * 0.5, alto + dist * (0.4 - sep * 0.2), dist * 0.77, lado, alto, 0];
}

function Camara({ vista, sep, orden, animar }: { vista: Vista; sep: number; orden: Orden | null; animar: boolean }) {
  const ref = useRef<CameraControls>(null);
  const primera = useRef(true);
  const ancho = useThree((s) => s.size.width / s.size.height);
  const lejos = Math.max(1, 0.98 / ancho); // en un lienzo estrecho hay que alejarse para que quepa a lo ancho
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    // La rueda del ratón sigue moviendo la página; para acercar están los botones y el pellizco
    c.mouseButtons.wheel = 0;
    c.mouseButtons.right = 0;
  }, []);
  // Al separar las piezas la máquina se hace alta: la cámara sube y se aleja
  useEffect(() => {
    void ref.current?.setLookAt(...encuadre(vista, sep, lejos), animar && !primera.current);
    primera.current = false;
  }, [vista, sep, lejos, animar]);
  useEffect(() => {
    const c = ref.current;
    if (!c || !orden) return;
    if (orden.tipo === "izquierda") void c.rotate(-Math.PI / 6, 0, animar);
    else if (orden.tipo === "derecha") void c.rotate(Math.PI / 6, 0, animar);
    else if (orden.tipo === "acercar") void c.dolly(0.8, animar);
    else if (orden.tipo === "alejar") void c.dolly(-0.8, animar);
    else void c.setLookAt(...encuadre(vista, sep, lejos), animar);
    // Solo responde a la orden: el resto de valores son los del momento
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orden]);
  return <CameraControls ref={ref} makeDefault minDistance={1.8} maxDistance={26} maxPolarAngle={1.62} smoothTime={animar ? 0.35 : 0} />;
}

export type PropsModelo = {
  sel: number | null;
  alPulsar: (i: number) => void;
  corte: boolean;
  /** 0 montada, 1 con las piezas separadas */
  sep: number;
  fase: Fase | null;
  orden: Orden | null;
  animar: boolean;
};

/** Lienzo de un equipo: luz, cámara, números de las piezas y qué se ha pulsado. Dentro va el modelo. */
export function Lienzo({
  titulo,
  piezas,
  vista,
  children,
  sel,
  alPulsar,
  corte,
  sep,
  fase,
  orden,
  animar,
}: PropsModelo & { titulo: string; piezas: number; vista: Vista; children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const ob = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    ob.observe(el);
    return () => ob.disconnect();
  }, []);
  const ctx = useMemo(() => ({ corte, sel }), [corte, sel]);
  const anclas = useMemo<Anclas>(() => new Map(), []);
  const capa = useRef<HTMLDivElement>(null);
  /** Al pulsar cuenta lo que se ve: se salta lo que está en el cuarto quitado. */
  const pulsar = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 6) return;
    for (const h of e.intersections) {
      const local = h.point;
      if (corte && !h.object.userData.entero && local.x > 0.001 && local.z > 0.001) continue;
      for (let o: THREE.Object3D | null = h.object; o; o = o.parent) {
        if (typeof o.userData.pieza === "number") {
          alPulsar(o.userData.pieza);
          return;
        }
      }
      return;
    }
  };
  return (
    <div ref={caja} className="absolute inset-0">
      <Canvas
        role="img"
        aria-label={`Modelo 3D: ${titulo}. Las piezas numeradas se explican en la lista.`}
        frameloop={!visible ? "never" : animar && fase ? "always" : "demand"}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        camera={{ position: [2.03, 2.33, 3.27], fov: 32, near: 0.1, far: 60 }}
        onCreated={({ gl }) => {
          gl.localClippingEnabled = true;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1;
          gl.setClearColor(0x000000, 0);
        }}
      >
        <Luz />
        <hemisphereLight args={["#ffffff", "#8a93a3", 1.1]} />
        <directionalLight position={[4, 6, 5]} intensity={1.5} />
        <directionalLight position={[-5, 3, 1]} intensity={0.5} />
        <Camara vista={vista} sep={sep} orden={orden} animar={animar} />
        <Ctx.Provider value={ctx}>
          <CtxAnclas.Provider value={anclas}>
            <group onClick={pulsar}>{children}</group>
            <Proyector capa={capa} />
          </CtxAnclas.Provider>
        </Ctx.Provider>
      </Canvas>
      {/* Los mismos números están en la lista, que es la que se usa con teclado y lector de pantalla */}
      <div ref={capa} aria-hidden className="pointer-events-none absolute inset-0 isolate">
        {Array.from({ length: piezas }, (_, i) => (
          <button
            key={i}
            type="button"
            tabIndex={-1}
            data-i={i}
            onClick={() => alPulsar(i)}
            style={{ visibility: "hidden" }}
            className={`pointer-events-auto absolute left-0 top-0 grid h-6 w-6 place-items-center rounded-full border text-xs font-semibold tabular-nums shadow-sm ${
              sel === i ? "border-accent bg-accent text-[var(--on-accent)]" : "border-ink bg-surface text-ink"
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
