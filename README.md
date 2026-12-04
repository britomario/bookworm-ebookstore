# Book Worm: responsive e-bookstore front-end

A responsive online bookstore where a customer can browse, select and purchase books. It was built for the *Applied AI Specialist – Front-end and Mobile* capstone from the wireframes in the capstone brief, following an agentic development workflow (generate, review, run, refine, Git). The repository is set up to be opened and continued in IBM Bob; see [Working with IBM Bob](#working-with-ibm-bob).

The front end runs entirely in the browser. Data comes from a mock API layer (`src/services/api.js`) and cart, wishlist, orders and gift points are persisted in `localStorage`, so the whole purchase journey can be tried without a backend.

## Customer journeys covered

| # | Journey | Where it lives |
|---|---------|----------------|
| 1 | Login page and user authentication | `pages/LoginPage.jsx`, `context/AuthContext.jsx` (mocked auth) |
| 2 | Order history with **Buy it again**, recommendations from order history | `pages/OrdersPage.jsx`, "Buy it again" and "Recommended for you" rows in `pages/CataloguePage.jsx` and `pages/CartPage.jsx` |
| 3, 5 | Product catalogue for each category | category sidebar (desktop) / chips (mobile) in `pages/CataloguePage.jsx` |
| 6 | Browse the brands | publisher chips in `pages/CataloguePage.jsx` |
| 7 | Select the product, tentative delivery date, related products | `pages/ProductPage.jsx` |
| 8 | Add the products to the basket | `components/AddToCartButton.jsx`, `pages/CartPage.jsx` |
| 9 | Select the address for delivery | `pages/CheckoutPage.jsx` (validated form, "use saved address") |
| 10 | Pay with the right option, redeem gift points | `pages/CheckoutPage.jsx` (coupon, gift points), `pages/PaymentPage.jsx` (credit, debit, UPI, wallet) |
| 11, 12 | Payment and purchase confirmation | `pages/ConfirmationPage.jsx` |
| 12 | Cancel an order within 48 hours | `pages/OrdersPage.jsx`, `utils/orders.js` |

Extras from the wireframes: wishlist, "My Writers", reviews with star rating, search, language / format / price filters, sorting, light and dark themes, footer on every page.

## Tech stack

- React 19 + Vite 8
- Tailwind CSS 4 (semantic colour tokens, so dark and light themes stay consistent)
- React Router 7

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm test         # unit tests for src/utils (Vitest)
```

Demo account (also shown on the login page):

| E-mail | Password |
|--------|----------|
| `demo@bookworm.com` | `bookworm123` |

The demo account starts with three past orders (one still inside the 48-hour cancellation window), 250 gift points and a saved address. Try the coupon `WELCOME100` on orders above ₹300. **No real payment is ever processed**; use made-up card values.

## Responsive design

- Mobile first, with breakpoints at `sm`, `md`, `lg` and `xl`.
- Catalogue: category sidebar on desktop, horizontally scrolling chips on mobile; book cards go from 1 to 2 to 3 columns.
- Header: nav links collapse into a hamburger menu below `md`.
- Product page: front and back covers, details and "Related reads" stack on small screens.
- Payment options become a tab strip on mobile and a side list on desktop.
- Book covers are generated (no image files) and scale with container-query units.
- Accessibility: labelled form fields with inline, announced errors, visible focus rings, skip link, keyboard-operable menus and dialogs, reduced-motion support.

## Project structure

```
src/
  components/   reusable UI (Header, Footer, BookCard, BookCover, Field, Modal, ...)
  context/      AuthContext, StoreContext (cart, wishlist, orders, gift points)
  data/         sample catalogue and demo user
  hooks/        useBooks, useCartLines, useTheme
  pages/        one component per screen
  services/     mock API (swap for fetch() calls when a backend exists)
  utils/        pricing, validation, catalogue filters, order rules, formatting
```

## Working with IBM Bob

The project ships with Bob configuration so the agent follows the same conventions as the rest of the code.

- **Project rules:** `.bob/rules/project-conventions.md` and `.bob/rules/workflow.md`. Bob loads the files in `.bob/rules/` for every mode, and they are version controlled with the code ([Bob docs: custom rules](https://bob.ibm.com/docs/ide/configuration/rules)).
- **`AGENTS.md`:** open the folder in Bob, switch to Agent mode and run `/init`. Bob scans the project and writes `AGENTS.md` (plus one per mode under `.bob/`). Re-run it after big structural changes ([Bob docs: start a project](https://bob.ibm.com/docs/ide/tutorials/start-a-project)).

Suggested prompts for the capstone steps (adjust the wording as needed):

| Capstone step | Bob mode | Prompt |
|---------------|----------|--------|
| 5. Review generated code | Plan or Ask | "Review `src/` for component structure, folder organisation, responsiveness, reusable components, naming and dark/light theme consistency. List the problems before changing anything." |
| 6. Set up locally | Agent | "Install the dependencies and start the dev server. Tell me if anything fails." |
| 7. Run and test | Agent | "Check that every route renders and that the purchase flow works: login, buy it again, cart, checkout, payment, confirmation, cancel within 48 hours. Test at 375 px and 1280 px, in both themes." |
| 8. Improve and refine | Agent | "Fix UI inconsistencies and spacing, add missing loading states and validations, remove duplicated code and tidy the Tailwind classes. Follow `.bob/rules`." |
| 9. Git check-in | Agent | "Create a feature branch, stage the changes, commit them in small conventional commits and write the pull request description." |

## Development workflow

The capstone's nine steps, as applied to this project:

1. **Reference screens:** wireframes for catalogue, product, checkout, payment and confirmation, taken from the capstone brief.
2. **Agentic IDE session:** a front-end project with React + Tailwind as the target.
3. **Prompting with the screens:** the wireframes and the customer-journey table, with a prompt asking for a responsive React front end with reusable components and modern styling.
4. **Generation:** page layouts, reusable components, Tailwind styling and the routing structure.
5. **Review:** component structure, folder organisation, responsiveness, naming, duplicate code and dark/light consistency (for example, colours moved to semantic tokens).
6. **Local setup:** Vite project, dependencies installed from the public npm registry (`.npmrc`).
7. **Run and test:** dev server, then every screen and the full purchase flow on desktop and a 375 px mobile viewport, in both themes.
8. **Refine:** fixes found while testing (an effect returning a non-function, overlapping product metadata, cramped mobile filters, a truncated coupon placeholder), plus loading skeletons and form validation.
9. **Git:** feature branch, small commits, pull request.

## Scope

Not part of this repository: the Node/PostgreSQL backend, the OpenAPI specification, AI-generated test suites and cloud deployment. All data access is isolated in `src/services/api.js` so a real backend can replace the mock functions without touching the UI. The catalogue titles and authors are fictional sample data.
