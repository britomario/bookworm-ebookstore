# Book Worm: project conventions

## Stack
- React 19 + Vite, Tailwind CSS 4, React Router 7. Plain JavaScript (JSX), no TypeScript.
- Routes are declared in `src/App.jsx`; one component per screen in `src/pages/`; reusable UI in `src/components/`.

## Styling
- Use the semantic colour tokens defined in `src/index.css` (`bg-surface`, `bg-surface-2`, `text-fg`, `text-muted`, `border-line`, `bg-primary`, `text-danger`, ...). Do not hard-code colours in components, so the light and dark themes stay consistent. The only exceptions are the generated book covers (`BookCover.jsx`) and the decorative `BookBackdrop.jsx`.
- Reuse the shared classes `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-outline`, `.btn-danger`, `.field` and `.card` instead of repeating long utility strings.
- Mobile first. Every screen must work at 375 px, 768 px and 1280 px without horizontal scrolling.

## Data and state
- All data access goes through `src/services/api.js` (mock layer with simulated latency). Load books with the `useBooks()` hook, never by importing mock data into a page.
- Cart, wishlist, orders, gift points and reviews live in `src/context/StoreContext.jsx` and are persisted per user in `localStorage`.
- Money is shown with `formatPrice()`. Totals are computed only by `calcTotals()` in `src/utils/pricing.js`; never recompute tax, delivery, discount or gift points inline.
- Order status and the 48-hour cancellation rule live in `src/utils/orders.js`.

## Forms and accessibility
- Use `TextField` / `SelectField` from `src/components/Field.jsx`: every input has a visible label and an inline error with `role="alert"`.
- Validation functions live in `src/utils/validators.js`. Focus the first invalid field on submit.
- Interactive elements must be keyboard operable and keep the visible focus ring. Dialogs use `src/components/Modal.jsx`.

## React rules of thumb
- `useEffect` callbacks use a block body and return nothing or a cleanup function. Never return the value of a call such as `window.scrollTo(...)` or a state setter.
- Call all hooks before any early `return`.
