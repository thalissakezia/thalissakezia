import { useEffect, useRef } from "react";
import { Nav } from "./components/Nav";
import { Hero } from "./sections/Hero";
import { About } from "./sections/About";
import { Projects } from "./sections/Projects";
import { Skills } from "./sections/Skills";
import { Contact } from "./sections/Contact";
import { useReducedMotion } from "./hooks/useReducedMotion";

export function App() {
  const raiz = useRef<HTMLDivElement>(null);
  const reduzido = useReducedMotion();

  useEffect(() => {
    if (reduzido || !raiz.current) return;
    let limpar: (() => void) | undefined;
    let cancelado = false;
    import("./animations/motion").then(({ revelarAoRolar }) => {
      if (!cancelado && raiz.current) limpar = revelarAoRolar(raiz.current);
    });
    return () => {
      cancelado = true;
      limpar?.();
    };
  }, [reduzido]);

  return (
    <div ref={raiz}>
      <a className="pular" href="#conteudo">
        Pular para o conteúdo
      </a>
      <Nav />
      <main id="conteudo" tabIndex={-1}>
        <Hero />
        <About />
        <Projects />
        <Skills />
        <Contact />
      </main>
    </div>
  );
}
