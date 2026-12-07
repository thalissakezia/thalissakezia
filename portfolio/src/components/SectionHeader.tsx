import type { ReactNode } from "react";

interface Props {
  numero: string;
  rotulo: string;
  titulo: string;
  id: string;
  children?: ReactNode;
}

/** Cabeçalho de seção: índice em mono, rótulo, título e uma linha de fluxo que se desenha na rolagem. */
export function SectionHeader({ numero, rotulo, titulo, id, children }: Props) {
  return (
    <header className="secao__cabecalho">
      <p className="secao__rotulo" data-reveal>
        <span className="secao__numero">{numero}</span>
        <span className="secao__barras" aria-hidden="true">//</span>
        {rotulo}
      </p>
      <span className="secao__linha" data-linha aria-hidden="true" />
      <h2 id={id} className="secao__titulo" data-reveal>
        {titulo}
      </h2>
      {children && (
        <div className="secao__intro" data-reveal>
          {children}
        </div>
      )}
    </header>
  );
}
