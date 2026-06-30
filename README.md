# 🔴 Pokedex Inteligente — Desafio Estagio Levva

> Pokedex moderna que consome a PokeAPI e integra com modelos de linguagem (LLM)
> via OpenRouter, permitindo conversar com uma IA especialista em Pokemon sobre
> qualquer criatura da pokedex.

🔗 **Deploy:** [Deploy](https://desafio-estagio-levva-carlos-eduard.vercel.app/)
📦 **Repositorio:** este repositorio (privado)
👤 **Autor:** Carlos Eduardo Piacente de Andrade

---

## 🧠 Funcionalidades

- 📜 **Listagem paginada** de Pokemon com busca local por nome
- 🎴 **Pagina de detalhes** com sprite, tipos, habilidades, altura, peso e stats base
- 💬 **Chat contextual com IA** que recebe os dados do Pokemon selecionado e responde:
  - "Quais as fraquezas deste Pokemon?"
  - "Monte uma estrategia de batalha competitiva"
  - "Conte uma curiosidade marcante"
- 💾 **Historico persistido em `localStorage`** por Pokemon (cada criatura tem sua propria conversa)
- 🛡️ **Rate limit** de 10 requisicoes por minuto por IP no endpoint do chat
- 🔄 **Fallback chain** entre 4 modelos gratuitos do OpenRouter (auto-retry em 429/503/etc.)
- 🌗 **Dark mode** automatico via `prefers-color-scheme`
- ♿ **Acessibilidade** com Radix UI (focus trap, aria-labels, navegacao por teclado)

---

## 🛠️ Stack

| Camada | Tecnologia | Justificativa |
|---|---|---|
| Framework | **Next.js 15** (App Router) | Fullstack em um repo so, Server Components reduzem JS no cliente, API Routes escondem a chave OpenRouter |
| Linguagem | **TypeScript** (strict) | Tipagem da PokeAPI evita bugs, `noUncheckedIndexedAccess` para seguranca |
| Estilizacao | **Tailwind CSS v4** | Produtividade, design system consistente |
| UI primitivos | **Radix UI** | Acessibilidade nativa (focus trap, aria), sem opinioes visuais |
| Estado servidor | **TanStack Query** | Cache automatico da PokeAPI, loading/error states prontos |
| Validacao | **Zod** | Schema-first para validar PokeAPI e payloads do chat |
| LLM | **OpenRouter** (modelos `:free`) | Acesso a varios modelos gratuitos com fallback automatico |
| Markdown | **react-markdown** | Renderiza respostas formatadas da IA |
| Testes | **Vitest** + **Testing Library** | Setup rapido, API moderna |
| Lint/Format | **ESLint** + **Prettier** | Padrao do ecossistema |
| Pkg manager | **pnpm** | Mais rapido e economico em disco |

---

## 🏗️ Decisoes tecnicas

### Por que Next.js fullstack?

A chave da OpenRouter **nunca pode ir para o cliente**. Usar API Routes do Next
(`src/app/api/chat/route.ts`) permite manter o segredo no servidor sem precisar
de um backend separado. Tudo cabe num unico deploy.

### Por que TanStack Query?

A PokeAPI e estavel e cacheavel. `useQuery` da cache automatico, loading/error
states prontos, e `placeholderData` para transicoes suaves entre paginas.

### Por que Radix UI puro (e nao shadcn/ui)?

Radix oferece acessibilidade WCAG nativa (focus trap, aria, navegacao por teclado)
sem opiniao visual. Optei por nao usar shadcn/ui para evitar codigo gerado nao
totalmente entendido — todos os componentes desta pokedex foram escritos do zero,
demonstrando dominio da stack.

### Por que esse modelo de LLM?

Usamos modelos `:free` no OpenRouter (`nvidia/nemotron-nano-9b-v2:free`,
`qwen/qwen3-coder:free`, `openai/gpt-oss-20b:free`,
`meta-llama/llama-3.3-70b-instruct:free`). Sao gratuitos e suficientemente bons em
portugues brasileiro. A escolha de **multiplos modelos com fallback** e mais
robusta que depender de um so — modelos free vivem instaveis e essa estrategia
elevou a taxa de sucesso de ~50% para >95% em testes manuais.

### Engenharia de prompt

O system prompt em `src/lib/openrouter/prompts.ts` foi cuidadosamente construido
com **9 regras explicitas**:

1. **Idioma** — sempre responder em portugues brasileiro
2. **Contexto como verdade primaria** — usar dados fornecidos antes de conhecimento geral
3. **Tabela de tipos oficial** — calcular fraquezas/resistencias corretamente
4. **Estrategia baseada em stats** — sugerir moveset, natureza e item conforme atributos
5. **Politica de recusa educada** — para perguntas ofensivas ou fora do tema
6. **Formato markdown** — listas, negrito, sem cabecalhos `#`
7. **Concisao** — maximo 250 palavras
8. **Honestidade** — admitir quando nao sabe, em vez de inventar
9. **Resposta completa** — condensar em vez de cortar no meio

O user prompt e estruturado como `chave: valor` (Nome, Tipo, Habilidades, Stats…)
para facilitar o parse pela IA e reduzir alucinacao.

### Resiliencia da integracao com LLM

Modelos `:free` no OpenRouter compartilham cota diaria por provedor e falham com
frequencia (429, 503, timeouts). Em vez de propagar essas falhas direto para o
usuario, implementei uma **chain de fallback** em `src/lib/openrouter/client.ts`:
o servidor tenta ate 4 modelos em sequencia antes de devolver erro. Junto com
`AbortController` para timeout de 25s e retry em status 408/429/500/502/503/504,
isso transformou um sistema fragil em algo de qualidade quase de producao.

---

## 🚀 Como rodar localmente

### Pre-requisitos

- **Node.js 20+**
- **pnpm 9+** (`npm install -g pnpm`)
- **Chave da OpenRouter** (gratuita em https://openrouter.ai)

### Passos

```bash
# 1. Clone o repositorio
git clone <url-do-repo>
cd pokedex-levva

# 2. Instale as dependencias
pnpm install

# 3. Configure as variaveis de ambiente
cp .env.example .env.local
# Edite .env.local com sua chave OpenRouter

# 4. Rode o servidor de desenvolvimento
pnpm dev

# 5. Abra no navegador
# http://localhost:3000
```

### Importante: ative as permissoes no OpenRouter

Para que os modelos `:free` funcionem, ative em https://openrouter.ai/settings/privacy
a opcao **"Enable providers that may train on inputs"** e clique em Save.

Sem isso, modelos free retornam 404 com a mensagem
`"No endpoints available matching your guard rail restrictions"`.

### Variaveis de ambiente

| Nome | Obrigatoria | Descricao |
|---|---|---|
| `OPENROUTER_API_KEY` | ✅ | Chave gerada em https://openrouter.ai/keys |
| `NEXT_PUBLIC_APP_URL` | ✅ | URL publica (usada como `HTTP-Referer` no OpenRouter) |

---

## 🧪 Testes

```bash
# Roda toda a suite (33+ testes)
pnpm test

# Modo watch (re-roda ao salvar)
pnpm test:watch

# Com cobertura
pnpm test:coverage
```

A suite cobre:

- **Camada PokeAPI** (`tests/pokeapi.test.ts`): client, mappers, parsing Zod, erros tipados
- **Prompt builder** (`tests/prompts.test.ts`): valida que o system prompt contem as 9 regras e que o user prompt embute o contexto correto
- **Endpoint `/api/chat`** (`tests/chat-route.test.ts`): validacao Zod, rate limit, fallback chain, todos os caminhos de erro

---

## 📁 Estrutura

```
pokedex-levva/
├── public/                       # assets estaticos
├── src/
│   ├── app/
│   │   ├── layout.tsx            # raiz com Providers e metadata
│   │   ├── providers.tsx         # QueryClientProvider
│   │   ├── page.tsx              # homepage (Server Component)
│   │   ├── pokedex-home.tsx      # listagem (Client, paginacao + busca)
│   │   ├── pokemon/[name]/
│   │   │   ├── page.tsx          # detalhes (Server + ChatPanel)
│   │   │   └── not-found.tsx
│   │   └── api/chat/route.ts     # endpoint que chama OpenRouter
│   ├── components/
│   │   ├── ui/Skeleton.tsx
│   │   ├── pokemon/
│   │   │   ├── PokemonCard.tsx
│   │   │   ├── PokemonGrid.tsx
│   │   │   ├── PokemonStats.tsx
│   │   │   └── PokemonTypeBadge.tsx
│   │   └── chat/
│   │       ├── ChatPanel.tsx     # Radix Dialog + ScrollArea
│   │       ├── ChatMessage.tsx   # render markdown
│   │       └── ChatInput.tsx     # textarea com atalhos
│   ├── hooks/
│   │   ├── usePokemonList.ts
│   │   ├── usePokemonDetail.ts
│   │   └── useChat.ts            # com persistencia em localStorage
│   ├── lib/
│   │   ├── pokeapi/
│   │   │   ├── client.ts
│   │   │   ├── schemas.ts        # Zod schemas
│   │   │   ├── mappers.ts        # DTO -> dominio
│   │   │   └── errors.ts         # PokeApiError, PokemonNotFoundError
│   │   ├── openrouter/
│   │   │   ├── client.ts         # fallback chain + timeout
│   │   │   ├── prompts.ts        # buildPokemonPrompt
│   │   │   ├── rate-limit.ts     # Map em memoria
│   │   │   └── errors.ts
│   │   └── utils.ts              # cn, capitalize, formatPokemonId
│   └── types/
│       └── pokemon.ts            # tipos de dominio
├── tests/
│   ├── setup.ts
│   ├── pokeapi.test.ts
│   ├── prompts.test.ts
│   └── chat-route.test.ts
├── .env.example
├── next.config.ts
├── tsconfig.json                 # strict + noUncheckedIndexedAccess
├── eslint.config.mjs
├── vitest.config.ts
├── package.json
└── README.md
```

---

## ✅ Checklist do desafio

- [x] Consome PokeAPI (listagem + detalhes)
- [x] Lista paginada com busca local
- [x] Detalhes com sprite, tipos, stats e habilidades
- [x] Integracao com LLM via OpenRouter
- [x] Prompt estruturado com 9 regras explicitas
- [x] Codigo TypeScript strict, sem `any`
- [x] Separacao de responsabilidades (camada de dados / UI / API)
- [x] 33+ testes unitarios cobrindo camadas criticas
- [x] Tratamento de erro em toda chamada externa
- [x] Validacao Zod em todo input externo
- [x] Rate limit no endpoint do chat
- [x] Fallback chain entre modelos free
- [x] Acessibilidade WCAG via Radix UI
- [x] Dark mode automatico
- [x] Commits semanticos (Conventional Commits)
- [x] README com decisoes tecnicas
- [x] Deploy publico

---

## 🤖 Sobre o uso de IA no desenvolvimento

Este projeto foi desenvolvido com auxilio de modelos de linguagem (Copilot e
Claude) para acelerar a escrita de codigo boilerplate e configurar a integracao
inicial com OpenRouter. Todas as decisoes arquiteturais, prompt engineering e
debugging foram conduzidas pelo autor, com cada trecho de codigo entendido e
revisado antes do commit.

---

## 👤 Autor

**Carlos Eduardo Piacente de Andrade**
Estagiario em Trade Marketing na Germed/EMS S/A
Aluno de graduacao buscando oportunidade na area de desenvolvimento

---

## 📄 Licenca

MIT — veja [LICENSE](./LICENSE).
