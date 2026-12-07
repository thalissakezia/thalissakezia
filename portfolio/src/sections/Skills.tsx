import { SectionHeader } from "../components/SectionHeader";
import { categorias, rotulosNivel, type Nivel } from "../data/skills";
import { formacao } from "../data/profile";

const ordemLegenda: Nivel[] = ["experiencia", "intermediario", "basico", "pratica"];

export function Skills() {
  return (
    <section id="conhecimentos" className="secao" aria-labelledby="conhecimentos-titulo">
      <div className="container">
        <SectionHeader numero="03" rotulo="Conhecimentos" titulo="O que sei, no nível real" id="conhecimentos-titulo">
          <p>Sem barras de porcentagem: cada item diz de onde vem o conhecimento e onde ele aparece.</p>
        </SectionHeader>

        <dl className="legenda" data-reveal aria-label="Legenda dos níveis">
          {ordemLegenda.map((n) => (
            <div key={n} className={`legenda__item nivel--${n}`}>
              <dt>
                <span className="nivel__marca" aria-hidden="true" />
                {rotulosNivel[n].rotulo}
              </dt>
              <dd>{rotulosNivel[n].descricao}</dd>
            </div>
          ))}
        </dl>

        <div className="conhecimentos">
          {categorias.map((c) => (
            <section key={c.id} className="categoria" aria-labelledby={`cat-${c.id}`} data-reveal>
              <h3 id={`cat-${c.id}`} className="categoria__titulo">
                {c.titulo}
              </h3>
              <ul>
                {c.itens.map((i) => (
                  <li key={i.nome} className={`conhecimento nivel--${i.nivel}`}>
                    <div className="conhecimento__topo">
                      <span className="conhecimento__nome">{i.nome}</span>
                      <span className="conhecimento__nivel">
                        <span className="nivel__marca" aria-hidden="true" />
                        {rotulosNivel[i.nivel].rotulo}
                      </span>
                    </div>
                    <p className="conhecimento__detalhe">{i.detalhe}</p>
                    {i.evidencia && (
                      <p className="conhecimento__evidencia">
                        <span>onde:</span> {i.evidencia}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="formacao">
          <h3 className="sobre__subtitulo" data-reveal>
            Formação
          </h3>
          <ul>
            {formacao.map((f) => (
              <li key={f.titulo} data-reveal>
                <strong>{f.titulo}</strong>
                <span>
                  {f.onde}
                  {f.quando && ` · ${f.quando}`}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
