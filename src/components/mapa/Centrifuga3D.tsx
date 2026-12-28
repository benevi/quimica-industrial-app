"use client";

// Centrífuga vertical de cesta en 3D para el mapa de planta: se gira, se ve en corte, se separan sus piezas y se sigue el
// ciclo de trabajo. Todo se dibuja con código (sólidos de revolución), sin modelos que descargar. El corte quita un cuarto
// de la máquina con dos planos fijos, así la cesta puede girar y se sigue viendo por dentro. Las piezas numeradas son las
// de `centrifuga` en src/content/equipos-planta.ts, en el mismo orden. Medidas en metros, sin escala con ningún equipo real.

import { CameraControls } from "@react-three/drei";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Fase } from "./ciclo-centrifuga";

type P2 = [number, number];
type P3 = [number, number, number];

/** Se quita lo que cumple x > 0 y z > 0, el cuarto que mira a la cámara. */
const CORTE = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)];
const SIN_CORTE: THREE.Plane[] = [];
const REALCE = "#2f5bea";
const Ctx = createContext<{ corte: boolean; sel: number | null }>({ corte: true, sel: null });
/** Puntos de la escena donde va cada número; `Proyector` lleva allí los botones, que están fuera del lienzo. */
type Anclas = Map<number, THREE.Object3D>;
const CtxAnclas = createContext<Anclas>(new Map());

type Mat = { color: string; metal?: number; rug?: number; pieza?: number; opacidad?: number };

function Material({ color, metal = 0, rug = 0.6, pieza, opacidad, entero }: Mat & { entero?: boolean }) {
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
      emissive={on ? REALCE : "#000000"}
      emissiveIntensity={on ? 0.45 : 0}
      clippingPlanes={corte && !entero ? CORTE : SIN_CORTE}
      clipIntersection
    />
  );
}

/** Pieza de revolución a partir de su sección cerrada [radio, altura]; al cortarla enseña la sección maciza. */
function Rev({ perfil, seg = 64, ...mat }: { perfil: P2[]; seg?: number } & Mat) {
  const { corte } = useContext(Ctx);
  const { solido, tapa } = useMemo(() => {
    // Un torno por cada lado de la sección, para que las aristas queden vivas
    const lados = perfil.map((a, i) => {
      const b = perfil[(i + 1) % perfil.length];
      return new THREE.LatheGeometry([new THREE.Vector2(...a), new THREE.Vector2(...b)], seg);
    });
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

const ACERO = { color: "#c0c7d0", metal: 0.7, rug: 0.34 };
const ACERO_CESTA = { color: "#8791a0", metal: 0.65, rug: 0.4 };
const AZUL = { color: "#2a56ad", metal: 0.1, rug: 0.4 };
const TORTA = "#efe6d2";
const LIQUIDO = "#5f8fe0";

// ── Secciones [radio, altura] ──
const rect = (r0: number, r1: number, y0: number, y1: number): P2[] => [[r0, y0], [r1, y0], [r1, y1], [r0, y1]];
const PARED = rect(0.68, 0.7, 0.34, 1.25);
const FONDO = rect(0.285, 0.68, 0.34, 0.36);
const BRIDA = rect(0.7, 0.76, 1.22, 1.25);
const FALDON = rect(0.6, 0.62, 0.28, 0.34);
const TOLVA: P2[] = [[0.27, -0.16], [0.285, -0.16], [0.285, 0.3], [0.475, 0.5], [0.46, 0.5], [0.27, 0.31]];
const BRIDA_TOLVA = rect(0.285, 0.33, -0.16, -0.13);
const CHARCO: P2[] = [[0.345, 0.361], [0.679, 0.361], [0.679, 0.42], [0.402, 0.42]];
const CESTA_PARED = rect(0.5, 0.515, 0.55, 1.1);
const CESTA_LABIO = rect(0.39, 0.515, 1.1, 1.118);
const CESTA_ARO = rect(0.455, 0.515, 0.532, 0.55);
const CUBO: P2[] = [[0, 0.5], [0.085, 0.5], [0.085, 0.6], [0.05, 0.64], [0, 0.64]];
const TELA = rect(0.491, 0.499, 0.551, 1.099);
const TAPA: P2[] = [[0, 1.33], [0.5, 1.31], [0.76, 1.252], [0.76, 1.275], [0.5, 1.332], [0, 1.352]];
const BIDON_PARED = rect(0.232, 0.24, -0.6, -0.2);
const MOTOR: P2[] = [[0, 0.28], [0.17, 0.28], [0.17, 0.78], [0.15, 0.82], [0, 0.82]];
const GROSOR = 0.12;

/** Cuánto sube (y) o se aparta (x) cada grupo al separar las piezas. */
const SEPARADO: Record<string, P3> = {
  carcasa: [0, 0, 0],
  cesta: [0, 1.0, 0],
  tela: [0, 1.66, 0],
  torta: [0, 2.32, 0],
  tapa: [0, 2.35, 0],
  rascador: [0.12, 3.15, 0],
  tubo: [0, 3.0, 0],
  motor: [-0.45, 0, 0],
};

/** Grupo que se mueve a su sitio cuando se separan las piezas. */
function Grupo({ id, sep, suave, children }: { id: string; sep: number; suave: boolean; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [sep, invalidate]);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const d = SEPARADO[id];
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

function Marca({ i, p, oculta = false }: { i: number; p: P3; oculta?: boolean }) {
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

/** Agujeros de la cesta: discos oscuros por fuera de la pared. */
function Agujeros() {
  const { corte } = useContext(Ctx);
  const ref = useRef<THREE.InstancedMesh>(null);
  const filas = 9;
  const col = 44;
  useEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    let n = 0;
    for (let f = 0; f < filas; f++) {
      for (let c = 0; c < col; c++) {
        const a = ((c + (f % 2) / 2) / col) * Math.PI * 2;
        o.position.set(Math.cos(a) * 0.517, 0.59 + f * 0.058, Math.sin(a) * 0.517);
        o.rotation.set(0, Math.PI / 2 - a, 0);
        o.updateMatrix();
        m.setMatrixAt(n++, o.matrix);
      }
    }
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, filas * col]} raycast={() => null}>
      <circleGeometry args={[0.013, 10]} />
      <meshBasicMaterial color="#1d232d" side={THREE.DoubleSide} clippingPlanes={corte ? CORTE : SIN_CORTE} clipIntersection />
    </instancedMesh>
  );
}

/** Gotas o granos que se mueven según `paso`; cada uno guarda su semilla. */
function Particulas({ n, color, tam, paso }: { n: number; color: string; tam: number; paso: (t: number, semilla: number, i: number) => P3 }) {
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

/** Gotas que salen de la cesta hacia la carcasa. */
const salpicar = (t: number, s: number, i: number): P3 => {
  const k = (t * 1.9 + s) % 1;
  // Junto a las dos caras del corte, que es donde se ven
  const lado = ((i * 0.77) % 1) * 0.16 + 0.015;
  const a = i % 2 ? -lado : Math.PI / 2 + lado;
  const r = 0.525 + k * 0.15;
  return [Math.cos(a) * r, 0.58 + ((i * 0.37) % 1) * 0.5 - k * k * 0.12, Math.sin(a) * r];
};
/** Chorro que cae del tubo y sale hacia la pared. */
const chorro = (t: number, s: number, i: number): P3 => {
  const k = (t * 1.5 + s) % 1;
  return [-0.07 + ((i % 5) - 2) * 0.006, 0.8 - k * k * 0.12, 0.33 + k * 0.14];
};
/** Torta que se despega y cae por la tolva al bidón. */
const caer = (t: number, s: number, i: number): P3 => {
  const k = (t * 0.75 + s) % 1;
  const y0 = 0.6 + ((i * 0.53) % 1) * 0.45;
  const y = y0 - k * (y0 + 0.4);
  const r = y > 0.5 ? 0.34 : y > 0.3 ? 0.2 + ((y - 0.3) / 0.2) * 0.14 : 0.2;
  const a = ((i * 0.29) % 1) * 1.3 - 0.35;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
};
/** Nitrógeno que llena la carcasa. */
const gas = (t: number, s: number, i: number): P3 => {
  const a = i * 2.399 + t * 0.25;
  const r = 0.08 + ((i * 0.71) % 1) * 0.36;
  return [Math.cos(a) * r, 1.22 - ((t * 0.14 + s) % 1) * 0.62, Math.sin(a) * r];
};

const GIRO: Record<Fase, number> = { inertizar: 0, alimentar: 2, centrifugar: 11, lavar: 7, escurrir: 14, descargar: 1.2 };
const ESCURRE: Fase[] = ["alimentar", "centrifugar", "lavar", "escurrir"];

function Maquina({ sep, fase, animar, alPulsar }: { sep: number; fase: Fase | null; animar: boolean; alPulsar: (i: number) => void }) {
  const { corte, sel } = useContext(Ctx);
  // Grosor de la torta en 20 pasos: crece al alimentar y baja al descargar, donde queda una capa fina
  const destino = fase === null || ESCURRE.includes(fase) ? 20 : fase === "descargar" ? 2 : 0;
  const [nivel, setNivel] = useState(20);
  const acumulado = useRef(20);
  const giro = useRef<THREE.Group>(null);
  const hoja = useRef<THREE.Group>(null);
  const vel = useRef(0);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => invalidate(), [corte, sel, invalidate]);
  useEffect(() => {
    if (fase === "alimentar") acumulado.current = 0;
    else if (fase === "descargar") acumulado.current = 20;
    else acumulado.current = destino;
    if (!animar) acumulado.current = destino;
    setNivel(Math.round(acumulado.current));
    invalidate();
  }, [fase, destino, animar, invalidate]);

  useFrame((_, dt0) => {
    const dt = Math.min(dt0, 0.1);
    const meta = fase && animar ? GIRO[fase] : 0;
    vel.current += (meta - vel.current) * Math.min(1, dt * 1.6);
    if (giro.current) giro.current.rotation.y += vel.current * dt;
    if (animar && (fase === "alimentar" || fase === "descargar") && acumulado.current !== destino) {
      const signo = Math.sign(destino - acumulado.current);
      acumulado.current += signo * dt * 2.6;
      if (signo * (destino - acumulado.current) < 0) acumulado.current = destino;
      const v = Math.round(acumulado.current);
      if (v !== nivel) setNivel(v);
    }
    if (hoja.current) {
      // La rasqueta espera cerca del centro y, al descargar, sigue la cara de la torta
      const x = fase === "descargar" ? 0.49 - (nivel / 20) * GROSOR - 0.115 : 0.16;
      hoja.current.position.x += (x - hoja.current.position.x) * (animar ? Math.min(1, dt * 4) : 1);
    }
  });

  const g = (nivel / 20) * GROSOR;
  const torta = useMemo(() => rect(0.49 - g, 0.49, 0.552, 1.098), [g]);
  const mojado = useMemo(() => rect(0.465 - g, 0.4895 - g, 0.56, 1.09), [g]);
  const enBidon = useMemo(() => rect(0, 0.23, -0.595, -0.595 + 0.03 + (1 - nivel / 20) * 0.3), [nivel]);
  const tubo = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.07, 1.72, 0.2),
          new THREE.Vector3(-0.07, 1.4, 0.2),
          new THREE.Vector3(-0.07, 0.95, 0.2),
          new THREE.Vector3(-0.07, 0.85, 0.23),
          new THREE.Vector3(-0.07, 0.81, 0.32),
        ]),
        40,
        0.032,
        16,
      ),
    [],
  );
  const bancada = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.32, -0.62).lineTo(0.78, -0.62).lineTo(0.78, 0.62).lineTo(-1.32, 0.62).closePath();
    const h = new THREE.Path();
    h.absarc(0, 0, 0.36, 0, Math.PI * 2, true);
    s.holes.push(h);
    return new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false, curveSegments: 40 });
  }, []);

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

  // Con la máquina entera y cerrada, lo de dentro no se ve: sus números tampoco
  const dentro = !corte && sep < 0.3;
  const moviendo = animar && fase !== null && sep === 0;
  const m = { sep, suave: animar };
  return (
    <group onClick={pulsar}>
      {/* Suelo, patas con amortiguadores y bancada */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.2, -0.605, 0]} raycast={() => null}>
        <circleGeometry args={[1.7, 64]} />
        <meshStandardMaterial color="#8c97a8" transparent opacity={0.22} roughness={1} />
      </mesh>
      {[[-1.2, -0.5], [-1.2, 0.5], [0.66, -0.5], [0.66, 0.5]].map(([x, z]) => (
        <group key={`${x},${z}`} position={[x, 0, z]} userData={{ entero: true }}>
          <mesh position={[0, -0.24, 0]}>
            <cylinderGeometry args={[0.05, 0.06, 0.72, 20]} />
            <Material {...ACERO} entero />
          </mesh>
          {[0.13, 0.155, 0.18, 0.205].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.055, 0.012, 8, 24]} />
              <Material color="#2a2f38" rug={0.7} entero />
            </mesh>
          ))}
        </group>
      ))}
      <mesh geometry={bancada} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.28, 0]} userData={{ entero: true }}>
        <Material {...AZUL} entero />
      </mesh>

      <Grupo id="carcasa" {...m}>
        {[PARED, FONDO, BRIDA, FALDON].map((p, i) => (
          <Rev key={i} perfil={p} {...ACERO} />
        ))}
        {(fase === null || ESCURRE.includes(fase)) && <Rev perfil={CHARCO} color={LIQUIDO} rug={0.15} />}
        {/* Salida del líquido */}
        <group userData={{ pieza: 5, entero: true }} rotation={[0, -1.95, 0]}>
          <mesh position={[0.8, 0.41, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.045, 0.24, 24]} />
            <Material {...ACERO} pieza={5} entero />
          </mesh>
          <mesh position={[0.92, 0.28, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.34, 24]} />
            <Material {...ACERO} pieza={5} entero />
          </mesh>
          <mesh position={[0.92, 0.12, 0]}>
            <cylinderGeometry args={[0.075, 0.075, 0.025, 24]} />
            <Material {...ACERO} pieza={5} entero />
          </mesh>
          <Marca i={5} p={[0.95, 0.42, 0]} />
        </group>
        {/* Descarga del sólido y bidón */}
        <group userData={{ pieza: 7 }}>
          <Rev perfil={TOLVA} {...ACERO} pieza={7} />
          <Rev perfil={BRIDA_TOLVA} {...ACERO} pieza={7} />
          <Marca i={7} p={[0.3, -0.05, 0.12]} />
        </group>
        <Rev perfil={BIDON_PARED} color="#4a6fb5" rug={0.5} />
        {fase === "descargar" && <Rev perfil={enBidon} color={TORTA} rug={0.95} />}
      </Grupo>

      <Grupo id="cesta" {...m}>
        <group ref={giro} userData={{ pieza: 2 }}>
          {[-Math.PI / 4, Math.PI / 4].map((a) => (
            <mesh key={a} position={[0, 0.541, 0]} rotation={[0, a, 0]} userData={{ entero: true }}>
              <boxGeometry args={[0.96, 0.03, 0.05]} />
              <Material {...ACERO_CESTA} pieza={2} entero />
            </mesh>
          ))}
          <Agujeros />
          {/* Marca en el labio, para que se note que gira */}
          <mesh position={[-0.45, 1.122, 0]} userData={{ entero: true }}>
            <boxGeometry args={[0.1, 0.008, 0.05]} />
            <Material color={REALCE} />
          </mesh>
        </group>
        <group userData={{ pieza: 2 }}>
          {[CESTA_PARED, CESTA_LABIO, CESTA_ARO].map((p, i) => (
            <Rev key={i} perfil={p} {...ACERO_CESTA} pieza={2} />
          ))}
          <Rev perfil={CUBO} {...ACERO_CESTA} pieza={2} seg={32} />
          <mesh position={[0, 0.3, 0]} userData={{ entero: true }}>
            <cylinderGeometry args={[0.045, 0.045, 0.42, 24]} />
            <Material {...ACERO_CESTA} pieza={2} entero />
          </mesh>
          <Marca i={2} p={[0, 1.14, 0.5]} oculta={dentro} />
        </group>
      </Grupo>

      <Grupo id="tela" {...m}>
        <group userData={{ pieza: 2 }}>
          <Rev perfil={TELA} color="#3f63d6" rug={0.9} pieza={2} />
        </group>
      </Grupo>

      <Grupo id="torta" {...m}>
        {nivel > 0 && (
          <group userData={{ pieza: 3 }}>
            <Rev perfil={torta} color={TORTA} rug={0.95} pieza={3} />
          </group>
        )}
        {(fase === "alimentar" || fase === "lavar") && <Rev perfil={mojado} color={LIQUIDO} rug={0.1} opacidad={0.55} />}
        <Marca i={3} p={[0.44, 0.92, 0.02]} oculta={dentro || nivel === 0} />
      </Grupo>

      <Grupo id="tapa" {...m}>
        <group userData={{ pieza: 1 }}>
          <Rev perfil={TAPA} {...ACERO} pieza={1} />
          {/* Mirilla y pernos (los del cuarto quitado no se dibujan) */}
          <mesh position={[-0.33, 1.345, -0.2]} userData={{ entero: true }}>
            <cylinderGeometry args={[0.1, 0.1, 0.05, 32]} />
            <Material {...AZUL} pieza={1} entero />
          </mesh>
          <mesh position={[-0.33, 1.372, -0.2]}>
            <cylinderGeometry args={[0.07, 0.07, 0.01, 32]} />
            <Material color="#bcd2e6" rug={0.05} />
          </mesh>
          {Array.from({ length: 16 }, (_, i) => ((i + 0.5) / 16) * Math.PI * 2)
            .filter((a) => !corte || !(Math.cos(a) > 0 && Math.sin(a) > 0))
            .map((a) => (
              <mesh key={a} position={[Math.cos(a) * 0.73, 1.275, Math.sin(a) * 0.73]} userData={{ entero: true }}>
                <cylinderGeometry args={[0.02, 0.02, 0.05, 6]} />
                <Material color="#5d6673" metal={0.5} rug={0.5} entero />
              </mesh>
            ))}
          {/* Enclavamiento de la tapa */}
          <mesh position={[-0.34, 1.29, 0.73]} rotation={[0, 0.43, 0]} userData={{ entero: true }}>
            <boxGeometry args={[0.16, 0.13, 0.09]} />
            <Material {...AZUL} pieza={1} entero />
          </mesh>
          <Marca i={1} p={[-0.34, 1.42, 0.7]} />
        </group>
      </Grupo>

      <Grupo id="tubo" {...m}>
        <group userData={{ pieza: 0, entero: true }}>
          <mesh geometry={tubo}>
            <Material {...ACERO} pieza={0} entero />
          </mesh>
          <mesh position={[-0.07, 1.72, 0.2]}>
            <cylinderGeometry args={[0.065, 0.065, 0.03, 24]} />
            <Material {...ACERO} pieza={0} entero />
          </mesh>
          <Marca i={0} p={[-0.07, 1.6, 0.24]} />
        </group>
      </Grupo>

      <Grupo id="rascador" {...m}>
        <group ref={hoja} position={[0.16, 0, -0.045]} userData={{ pieza: 4, entero: true }}>
          <mesh position={[0, 1.15, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 1.1, 16]} />
            <Material {...ACERO} pieza={4} entero />
          </mesh>
          <mesh position={[0.055, 0.83, 0]}>
            <boxGeometry args={[0.11, 0.48, 0.03]} />
            <Material color="#5d6673" metal={0.5} rug={0.45} pieza={4} entero />
          </mesh>
          <mesh position={[0, 1.6, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.24, 24]} />
            <Material {...AZUL} pieza={4} entero />
          </mesh>
          <Marca i={4} p={[0.02, dentro ? 1.6 : 0.72, 0.03]} />
        </group>
      </Grupo>

      <Grupo id="motor" {...m}>
        <group position={[-1.02, 0, 0]} userData={{ pieza: 6, entero: true }}>
          <MotorSuelto sel={sel === 6} />
          <Marca i={6} p={[0, 0.9, 0.1]} />
        </group>
      </Grupo>
      {/* Cubrecorreas: va del motor al eje de la cesta, por debajo de la bancada */}
      <mesh position={[-0.52, 0.14, 0]} userData={{ pieza: 6, entero: true }}>
        <boxGeometry args={[1.2, 0.1, 0.24]} />
        <Material color="#39414e" rug={0.6} pieza={6} entero />
      </mesh>

      {moviendo && ESCURRE.includes(fase) && <Particulas n={fase === "escurrir" ? 60 : 170} color={LIQUIDO} tam={0.0085} paso={salpicar} />}
      {moviendo && (fase === "alimentar" || fase === "lavar") && (
        <Particulas n={70} color={fase === "alimentar" ? "#cfd9ea" : LIQUIDO} tam={0.013} paso={chorro} />
      )}
      {moviendo && fase === "descargar" && nivel > 2 && <Particulas n={90} color={TORTA} tam={0.017} paso={caer} />}
      {moviendo && fase === "inertizar" && <Particulas n={110} color="#8a7cc8" tam={0.009} paso={gas} />}
    </group>
  );
}

/** El motor es de revolución, pero no está en el eje de la máquina: no se corta. */
function MotorSuelto({ sel }: { sel: boolean }) {
  return (
    <Ctx.Provider value={{ corte: false, sel: sel ? 6 : null }}>
      <Rev perfil={MOTOR} {...AZUL} pieza={6} seg={40} />
      {Array.from({ length: 20 }, (_, i) => (i / 20) * Math.PI * 2).map((a) => (
        <mesh key={a} position={[Math.cos(a) * 0.178, 0.54, Math.sin(a) * 0.178]} rotation={[0, -a, 0]}>
          <boxGeometry args={[0.03, 0.4, 0.008]} />
          <Material {...AZUL} pieza={6} />
        </mesh>
      ))}
    </Ctx.Provider>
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

/** Posición de la cámara y punto al que mira para que quepa la máquina, montada (0) o separada (1). */
function encuadre(sep: number, lejos: number): [number, number, number, number, number, number] {
  const y = 0.5 + sep * 1.75;
  const d = (5.4 + sep * 6) * (sep > 0.5 ? 1 : lejos);
  return [-0.16 + d * 0.5, y + d * (0.4 - sep * 0.2), d * 0.77, -0.16, y, 0];
}

function Camara({ sep, orden, animar }: { sep: number; orden: Orden | null; animar: boolean }) {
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
    void ref.current?.setLookAt(...encuadre(sep, lejos), animar && !primera.current);
    primera.current = false;
  }, [sep, lejos, animar]);
  useEffect(() => {
    const c = ref.current;
    if (!c || !orden) return;
    if (orden.tipo === "izquierda") void c.rotate(-Math.PI / 6, 0, animar);
    else if (orden.tipo === "derecha") void c.rotate(Math.PI / 6, 0, animar);
    else if (orden.tipo === "acercar") void c.dolly(0.8, animar);
    else if (orden.tipo === "alejar") void c.dolly(-0.8, animar);
    else void c.setLookAt(...encuadre(sep, lejos), animar);
    // Solo responde a la orden: el resto de valores son los del momento
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orden]);
  return <CameraControls ref={ref} makeDefault minDistance={1.8} maxDistance={18} maxPolarAngle={1.62} smoothTime={animar ? 0.35 : 0} />;
}

export default function Centrifuga3D({
  sel,
  alPulsar,
  corte,
  sep,
  fase,
  orden,
  animar,
}: {
  sel: number | null;
  alPulsar: (i: number) => void;
  corte: boolean;
  /** 0 montada, 1 con las piezas separadas */
  sep: number;
  fase: Fase | null;
  orden: Orden | null;
  animar: boolean;
}) {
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
  return (
    <div ref={caja} className="absolute inset-0">
      <Canvas
        role="img"
        aria-label="Modelo 3D de una centrífuga vertical de cesta. Las piezas numeradas se explican en la lista."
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
        <Camara sep={sep} orden={orden} animar={animar} />
        <Ctx.Provider value={ctx}>
          <CtxAnclas.Provider value={anclas}>
            <Maquina sep={sep} fase={fase} animar={animar} alPulsar={alPulsar} />
            <Proyector capa={capa} />
          </CtxAnclas.Provider>
        </Ctx.Provider>
      </Canvas>
      {/* Los mismos números están en la lista, que es la que se usa con teclado y lector de pantalla */}
      <div ref={capa} aria-hidden className="pointer-events-none absolute inset-0 isolate">
        {Array.from({ length: 8 }, (_, i) => (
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
