import { useId, useRef, useState, type PointerEvent } from "react";
import type { Projeto } from "../data/projects";
import { Signature } from "./Signature";

const base = import.meta.env.BASE_URL;

export function ProjectCard({ projeto, indice }: { projeto: Projeto; indice: number }) {
  const [aberto, setAberto] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const idDetalhes = useId();

  // brilho que acompanha o cursor dentro do cartão (só CSS custom properties, sem re-render)
  const aoMover = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mx", `${e.clientX - r.left}px`);
    ref.current.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const p = projeto;
  return (
    <article
      ref={ref}
      className={`projeto${aberto ? " projeto--aberto" : ""}`}
      onPointerMove={aoMover}
      data-reveal
      aria-labelledby={`${idDetalhes}-titulo`}
    >
      {!p.imagem && (
        <div className="projeto__imagem projeto__imagem--gerada" aria-hidden="true">
          <Signature slug={p.slug} />
          <span className="projeto__imagem-rotulo">{p.nome}</span>
        </div>
      )}
      {p.imagem && (
        <div className="projeto__imagem">
          <img
            src={base + (p.imagemPequena ?? p.imagem)}
            srcSet={p.imagemPequena ? `${base}${p.imagemPequena} 640w, ${base}${p.imagem} 1280w` : undefined}
            sizes="(max-width: 760px) 100vw, 560px"
            alt={p.imagemAlt ?? ""}
            width={640}
            height={320}
            loading="lazy"
            decoding="async"
          />
        </div>
      )}
      <div className="projeto__corpo">
        <div className="projeto__topo">
          <span className="projeto__indice" aria-hidden="true">
            {String(indice + 1).padStart(2, "0")}
          </span>
          <span className="projeto__categoria">{p.categoria}</span>
          <span className={`status status--${p.status.tipo}`}>
            <span className="status__ponto" aria-hidden="true" />
            {p.status.rotulo}
          </span>
        </div>
        <h3 id={`${idDetalhes}-titulo`} className="projeto__nome">
          {p.nome}
        </h3>
        <p className="projeto__resumo">{p.resumo}</p>

        <ul className="chips" aria-label="Tecnologias usadas">
          {p.tecnologias.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>

        <div id={idDetalhes} className="projeto__detalhes" hidden={!aberto}>
          <dl>
            <div>
              <dt>Problema</dt>
              <dd>{p.problema}</dd>
            </div>
            <div>
              <dt>Objetivo</dt>
              <dd>{p.objetivo}</dd>
            </div>
          </dl>
          <h4>O que faz</h4>
          <ul className="projeto__funcoes">
            {p.funcionalidades.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          {p.contexto && <p className="projeto__contexto">{p.contexto}</p>}
          {p.demoNota && <p className="projeto__nota">{p.demoNota}</p>}
        </div>

        <div className="projeto__acoes">
          <button
            type="button"
            className="botao botao--texto"
            aria-expanded={aberto}
            aria-controls={idDetalhes}
            onClick={() => setAberto((v) => !v)}
          >
            {aberto ? "Menos detalhes" : "Ver detalhes"}
            <span className="botao__sinal" aria-hidden="true">
              {aberto ? "−" : "+"}
            </span>
          </button>
          <span className="projeto__links">
            <a href={p.repo} target="_blank" rel="noopener noreferrer">
              Repositório<span className="sr-only"> de {p.nome} (abre em nova aba)</span>
              <span aria-hidden="true"> ↗</span>
            </a>
            {p.demo && (
              <a href={p.demo} target="_blank" rel="noopener noreferrer" className="projeto__demo">
                Demonstração<span className="sr-only"> de {p.nome} (abre em nova aba)</span>
                <span aria-hidden="true"> ↗</span>
              </a>
            )}
          </span>
        </div>
      </div>
    </article>
  );
}
