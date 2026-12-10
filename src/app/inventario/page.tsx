import type { Metadata } from "next";
import { listarActivos } from "@/db/consultas";
import { Download, Monitor, Plus } from "lucide-react";
import { BotonEnlace } from "@/components/boton-enlace";
import { Button } from "@/components/ui/button";
import { TablaInventario } from "@/components/inventario/tabla-inventario";

export const metadata: Metadata = { title: "Inventario" };
export const dynamic = "force-dynamic";

export default function PaginaInventario() {
  const activos = listarActivos();

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border bg-linear-to-br from-card via-card to-primary/10 p-5 sm:p-7">
        <div>
          <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-primary uppercase">
            <Monitor aria-hidden="true" className="size-4" />
            Gestión de equipos
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Inventario</h1>
          <p className="mt-2 text-sm text-muted-foreground">Encuentra tus equipos y consulta su estado, ubicación y disponibilidad.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {/* Enlace normal y no <Link>: la ruta devuelve un archivo, no una página */}
          <Button variant="outline" size="lg" nativeButton={false} render={<a href="/inventario/excel" download />}>
            <Download aria-hidden="true" />
            Descargar Excel
          </Button>
          <BotonEnlace href="/activos/nuevo" size="lg"><Plus aria-hidden="true" />Nuevo activo</BotonEnlace>
        </div>
      </header>
      <TablaInventario datos={activos} />
    </div>
  );
}
