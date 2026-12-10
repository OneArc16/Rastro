"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useForm, type FieldPath } from "react-hook-form";
import { CircleAlert, Save } from "lucide-react";
import { toast } from "sonner";
import { crearActivo, actualizarActivo } from "@/acciones/activos";
import type { Activo, TIPOS_ACTIVO } from "@/db/schema";
import { ETIQUETAS_TIPO } from "@/lib/etiquetas";
import { formatearPesosEntrada, soloDigitos } from "@/lib/moneda";
import { esquemaActivoFormulario, esTipoPc, specsAFormulario } from "@/lib/validacion/activos";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { opcionesDesde, Selector } from "@/components/selector";

const OPCIONES_TIPO = opcionesDesde(ETIQUETAS_TIPO);
const OPCIONES_ESTADO_EDITABLE = [
  { valor: "operativo", etiqueta: "Operativo" },
  { valor: "en_reparacion", etiqueta: "En reparación" },
];

export type TipoActivo = (typeof TIPOS_ACTIVO)[number];

type ValoresSpecs = {
  unidadDisco: string;
  capacidadDisco: string;
  ram: string;
  tipoRam: string;
  procesador: string;
  velocidad: string;
  puertosUsb: string;
  tarjetaGraficaModelo: string;
  tarjetaGraficaCapacidad: string;
  tarjetaWifi: string;
  puertoRed: boolean;
  tarjetaSonido: string;
  board: string;
  sistemaOperativo: string;
  ofimatica: string;
  antivirus: string;
  bateriaSerial: string;
  bateriaEstado: string;
  tamano: string;
  tipo: string;
  cableConexion: boolean;
  cableEnergia: boolean;
};

type Valores = {
  codigo: string;
  tipo: TipoActivo;
  marca: string;
  modelo: string;
  serial: string;
  color: string;
  estado: "operativo" | "en_reparacion";
  valor: string;
  fechaCompra: string;
  garantiaHasta: string;
  observaciones: string;
  specs: ValoresSpecs;
};

const SPECS_VACIOS: ValoresSpecs = {
  unidadDisco: "",
  capacidadDisco: "",
  ram: "",
  tipoRam: "",
  procesador: "",
  velocidad: "",
  puertosUsb: "",
  tarjetaGraficaModelo: "",
  tarjetaGraficaCapacidad: "",
  tarjetaWifi: "",
  puertoRed: false,
  tarjetaSonido: "",
  board: "",
  sistemaOperativo: "",
  ofimatica: "",
  antivirus: "",
  bateriaSerial: "",
  bateriaEstado: "",
  tamano: "",
  tipo: "",
  cableConexion: false,
  cableEnergia: false,
};

function valoresIniciales(
  propuestas: Record<TipoActivo, string>,
  activo?: Activo,
  tipoInicial: TipoActivo = "pc_mesa",
): Valores {
  if (!activo) {
    return {
      codigo: propuestas[tipoInicial],
      tipo: tipoInicial,
      marca: "",
      modelo: "",
      serial: "",
      color: "",
      estado: "operativo",
      valor: "",
      fechaCompra: "",
      garantiaHasta: "",
      observaciones: "",
      specs: SPECS_VACIOS,
    };
  }

  const specs = specsAFormulario(activo.tipo, activo.specs);
  return {
    codigo: activo.codigo,
    tipo: activo.tipo,
    marca: activo.marca ?? "",
    modelo: activo.modelo ?? "",
    serial: activo.serial ?? "",
    color: activo.color ?? "",
    estado: activo.estado === "en_reparacion" ? "en_reparacion" : "operativo",
    valor: activo.valor != null ? String(activo.valor) : "",
    fechaCompra: activo.fechaCompra ?? "",
    garantiaHasta: activo.garantiaHasta ?? "",
    observaciones: activo.observaciones ?? "",
    specs: {
      ...SPECS_VACIOS,
      ...Object.fromEntries(
        Object.entries(specs).map(([clave, valor]) => [
          clave,
          typeof valor === "number" ? String(valor) : valor,
        ]),
      ),
    },
  };
}

function SeccionFormulario({
  id,
  numero,
  titulo,
  descripcion,
  children,
}: {
  id: string;
  numero: string;
  titulo: string;
  descripcion: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="rounded-2xl border bg-card">
      <div className="flex items-start gap-3 border-b px-4 py-4 sm:px-6">
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 font-mono text-xs font-semibold text-primary">{numero}</span>
        <div>
          <h2 id={id} className="text-base font-semibold sm:text-lg">{titulo}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">{descripcion}</p>
        </div>
      </div>
      <div className="space-y-4 p-4 sm:p-6">{children}</div>
    </section>
  );
}

type AtributosCampo = {
  id: string;
  className: string;
  "aria-invalid": true | undefined;
  "aria-describedby": string | undefined;
};

type Props = {
  propuestas: Record<TipoActivo, string>;
  activo?: Activo;
  /** Type preselected when creating a new asset. */
  tipoInicial?: TipoActivo;
};

export function FormularioActivo({ propuestas, activo, tipoInicial }: Props) {
  const router = useRouter();
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [enviando, iniciarEnvio] = useTransition();

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    getValues,
    getFieldState,
    watch,
    formState,
  } = useForm<Valores>({ defaultValues: valoresIniciales(propuestas, activo, tipoInicial) });

  const tipoSeleccionado = watch("tipo");
  const estadoSeleccionado = watch("estado");
  const specsBool = {
    puertoRed: watch("specs.puertoRed"),
    cableConexion: watch("specs.cableConexion"),
    cableEnergia: watch("specs.cableEnergia"),
  };

  /** Al cambiar el tipo, actualiza el código propuesto si el usuario no lo tocó. */
  function alCambiarTipo(nuevoTipo: TipoActivo) {
    const codigoActual = getValues("codigo");
    const sigueSiendoPropuesta =
      codigoActual === "" || Object.values(propuestas).includes(codigoActual);
    setValue("tipo", nuevoTipo);
    if (!activo && sigueSiendoPropuesta) {
      setValue("codigo", propuestas[nuevoTipo]);
    }
  }

  function campo(
    nombre: FieldPath<Valores>,
    etiqueta: string,
    render: (atributos: AtributosCampo) => ReactNode,
  ) {
    const error = getFieldState(nombre, formState).error?.message;
    return (
      <div className="min-w-0 space-y-2">
        <Label htmlFor={nombre}>{etiqueta}</Label>
        {render({
          id: nombre,
          className: "h-10 scroll-mt-20 scroll-mb-28",
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? `${nombre}-error` : undefined,
        })}
        {error && (
          <p id={`${nombre}-error`} className="flex items-start gap-1.5 text-sm text-destructive" role="alert">
            <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {error}
          </p>
        )}
      </div>
    );
  }

  function campoTexto(nombre: FieldPath<Valores>, etiqueta: string, placeholder?: string) {
    return campo(nombre, etiqueta, (atributos) => (
      <Input {...atributos} {...register(nombre)} placeholder={placeholder} />
    ));
  }

  const alEnviar = handleSubmit((valores) => {
    setErrorGeneral(null);
    const validacion = esquemaActivoFormulario.safeParse(valores);
    if (!validacion.success) {
      const problema = validacion.error.issues[0];
      const nombre = problema?.path.join(".");
      const control = nombre ? document.getElementById(nombre) : null;
      if (problema && nombre && (control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement)) {
        setError(nombre as FieldPath<Valores>, { type: "validation", message: problema.message }, { shouldFocus: true });
      } else {
        setErrorGeneral(problema?.message ?? "Datos inválidos");
      }
      return;
    }

    iniciarEnvio(async () => {
      const resultado = activo
        ? await actualizarActivo(activo.id, valores)
        : await crearActivo(valores);

      if (!resultado.ok) {
        setErrorGeneral(resultado.error);
        return;
      }
      toast.success(activo ? "Activo actualizado" : "Activo creado", {
        description: valores.codigo,
      });
      router.push(`/activos/${valores.codigo}`);
      router.refresh();
    });
  }, () => setErrorGeneral(null));

  return (
    <form onSubmit={alEnviar} className="space-y-5">
      <SeccionFormulario id="datos-generales" numero="01" titulo="Datos generales" descripcion="Tipo, código y datos de compra. Los campos con * son obligatorios.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="tipo">Tipo *</Label>
            <Selector
              id="tipo"
              className="h-10 w-full"
              opciones={OPCIONES_TIPO}
              valor={tipoSeleccionado}
              alCambiar={(valor) => alCambiarTipo(valor as TipoActivo)}
            />
          </div>

          {campo("codigo", "Código *", (atributos) => (
            <Input {...atributos} aria-required="true" {...register("codigo", { required: "El código es obligatorio" })} />
          ))}

          {campoTexto("marca", "Marca", "ASUS")}
          {campoTexto("modelo", "Modelo", "EXPERTCENTER D500MD")}
          {campoTexto("serial", "Serial")}
          {campoTexto("color", "Color", "NEGRO")}

          <div className="space-y-2">
            <Label htmlFor="estado">Estado</Label>
            <Selector
              id="estado"
              className="h-10 w-full"
              opciones={OPCIONES_ESTADO_EDITABLE}
              valor={estadoSeleccionado}
              alCambiar={(valor) =>
                setValue("estado", valor as "operativo" | "en_reparacion")
              }
            />
          </div>

          {campo("valor", "Valor (pesos)", (atributos) => (
            <Input
              {...atributos}
              {...register("valor")}
              inputMode="numeric"
              placeholder="$ 0"
              value={formatearPesosEntrada(watch("valor"))}
              onChange={(evento) =>
                setValue("valor", soloDigitos(evento.target.value))
              }
            />
          ))}

          {campo("fechaCompra", "Fecha de compra", (atributos) => (
            <Input {...atributos} type="date" {...register("fechaCompra")} />
          ))}

          {campo("garantiaHasta", "Garantía hasta", (atributos) => (
            <Input {...atributos} type="date" {...register("garantiaHasta")} />
          ))}
        </div>

        {campo("observaciones", "Observaciones", (atributos) => (
          <Textarea {...atributos} className="scroll-mt-20 scroll-mb-28" rows={3} {...register("observaciones")} />
        ))}
      </SeccionFormulario>

      {esTipoPc(tipoSeleccionado) && (
        <SeccionFormulario id="especificaciones" numero="02" titulo="Especificaciones del equipo" descripcion="Completa solo los datos técnicos que tengas disponibles.">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {campoTexto("specs.unidadDisco", "Unidad de disco", "SSD")}
            {campoTexto("specs.capacidadDisco", "Capacidad de disco", "512 GB")}
            {campoTexto("specs.ram", "Cantidad de RAM", "16 GB")}
            {campoTexto("specs.tipoRam", "Tipo de RAM", "DDR4")}
            {campoTexto("specs.procesador", "Procesador", "INTEL CORE I5 12400")}
            {campoTexto("specs.velocidad", "Velocidad", "2.50 GHz")}
            {campo("specs.puertosUsb", "Puertos USB", (atributos) => (
              <Input {...atributos} type="number" min="0" {...register("specs.puertosUsb")} />
            ))}
            {campoTexto("specs.tarjetaGraficaModelo", "Tarjeta gráfica (modelo)")}
            {campoTexto("specs.tarjetaGraficaCapacidad", "Tarjeta gráfica (capacidad)")}
            {campoTexto("specs.tarjetaWifi", "Tarjeta wifi")}
            {campoTexto("specs.tarjetaSonido", "Tarjeta de sonido")}
            {campoTexto("specs.board", "Board", "ASUS PRIME H610M-K")}
            {campoTexto("specs.sistemaOperativo", "Sistema operativo", "WINDOWS 11 PRO")}
            {campoTexto("specs.ofimatica", "Herramientas ofimáticas", "OFFICE - ADOBE")}
            {campoTexto("specs.antivirus", "Antivirus", "DEFENDER")}
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="specs.puertoRed"
              checked={specsBool.puertoRed}
              onCheckedChange={(marcado) =>
                setValue("specs.puertoRed", marcado === true)
              }
            />
            <Label htmlFor="specs.puertoRed">Puerto de red</Label>
          </div>

          {tipoSeleccionado === "portatil" && (
            <div className="space-y-4 border-t pt-4">
              <h3 className="font-medium">Batería</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {campoTexto("specs.bateriaSerial", "Serial de la batería")}
                {campoTexto("specs.bateriaEstado", "Estado de la batería", "BUENO")}
              </div>
            </div>
          )}
        </SeccionFormulario>
      )}

      {tipoSeleccionado === "monitor" && (
        <SeccionFormulario id="especificaciones" numero="02" titulo="Especificaciones del monitor" descripcion="Completa solo los datos técnicos que tengas disponibles.">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {campoTexto("specs.tamano", "Tamaño", "22\"")}
            {campoTexto("specs.tipo", "Tipo", "LED")}
          </div>
        </SeccionFormulario>
      )}

      {tipoSeleccionado === "impresora" && (
        <SeccionFormulario id="especificaciones" numero="02" titulo="Especificaciones de la impresora" descripcion="Indica qué cables incluye el equipo.">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Checkbox
                id="specs.cableConexion"
                checked={specsBool.cableConexion}
                onCheckedChange={(marcado) =>
                  setValue("specs.cableConexion", marcado === true)
                }
              />
              <Label htmlFor="specs.cableConexion">Cable de conexión</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="specs.cableEnergia"
                checked={specsBool.cableEnergia}
                onCheckedChange={(marcado) =>
                  setValue("specs.cableEnergia", marcado === true)
                }
              />
              <Label htmlFor="specs.cableEnergia">Cable de energía</Label>
            </div>
          </div>
        </SeccionFormulario>
      )}

      <div className="sticky bottom-0 z-20 space-y-2 rounded-t-2xl border bg-card px-3 py-2.5 shadow-sm sm:bottom-3 sm:rounded-2xl sm:px-4 print:static">
        {errorGeneral && (
          <p role="alert" className="flex items-start gap-2 rounded-lg bg-destructive/10 p-2.5 text-sm text-destructive">
            <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {errorGeneral}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" size="lg" variant="outline" onClick={() => router.back()}>
            Cancelar
          </Button>
          <Button type="submit" size="lg" disabled={enviando}>
            <Save aria-hidden="true" />
            {enviando ? "Guardando..." : "Guardar"}
          </Button>
        </div>
      </div>
    </form>
  );
}
