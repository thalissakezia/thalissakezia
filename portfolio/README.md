# Portfólio DATA//FLUX · Thalissa Silva

Site: **https://thalissakezia.github.io/portfolio/**

Portfólio interativo com um campo generativo em Canvas: partículas, conexões, ondas de dados e uma estrutura geométrica que reagem ao cursor e ao toque. Mesma identidade do banner e dos cartões do README do perfil.

## Tecnologias

| Para quê | O quê |
|---|---|
| Interface | React 19 + TypeScript |
| Build | Vite |
| Arte generativa | Canvas 2D, sem bibliotecas (`src/animations/FluxField.ts`) |
| Entrada e rolagem | GSAP + ScrollTrigger, carregados sob demanda (`src/animations/motion.ts`) |
| Fontes | Space Grotesk e JetBrains Mono, hospedadas junto com o site (Fontsource) |
| Hospedagem | GitHub Pages, na pasta `portfolio/` de `thalissakezia.github.io` |

Sem Three.js, sem WebGL, sem serviços de terceiros.

## Estrutura

```text
portfolio/
├── index.html                título, descrição, Open Graph, dados estruturados
├── public/
│   ├── favicon.svg           gerado por identidade/gerar.py
│   ├── og.png                imagem de compartilhamento (1280 × 640)
│   └── images/               capturas dos projetos em WebP (640 e 1280 px)
├── scripts/publicar.sh       gera o site e copia para thalissakezia.github.io
└── src/
    ├── main.tsx, App.tsx
    ├── config/flux.ts        paleta e parâmetros do campo (quantidade, distâncias, forças)
    ├── animations/
    │   ├── FluxField.ts      motor do campo generativo
    │   └── motion.ts         linguagem de movimento (GSAP)
    ├── components/           Nav, FluxCanvas, ProjectCard, Signature, SectionHeader
    ├── sections/             Hero, About, Projects, Skills, Contact
    ├── hooks/                useReducedMotion, useActiveSection
    ├── data/
    │   ├── projects.json     projetos (também usado pelos cartões do README)
    │   ├── projects.ts       tipos
    │   ├── profile.ts        textos: apresentação, sobre, trajetória, formação, links
    │   └── skills.ts         conhecimentos e níveis
    └── styles/               tokens.css, global.css, sections.css
```

## Rodar no computador

Precisa do Node.js 20 ou mais novo.

```bash
cd portfolio
npm install
npm run dev        # abre em http://localhost:5173/portfolio/
npm run build      # confere o TypeScript e gera dist/
npm run preview    # serve dist/ em http://localhost:4173/portfolio/
```

## Atualizar os projetos

Edite `src/data/projects.json`. Cada projeto tem:

- `nome`, `resumo`, `problema`, `objetivo`, `funcionalidades`, `tecnologias`, `contexto`
- `repo` e `demo` (use `null` quando não houver demonstração) e `demoNota`
- `status.rotulo` (texto exibido) e `status.tipo`: `online`, `concluido`, `evolucao` ou `pausado`
- `imagem` e `imagemPequena`: arquivos em `public/images/` (WebP, proporção 2:1). Sem imagem, o cartão mostra a assinatura gerada do projeto.
- `card`: nome do cartão SVG do README em `assets/cards/`

Depois rode `python identidade/gerar.py` na raiz do repositório para atualizar os cartões do README com os mesmos dados.

## Atualizar o conteúdo profissional

- Apresentação, sobre, trajetória, formação e links: `src/data/profile.ts`
- Conhecimentos e níveis: `src/data/skills.ts`. Use só os níveis reais: `experiencia`, `intermediario`, `basico` ou `pratica`.

## Publicar

O site é estático. Ele mora na pasta `portfolio/` do repositório `thalissakezia.github.io`, que já é publicado pelo GitHub Pages; o currículo na raiz desse repositório não é alterado.

```bash
git clone https://github.com/thalissakezia/thalissakezia.github.io ../site
bash scripts/publicar.sh ../site
cd ../site && git add portfolio && git commit -m "Atualiza o portfólio" && git push
```

## Desempenho e acessibilidade

- O campo pausa quando sai da tela ou quando a aba fica em segundo plano.
- Quantidade de partículas proporcional à área da tela; menos partículas em telas de toque e processadores com até 4 núcleos; redução automática de 15% sempre que o quadro passa de ~24 ms.
- `devicePixelRatio` limitado a 1,75; conexões calculadas com grade espacial e desenhadas em lotes.
- Com `prefers-reduced-motion`, o campo vira um quadro estático e nenhuma animação de entrada ou rolagem roda.
- HTML semântico, um `h1`, link "Pular para o conteúdo", foco visível, menu acessível por teclado (Esc fecha), textos alternativos nas capturas, níveis de conhecimento indicados por texto e forma, não só por cor.

## Testes feitos (07/12/2026)

Executados com Chrome sem interface sobre o build de produção (`vite preview`):

- `tsc --noEmit` e `vite build` sem erros.
- Nenhum erro ou aviso no console em 1440 × 900, 1280 × 720, 820 × 1180 (toque) e 390 × 844 (toque).
- Sem rolagem horizontal em notebook, tablet e celular.
- Campo reage ao cursor (contador de conexões sobe perto do mouse); toque cria pulso.
- Movimento reduzido: canvas desenhado uma vez e parado; todo o conteúdo visível.
- Primeiro Tab vai para "Pular para o conteúdo"; Enter leva o foco ao conteúdo; foco visível.
- Todas as âncoras internas existem; cartões abrem e fecham detalhes (`aria-expanded`).
- ~60 quadros por segundo no hero em 1440 × 900.
