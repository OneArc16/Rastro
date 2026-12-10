import { CalendarClock, CheckCircle2, MonitorSmartphone, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

const ICONOS = {
  activos: MonitorSmartphone,
  disponibles: CheckCircle2,
  vencidos: Wrench,
  garantias: CalendarClock,
} as const;

const TONOS = {
  marca: "bg-primary/10 text-primary",
  exito: "bg-success/12 text-success",
  alerta: "bg-destructive/10 text-destructive",
  aviso: "bg-warning/15 text-warning-foreground dark:text-warning",
  neutro: "bg-muted text-muted-foreground",
} as const;

type Props = {
  titulo: string;
  valor: number;
  icono: keyof typeof ICONOS;
  tono: keyof typeof TONOS;
};

export function Indicador({ titulo, valor, icono, tono }: Props) {
  const Icono = ICONOS[icono];
  return (
    <div className="relative flex min-w-0 flex-col justify-between gap-4 rounded-2xl border bg-card p-3.5 sm:p-4">
      <dt className="flex flex-col items-start gap-2.5 text-[0.8125rem] leading-snug font-medium text-muted-foreground xl:flex-row xl:items-center">
        <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", TONOS[tono])}>
          <Icono aria-hidden="true" className="size-[1.05rem]" />
        </span>
        {titulo}
      </dt>
      <dd className="text-3xl leading-none font-semibold tracking-tight tabular-nums sm:text-4xl">
        {new Intl.NumberFormat("es-CO").format(valor)}
      </dd>
    </div>
  );
}
