import { SectionHeader } from "../components/SectionHeader";
import { sobre, trajetoria } from "../data/profile";

export function About() {
  return (
    <section id="sobre" className="secao" aria-labelledby="sobre-titulo">
      <div className="container">
        <SectionHeader numero="01" rotulo="Sobre" titulo="Do controle de planilhas à análise de dados" id="sobre-titulo" />
        <div className="sobre">
          <div className="sobre__texto">
            {sobre.paragrafos.map((p) => (
              <p key={p.slice(0, 24)} data-reveal>
                {p}
              </p>
            ))}
            <h3 className="sobre__subtitulo" data-reveal>
              Como trabalho com dados
            </h3>
            <ol className="metodo">
              {sobre.metodo.map((m, i) => (
                <li key={m.titulo} data-reveal>
                  <span className="metodo__n" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <strong>{m.titulo}</strong>
                    <span>{m.texto}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="sobre__trajetoria">
            <h3 className="sobre__subtitulo" data-reveal>
              Trajetória
            </h3>
            <ol className="trajetoria">
              {trajetoria.map((m) => (
                <li key={m.titulo} className={m.atual ? "trajetoria__item trajetoria__item--atual" : "trajetoria__item"} data-reveal>
                  <span className="trajetoria__quando">{m.quando}</span>
                  <strong className="trajetoria__titulo">{m.titulo}</strong>
                  <span className="trajetoria__texto">{m.texto}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
