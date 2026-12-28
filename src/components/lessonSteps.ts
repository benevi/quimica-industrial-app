import type { IconName } from "./icons";

export const lessonSteps: { id: string; label: string; icon: IconName }[] = [
  { id: "idea", label: "Idea clave", icon: "bulb" },
  { id: "a-fondo", label: "A fondo", icon: "book" },
  { id: "ver", label: "Imágenes y vídeos", icon: "play" },
  { id: "planta", label: "Ejemplo de planta", icon: "factory" },
  { id: "hoja", label: "Hoja de producción", icon: "sheet" },
  { id: "vocabulario", label: "Vocabulario", icon: "abc" },
  { id: "test", label: "Test", icon: "quiz" },
];

/**
 * Pasos que tiene una lección concreta: «Imágenes y vídeos» solo si hay material y, en las lecciones de dos partes,
 * «Lo esencial» y «A fondo» en lugar de «Idea clave».
 */
export const stepsFor = (hasMedia: boolean, dosPartes = false) =>
  lessonSteps
    .filter((s) => (s.id !== "ver" || hasMedia) && (s.id !== "a-fondo" || dosPartes))
    .map((s) => (s.id === "idea" && dosPartes ? { ...s, label: "Lo esencial" } : s));
