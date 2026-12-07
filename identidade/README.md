# Identidade DATA//FLUX

A informação está sempre em movimento: dados se conectam, padrões aparecem, estruturas se formam. A identidade nasce dessas regras, sem símbolo inventado. O único sinal gráfico são as duas barras de DATA//FLUX.

## Paleta

| Cor | Hex | Uso |
|---|---|---|
| Preto profundo | `#080B0D` | fundo principal |
| Grafite | `#171D20` | superfícies, cartões |
| Grafite secundário | `#20282B` | bordas, grades |
| Verde-ciano | `#48F0C1` | destaque pontual: nós em evidência, links, ações |
| Verde secundário | `#1D9F89` | conexões, linhas de fluxo |
| Verde escuro | `#123A35` | ondas de fundo, histograma |
| Branco frio | `#E8F0EF` | títulos e texto principal |
| Cinza | `#849397` | rótulos e textos secundários |

## Tipografia

- **Space Grotesk**: nome, títulos e textos.
- **JetBrains Mono**: rótulos, indicadores e dados técnicos, sempre em caixa alta com espaçamento largo.

## Regras do sistema generativo

- O fluxo corre da esquerda para a direita; ondas senoidais sobrepostas definem a direção.
- Nós nascem sobre as linhas de fluxo; nós próximos se conectam (até 3 conexões por nó no banner).
- Profundidade por tamanho e opacidade; poucos nós em ciano.
- Estrutura de 12 vértices que alterna entre estrela e polígono regular.
- Histograma no rodapé (no site, mostra a distribuição real das partículas).

## Gerar as peças

```bash
pip install fonttools brotli pillow
python identidade/gerar.py --png
```

Gera `assets/banner.svg`, `assets/banner-fallback.png`, `assets/social-preview.png`, `assets/cards/*.svg`, `portfolio/public/og.png` e `portfolio/public/favicon.svg`. O PNG precisa do Google Chrome instalado. As fontes são baixadas do repositório google/fonts (licença OFL) e embutidas em subconjunto nos SVGs, para o GitHub mostrar a tipografia certa.

O banner usa só SVG, CSS e SMIL (sem JavaScript). O nome e a frase são texto fixo: continuam visíveis se a animação não rodar. Com `prefers-reduced-motion`, as animações param.

`assets/social-preview.png` pode ser usado como imagem de compartilhamento do repositório em Settings > General > Social preview.
