"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import {
  ChartColumn,
  Home,
  Monitor,
  Users,
  MapPin,
  Wrench,
  Settings,
  Menu,
  QrCode,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SelectorTema } from "@/components/selector-tema";

const SECCIONES = [
  {
    titulo: "Espacio de trabajo",
    enlaces: [
      { href: "/", etiqueta: "Inicio", icono: Home },
      { href: "/inventario", etiqueta: "Inventario", icono: Monitor },
      { href: "/funcionarios", etiqueta: "Funcionarios", icono: Users },
      { href: "/ubicaciones", etiqueta: "Ubicaciones", icono: MapPin },
    ],
  },
  {
    titulo: "Seguimiento",
    enlaces: [
      { href: "/mantenimientos", etiqueta: "Mantenimientos", icono: Wrench },
      { href: "/graficas", etiqueta: "Gráficas", icono: ChartColumn },
      { href: "/actas", etiqueta: "Actas", icono: FileText },
      { href: "/etiquetas", etiqueta: "Etiquetas QR", icono: QrCode },
    ],
  },
  {
    titulo: "Preferencias",
    enlaces: [{ href: "/configuracion", etiqueta: "Configuración", icono: Settings }],
  },
] as const;

function esActivo(pathname: string, href: string) {
  if (pathname === href) return true;
  if (href === "/inventario" && pathname.startsWith("/activos/")) return true;
  return href !== "/" && pathname.startsWith(`${href}/`);
}

function ListaEnlaces({ id, alNavegar }: { id: string; alNavegar?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Navegación principal" className="space-y-5">
      {SECCIONES.map(({ titulo, enlaces }) => (
        <div key={titulo}>
          <p className="mb-2 px-3 text-[0.65rem] font-semibold tracking-[0.14em] text-sidebar-foreground uppercase">
            {titulo}
          </p>
          <ul className="space-y-0.5">
            {enlaces.map(({ href, etiqueta, icono: Icono }) => {
              const activo = esActivo(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={alNavegar}
                    aria-current={activo ? (pathname === href ? "page" : "true") : undefined}
                    className={cn(
                      "relative isolate flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 pr-6 text-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-sidebar-ring motion-safe:transition-colors",
                      activo
                        ? "font-semibold text-sidebar-primary-foreground"
                        : "font-medium text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    )}
                  >
                    {activo && (
                      <motion.span
                        aria-hidden="true"
                        layoutId={`seccion-activa-${id}`}
                        className="absolute inset-0 -z-10 flex items-center justify-end rounded-lg bg-sidebar-primary pr-3"
                        transition={{ type: "spring", stiffness: 435, damping: 38 }}
                      >
                        <span className="size-1.5 rounded-full bg-sidebar-primary-foreground" />
                      </motion.span>
                    )}
                    <Icono aria-hidden="true" className="size-[1.05rem] shrink-0" />
                    <span>{etiqueta}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Marca() {
  return (
    <Link href="/" className="inline-flex min-w-0 items-center gap-2.5 rounded-lg outline-offset-4 focus-visible:outline-2 focus-visible:outline-sidebar-ring">
      <span className="flex h-9 shrink-0 items-center rounded-lg border border-sidebar-border bg-white px-1.5">
        {/* eslint-disable-next-line @next/next/no-img-element -- logo de la empresa, archivo local */}
        <img src="/logo.png" alt="SISM" className="h-6 w-auto" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-lg font-semibold tracking-tight text-sidebar-accent-foreground">Rastro</span>
        <span className="text-[0.65rem] font-medium text-sidebar-foreground">Inventario de tecnología</span>
      </span>
    </Link>
  );
}

export function BarraLateral() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex xl:w-62 print:hidden">
      <div className="flex h-20 shrink-0 items-center border-b border-sidebar-border px-5">
        <Marca />
      </div>
      <div className="flex-1 overflow-y-auto px-3.5 py-5">
        <ListaEnlaces id="lateral" />
      </div>
      <div className="shrink-0 border-t border-sidebar-border px-3.5 py-3.5">
        <div className="flex items-center justify-between rounded-xl border border-sidebar-border px-3 py-1 text-xs font-medium">
          <span>Apariencia</span>
          <SelectorTema className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-2 focus-visible:outline-sidebar-ring" />
        </div>
      </div>
    </aside>
  );
}

export function BarraMovil() {
  const [abierto, setAbierto] = useState(false);
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-sidebar-border bg-sidebar px-3 text-sidebar-foreground md:hidden print:hidden">
      <Sheet open={abierto} onOpenChange={setAbierto}>
        <SheetTrigger
          render={
            <Button
              variant="ghost"
              size="icon-lg"
              aria-label="Abrir menú"
              className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <Menu className="size-5" />
            </Button>
          }
        />
        <SheetContent side="left" className="w-72 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground">
          <SheetHeader className="border-b border-sidebar-border px-5 py-4">
            <SheetTitle className="text-left text-sidebar-accent-foreground">Navegación</SheetTitle>
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
            <ListaEnlaces id="movil" alNavegar={() => setAbierto(false)} />
          </div>
        </SheetContent>
      </Sheet>
      <div className="min-w-0 flex-1"><Marca /></div>
      <SelectorTema className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-2 focus-visible:outline-sidebar-ring" />
    </header>
  );
}
