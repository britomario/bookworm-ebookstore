# Project Architecture Rules (Non-Obvious Only)

- Ordem dos providers (`src/main.jsx`): `BrowserRouter` > `AuthProvider` > `StoreProvider` > `App`. `StoreProvider` depende de `useAuth()` e remonta ao trocar de usuário; não inverter.
- `src/services/api.js` é a fronteira para um futuro backend: trocar as funções por `fetch()` sem alterar assinaturas/formatos que as páginas consomem.
- Rascunho de checkout (`checkout` no `StoreContext`) é apenas em memória; fluxo checkout → payment → confirmation/:orderId depende dele.
- `useBooks()` mantém cache global de módulo; com backend real será preciso invalidação.
- Dados por usuário são isolados só pelo prefixo de chave do `localStorage` (`bw:<email>:`); não há segurança real (auth mockada, sessão em `bw:user`).
- Regras de negócio centralizadas: preços em `utils/pricing.js`, pedidos/cancelamento (48 h) e recomendação em `utils/orders.js`, validações em `utils/validators.js`.
