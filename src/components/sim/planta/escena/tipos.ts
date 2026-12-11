// Tipos compartidos por las piezas de la escena 3D.
import type { ThreeEvent } from "@react-three/fiber";

/** Props de puntero para que una pieza se pueda pulsar (abre su ficha) y resalte al pasar el ratón. */
export type PropsPulsar = {
  onClick: (e: ThreeEvent<MouseEvent>) => void;
  onPointerOver: (e: ThreeEvent<PointerEvent>) => void;
  onPointerMove: (e: ThreeEvent<PointerEvent>) => void;
  onPointerOut: (e: ThreeEvent<PointerEvent>) => void;
};

export type Pulsar = (id: string) => PropsPulsar;
