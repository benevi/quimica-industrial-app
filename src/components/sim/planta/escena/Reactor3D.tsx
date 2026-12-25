"use client";

// Reactor vitrificado R-501 en corte: se quita una cuña de la pared para ver el esmalte azul de dentro, el líquido con
// su vórtice, el agitador girando, los cristales y la camisa con su vapor o su agua.

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import { claves, niveles, producto, type State } from "@/sim/vidrio";
import { P } from "@/sim/vidrio/parametros";
import { ACERO, ACERO_OSCURO, AZUL_EQUIPO, BLANCO, ESMALTE, ESMALTE_PIEZA, PINTURA, azar, texturaPunto, torno } from "./comun";
import { EQ, R, Y_ENTREPLANTA, nivelR, radioR, yTapa } from "./disposicion";
import { useModelo } from "./modelos";
import type { Pulsar } from "./tipos";

const PHI1 = R.corteIni;
const PHI2 = R.corteIni + R.corteLen;

/** Perfil interior del reactor entre dos alturas (r, y). */
function perfil(yA: number, yB: number, dr = 0, n = 40): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const y = yA + ((yB - yA) * i) / n;
    out.push([radioR(y) + dr, y]);
  }
  return out;
}

/** Tapa de corte en el plano del ángulo φ: polígono en (r, y). */
function TapaCorte({ puntos, phi, material }: { puntos: [number, number][]; phi: number; material: THREE.Material }) {
  const geo = useMemo(() => {
    const sh = new THREE.Shape(puntos.map(([r, y]) => new THREE.Vector2(r, y)));
    return new THREE.ShapeGeometry(sh);
  }, [puntos]);
  return <mesh geometry={geo} material={material} rotation={[0, phi - Math.PI / 2, 0]} />;
}

/** Kilos de cristal con los que la suspensión ya se ve blanca como la leche. */
const KG_LECHOSO = 220;

/**
 * Color del líquido según lo que hay dentro. Con cristales, el tinte pasa del azul claro de la disolución transparente al
 * blanco lechoso de una suspensión espesa a medida que crece la masa de cristal (`fCristal`, de 0 a 1).
 */
function colorLiquido(aspecto: string, fCristal: number): { color: THREE.Color; opacidad: number } {
  const claro = new THREE.Color("#7fc0ec");
  if (aspecto === "sólido sin disolver") return { color: new THREE.Color("#9fcff0"), opacidad: 0.6 };
  if (aspecto === "suspensión" || aspecto === "turbidez incipiente") {
    const f = Math.max(aspecto === "suspensión" ? 0.25 : 0.12, fCristal);
    return { color: claro.lerp(new THREE.Color("#f2f1ec"), f), opacidad: 0.55 + 0.4 * f };
  }
  return { color: claro, opacidad: 0.55 };
}

const MADERA = new THREE.MeshStandardMaterial({ color: "#7a5f45", roughness: 0.9 });
const SACO = new THREE.MeshStandardMaterial({ color: "#a98f6b", roughness: 0.95 });
const SACO_BANDA = new THREE.MeshStandardMaterial({ color: "#3d5189", roughness: 0.9 });
const CHAPA = new THREE.MeshStandardMaterial({ color: "#6d7684", metalness: 0.4, roughness: 0.6 });
const BARANDA = new THREE.MeshStandardMaterial({ color: "#d4a62a", roughness: 0.6 });
/** Giro de la plataforma de carga: su lado −z mira al reactor (la boca está a 340°). */
const ANG_PLAT = (340 * Math.PI) / 180;

/** Europalé de madera (1,2 × 0,8 m): tablas arriba y tacos debajo. */
function Pale() {
  return (
    <group>
      {[-0.5, 0, 0.5].map((x) =>
        [-0.32, 0, 0.32].map((z) => (
          <mesh key={`${x},${z}`} material={MADERA} position={[x, 0.03, z]}>
            <boxGeometry args={[0.12, 0.08, 0.12]} />
          </mesh>
        )),
      )}
      {[-0.32, 0, 0.32].map((z) => (
        <mesh key={z} material={MADERA} position={[0, 0.08, z]}>
          <boxGeometry args={[1.2, 0.022, 0.1]} />
        </mesh>
      ))}
      {[-0.34, -0.17, 0, 0.17, 0.34].map((z) => (
        <mesh key={z} material={MADERA} position={[0, 0.1, z]}>
          <boxGeometry args={[1.2, 0.02, 0.12]} />
        </mesh>
      ))}
    </group>
  );
}

/** Saco de 20 kg (0,58 × 0,38 m), abombado, con una banda impresa. */
function Saco({ position, giro = 0 }: { position: [number, number, number]; giro?: number }) {
  return (
    <group position={position} rotation={[0, giro, 0]}>
      <RoundedBox args={[0.56, 0.13, 0.37]} radius={0.055} smoothness={3} material={SACO} />
      <mesh material={SACO_BANDA} position={[0.12, 0, 0]}>
        <boxGeometry args={[0.07, 0.122, 0.372]} />
      </mesh>
    </group>
  );
}

const LUZ_ON = new THREE.MeshStandardMaterial({ color: "#fff6e2", emissive: "#fff1d0", emissiveIntensity: 1.6, roughness: 0.3 });
const LUZ_OFF = new THREE.MeshStandardMaterial({ color: "#4b5260", roughness: 0.4, metalness: 0.2 });
const VISOR = new THREE.MeshStandardMaterial({ color: "#6d8fb3", transparent: true, opacity: 0.7, roughness: 0.05, metalness: 0.1 });
const CONO = new THREE.MeshBasicMaterial({ color: "#fff3d8", transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });

/**
 * Mirilla de la tapa del R-501 (visor de vidrio con su brida) y la luz de mirilla al lado, en su propia boca. Con la luz
 * encendida, la lámpara brilla, un cono de luz baja hasta el líquido y una luz puntual alumbra el interior.
 */
function Mirilla({ s, luz, pulsar }: { s: State; luz: boolean; pulsar: Pulsar }) {
  const m = EQ.mirilla;
  const l = EQ.luzMirilla;
  const litros = niveles(s)["R-501"].litros;
  const yFondo = Math.max(R.y0 + 0.15, nivelR(litros));
  const cono = useMemo(() => {
    const a = new THREE.Vector3(l[0], l[1] + 0.02, l[2]);
    const b = new THREE.Vector3(0.1, yFondo, 0.05);
    const d = b.clone().sub(a);
    const len = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize());
    const mid = a.clone().add(b).multiplyScalar(0.5);
    return { len, q, mid: [mid.x, mid.y, mid.z] as [number, number, number] };
  }, [l, yFondo]);
  return (
    <group {...pulsar("mirilla")}>
      {/* Visor: tubuladura, brida y vidrio */}
      <group position={m}>
        <mesh material={ACERO} position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.12, 24]} />
        </mesh>
        <mesh material={ACERO_OSCURO} position={[0, 0.13, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.03, 24]} />
        </mesh>
        <mesh material={VISOR} position={[0, 0.148, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.01, 24]} />
        </mesh>
        <mesh material={ACERO_OSCURO} position={[0, 0.158, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.12, 0.018, 8, 24]} />
        </mesh>
      </group>
      {/* Luz de mirilla: lámpara en su propia boca, inclinada hacia dentro */}
      <group position={l}>
        <mesh material={ACERO} position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.1, 20]} />
        </mesh>
        <mesh material={ACERO_OSCURO} position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.1, 0.09, 0.1, 20]} />
        </mesh>
        <mesh material={luz ? LUZ_ON : LUZ_OFF} position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.02, 20]} />
        </mesh>
        <mesh material={ACERO_OSCURO} position={[0.12, 0.16, 0]}>
          <boxGeometry args={[0.08, 0.05, 0.05]} />
        </mesh>
      </group>
      {luz && (
        <>
          <mesh material={CONO} position={cono.mid} quaternion={cono.q} renderOrder={4} raycast={() => null}>
            <cylinderGeometry args={[0.07, 0.55, cono.len, 28, 1, true]} />
          </mesh>
          <pointLight position={[0.1, Math.min(yTapa - 0.3, yFondo + 0.9), 0.05]} color="#fff4dc" intensity={4} distance={3.2} decay={1.5} />
        </>
      )}
    </group>
  );
}

/**
 * Piezas de Blender del R-501 (public/planta/r501.glb): brida de la tapa con su corona de abrazaderas (CE de dos
 * piezas), tubuladuras de las bocas y motorreductor M-501 con su linterna.
 */
function PiezasR501({ pulsar }: { pulsar: Pulsar }) {
  const n = useModelo("r501");
  return (
    <>
      {n["R-501"] && <primitive object={n["R-501"]} {...pulsar("R-501")} />}
      {n["M-501"] && <primitive object={n["M-501"]} {...pulsar("M-501")} />}
    </>
  );
}

export function Reactor3D({ s, vivo, animar, pulsar, luz }: { s: State; vivo: React.RefObject<State | null>; animar: boolean; pulsar: Pulsar; luz: boolean }) {
  const nv = niveles(s)["R-501"];
  const litros = nv.litros;
  const yL = nivelR(litros);
  const rpm = s.agitador.rpm;
  const prof = litros > 600 ? Math.min(0.22, 0.0035 * rpm) : 0;
  const yLq = Math.round(yL * 200) / 200;
  const profQ = Math.round(prof * 100) / 100;

  // Geometrías fijas
  const geo = useMemo(() => {
    const interior = torno(perfil(R.y0, yTapa, 0, 60), PHI1, R.corteLen, 56);
    const exteriorSup = torno(perfil(R.yCamisa, yTapa, 0.035, 20), PHI1, R.corteLen, 56);
    const camisaPerfil: [number, number][] = [[0.0001, R.y0 - 0.16], [0.2, R.y0 - 0.16]];
    for (let i = 0; i <= 30; i++) {
      const y = R.y0 + ((R.yCamisa - R.y0) * i) / 30;
      camisaPerfil.push([Math.min(R.rCamisa, Math.max(0.2, radioR(y) + 0.16)), y]);
    }
    const camisa = torno(camisaPerfil, PHI1, R.corteLen, 56);
    const tapaCamisa = new THREE.RingGeometry(radioR(R.yCamisa) + 0.03, R.rCamisa, 48, 1, PHI1 - Math.PI / 2, R.corteLen);
    return { interior, exteriorSup, camisa, tapaCamisa };
  }, []);

  // Tapas de corte de la pared (acero + vidrio) y del hueco de la camisa
  const tapas = useMemo(() => {
    const ext: [number, number][] = perfil(R.y0, yTapa, 0, 40);
    const pared: [number, number][] = [...ext, ...perfil(R.y0, yTapa, 0.035, 40).reverse()];
    const yA = R.y0 + 0.04;
    const yB = R.yCamisa - 0.02;
    const hueco: [number, number][] = [...perfil(yA, yB, 0.04, 24), ...perfil(yA, yB, 0.04, 24).reverse().map(([r, y]) => [y < R.yc0 ? r + 0.11 : R.rCamisa - 0.01, y] as [number, number])];
    return { pared, hueco };
  }, []);

  // Camisa: agua hasta su nivel; vapor encima
  const cam = s.camisa;
  const fAgua = Math.min(1, cam.agua / P.volCamisa);
  const yAguaCam = R.y0 + 0.04 + (R.yCamisa - 0.02 - (R.y0 + 0.04)) * fAgua;
  const hayVapor = cam.gas === "vapor" && cam.p > 0.02;
  const aguaCam = useMemo(() => {
    if (fAgua < 0.005) return null;
    const yA = R.y0 + 0.04;
    const yB = Math.max(yA + 0.01, Math.round(yAguaCam * 100) / 100);
    return [...perfil(yA, yB, 0.04, 16), ...perfil(yA, yB, 0.04, 16).reverse().map(([r, y]) => [y < R.yc0 ? r + 0.11 : R.rCamisa - 0.01, y] as [number, number])] as [number, number][];
  }, [fAgua, yAguaCam]);

  const matHueco = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a4150", roughness: 0.9, side: THREE.DoubleSide }), []);
  const matPared = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7d8796", roughness: 0.5, metalness: 0.4, side: THREE.DoubleSide }), []);
  const matAguaCam = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2f7de1", roughness: 0.3, emissive: "#163d8a", emissiveIntensity: 0.4, side: THREE.DoubleSide }), []);
  const matVaporCam = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f5dcd8", roughness: 0.9, emissive: "#d9423a", emissiveIntensity: 0.25, side: THREE.DoubleSide }), []);

  // Pintura de la camisa: se tiñe con vapor (cálido) o con agua (azul)
  const matCamisa = useMemo(() => PINTURA.clone(), []);
  const tinte = hayVapor ? "#b0705f" : fAgua > 0.5 ? "#4f86d6" : "#9aa6b6";
  matCamisa.color.set(tinte);

  // Líquido
  const cristal = s.rec["R-501"].m[claves(s).prS];
  const fCristal = Math.min(1, cristal / KG_LECHOSO);
  const { color, opacidad } = colorLiquido(nv.aspecto, fCristal);
  const matLiq = useMemo(() => new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.15, metalness: 0, side: THREE.DoubleSide, depthWrite: false }), []);
  matLiq.color.set(color);
  matLiq.opacity = opacidad;
  const liquido = useMemo(() => {
    if (yLq <= R.y0 + 0.005) return null;
    const rl = radioR(yLq) * 0.993;
    const lado = torno(perfil(R.y0 + 0.001, yLq, -0.007, 36), PHI1, R.corteLen, 48);
    const sup: [number, number][] = [];
    for (let i = 0; i <= 12; i++) {
      const f = i / 12;
      sup.push([rl * f, yLq - profQ * (1 - f * f)]);
    }
    const superficie = torno(sup, PHI1, R.corteLen, 48);
    const corte: [number, number][] = [[0, R.y0 + 0.001], ...perfil(R.y0 + 0.001, yLq, -0.007, 24), ...[...sup].reverse()];
    return { lado, superficie, corte };
  }, [yLq, profQ]);

  // Partículas: sólido sin disolver (abajo) o cristales en suspensión, más y más gordos cuanto más cristal hay. Solo en la
  // parte que queda (no en la cuña cortada), para que no floten fuera del líquido.
  const solido = nv.solidoKg;
  const enSuspension = nv.aspecto !== "sólido sin disolver";
  const nPart = solido > 0.05 ? Math.min(enSuspension ? 1600 : 500, Math.round(enSuspension ? 120 + solido * 4 : 60 + solido * 1.2)) : 0;
  const particulas = useMemo(() => {
    if (nPart === 0 || yLq < R.y0 + 0.1) return null;
    const rnd = azar(7);
    const pos = new Float32Array(nPart * 3);
    const abajo = !enSuspension;
    for (let i = 0; i < nPart; i++) {
      const y = abajo ? R.y0 + 0.03 + rnd() * Math.min(0.5, yLq - R.y0) * rnd() : R.y0 + 0.04 + rnd() * (yLq - R.y0 - 0.07);
      const rm = radioR(y) * 0.94;
      const a = PHI1 + 0.03 + rnd() * (R.corteLen - 0.06);
      const rr = Math.sqrt(rnd()) * rm;
      pos[i * 3] = rr * Math.sin(a);
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = rr * Math.cos(a);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [nPart, yLq, enSuspension]);
  const matPart = useMemo(
    () => new THREE.PointsMaterial({ size: 0.05, map: texturaPunto(), transparent: true, depthWrite: false, color: "#ffffff" }),
    [],
  );
  const matCristal = useMemo(
    () => new THREE.PointsMaterial({ size: 0.07, map: texturaPunto(), transparent: true, depthWrite: false, color: "#ffffff" }),
    [],
  );
  matCristal.color.set(enSuspension ? "#fffdf4" : "#f1e4c8");
  matCristal.size = enSuspension ? 0.06 + 0.04 * fCristal : 0.07;

  // Vapor en la camisa: partículas que suben por el corte
  const vaporGeo = useMemo(() => {
    const rnd = azar(11);
    const n = 70;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const phi = rnd() < 0.5 ? PHI1 + 0.04 : PHI2 - 0.04;
      const y = R.y0 + 0.1 + rnd() * (R.yCamisa - R.y0 - 0.2);
      const r = (y < R.yc0 ? radioR(y) + 0.1 : 1.1) + (rnd() - 0.5) * 0.05;
      pos[i * 3] = r * Math.sin(phi);
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  const agit = useRef<THREE.Group>(null);
  const part = useRef<THREE.Points>(null);
  const vap = useRef<THREE.Points>(null);
  const tapaBoca = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    const st = vivo.current;
    if (!st) return;
    const w = animar ? ((st.agitador.rpm / 60) * Math.PI * 2 * Math.min(dt, 0.1)) : 0;
    if (agit.current) agit.current.rotation.y += w;
    // Los cristales no giran (saldrían por el corte): se mecen un poco mientras se agita
    if (part.current) part.current.position.y = animar && st.agitador.rpm > 5 ? 0.015 * Math.sin(performance.now() / 450) : 0;
    if (vap.current && animar) {
      const p = vap.current.geometry.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        let y = p.getY(i) + dt * 0.25;
        if (y > R.yCamisa - 0.05) y = Math.max(yAguaCam, R.y0 + 0.1) + 0.02;
        if (y < yAguaCam) y = yAguaCam + 0.02;
        p.setY(i, y);
      }
      p.needsUpdate = true;
    }
    if (tapaBoca.current) {
      const obj = st.boca ? -1.75 : 0;
      tapaBoca.current.rotation.z += (obj - tapaBoca.current.rotation.z) * Math.min(1, dt * 4);
    }
  });

  // Sacos: los que quedan en el palé y el que se está cargando
  const cargando = s.tareas.find((x) => x.tipo === "saco");
  const quedan = Math.max(0, producto(s).mp.sacos - s.registros.sacos - (cargando ? 1 : 0));
  const sembrando = s.tareas.find((x) => x.tipo === "sembrar");
  const bc = EQ.bocaCarga;

  return (
    <group>
      {/* Pared interior esmaltada (se ve por el corte) */}
      <mesh geometry={geo.interior} material={ESMALTE} {...pulsar("R-501")} />
      {/* Parte alta (sin camisa) y tapa, pintadas de azul como en las fotos de referencia */}
      <mesh geometry={geo.exteriorSup} material={AZUL_EQUIPO} {...pulsar("R-501")} />
      {/* Camisa */}
      <mesh geometry={geo.camisa} material={matCamisa} {...pulsar("camisa")} />
      <mesh geometry={geo.tapaCamisa} material={AZUL_EQUIPO} rotation={[-Math.PI / 2, 0, 0]} position={[0, R.yCamisa, 0]} />
      {/* Cortes: pared y hueco de la camisa */}
      {[PHI1, PHI2].map((phi) => (
        <group key={phi}>
          <TapaCorte puntos={tapas.pared} phi={phi} material={matPared} />
          <group {...pulsar("camisa")}>
            <TapaCorte puntos={tapas.hueco} phi={phi} material={hayVapor ? matVaporCam : matHueco} />
          </group>
          {aguaCam && <TapaCorte puntos={aguaCam} phi={phi + (phi === PHI1 ? 0.004 : -0.004)} material={matAguaCam} />}
        </group>
      ))}
      {hayVapor && <points ref={vap} geometry={vaporGeo} material={matPart} />}

      {/* Líquido con su vórtice */}
      {liquido && (
        <group {...pulsar("R-501")}>
          <mesh geometry={liquido.lado} material={matLiq} renderOrder={2} />
          <mesh geometry={liquido.superficie} material={matLiq} renderOrder={2} />
          <TapaCorte puntos={liquido.corte} phi={PHI1 + 0.01} material={matLiq} />
          <TapaCorte puntos={liquido.corte} phi={PHI2 - 0.01} material={matLiq} />
        </group>
      )}
      {particulas && <points ref={part} geometry={particulas} material={matCristal} renderOrder={3} />}

      {/* Agitador: eje y turbina vitrificados (d5 = 1100 mm, ficha CE 6300) */}
      <group ref={agit} {...pulsar("M-501")}>
        <mesh material={ESMALTE_PIEZA} position={[0, (R.y0 + 0.25 + yTapa + 0.3) / 2, 0]}>
          <cylinderGeometry args={[0.05, 0.05, yTapa + 0.3 - (R.y0 + 0.25), 12]} />
        </mesh>
        <mesh material={ESMALTE_PIEZA} position={[0, R.y0 + 0.3, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.14, 16]} />
        </mesh>
        {[0, 1, 2].map((k) => (
          <mesh key={k} material={ESMALTE_PIEZA} position={[0.32 * Math.cos((k * 2 * Math.PI) / 3), R.y0 + 0.3, 0.32 * Math.sin((k * 2 * Math.PI) / 3)]} rotation={[0.35, (-k * 2 * Math.PI) / 3, 0]}>
            <boxGeometry args={[0.46, 0.13, 0.03]} />
          </mesh>
        ))}
      </group>
      {/* Rompeolas y vaina de la sonda TI-501 */}
      <mesh material={ESMALTE_PIEZA} position={[0.75 * Math.sin(3.5), (yTapa + R.y0 + 0.9) / 2, 0.75 * Math.cos(3.5)]}>
        <cylinderGeometry args={[0.06, 0.06, yTapa - R.y0 - 0.9, 10]} />
      </mesh>
      <mesh material={ESMALTE_PIEZA} position={[0.78 * Math.sin(4.3), (yTapa + R.y0 + 0.6) / 2, 0.78 * Math.cos(4.3)]}>
        <cylinderGeometry args={[0.025, 0.025, yTapa - R.y0 - 0.6, 8]} />
      </mesh>

      {/* Brida de la tapa con sus abrazaderas, bocas y motorreductor (modelos de Blender) */}
      <Suspense fallback={null}>
        <PiezasR501 pulsar={pulsar} />
      </Suspense>

      {/* Boca de carga con su tapa abatible */}
      <group position={bc} {...pulsar("boca")}>
        <mesh material={ACERO} position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.25, 0.25, 0.24, 28, 1, true]} />
        </mesh>
        <mesh material={ACERO_OSCURO} position={[0, 0.215, 0]}>
          <torusGeometry args={[0.27, 0.025, 8, 28]} />
        </mesh>
        <group ref={tapaBoca} position={[-0.28, 0.24, 0]}>
          <mesh material={ACERO} position={[0.28, 0.02, 0]}>
            <cylinderGeometry args={[0.29, 0.29, 0.05, 28]} />
          </mesh>
          <mesh material={ACERO_OSCURO} position={[0.28, 0.07, 0]}>
            <boxGeometry args={[0.32, 0.04, 0.05]} />
          </mesh>
        </group>
        {cargando && (
          <group position={[0, 0.62, 0.05]} rotation={[0.5, 0, 0.3]}>
            <Saco position={[0, 0, 0]} giro={Math.PI / 2} />
          </group>
        )}
        {sembrando && (
          <mesh material={BLANCO} position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.1, 0.12, 0.2, 12]} />
          </mesh>
        )}
      </group>
      {/* Plataforma de carga junto a la boca: chapa sobre cuatro patas apoyadas en la entreplanta, barandilla y escalera */}
      <group position={EQ.plataforma} rotation={[0, ANG_PLAT, 0]} {...pulsar("plataforma")}>
        <mesh material={CHAPA} position={[0, -0.03, 0]}>
          <boxGeometry args={[1.25, 0.06, 1.0]} />
        </mesh>
        {([[-0.57, -0.45], [0.57, -0.45], [-0.57, 0.45], [0.57, 0.45]] as const).map(([x, z]) => (
          <mesh key={`${x},${z}`} material={ACERO_OSCURO} position={[x, -(EQ.plataforma[1] - Y_ENTREPLANTA) / 2, z]}>
            <boxGeometry args={[0.07, EQ.plataforma[1] - Y_ENTREPLANTA, 0.07]} />
          </mesh>
        ))}
        {/* Barandilla por fuera (lejos del reactor) y por un lado */}
        {[0.5, 1.0].map((h) => (
          <group key={h}>
            <mesh material={BARANDA} position={[0, h, 0.48]}>
              <boxGeometry args={[1.25, 0.035, 0.035]} />
            </mesh>
            <mesh material={BARANDA} position={[0.6, h, 0]}>
              <boxGeometry args={[0.035, 0.035, 1.0]} />
            </mesh>
          </group>
        ))}
        {([[-0.6, 0.48], [0.6, 0.48], [0.6, -0.48]] as const).map(([x, z]) => (
          <mesh key={`p${x},${z}`} material={BARANDA} position={[x, 0.5, z]}>
            <boxGeometry args={[0.04, 1.0, 0.04]} />
          </mesh>
        ))}
        {/* Escalera de peldaños desde la entreplanta, por el lado izquierdo */}
        {[0, 1, 2, 3].map((k) => (
          <mesh key={`e${k}`} material={CHAPA} position={[-0.8 - k * 0.22, -0.25 - k * 0.25, 0]}>
            <boxGeometry args={[0.24, 0.04, 0.7]} />
          </mesh>
        ))}
        {[-0.36, 0.36].map((z) => (
          <mesh key={`z${z}`} material={ACERO_OSCURO} position={[-1.13, -0.62, z]} rotation={[0, 0, Math.atan2(1.25, 0.9)]}>
            <boxGeometry args={[0.05, 1.55, 0.05]} />
          </mesh>
        ))}
      </group>
      {/* Palé de sacos de ácido salicílico en el suelo, en la zona de materias primas (se retira cuando ya no quedan sacos) */}
      <group position={EQ.palet} visible={quedan > 0 || !!cargando} {...pulsar("palet")}>
        <Pale />
        {Array.from({ length: quedan }, (_, i) => {
          const capa = Math.floor(i / 4);
          const k = i % 4;
          const j = azar(31 + i)();
          return <Saco key={i} position={[(k % 2 ? 0.3 : -0.3) + (j - 0.5) * 0.03, 0.18 + capa * 0.135, (k < 2 ? -0.2 : 0.2) + (j - 0.5) * 0.02]} giro={(j - 0.5) * 0.08} />;
        })}
      </group>

      {/* Mirilla de la tapa y su luz: con la luz encendida, un cono de luz entra en el reactor */}
      <Mirilla s={s} luz={luz} pulsar={pulsar} />

      {/* Orejetas de apoyo sobre la entreplanta */}
      {[45, 135, 225, 315].map((a) => {
        const r = (a * Math.PI) / 180;
        return (
          <mesh key={a} material={ACERO_OSCURO} position={[1.24 * Math.sin(r), 3.32, 1.24 * Math.cos(r)]} rotation={[0, r, 0]} {...pulsar("R-501")}>
            <boxGeometry args={[0.12, 0.24, 0.22]} />
          </mesh>
        );
      })}
    </group>
  );
}
