import { ProjectCard } from "../components/ProjectCard";
import { SectionHeader } from "../components/SectionHeader";
import { projetos } from "../data/projects";
import { perfil } from "../data/profile";

export function Projects() {
  return (
    <section id="projetos" className="secao secao--grafite" aria-labelledby="projetos-titulo">
      <div className="container">
        <SectionHeader numero="02" rotulo="Projetos" titulo="Projetos que desenvolvi" id="projetos-titulo">
          <p>
            Cada projeto tem o problema que o motivou, o que ele faz de verdade, as tecnologias usadas e o estado atual.
            Abra os detalhes ou vá direto ao código.
          </p>
        </SectionHeader>
        <div className="projetos">
          {projetos.map((p, i) => (
            <ProjectCard key={p.slug} projeto={p} indice={i} />
          ))}
        </div>
        <p className="projetos__mais" data-reveal>
          Outros repositórios, incluindo estudos e projetos pessoais, estão no{" "}
          <a href={perfil.links.github} target="_blank" rel="noopener noreferrer">
            GitHub<span className="sr-only"> (abre em nova aba)</span>
            <span aria-hidden="true"> ↗</span>
          </a>
          .
        </p>
      </div>
    </section>
  );
}
