import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Linguagem de movimento DATA//FLUX:
 * - tudo entra da esquerda para a direita e de baixo para cima, como o fluxo do campo;
 * - uma curva só (expo.out) e durações curtas (0,6–1,1 s);
 * - nada fica escondido se o JavaScript falhar: o CSS mostra tudo e o GSAP só anima a entrada.
 */
export const EASE = "expo.out";

/** Entrada progressiva da primeira tela. Devolve a limpeza. */
export function entradaHero(raiz: HTMLElement): () => void {
  const ctx = gsap.context(() => {
    const tl = gsap.timeline({ defaults: { ease: EASE } });
    // os estados iniciais do GSAP já valem a partir daqui, então o CSS pode liberar a tela
    tl.eventCallback("onStart", () => document.documentElement.classList.remove("anima-pendente"));
    tl.from("[data-hero='rotulo']", { autoAlpha: 0, x: -16, duration: 0.8 })
      .from("[data-hero='letra']", { autoAlpha: 0, yPercent: 60, duration: 0.9, stagger: 0.03 }, "-=0.5")
      .from("[data-hero='linha']", { scaleX: 0, transformOrigin: "left center", duration: 1.1 }, "-=0.6")
      .from("[data-hero='texto']", { autoAlpha: 0, y: 14, duration: 0.8, stagger: 0.08 }, "-=0.8")
      .from("[data-hero='acao']", { autoAlpha: 0, y: 10, duration: 0.6, stagger: 0.06 }, "-=0.6")
      .from("[data-hero='leitura']", { autoAlpha: 0, duration: 1 }, "-=0.4");
    document.documentElement.classList.remove("anima-pendente");
  }, raiz);
  return () => ctx.revert();
}

/** Revela os elementos [data-reveal] conforme entram na tela, em lotes. */
export function revelarAoRolar(raiz: HTMLElement): () => void {
  const ctx = gsap.context(() => {
    const itens = gsap.utils.toArray<HTMLElement>("[data-reveal]");
    gsap.set(itens, { autoAlpha: 0, y: 24 });
    ScrollTrigger.batch(itens, {
      start: "top 88%",
      once: true,
      onEnter: (lote) =>
        gsap.to(lote, { autoAlpha: 1, y: 0, duration: 0.9, ease: EASE, stagger: 0.07, overwrite: true }),
    });
    // linhas de seção que se desenham durante a rolagem
    gsap.utils.toArray<HTMLElement>("[data-linha]").forEach((el) => {
      gsap.fromTo(
        el,
        { scaleX: 0 },
        { scaleX: 1, ease: "none", transformOrigin: "left center", scrollTrigger: { trigger: el, start: "top 90%", end: "top 55%", scrub: 0.6 } },
      );
    });
  }, raiz);
  return () => ctx.revert();
}
