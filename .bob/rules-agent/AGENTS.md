# Project Coding Rules (Non-Obvious Only)

- Não há lint: valide com `npm test` (só `src/utils/`), `npm run build` e verificação manual em 375 px / 1280 px, tema dark e light.
- Ao mudar regra em `pricing.js`, `orders.js` ou `validators.js`, atualize o `*.test.js` ao lado. Os testes fixam os limites (R$500 frete grátis, R$300 cupom, 48 h, PIN 4-8, telefone 7-12); mudar o limite de propósito exige mudar o teste.
- Funções dependentes de relógio recebem `now` por parâmetro (`orderStatus`, `canCancel`, `validatePayment`); nos testes passe um `now` fixo, não use timers falsos.
- Novas chamadas de dados vão em `src/services/api.js` (async + `delay()`), consumidas via hook (`useBooks`, `useCartLines`), nunca importando a lista `BOOKS` de `src/data/books.js` em páginas (só `StoreContext` faz isso, para seed; `CATEGORIES` e `DEMO_USER` são importados direto de `src/data/`).
- Nunca recalcule imposto/frete/desconto/pontos na página: use `calcTotals()` (`src/utils/pricing.js`) e `pointsEarnedFor()`.
- Ao alterar cancelamento/pedido, mantenha o ajuste de pontos simétrico (`placeOrder` e `cancelOrder` em `src/context/StoreContext.jsx`).
- Nova rota: declarar em `src/App.jsx` dentro de `RequireAuth` > `Layout` (só `/login` é pública).
- Novo estado persistido por usuário: adicione em `StoreInner` (`src/context/StoreContext.jsx`) com `usePersistentState` (função interna, não exportada) e prefixo `${ns}:`, não use `localStorage` direto.
- Botões/inputs: classes `.btn*`, `.field`, `.card` de `src/index.css`; `.btn-primary`/`.btn-danger` usam os tokens `--bw-on-primary`/`--bw-on-danger` (texto sobre cor sólida; no dark `on-danger`/`on-success` são escuros por contraste). Use `text-on-primary|danger|success`, nunca `text-white`. Contêiner de página: `PageContainer` (`src/components/PageContainer.jsx`), não `max-w-[1400px]` à mão.
