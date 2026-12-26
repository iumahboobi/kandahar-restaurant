# GitHub Pages portfolio demonstration

This repository includes the original editable source and a static demonstration in `docs/`. Original production/storefront source is intact. GitHub Pages is only for portfolio demonstration; the demo script intercepts WhatsApp links, shows the message locally, and blocks real order API calls. No payment or real orders are sent.

**Publish:** Create a repository on your GitHub account, commit the contents of this folder, and in Settings → Pages set Source to Deploy from a branch, Branch to main and Folder to /docs. Save. The Pages URL appears in Settings after deployment.

**Edit:** For React projects, edit the source in `src/` or `shared/`, then run `npm ci` and `npm run build`. For the restaurant edit `dist/index.html`, `dist/i18n-v1.js` (English, Pashto and Dari dictionaries), or `dist/app-v2.js` (cart, language switching, and checkout). Then run `node scripts/prepare-pages.mjs` and commit the updated `docs/` folder.

**Important:** A public GitHub repository exposes editable source code and any bundled sample contacts. Do not commit real credentials or use GitHub Pages as a commercial storefront. Node.js and PostgreSQL, where included, require separate application hosting. Demo image assets are illustrative.
