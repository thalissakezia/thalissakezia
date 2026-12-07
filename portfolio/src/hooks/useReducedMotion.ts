import { useEffect, useState } from "react";

const CONSULTA = "(prefers-reduced-motion: reduce)";

/** true quando a pessoa pediu ao sistema menos movimento; acompanha mudanças ao vivo. */
export function useReducedMotion(): boolean {
  const [reduzido, setReduzido] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(CONSULTA).matches : false,
  );
  useEffect(() => {
    const mq = window.matchMedia(CONSULTA);
    const aoMudar = () => setReduzido(mq.matches);
    mq.addEventListener("change", aoMudar);
    return () => mq.removeEventListener("change", aoMudar);
  }, []);
  return reduzido;
}
