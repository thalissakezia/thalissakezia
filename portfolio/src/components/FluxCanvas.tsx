import { useEffect, useRef } from "react";
import { FluxField, type Leitura } from "../animations/FluxField";
import type { FluxConfig } from "../config/flux";
import { useReducedMotion } from "../hooks/useReducedMotion";

interface Props {
  config: FluxConfig;
  aoLer?: (l: Leitura) => void;
  className?: string;
}

/** Canvas do campo generativo. Decorativo: fica fora da árvore de acessibilidade. */
export function FluxCanvas({ config, aoLer, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduzido = useReducedMotion();
  const leitor = useRef(aoLer);
  leitor.current = aoLer;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let campo: FluxField | null = null;
    try {
      campo = new FluxField(canvas, {
        config,
        movimentoReduzido: reduzido,
        aoLer: (l) => leitor.current?.(l),
      });
    } catch {
      // sem Canvas 2D: a página continua funcionando, só sem o campo
    }
    return () => campo?.destroy();
  }, [config, reduzido]);

  return <canvas ref={ref} className={className ?? "flux-canvas"} aria-hidden="true" />;
}
