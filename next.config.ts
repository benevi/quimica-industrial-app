import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";
// Con EXPORTAR=1 (`npm run export:completa`) sale como web estática en out/, que es lo que se publica en Netlify.
// Todas las páginas se generan en el build; las cabeceras van entonces en out/_headers (scripts/completa-netlify.mjs).
const exportar = process.env.EXPORTAR === "1";

// Política de seguridad del contenido: solo se carga lo propio, los vídeos de YouTube sin cookies, sus miniaturas,
// las simulaciones PhET (Universidad de Colorado)
// y la nube de Supabase. Next necesita scripts y estilos en línea; en desarrollo, además, eval para recargar en caliente.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://i.ytimg.com",
  "font-src 'self'",
  "frame-src https://www.youtube-nocookie.com https://phet.colorado.edu",
  `connect-src 'self' https://*.supabase.co wss://*.supabase.co${dev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

export function cabeceras(): { key: string; value: string }[] {
  return [
    { key: "Content-Security-Policy", value: csp },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    { key: "X-Frame-Options", value: "DENY" },
  ];
}

// Con BASE_PATH (p. ej. /quimica-industrial-app para GitHub Pages) la web va en una subcarpeta (ver src/lib/ruta.ts).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig: NextConfig = exportar
  ? { output: "export", images: { unoptimized: true }, basePath, trailingSlash: !!basePath }
  : {
      async headers() {
        return [{ source: "/:path*", headers: cabeceras() }];
      },
    };

export default nextConfig;
