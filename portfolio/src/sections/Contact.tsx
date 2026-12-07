import { useEffect, useRef, useState } from "react";
import { FluxCanvas } from "../components/FluxCanvas";
import { SectionHeader } from "../components/SectionHeader";
import { configContato } from "../config/flux";
import { perfil } from "../data/profile";

export function Contact() {
  const [copiado, setCopiado] = useState(false);
  const temporizador = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(temporizador.current), []);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(perfil.links.email);
      setCopiado(true);
      window.clearTimeout(temporizador.current);
      temporizador.current = window.setTimeout(() => setCopiado(false), 2500);
    } catch {
      window.location.href = `mailto:${perfil.links.email}`;
    }
  };

  const { links } = perfil;
  return (
    <section id="contato" className="secao contato" aria-labelledby="contato-titulo">
      <FluxCanvas config={configContato} />
      <div className="contato__veu" aria-hidden="true" />
      <div className="container contato__conteudo">
        <SectionHeader numero="04" rotulo="Contato" titulo="Vamos conversar" id="contato-titulo">
          <p>Para vagas, projetos ou uma conversa sobre dados.</p>
        </SectionHeader>
        <ul className="contatos">
          <li data-reveal>
            <span className="contatos__rotulo">E-mail</span>
            <a href={`mailto:${links.email}`} className="contatos__valor">
              {links.email}
            </a>
            <button type="button" className="botao botao--texto" onClick={copiar}>
              {copiado ? "Copiado" : "Copiar"}
            </button>
            <span className="sr-only" aria-live="polite">
              {copiado ? "E-mail copiado" : ""}
            </span>
          </li>
          <li data-reveal>
            <span className="contatos__rotulo">LinkedIn</span>
            <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className="contatos__valor">
              linkedin.com/in/thalissakezia<span className="sr-only"> (abre em nova aba)</span>
            </a>
          </li>
          <li data-reveal>
            <span className="contatos__rotulo">GitHub</span>
            <a href={links.github} target="_blank" rel="noopener noreferrer" className="contatos__valor">
              github.com/thalissakezia<span className="sr-only"> (abre em nova aba)</span>
            </a>
          </li>
          <li data-reveal>
            <span className="contatos__rotulo">Currículo</span>
            <a href={links.curriculo} target="_blank" rel="noopener noreferrer" className="contatos__valor">
              Baixar PDF<span className="sr-only"> (abre em nova aba)</span>
            </a>
          </li>
        </ul>
      </div>
      <footer className="rodape container">
        <span>© 2026 Thalissa Silva</span>
        <span>
          DATA<span className="ciano">//</span>FLUX ·{" "}
          <a href="https://github.com/thalissakezia/thalissakezia/tree/main/portfolio" target="_blank" rel="noopener noreferrer">
            código deste site<span className="sr-only"> (abre em nova aba)</span>
          </a>
        </span>
      </footer>
    </section>
  );
}
