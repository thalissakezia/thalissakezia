import { useMemo } from "react";

/**
 * Pequena rede gerada a partir do identificador do projeto (mesma regra dos cartões do README):
 * cada projeto tem a sua assinatura, sempre igual entre visitas.
 */
function aleatorio(semente: number) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function Signature({ slug }: { slug: string }) {
  const { nos, arestas } = useMemo(() => {
    const r = aleatorio([...slug].reduce((s, c, i) => s + c.charCodeAt(0) * (i + 1), 0));
    const nos = Array.from({ length: 10 }, () => ({ x: 8 + r() * 104, y: 8 + r() * 56 }));
    const arestas: [number, number][] = [];
    nos.forEach((a, i) =>
      nos.forEach((b, j) => {
        if (j > i && Math.hypot(a.x - b.x, a.y - b.y) < 38) arestas.push([i, j]);
      }),
    );
    return { nos, arestas };
  }, [slug]);

  return (
    <svg className="assinatura" viewBox="0 0 120 72" aria-hidden="true" focusable="false">
      <g className="assinatura__linhas">
        {arestas.map(([i, j]) => (
          <line key={`${i}-${j}`} x1={nos[i].x} y1={nos[i].y} x2={nos[j].x} y2={nos[j].y} />
        ))}
      </g>
      {nos.map((n, i) => (
        <circle key={i} cx={n.x} cy={n.y} r={i === 0 ? 3 : 1.8} className={i === 0 ? "assinatura__hub" : "assinatura__no"} />
      ))}
    </svg>
  );
}
