# AGENTS.md

This file provides guidance to agents when working with code in this repository.

Regras completas do projeto: `.bob/rules/project-conventions.md` e `.bob/rules/workflow.md` (já carregadas pelo Bob). Resumo apenas do que costuma causar erro abaixo.

## Comandos
- Scripts: `npm run dev` (porta 5173), `npm run build`, `npm run preview` e `npm test` (Vitest, `vitest run`, sem config própria: usa o `vite.config.js`). **Não há lint, formatter nem TypeScript.**
- Testes só cobrem funções puras de `src/utils/` (`pricing`, `orders`, `validators`), em `src/utils/*.test.js` ao lado do código. Um arquivo: `npx vitest run src/utils/pricing.test.js`; um teste: `npx vitest run -t "nome do teste"`. Não há testes de componentes (sem jsdom nem Testing Library).
- Validação: `npm test` + `npm run build` + conferir a tela no navegador (desktop e 375 px).
- Login de demonstração: `demo@bookworm.com` / `bookworm123`. Cupom: `WELCOME100` (pedidos acima de ₹300).
- `dist/` e `node_modules/` estão no `.gitignore`; `.npmrc` deve continuar apontando para o registry público.

## Regras que não são óbvias
- Projeto 100% JavaScript (JSX/JS), sem TypeScript. Só frontend: não existe backend; `src/services/api.js` é um mock com `delay()` que deve ser o único ponto de acesso a dados.
- Preço/total: sempre `calcTotals()` em `src/utils/pricing.js` (1 ponto = ₹1, taxa 12%, frete ₹40 abaixo de ₹500, `MAX_QTY` 10). Moeda é ₹ (INR).
- Status de pedido é **derivado** por `orderStatus()` em `src/utils/orders.js` (Processing → Shipped após 48 h → Delivered após o maior `deliveryDays`); não grave esse status no pedido. Só `placed`/`cancelled` são persistidos.
- `StoreProvider` remonta por usuário (`key={user.email}`) e persiste em `localStorage` com chaves `bw:<email>:<cart|wishlist|orders|points|reviews|address>`. Outras chaves globais: `bw:user` (sessão) e `bw:theme`. Pedidos seed só existem para a conta demo.
- `checkout` (rascunho checkout → pagamento) fica só em memória no `StoreContext`; recarregar a página em `/payment` perde o rascunho.
- `useBooks()` usa cache em nível de módulo (`let cache`); mudar os dados em `src/data/books.js` exige recarregar a página em dev.
- Tema padrão é **dark**: `index.html` já vem com `class="dark"` e um script inline remove a classe se `bw:theme === 'light'`. Qualquer mudança de tema deve manter esse script e `useTheme()` sincronizados.
- Cores: apenas tokens semânticos de `src/index.css` (`bg-surface`, `text-fg`, `border-line`...). Exceções: `BookCover.jsx` e `BookBackdrop.jsx`. Novos tokens precisam de valores em `:root` **e** `.dark` e do mapeamento em `@theme inline`. Texto sobre fundo sólido usa `text-on-primary|danger|success` (nunca `text-white`). Páginas usam `PageContainer` para largura/gutter.
- Formulários: `TextField`/`SelectField` de `src/components/Field.jsx` (o `id` do erro é `${id}-error`) + validadores em `src/utils/validators.js` que retornam objeto `{campo: mensagem}` (vazio = válido).
- `useEffect`: corpo em bloco, nunca retornar o resultado de `window.scrollTo(...)` ou setters. Hooks antes de qualquer `return` antecipado.
- Pagamento é simulado (`submitPayment`); nunca adicionar SDK/chaves reais, usar valores fictícios nos testes.

## Estilo de código (observado, sem linter)
- Sem ponto e vírgula, aspas simples, 2 espaços, vírgula final em listas multilinha, componentes/arquivos de componente em `PascalCase.jsx`, hooks `useX.js`, utils em `camelCase.js`.
- Imports: externos primeiro, depois locais. Extensão `.jsx` só aparece em `App.jsx`/`main.jsx`; no restante omita a extensão (`'../services/api'`).
- Context: um arquivo por contexto exportando `XProvider` e o hook `useX` (`useAuth`, `useStore`); chame o hook, nunca `useContext` direto.
- Tratamento de erro: `try/catch` vazio com comentário apenas em acesso a `localStorage`; erros de API são `throw new Error('mensagem para o usuário')`.
- Textos de UI em inglês; commits com prefixo convencional (`feat:`, `fix:`...) na branch `feature/bookworm-ui`.
