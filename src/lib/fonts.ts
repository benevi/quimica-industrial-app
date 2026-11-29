import { Geist, Geist_Mono } from "next/font/google";

/**
 * Tipografías de las dos ediciones (docs/diseno.md):
 * - Geist para todo (títulos y texto): una sans neutra y precisa, con cifras tabulares para los datos.
 * - Geist Mono solo para códigos de equipo, lotes y valores de proceso (R-204, 78,5 °C).
 */
export const body = Geist({ subsets: ["latin"], variable: "--font-body", display: "swap" });
export const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-code", display: "swap" });

export const fontVariables = `${body.variable} ${mono.variable}`;
