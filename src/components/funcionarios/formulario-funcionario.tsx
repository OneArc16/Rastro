"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Save, UserRound } from "lucide-react";
import { crearFuncionario, actualizarFuncionario } from "@/acciones/funcionarios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SelectorBuscable } from "@/components/selector-buscable";

const SIN_UBICACION = "";

type Ubicacion = { id: number; nombre: string };

type Valores = {
  nombre: string;
  cargo: string;
  telefono: string;
  correo: string;
  ubicacionId: string; // "" = sin ubicación; el esquema Zod lo convierte a null
};

type Props = {
  ubicaciones: Ubicacion[];
  funcionario?: {
    id: number;
    nombre: string;
    cargo: string | null;
    telefono: string | null;
    correo: string | null;
    ubicacionId: number | null;
  };
};

export function FormularioFuncionario({ ubicaciones, funcionario }: Props) {
  const router = useRouter();
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [enviando, iniciarEnvio] = useTransition();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<Valores>({
    defaultValues: {
      nombre: funcionario?.nombre ?? "",
      cargo: funcionario?.cargo ?? "",
      telefono: funcionario?.telefono ?? "",
      correo: funcionario?.correo ?? "",
      ubicacionId: funcionario?.ubicacionId ? String(funcionario.ubicacionId) : "",
    },
  });

  const ubicacionSeleccionada = watch("ubicacionId");

  const alEnviar = handleSubmit((valores) => {
    iniciarEnvio(async () => {
      const resultado = funcionario
        ? await actualizarFuncionario(funcionario.id, valores)
        : await crearFuncionario(valores);

      if (!resultado.ok) {
        setErrorGeneral(resultado.error);
        return;
      }
      toast.success(funcionario ? "Funcionario actualizado" : "Funcionario creado", {
        description: valores.nombre,
      });
      router.push("/funcionarios");
      router.refresh();
    });
  });

  return (
    <form onSubmit={alEnviar} className="space-y-5">
      <section aria-labelledby="datos-funcionario" className="rounded-2xl border bg-card">
      <div className="flex items-start gap-3 border-b px-4 py-4 sm:px-6">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><UserRound aria-hidden="true" className="size-5" /></span>
        <div><h2 id="datos-funcionario" className="text-base font-semibold sm:text-lg">Datos del funcionario</h2><p className="mt-0.5 text-sm text-muted-foreground">El nombre es obligatorio; los demás datos son opcionales.</p></div>
      </div>
      <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-6">
      <div className="space-y-2">
        <Label htmlFor="nombre">Nombre *</Label>
        <Input
          id="nombre"
          className="h-10"
          aria-required="true"
          aria-invalid={errors.nombre ? true : undefined}
          aria-describedby={errors.nombre ? "nombre-error" : undefined}
          {...register("nombre", { required: "El nombre es obligatorio" })}
          placeholder="MARIA FERNANDA LOPEZ"
        />
        {errors.nombre && (
          <p id="nombre-error" role="alert" className="text-sm text-destructive">{errors.nombre.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="cargo">Cargo</Label>
        <Input id="cargo" className="h-10" {...register("cargo")} placeholder="AUXILIAR CONTABLE" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="telefono">Teléfono</Label>
        <Input id="telefono" className="h-10" {...register("telefono")} placeholder="3104567890" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="correo">Correo</Label>
        <Input
          id="correo"
          className="h-10"
          type="email"
          {...register("correo")}
          placeholder="nombre@empresa.com"
        />
      </div>

      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor="ubicacionId">Ubicación</Label>
        <SelectorBuscable
          id="ubicacionId"
          opciones={[
            { valor: SIN_UBICACION, etiqueta: "Sin ubicación" },
            ...ubicaciones.map((u) => ({ valor: String(u.id), etiqueta: u.nombre })),
          ]}
          valor={ubicacionSeleccionada}
          alCambiar={(valor) => setValue("ubicacionId", valor)}
          placeholder="Escriba la ubicación..."
        />
      </div>
      </div>
      </section>

      {errorGeneral && <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{errorGeneral}</p>}

      <div className="sticky bottom-0 z-20 flex justify-end gap-2 rounded-t-2xl border bg-card px-3 py-2.5 shadow-sm sm:bottom-3 sm:rounded-2xl sm:px-4">
        <Button
          type="button"
          size="lg"
          variant="outline"
          onClick={() => router.push("/funcionarios")}
        >
          Cancelar
        </Button>
        <Button type="submit" size="lg" disabled={enviando}>
          <Save aria-hidden="true" />
          {enviando ? "Guardando..." : "Guardar"}
        </Button>
      </div>
    </form>
  );
}
