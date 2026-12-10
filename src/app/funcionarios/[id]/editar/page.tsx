import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { listarUbicacionesSimple, obtenerFuncionarioPorId } from "@/db/consultas";
import { FormularioFuncionario } from "@/components/funcionarios/formulario-funcionario";
import { EncabezadoFormularioActivo } from "@/components/activos/encabezado-formulario-activo";

export const metadata: Metadata = { title: "Editar funcionario" };
export const dynamic = "force-dynamic";

export default async function PaginaEditarFuncionario({
  params,
}: PageProps<"/funcionarios/[id]/editar">) {
  const { id } = await params;
  const idNumerico = Number.parseInt(id, 10);
  const funcionario = Number.isNaN(idNumerico)
    ? null
    : obtenerFuncionarioPorId(idNumerico);

  if (!funcionario) notFound();

  const ubicaciones = listarUbicacionesSimple();

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <EncabezadoFormularioActivo titulo="Editar funcionario" descripcion={`Actualiza los datos de ${funcionario.nombre}.`} volver={{ href: `/funcionarios/${funcionario.id}`, texto: "Volver a la ficha" }} />
      <FormularioFuncionario ubicaciones={ubicaciones} funcionario={funcionario} />
    </div>
  );
}
