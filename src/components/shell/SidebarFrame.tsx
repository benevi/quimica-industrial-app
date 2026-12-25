"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/icons";
import type { NavGroup, NavItem } from "./nav";

/**
 * Barra lateral fija en escritorio y cajón deslizante en pantallas estrechas, sin contenido propio:
 * cada edición pasa su marca, sus zonas y, si lo tiene, el buscador (ver Sidebar.tsx).
 */
export function SidebarFrame({
  brand: b,
  groups,
  isActive,
  onSearch,
  progressBadge,
}: {
  brand: { title: string; subtitle: string; icon: IconName };
  groups: NavGroup[];
  isActive: (it: NavItem, path: string) => boolean;
  /** Abre el buscador; sin él no se muestran los botones de buscar. */
  onSearch?: () => void;
  /** Marca junto a «Mi progreso» (la nube, en la edición completa). */
  progressBadge?: React.ReactNode;
}) {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  const drawer = useRef<HTMLElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) {
      // Al cerrar el menú, el foco vuelve al botón que lo abrió
      if (wasOpen.current) opener.current?.focus();
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    drawer.current?.querySelector<HTMLElement>("button, a[href]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab" || !drawer.current) return;
      // El foco no sale del menú mientras está abierto
      const items = drawer.current.querySelectorAll<HTMLElement>("button, a[href]");
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const brand = (
    <Link href="/" className="flex items-center gap-2.5 rounded-[9px] px-2 py-1 text-ink">
      <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-[9px] bg-ink text-surface">
        <Icon name={b.icon} className="h-[18px] w-[18px]" />
      </span>
      <span className="leading-tight">
        <span className="block text-[0.95rem] font-semibold tracking-[-0.01em]">{b.title}</span>
        <span className="block text-xs text-[var(--sidebar-muted)]">{b.subtitle}</span>
      </span>
    </Link>
  );

  const nav = (
    <nav aria-label="Principal" className="flex-1 space-y-5 overflow-y-auto px-3 pb-4">
      {groups.map((g) => (
        <div key={g.id}>
          {g.label && <p className="px-2.5 pb-1 text-[0.78rem] font-medium text-[var(--sidebar-muted)]">{g.label}</p>}
          <ul className="space-y-px">
            {g.items.map((it) => {
              const on = isActive(it, path);
              return (
                <li key={it.href}>
                  <Link
                    href={it.href}
                    aria-current={on ? "page" : undefined}
                    className={`group relative flex items-center gap-2.5 rounded-[8px] px-2.5 py-[7px] text-[0.9rem] ${
                      on ? "bg-[var(--sidebar-on)] font-medium text-[var(--sidebar-on-ink)]" : "text-[var(--sidebar-ink)] hover:bg-[var(--sidebar-hover)]"
                    }`}
                  >
                    <Icon
                      name={it.icon}
                      className={`h-[17px] w-[17px] shrink-0 ${on ? "text-[var(--sidebar-on-ink)]" : "text-[var(--sidebar-muted)] group-hover:text-[var(--sidebar-ink)]"}`}
                    />
                    {it.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const foot = (
    <div className="space-y-px border-t border-[var(--sidebar-line)] px-3 py-3">
      {onSearch && (
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            onSearch();
          }}
          className="flex w-full items-center gap-2.5 rounded-[8px] border border-[var(--sidebar-line)] px-2.5 py-[7px] text-left text-[0.9rem] text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)]"
        >
          <Icon name="search" className="h-[17px] w-[17px]" />
          <span className="flex-1">Buscar</span>
          <kbd className="rounded-[5px] border border-[var(--sidebar-line)] bg-surface px-1.5 font-sans text-[11px]">Ctrl K</kbd>
        </button>
      )}
      <Link
        href="/progreso"
        aria-current={path.startsWith("/progreso") ? "page" : undefined}
        className={`flex items-center gap-2.5 rounded-[8px] px-2.5 py-[7px] text-[0.9rem] ${
          path.startsWith("/progreso") ? "bg-[var(--sidebar-on)] font-medium text-[var(--sidebar-on-ink)]" : "text-[var(--sidebar-ink)] hover:bg-[var(--sidebar-hover)]"
        }`}
      >
        <Icon name="chart" className="h-[17px] w-[17px] text-[var(--sidebar-muted)]" />
        <span className="flex-1">Mi progreso</span>
        {progressBadge}
      </Link>
    </div>
  );

  return (
    <>
      {/* escritorio */}
      <aside data-sidebar className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[var(--sidebar-line)] bg-[var(--sidebar)] lg:flex">
        <div className="px-3 pb-5 pt-4">{brand}</div>
        {nav}
        {foot}
      </aside>

      {/* móvil y ventanas estrechas */}
      <header data-sidebar className="sticky top-0 z-30 flex items-center gap-2 border-b border-[var(--sidebar-line)] bg-[var(--sidebar)]/95 px-3 py-2 backdrop-blur lg:hidden">
        <button
          ref={opener}
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir el menú"
          aria-expanded={open}
          className="grid h-10 w-10 place-items-center rounded-[8px] text-[var(--sidebar-ink)] hover:bg-[var(--sidebar-hover)]"
        >
          <Icon name="menu" />
        </button>
        {brand}
        {onSearch && (
          <button
            type="button"
            onClick={onSearch}
            aria-label="Buscar"
            className="ml-auto grid h-10 w-10 place-items-center rounded-[8px] text-[var(--sidebar-ink)] hover:bg-[var(--sidebar-hover)]"
          >
            <Icon name="search" />
          </button>
        )}
      </header>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menú">
          <div className="absolute inset-0 bg-[rgb(20_26_38/0.4)]" onClick={() => setOpen(false)} />
          <aside ref={drawer} data-sidebar className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-[var(--sidebar)] shadow-2xl">
            <div className="flex items-center justify-between px-3 pb-3 pt-3">
              {brand}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar el menú"
                className="grid h-10 w-10 place-items-center rounded-[8px] text-[var(--sidebar-ink)] hover:bg-[var(--sidebar-hover)]"
              >
                <Icon name="close" />
              </button>
            </div>
            {nav}
            {foot}
          </aside>
        </div>
      )}
    </>
  );
}
