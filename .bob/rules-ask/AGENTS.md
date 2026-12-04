# Project Documentation Rules (Non-Obvious Only)

- O README menciona backend Node/PostgreSQL, OpenAPI e suítes de teste geradas por IA como **fora de escopo**: backend e OpenAPI não existem aqui. Existem apenas testes unitários (Vitest) das funções puras de `src/utils/` (`*.test.js` ao lado do código); não há testes de componentes nem e2e.
- Regras do projeto estão em `.bob/rules/` (não em `.bob/rules-*`); `README.md` e esses arquivos são a documentação canônica.
- "Autenticação" e "pagamento" são mocks (`src/services/api.js`); dados do catálogo (`src/data/books.js`) são fictícios.
- Capas de livros são geradas em código (`BookCover.jsx`), não há imagens em disco.
- Status de pedido (Processing/Shipped/Delivered) é calculado em `src/utils/orders.js`, não armazenado.
