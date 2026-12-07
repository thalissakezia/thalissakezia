import { useEffect, useState } from "react";
import { useActiveSection } from "../hooks/useActiveSection";

export const secoes = [
  { id: "inicio", rotulo: "Início" },
  { id: "sobre", rotulo: "Sobre" },
  { id: "projetos", rotulo: "Projetos" },
  { id: "conhecimentos", rotulo: "Conhecimentos" },
  { id: "contato", rotulo: "Contato" },
];
const ids = secoes.map((s) => s.id);

export function Nav() {
  const ativa = useActiveSection(ids);
  const [aberto, setAberto] = useState(false);
  const [rolou, setRolou] = useState(false);

  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > 24);
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const aoTecla = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    window.addEventListener("keydown", aoTecla);
    return () => window.removeEventListener("keydown", aoTecla);
  }, [aberto]);

  return (
    <header className={`nav${rolou ? " nav--solida" : ""}`}>
      <a className="nav__marca" href="#inicio" aria-label="Thalissa Silva, voltar ao início">
        <span>Thalissa Silva</span>
        <span className="nav__barras" aria-hidden="true">//</span>
      </a>
      <button
        className="nav__menu"
        type="button"
        aria-expanded={aberto}
        aria-controls="nav-links"
        onClick={() => setAberto((v) => !v)}
      >
        <span className="sr-only">{aberto ? "Fechar menu" : "Abrir menu"}</span>
        <span className="nav__menu-icone" aria-hidden="true" />
      </button>
      <nav aria-label="Seções">
        <ul id="nav-links" className={`nav__links${aberto ? " nav__links--aberto" : ""}`}>
          {secoes.slice(1).map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={ativa === s.id ? "true" : undefined}
                onClick={() => setAberto(false)}
              >
                {s.rotulo}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
