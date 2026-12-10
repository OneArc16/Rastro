import type { Metadata } from "next";
import { Plus, Users } from "lucide-react";
import { listarFuncionarios } from "@/db/consultas";
import { BotonEnlace } from "@/components/boton-enlace";
import { ListaFuncionarios } from "@/components/funcionarios/lista-funcionarios";

export const metadata: Metadata = { title: "Funcionarios" };
export const dynamic = "force-dynamic";

export default function PaginaFuncionarios() {
  const filas = listarFuncionarios();

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border bg-linear-to-br from-card via-card to-primary/10 p-5 sm:p-7">
        <div>
          <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-primary uppercase">
            <Users aria-hidden="true" className="size-4" />
            Directorio de personal
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Funcionarios</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Encuentra a cada persona, consulta sus equipos asignados y abre su ficha.
          </p>
        </div>
        <BotonEnlace href="/funcionarios/nuevo" size="lg">
          <Plus aria-hidden="true" />
          Nuevo funcionario
        </BotonEnlace>
      </header>

      <ListaFuncionarios filas={filas} />
    </div>
  );
}
