import { useEffect, useState } from "react";

/** Qual seção está no centro da tela, para destacar o link certo na navegação. */
export function useActiveSection(ids: string[]): string {
  const [ativa, setAtiva] = useState(ids[0]);
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) if (e.isIntersecting) setAtiva(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [ids]);
  return ativa;
}
