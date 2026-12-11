"use client";

// Resto de la planta: suelo, entreplanta, estructura, filtro-secador FN-551, centrífuga C-552, tanque de aguas madres
// T-541, bomba de vacío P-531, zona de materias primas (PPV de ácido acético y palé), bidón de anhídrido acético y bidones de producto. Lo que
// se ve por dentro o se mueve es geometría de código; bridas, patas, motores y bocas vienen de equipos.glb (Blender).

import { useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import { niveles, type State } from "@/sim/vidrio";
import { ACERO, ACERO_OSCURO, CHAPA, ESTRUCTURA, INOX, NEGRO, SUELO, VIDRIO, torno } from "./comun";
import { EQ, R, RED, Y_ENTREPLANTA, type V3 } from "./disposicion";
import { Pieza } from "./modelos";
import type { Pulsar } from "./tipos";

const CORTE_INI = (80 * Math.PI) / 180;
const CORTE_LEN = (270 * Math.PI) / 180;

const CAMISA_FN = new THREE.MeshStandardMaterial({ color: "#9a7466", metalness: 0.35, roughness: 0.55 });
const SOMBRA = new THREE.MeshBasicMaterial({ color: "#11161d", transparent: true, opacity: 0.3, depthWrite: false });
const INTERIOR = new THREE.MeshStandardMaterial({ color: "#5f6a79", metalness: 0.45, roughness: 0.55, side: THREE.BackSide });
const LIQUIDO = new THREE.MeshStandardMaterial({ color: "#8fbfe8", transparent: true, opacity: 0.7, roughness: 0.15 });
const AGUAS_MADRES = new THREE.MeshStandardMaterial({ color: "#9fb6e4", transparent: true, opacity: 0.75, roughness: 0.2 });
const TORTA = new THREE.MeshStandardMaterial({ color: "#d9d3c6", roughness: 0.95 });
const IBC_TANQUE = new THREE.MeshStandardMaterial({ color: "#cfd6de", transparent: true, opacity: 0.42, roughness: 0.6, depthWrite: false });
const IBC_LIQ = new THREE.MeshStandardMaterial({ color: "#9ed0f2", transparent: true, opacity: 0.8 });
const MARCA = new THREE.MeshBasicMaterial({ color: "#d9b52c" });
const CABLE_TIERRA = new THREE.MeshStandardMaterial({ color: "#d9b52c", roughness: 0.6 });
const ANH_MAT = new THREE.MeshStandardMaterial({ color: "#7b88a8", metalness: 0.3, roughness: 0.5 });
const BIDON = new THREE.MeshStandardMaterial({ color: "#aeb6c0", metalness: 0.2, roughness: 0.6 });
const TAPA_BIDON = new THREE.MeshStandardMaterial({ color: "#3a5bbf", roughness: 0.5 });

function Sombra({ p, r }: { p: [number, number, number]; r: number }) {
  return (
    <mesh position={[p[0], p[1] + 0.005, p[2]]} rotation={[-Math.PI / 2, 0, 0]} material={SOMBRA}>
      <circleGeometry args={[r, 28]} />
    </mesh>
  );
}

/** Medidas de la entreplanta: chapa de 8,8 × 4,85 m con el hueco del reactor, 3 cm de espesor y vigas debajo. */
const ENTREPLANTA = { x0: -4.4, x1: 4.4, z0: -2.45, z1: 2.4, espesor: 0.03, canto: 0.16 };

/** Vigas bajo la chapa: perímetro, dos vigas a lo largo y cuatro de través (dejan libre el hueco del reactor). */
function vigasEntreplanta(): { p: V3; s: V3 }[] {
  const { x0, x1, z0, z1, espesor, canto } = ENTREPLANTA;
  const y = Y_ENTREPLANTA - espesor - canto / 2;
  const ancho = 0.1;
  const largoX = x1 - x0;
  const largoZ = z1 - z0;
  const zc = (z0 + z1) / 2;
  const out: { p: V3; s: V3 }[] = [
    { p: [0, y, z0], s: [largoX, canto, ancho] },
    { p: [0, y, z1], s: [largoX, canto, ancho] },
    { p: [x0, y, zc], s: [ancho, canto, largoZ] },
    { p: [x1, y, zc], s: [ancho, canto, largoZ] },
  ];
  const hueco = R.rCamisa + 0.2;
  for (const z of [-hueco, hueco]) out.push({ p: [0, y, z], s: [largoX, canto * 0.8, ancho * 0.8] });
  for (const x of [-2.2, -hueco, hueco, 2.2]) out.push({ p: [x, y, zc], s: [ancho * 0.8, canto * 0.8, largoZ] });
  return out;
}

/** Suelo, entreplanta de chapa lagrimada con su hueco para el reactor, pilares, barandillas y el soporte de las redes. */
function Estructura({ pulsar, chapa: verChapa }: { pulsar: Pulsar; chapa: boolean }) {
  const chapa = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-4.4, -2.45);
    sh.lineTo(4.4, -2.45);
    sh.lineTo(4.4, 2.4);
    sh.lineTo(-4.4, 2.4);
    sh.lineTo(-4.4, -2.45);
    const h = new THREE.Path();
    h.absarc(0, 0, R.rCamisa + 0.08, 0, Math.PI * 2, true);
    sh.holes.push(h);
    // Extruida hacia abajo: la cara de arriba queda a la altura de la entreplanta; sus UV son metros (para el relieve)
    const g = new THREE.ExtrudeGeometry(sh, { depth: ENTREPLANTA.espesor, bevelEnabled: false, curveSegments: 40 });
    g.rotateX(Math.PI / 2);
    return g;
  }, []);
  const vigas = useMemo(vigasEntreplanta, []);
  const pilares: [number, number][] = [
    [-4.4, -2.45],
    [4.4, -2.45],
    [-4.4, 2.4],
    [4.4, 2.4],
    [0, -2.45],
  ];
  return (
    <group>
      <mesh name="suelo" rotation={[-Math.PI / 2, 0, 0]} material={SUELO} position={[0, 0, 0.6]}>
        <planeGeometry args={[16, 13]} />
      </mesh>
      {/* Entreplanta de chapa lagrimada (se pulsa como la entreplanta y tapa lo que hay debajo) con sus vigas */}
      <group userData={{ noTapaValvulas: true }} {...pulsar("entreplanta")}>
        {/* Oculta, ni se ve ni se pulsa: se pulsa lo que hay debajo */}
        <mesh name="chapa" geometry={chapa} material={CHAPA} position={[0, Y_ENTREPLANTA, 0]} visible={verChapa} raycast={verChapa ? THREE.Mesh.prototype.raycast : () => null} />
        {vigas.map((v, i) => (
          <mesh key={i} material={ESTRUCTURA} position={v.p}>
            <boxGeometry args={v.s} />
          </mesh>
        ))}
      </group>
      {/* Pilares y barandillas: también se pulsan como la entreplanta */}
      <group userData={{ noTapaValvulas: true }} {...pulsar("entreplanta")}>
      {pilares.map(([x, z]) => (
        <mesh key={`${x},${z}`} material={ESTRUCTURA} position={[x, Y_ENTREPLANTA / 2, z]}>
          <boxGeometry args={[0.14, Y_ENTREPLANTA, 0.14]} />
        </mesh>
      ))}
      {/* Barandillas: solo al fondo y a los lados (por delante dejan ver) */}
      {[
        { p: [0, Y_ENTREPLANTA + 1.05, -2.45] as const, s: [8.8, 0.04, 0.04] as const },
        { p: [0, Y_ENTREPLANTA + 0.55, -2.45] as const, s: [8.8, 0.03, 0.03] as const },
        { p: [-4.4, Y_ENTREPLANTA + 1.05, 0] as const, s: [0.04, 0.04, 4.85] as const },
        { p: [4.4, Y_ENTREPLANTA + 1.05, 0] as const, s: [0.04, 0.04, 4.85] as const },
      ].map((b, i) => (
        <mesh key={i} material={ESTRUCTURA} position={[...b.p]}>
          <boxGeometry args={[...b.s]} />
        </mesh>
      ))}
      {[-4.4, -2.2, 0, 2.2, 4.4].map((x) => (
        <mesh key={x} material={ESTRUCTURA} position={[x, Y_ENTREPLANTA + 0.53, -2.45]}>
          <boxGeometry args={[0.04, 1.05, 0.04]} />
        </mesh>
      ))}
      </group>
      {/* Pórtico de las redes de servicios */}
      <group {...pulsar("servicios")}>
      {[RED.x0 - 0.15, 0, RED.x1 + 0.15].map((x) => (
        <group key={x}>
          <mesh material={ESTRUCTURA} position={[x, (Y_ENTREPLANTA + RED.n2 + 0.2) / 2, RED.z - 0.15]}>
            <boxGeometry args={[0.12, RED.n2 + 0.2 - Y_ENTREPLANTA, 0.12]} />
          </mesh>
          <mesh material={ESTRUCTURA} position={[x, RED.n2 + 0.15, RED.z]}>
            <boxGeometry args={[0.12, 0.08, 0.4]} />
          </mesh>
          <mesh material={ESTRUCTURA} position={[x, RED.ap - 0.12, RED.z]}>
            <boxGeometry args={[0.12, 0.08, 0.4]} />
          </mesh>
        </group>
      ))}
      <mesh material={ESTRUCTURA} position={[0, RED.n2 + 0.15, RED.z - 0.15]}>
        <boxGeometry args={[RED.x1 - RED.x0 + 0.4, 0.08, 0.08]} />
      </mesh>
      </group>
      <Sombra p={[0, 0, 0]} r={1.4} />
    </group>
  );
}

/** Capas del FN-551 que se ven en el corte (alturas en m desde el suelo). Lo usan la escena y sus etiquetas. */
export function capasFN(s: State) {
  const n = niveles(s)["FN-551"];
  const r = 0.85;
  const yFondo = 0.55;
  const area = Math.PI * r * r;
  // Torta: densidad aparente ~0,55 kg/L; se exagera un poco para que se vea.
  const hTorta = Math.min(0.7, (n.solidoKg / 550 / area) * 1.4);
  const liquidoL = Math.max(0, n.litros - n.solidoKg / 1.3);
  const hLiq = Math.min(1.1 - hTorta, liquidoL / 1000 / area);
  const seca = n.aspecto === "torta" && liquidoL < 5;
  return { n, r, yFondo, hTorta, hLiq, liquidoL, seca, yTorta: yFondo + 0.02 };
}

const PLACA = new THREE.MeshStandardMaterial({ color: "#9aa4b1", metalness: 0.5, roughness: 0.5, side: THREE.DoubleSide });
const TELA_C = new THREE.MeshStandardMaterial({ color: "#46557a", roughness: 0.9, side: THREE.DoubleSide });
const TORTA_C = new THREE.MeshStandardMaterial({ color: "#ddd6c8", roughness: 0.95, side: THREE.DoubleSide });
const TORTA_HUMEDA_C = new THREE.MeshStandardMaterial({ color: "#cfc6b4", roughness: 0.8, side: THREE.DoubleSide });
const LIQUIDO_C = new THREE.MeshStandardMaterial({ color: "#6fa7e6", transparent: true, opacity: 0.6, roughness: 0.15, side: THREE.DoubleSide, depthWrite: false });
const SUSPENSION_C = new THREE.MeshStandardMaterial({ color: "#c7d0db", transparent: true, opacity: 0.85, roughness: 0.3, side: THREE.DoubleSide, depthWrite: false });

/** Capa cilíndrica cortada como el casco (sin la cuña que mira a la cámara), con sus dos caras de corte: se ve en sección. */
function CapaCorte({ r, y0, y1, material }: { r: number; y0: number; y1: number; material: THREE.Material }) {
  const h = Math.max(0.002, y1 - y0);
  const cara = useMemo(() => {
    const sh = new THREE.Shape([new THREE.Vector2(0, y0), new THREE.Vector2(r, y0), new THREE.Vector2(r, y0 + h), new THREE.Vector2(0, y0 + h)]);
    return new THREE.ShapeGeometry(sh);
  }, [r, y0, h]);
  return (
    <group>
      <mesh material={material} position={[0, y0 + h / 2, 0]}>
        <cylinderGeometry args={[r, r, h, 40, 1, false, CORTE_INI, CORTE_LEN]} />
      </mesh>
      {[CORTE_INI, CORTE_INI + CORTE_LEN].map((phi) => (
        <mesh key={phi} geometry={cara} material={material} rotation={[0, phi - Math.PI / 2, 0]} />
      ))}
    </group>
  );
}

/** Filtro-secador FN-551 (Nutsche agitado) en corte: placa filtrante con su tela, torta, líquido encima y las palas. */
function FN551({ s, animar, pulsar }: { s: State; animar: boolean; pulsar: Pulsar }) {
  const { n, r, yFondo, hTorta, hLiq, seca, yTorta } = capasFN(s);
  const [x, , z] = EQ.fn551;
  const geo = useMemo(
    () => ({
      casco: torno(
        [
          [0.0001, 1.95],
          [0.35, 1.93],
          [0.7, 1.84],
          [r, 1.72],
          [r, 0.3],
          [0.0001, 0.3],
        ],
        CORTE_INI,
        CORTE_LEN,
        40,
      ),
      interior: torno(
        [
          [r - 0.03, 0.32],
          [r - 0.03, 1.7],
          [0.68, 1.81],
          [0.0001, 1.91],
        ],
        CORTE_INI,
        CORTE_LEN,
        40,
      ),
    }),
    [r],
  );
  const palas = useRef<THREE.Group>(null);
  const alturaPalas = s.fn.palasAbajo ? yTorta + Math.max(0.05, hTorta - 0.05) : yTorta + Math.max(0.35, hTorta + 0.2);
  useFrame((_, dt) => {
    if (!palas.current) return;
    if (animar && s.fn.palas) palas.current.rotation.y += dt * 0.8;
    const d = alturaPalas - palas.current.position.y;
    palas.current.position.y += Math.abs(d) < 0.005 ? d : d * Math.min(1, dt * 2);
  });
  const camisaOn = s.fn.camisaOn;
  const ri = r - 0.035;
  const yLiq0 = yTorta + hTorta;
  return (
    <group position={[x, 0, z]} {...pulsar("FN-551")}>
      <Sombra p={[0, 0, 0]} r={1.05} />
      <mesh geometry={geo.casco} material={camisaOn ? CAMISA_FN : INOX} />
      <mesh geometry={geo.interior} material={INTERIOR} />
      {/* Placa filtrante perforada con la tela encima; debajo, la cámara del filtrado */}
      <CapaCorte r={ri} y0={yFondo - 0.05} y1={yFondo} material={PLACA} />
      <CapaCorte r={ri} y0={yFondo} y1={yTorta} material={TELA_C} />
      {hTorta > 0.005 && <CapaCorte r={ri} y0={yTorta} y1={yTorta + hTorta} material={seca ? TORTA_C : TORTA_HUMEDA_C} />}
      {hLiq > 0.005 && <CapaCorte r={ri - 0.005} y0={yLiq0} y1={yLiq0 + hLiq} material={n.aspecto === "torta" ? LIQUIDO_C : SUSPENSION_C} />}
      {/* Palas */}
      <mesh material={ACERO} position={[0, 1.55, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.9, 10]} />
      </mesh>
      <group ref={palas} position={[0, alturaPalas, 0]}>
        {[0, 1].map((k) => (
          <mesh key={k} material={ACERO} rotation={[0, (k * Math.PI) / 2, 0.12]}>
            <boxGeometry args={[1.45, 0.05, 0.09]} />
          </mesh>
        ))}
      </group>
      {/* Bridas, patas, motorreductor de las palas, cilindros hidráulicos, bocas y descarga (equipos.glb) */}
      <Suspense fallback={null}>
        <Pieza nodo="FN-551" />
      </Suspense>
    </group>
  );
}

/** Centrífuga vertical C-552: carcasa en corte, cesta que gira y torta pegada a la pared. */
function C552({ s, animar, pulsar }: { s: State; animar: boolean; pulsar: Pulsar }) {
  const n = niveles(s)["C-552"];
  const [x, , z] = EQ.c552;
  const rc = 0.5;
  const hc = 0.6;
  const yc = 0.45;
  const espesor = Math.min(0.22, (n.solidoKg / 550 / (2 * Math.PI * rc * hc)) * 1.3);
  const liquidoL = Math.max(0, n.litros - n.solidoKg / 1.3);
  const geo = useMemo(
    () => ({
      casco: torno(
        [
          [0.0001, 1.3],
          [0.42, 1.3],
          [0.66, 1.18],
          [0.66, 0.3],
          [0.0001, 0.3],
        ],
        CORTE_INI,
        CORTE_LEN,
        36,
      ),
      cesta: new THREE.CylinderGeometry(rc, rc, hc, 32, 1, true),
    }),
    [],
  );
  const cesta = useRef<THREE.Group>(null);
  const rpm = s.cf.rpm;
  useFrame((_, dt) => {
    if (cesta.current && animar && rpm > 1) cesta.current.rotation.y += dt * Math.min(14, rpm / 60);
  });
  const rasq = s.cf.rasqueteoFin !== null;
  return (
    <group position={[x, 0, z]} {...pulsar("C-552")}>
      <Sombra p={[0, 0, 0]} r={0.9} />
      <mesh geometry={geo.casco} material={INOX} />
      <group ref={cesta} position={[0, yc + hc / 2, 0]}>
        <mesh geometry={geo.cesta} material={ACERO_OSCURO} />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <mesh key={k} material={ACERO} position={[rc * Math.cos((k * Math.PI) / 3), 0, rc * Math.sin((k * Math.PI) / 3)]}>
            <boxGeometry args={[0.04, hc, 0.04]} />
          </mesh>
        ))}
        {espesor > 0.004 && (
          <mesh material={TORTA}>
            <cylinderGeometry args={[rc - 0.01, rc - 0.01, hc - 0.04, 32, 1, true, 0, Math.PI * 2]} />
          </mesh>
        )}
        {espesor > 0.004 && (
          <mesh material={TORTA}>
            <cylinderGeometry args={[rc - espesor, rc - espesor, hc - 0.04, 32, 1, true]} />
          </mesh>
        )}
      </group>
      {liquidoL > 3 && (
        <mesh material={n.aspecto === "torta" ? AGUAS_MADRES : LIQUIDO} position={[0, yc + 0.06, 0]}>
          <cylinderGeometry args={[rc - espesor - 0.01, rc - espesor - 0.01, Math.min(0.5, liquidoL / 1000 / 0.6) + 0.02, 28]} />
        </mesh>
      )}
      {/* Rasqueta */}
      <mesh material={NEGRO} position={[rasq ? rc - espesor - 0.05 : 0.25, yc + hc / 2, 0.1]}>
        <boxGeometry args={[0.04, hc - 0.1, 0.12]} />
      </mesh>
      {/* Salida lateral de sólidos hacia el FN-551 */}
      <mesh material={INOX} position={[0.62, 0.9, 0.3]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.09, 0.09, 0.12, 16]} />
      </mesh>
      {/* Bancada azul con amortiguadores, motor y cubrecorreas, brida de la tapa y bocas (equipos.glb) */}
      <Suspense fallback={null}>
        <Pieza nodo="C-552" />
      </Suspense>
    </group>
  );
}

/** Tanque de aguas madres T-541 en corte. */
function T541({ s, pulsar }: { s: State; pulsar: Pulsar }) {
  const n = niveles(s)["T-541"];
  const [x, , z] = EQ.t541;
  const r = EQ.rT541;
  const h = EQ.hT541;
  const geo = useMemo(
    () => ({
      casco: torno(
        [
          [0.0001, h + 0.15],
          [r * 0.7, h + 0.1],
          [r, h],
          [r, 0.25],
          [0.0001, 0.25],
        ],
        CORTE_INI,
        CORTE_LEN,
        40,
      ),
      interior: torno(
        [
          [r - 0.02, 0.27],
          [r - 0.02, h - 0.02],
        ],
        CORTE_INI,
        CORTE_LEN,
        40,
      ),
    }),
    [r, h],
  );
  const hL = Math.min(h - 0.3, n.fraccion * (h - 0.3));
  return (
    <group position={[x, 0, z]} {...pulsar("T-541")}>
      <Sombra p={[0, 0, 0]} r={1.0} />
      <mesh geometry={geo.casco} material={INOX} />
      <mesh geometry={geo.interior} material={INTERIOR} />
      {hL > 0.01 && (
        <mesh material={AGUAS_MADRES} position={[0, 0.27 + hL / 2, 0]}>
          <cylinderGeometry args={[r - 0.025, r - 0.025, hL, 36, 1, false, CORTE_INI, CORTE_LEN]} />
        </mesh>
      )}
      {/* Patas, refuerzos, boca de hombre y tubuladuras (equipos.glb) */}
      <Suspense fallback={null}>
        <Pieza nodo="T-541" />
      </Suspense>
    </group>
  );
}

/** Bomba de vacío P-531 (anillo líquido) con su motor y el ventilador que gira si está en marcha. */
function P531({ s, animar, pulsar }: { s: State; animar: boolean; pulsar: Pulsar }) {
  const [x, y, z] = EQ.p531;
  const vent = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (vent.current && animar && s.bombaVacio) vent.current.rotation.x += dt * 20;
  });
  return (
    <group position={[x, y, z]} {...pulsar("P-531")}>
      {/* Bancada, bomba de anillo líquido y motor azul (equipos.glb); el ventilador gira si está en marcha */}
      <Suspense fallback={null}>
        <Pieza nodo="P-531" />
      </Suspense>
      <mesh ref={vent} material={NEGRO} position={[0.79, 0.34, 0]}>
        <boxGeometry args={[0.03, 0.3, 0.06]} />
      </mesh>
    </group>
  );
}

/** Punto de tierra junto a la toma de carga y sitio de la pinza en la jaula del PPV. */
const TIERRA: V3 = [-4.92, 0.45, 1.2];
const PINZA_PPV: V3 = [EQ.ibc[0] + 0.5, 1.08, EQ.ibc[2] + 0.3];

/** Cable de tierra (amarillo) entre dos puntos, con su comba. */
function Cable({ a, b }: { a: V3; b: V3 }) {
  const geo = useMemo(() => {
    const m = new THREE.Vector3((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 0.25, (a[2] + b[2]) / 2);
    const curva = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), m, new THREE.Vector3(...b));
    return new THREE.TubeGeometry(curva, 20, 0.012, 6, false);
  }, [a, b]);
  return <mesh geometry={geo} material={CABLE_TIERRA} />;
}

/**
 * Zona de materias primas, en el suelo y aparte de la planta: marcas amarillas en el suelo, el PPV de ácido acético (contenedor de
 * 1000 L con jaula, el IBC de otras plantas) con su lanza, su manguera y la pinza de tierra, y el sitio del palé.
 */
function ZonaMateriasPrimas({ s, pulsar }: { s: State; pulsar: Pulsar }) {
  const [x, y, z] = EQ.ibc;
  const f = Math.max(0, Math.min(1, s.ibcLitros / 1000));
  const jaula = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.0, 1.0, 1.15, 3, 3, 3)), []);
  const zona = { x0: -7.35, x1: -5.45, z0: 0.05, z1: 3.55 };
  const lineas: { p: V3; s: V3 }[] = [
    { p: [(zona.x0 + zona.x1) / 2, 0.006, zona.z0], s: [zona.x1 - zona.x0, 0.004, 0.08] },
    { p: [(zona.x0 + zona.x1) / 2, 0.006, zona.z1], s: [zona.x1 - zona.x0, 0.004, 0.08] },
    { p: [zona.x0, 0.006, (zona.z0 + zona.z1) / 2], s: [0.08, 0.004, zona.z1 - zona.z0] },
    { p: [zona.x1, 0.006, (zona.z0 + zona.z1) / 2], s: [0.08, 0.004, zona.z1 - zona.z0] },
    { p: [(zona.x0 + zona.x1) / 2, 0.006, 1.85], s: [zona.x1 - zona.x0, 0.004, 0.05] },
  ];
  return (
    <group>
      <group raycast={() => null}>
        {lineas.map((l, i) => (
          <mesh key={i} material={MARCA} position={l.p}>
            <boxGeometry args={l.s} />
          </mesh>
        ))}
      </group>
      {/* Toma de carga: soporte de la tubería fija, con el punto de tierra */}
      <mesh material={ACERO_OSCURO} position={[-5.0, 0.65, 1.2]}>
        <boxGeometry args={[0.08, 1.3, 0.08]} />
      </mesh>
      <mesh material={ACERO} position={TIERRA}>
        <boxGeometry args={[0.06, 0.1, 0.12]} />
      </mesh>
      <group position={[x, y, z]} {...pulsar("IBC")}>
        <mesh material={ACERO_OSCURO} position={[0, 0.07, 0]}>
          <boxGeometry args={[1.05, 0.14, 1.2]} />
        </mesh>
        <mesh material={IBC_TANQUE} position={[0, 0.65, 0]}>
          <boxGeometry args={[0.94, 0.98, 1.08]} />
        </mesh>
        {f > 0.005 && (
          <mesh material={IBC_LIQ} position={[0, 0.17 + (0.96 * f) / 2, 0]}>
            <boxGeometry args={[0.9, 0.96 * f, 1.04]} />
          </mesh>
        )}
        <lineSegments geometry={jaula} position={[0, 0.65, 0]}>
          <lineBasicMaterial color="#8a93a3" />
        </lineSegments>
        {/* Tapón y lanza de aspiración */}
        <mesh material={ACERO} position={[0, 1.2, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.08, 16]} />
        </mesh>
        <mesh material={ACERO} position={[0, 1.35, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.3, 10]} />
        </mesh>
        {s.pinzas.ibc && (
          <mesh material={NEGRO} position={[0.5, 1.1, 0.3]}>
            <boxGeometry args={[0.05, 0.1, 0.12]} />
          </mesh>
        )}
      </group>
      {s.pinzas.ibc && <Cable a={PINZA_PPV} b={TIERRA} />}
    </group>
  );
}

/** Bidón de anhídrido acético. */
function ANH({ s, pulsar }: { s: State; pulsar: Pulsar }) {
  const [x, y, z] = EQ.anhidrido;
  return (
    <group position={[x, y, z]} {...pulsar("ANH")}>
      <mesh material={ANH_MAT} position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.9, 24]} />
      </mesh>
      {[0.15, 0.75].map((h) => (
        <mesh key={h} material={ACERO_OSCURO} position={[0, h, 0]}>
          <torusGeometry args={[0.305, 0.012, 6, 28]} />
        </mesh>
      ))}
      <mesh material={ACERO} position={[0, 0.93, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.06, 12]} />
      </mesh>
      {s.pinzas.anhidrido && (
        <mesh material={NEGRO} position={[0.08, 0.95, 0]}>
          <boxGeometry args={[0.07, 0.08, 0.14]} />
        </mesh>
      )}
    </group>
  );
}

/** Bidones de producto envasado junto al FN-551 y el que se está llenando bajo la descarga. */
function Bidones({ s, pulsar }: { s: State; pulsar: Pulsar }) {
  const llenos = s.envasado.bidones;
  const llenando = s.tareas.some((t) => t.tipo === "bidon");
  return (
    <group {...pulsar("bidones")}>
      {llenando && (
        <group position={[3.2, 0, 2.0]}>
          <mesh material={BIDON} position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.6, 20]} />
          </mesh>
        </group>
      )}
      {llenos.map((_, i) => (
        <group key={i} position={[3.55 + (i % 3) * 0.5, 0, 2.9 + Math.floor(i / 3) * 0.5]}>
          <mesh material={BIDON} position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.6, 20]} />
          </mesh>
          <mesh material={TAPA_BIDON} position={[0, 0.62, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.04, 20]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function Equipos3D({ s, animar, pulsar, chapa }: { s: State; animar: boolean; pulsar: Pulsar; chapa: boolean }) {
  return (
    <group>
      <Estructura pulsar={pulsar} chapa={chapa} />
      <FN551 s={s} animar={animar} pulsar={pulsar} />
      <C552 s={s} animar={animar} pulsar={pulsar} />
      <T541 s={s} pulsar={pulsar} />
      <P531 s={s} animar={animar} pulsar={pulsar} />
      <ZonaMateriasPrimas s={s} pulsar={pulsar} />
      <ANH s={s} pulsar={pulsar} />
      <Bidones s={s} pulsar={pulsar} />
      {/* Vidrio de la mirilla del FN-551 (decorativo) */}
      <mesh material={VIDRIO} position={[EQ.fn551[0] + 0.3, 1.97, EQ.fn551[2] - 0.2]} {...pulsar("FN-551")}>
        <cylinderGeometry args={[0.07, 0.07, 0.03, 16]} />
      </mesh>
    </group>
  );
}
