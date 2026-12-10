import type { Metadata } from "next";
import { Settings } from "lucide-react";
import { db } from "@/db";
import { obtenerConfiguracion } from "@/db/consultas";
import { TIPOS_ACTA } from "@/db/schema";
import { obtenerFormatoActa } from "@/dominio/actas";
import { FormularioFormatoActa } from "@/components/actas/formulario-formato-acta";
import { FormularioConfiguracion } from "@/components/configuracion/formulario-configuracion";

export const metadata: Metadata = { title: "Configuración" };
export const dynamic = "force-dynamic";

export default function PaginaConfiguracion() {
  const configuracion = obtenerConfiguracion();

  return (
    <div className="space-y-6">
      <header className="rounded-3xl border bg-linear-to-br from-card via-card to-primary/10 p-5 sm:p-7">
        <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-primary uppercase"><Settings aria-hidden="true" className="size-4" />Preferencias de documentos</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Configuración</h1>
        <p className="mt-2 text-sm text-muted-foreground">Administra los datos de las hojas de vida y los formatos de actas.</p>
      </header>
      <section aria-labelledby="configuracion-hoja" className="max-w-3xl space-y-4">
        <div>
          <h2 id="configuracion-hoja" className="text-xl font-semibold tracking-tight">Datos de hoja de vida</h2>
          <p className="mt-1 text-sm text-muted-foreground">Estos datos se imprimen en el encabezado y las firmas de todas las hojas de vida.</p>
        </div>
        <FormularioConfiguracion configuracion={configuracion} />
      </section>

      <section aria-labelledby="configuracion-actas" className="max-w-3xl space-y-4 pt-4">
        <h2 id="configuracion-actas" className="text-xl font-semibold tracking-tight">Formatos de actas</h2>
        <p className="text-sm text-muted-foreground">
          Cada acta copia estos datos al crearse: cambiarlos no modifica las actas ya guardadas.
        </p>
        {TIPOS_ACTA.map((tipo) => (
          <FormularioFormatoActa key={tipo} tipo={tipo} formato={obtenerFormatoActa(db, tipo)} />
        ))}
      </section>
    </div>
  );
}
