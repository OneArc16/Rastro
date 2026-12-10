import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type Props = {
  titulo: string;
  descripcion: string;
  volver: { href: string; texto: string };
};

export function EncabezadoFormularioActivo({ titulo, descripcion, volver }: Props) {
  return (
    <header className="rounded-3xl border bg-linear-to-br from-card via-card to-primary/10 p-5 sm:p-7">
      <Link href={volver.href} className="inline-flex min-h-8 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">
        <ArrowLeft aria-hidden="true" className="size-4" />
        {volver.texto}
      </Link>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight wrap-anywhere sm:text-4xl">{titulo}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{descripcion}</p>
    </header>
  );
}
