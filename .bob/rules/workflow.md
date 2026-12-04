# Book Worm: workflow

## Commands
- Install: `npm install` (the committed `.npmrc` points to the public npm registry; do not add other registries or commit internal URLs).
- Develop: `npm run dev` (http://localhost:5173). Demo account: `demo@bookworm.com` / `bookworm123`.
- Verify: `npm run build` must pass before any commit. Also check the changed screens in the browser at desktop and 375 px width.

## Git
- Work on a feature branch (this project uses `feature/bookworm-ui`), never directly on `main`.
- Small commits with conventional prefixes: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`.
- The Git identity is configured in this repository; do not change it.
- Never commit `node_modules`, `dist`, secrets or tokens.

## Safety
- Payments are simulated. Never add a real payment SDK, real keys or real card data. Use made-up values when testing the payment form.
