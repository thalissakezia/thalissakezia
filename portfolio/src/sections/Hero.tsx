import { useCallback, useEffect, useRef } from "react";
import { FluxCanvas } from "../components/FluxCanvas";
import { configHero } from "../config/flux";
import { perfil } from "../data/profile";
import type { Leitura } from "../animations/FluxField";
import { useReducedMotion } from "../hooks/useReducedMotion";

export function Hero() {
  const raiz = useRef<HTMLElement>(null);
  const leitura = useRef<HTMLDListElement>(null);
  const reduzido = useReducedMotion();

  useEffect(() => {
    if (reduzido || !raiz.current) return;
    let limpar: (() => void) | undefined;
    let cancelado = false;
    // GSAP carregado sob demanda: a primeira tela aparece sem esperar a biblioteca
    import("../animations/motion").then(({ entradaHero }) => {
      if (!cancelado && raiz.current) limpar = entradaHero(raiz.current);
    });
    return () => {
      cancelado = true;
      limpar?.();
    };
  }, [reduzido]);

  // números do próprio campo, escritos direto no DOM (sem re-render a cada quadro)
  const aoLer = useCallback((l: Leitura) => {
    const el = leitura.current;
    if (!el) return;
    const v = el.querySelectorAll("dd");
    v[0].textContent = String(l.nos);
    v[1].textContent = String(l.conexoes);
    v[2].textContent = l.fluxo.toFixed(2);
  }, []);

  const letras = [...perfil.nome.toUpperCase()];

  return (
    <section id="inicio" className="hero" ref={raiz} aria-labelledby="hero-titulo">
      <FluxCanvas config={configHero} aoLer={aoLer} />
      <div className="hero__veu" aria-hidden="true" />
      <div className="hero__conteudo">
        <p className="hero__rotulo" data-hero="rotulo">
          <span className="hero__marca">
            DATA<span className="ciano">//</span>FLUX
          </span>
          <span aria-hidden="true">—</span>
          <span>{perfil.rotulo}</span>
        </p>
        <h1 id="hero-titulo" className="hero__nome" aria-label={perfil.nome}>
          {letras.map((c, i) => (
            <span key={i} data-hero="letra" aria-hidden="true" className={c === " " ? "hero__espaco" : undefined}>
              {c === " " ? " " : c}
            </span>
          ))}
        </h1>
        <span className="hero__linha" data-hero="linha" aria-hidden="true" />
        <p className="hero__frase" data-hero="texto">
          {perfil.frase}
        </p>
        <p className="hero__complemento" data-hero="texto">
          {perfil.complemento}
        </p>
        <p className="hero__apresentacao" data-hero="texto">
          {perfil.apresentacao}
        </p>
        <div className="hero__acoes">
          <a className="botao botao--primario" href="#projetos" data-hero="acao">
            Explorar projetos
            <span aria-hidden="true">→</span>
          </a>
          <a className="botao botao--contorno" href={perfil.links.github} target="_blank" rel="noopener noreferrer" data-hero="acao">
            GitHub<span className="sr-only"> (abre em nova aba)</span>
            <span aria-hidden="true">↗</span>
          </a>
          <a className="botao botao--contorno" href={perfil.links.linkedin} target="_blank" rel="noopener noreferrer" data-hero="acao">
            LinkedIn<span className="sr-only"> (abre em nova aba)</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      <dl className="hero__leitura" ref={leitura} data-hero="leitura" aria-hidden="true">
        <div>
          <dt>nós</dt>
          <dd>0</dd>
        </div>
        <div>
          <dt>conexões</dt>
          <dd>0</dd>
        </div>
        <div>
          <dt>fluxo</dt>
          <dd>0.00</dd>
        </div>
      </dl>
      <a className="hero__descer" href="#sobre">
        <span className="sr-only">Ir para Sobre</span>
        <span className="hero__descer-linha" aria-hidden="true" />
      </a>
    </section>
  );
}
