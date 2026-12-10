import type { Metadata } from "next";
import { FilePlus, FileText, Plus } from "lucide-react";
import { buscarActas } from "@/db/consultas-actas";
import { TIPOS_ACTA, type TipoActa } from "@/db/schema";
import { BotonEnlace } from "@/components/boton-enlace";
import { FiltrosActas } from "@/components/actas/filtros-actas";
import { TablaActas } from "@/components/actas/tabla-actas";
import { FORMATO_FECHA_ISO } from "@/lib/validacion/comunes";
import "./actas.css";

export const metadata: Metadata = { title: "Actas" };
export const dynamic = "force-dynamic";

const texto = (valor: string | string[] | undefined) =>
  (Array.isArray(valor) ? valor[0] : valor)?.trim() ?? "";

const esTipo = (valor: string): valor is TipoActa => (TIPOS_ACTA as readonly string[]).includes(valor);
const fecha = (valor: string) => (FORMATO_FECHA_ISO.test(valor) ? valor : "");

export default async function PaginaActas({ searchParams }: PageProps<"/actas">) {
  const parametros = await searchParams;
  const filtros = {
    texto: texto(parametros.texto),
    tipo: esTipo(texto(parametros.tipo)) ? texto(parametros.tipo) : "",
    desde: fecha(texto(parametros.desde)),
    hasta: fecha(texto(parametros.hasta)),
  };
  const actas = buscarActas({
    texto: filtros.texto || undefined,
    tipo: esTipo(filtros.tipo) ? filtros.tipo : undefined,
    desde: filtros.desde || undefined,
    hasta: filtros.hasta || undefined,
  });
  const filtrando = Object.values(filtros).some(Boolean);

  return (
    <div className="space-y-5 sm:space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border bg-linear-to-br from-card via-card to-primary/10 p-5 sm:p-7">
        <div>
          <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-primary uppercase">
            <FileText aria-hidden="true" className="size-4" />
            Gestión documental
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Actas</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Consulta las actas de entrega, egreso, baja e inducción.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <BotonEnlace variant="outline" href="/actas/nueva?tipo=induccion">
            <FilePlus aria-hidden="true" />
            Nueva acta de inducción
          </BotonEnlace>
          <BotonEnlace href="/actas/nueva?tipo=egreso">
            <Plus aria-hidden="true" />
            Nueva acta de egreso
          </BotonEnlace>
        </div>
        <p className="w-full border-t pt-3 text-xs text-muted-foreground">
          Las actas de entrega se crean desde la ficha del funcionario y las de baja desde la ficha del equipo.
        </p>
      </header>

      <FiltrosActas key={JSON.stringify(filtros)} filtros={filtros} />

      <section aria-labelledby="actas-resultados" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="actas-resultados" className="text-xl font-semibold tracking-tight">
            {filtrando ? "Resultados de búsqueda" : "Actas guardadas"}
          </h2>
          <span className="rounded-full border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground tabular-nums">
            {actas.length} {actas.length === 1 ? "acta" : "actas"}
          </span>
        </div>
        <div className="actas-results [&>div]:rounded-2xl [&>div]:bg-card [&>p]:rounded-2xl [&>p]:border [&>p]:bg-card [&>p]:p-5">
          <TablaActas
            actas={actas}
            vacio={filtrando ? "Ninguna acta coincide con la búsqueda." : "Todavía no hay actas guardadas."}
          />
        </div>
      </section>
    </div>
  );
}
