# Trade & Containers

A Foundry VTT v14 module for Daggerheart: GM-managed shops and containers, player-facing shop browsing, two-sided shopping carts, negotiation, GM-approved transactions and chat receipts.

## Current baseline

This repository is an initial **0.0.1 development scaffold**, not a finished trading system. It includes:

- Foundry v14 module manifest and ApplicationV2-based GM workspace.
- A JournalEntry storage host with module-namespaced flags.
- One JournalEntryPage per shop/container; page content remains available for ordinary GM notes.
- Compendium index + world Item catalogue service (no eager import of compendium documents).
- Basic shop/container CRUD, cloning and inventory-entry editing.
- Node.js build, local ZIP release and optional local Foundry deployment.
- GitHub Actions validation and release workflow.
- Read-only diagnostic macros for discovering the live Daggerheart data model.

The player shop browser, negotiation protocol, Daggerheart-specific pricing and transaction coordinator are explicitly staged for subsequent increments. The scaffold does not pretend those parts are implemented yet.

## Requirements

- Node.js 20 or newer
- npm
- Foundry VTT 14 (tested target: 14.371)
- Daggerheart system (observed target: 2.14.1)

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` and set `FOUNDRY_DATA_PATH` to your Foundry Data directory.

## Commands

```bash
npm run lint
npm test
npm run build
npm run release
npm run dev
```

- `build`: creates `dist/foundry-trade-containers/`.
- `release`: creates `release/foundry-trade-containers-0.0.1.zip`.
- `dev`: builds and copies the module into `$FOUNDRY_DATA_PATH/modules/`.
- `dev` does not restart Foundry; reload the world after deploying.

All scripts are Node.js. No PowerShell is used.

## GitHub release

Push a tag such as `v0.0.1`. The workflow runs lint/tests/build and attaches the installable ZIP to a GitHub Release.

For GitHub Actions to create releases, enable **Settings → Actions → General → Workflow permissions → Read and write permissions**.

## Data and uninstall behavior

The module creates one JournalEntry storage host, with one JournalEntryPage per shop/container. Module-owned state is stored only under `flags.foundry-trade-containers`. The page's ordinary text content is reserved for GM notes.

Deactivating the module does not delete the JournalEntry or its pages. Uninstalling the module leaves the storage JournalEntry and module flags behind; this is intentional data preservation. The module does not automatically delete the storage host.

The current scaffold creates a storage JournalEntry on first GM use. Before release, we will add an explicit export/backup and a deliberate data-removal workflow.

## Important implementation boundary

Foundry document updates do not provide a database transaction spanning multiple Actors, Items and Journal pages. The planned transaction layer will use a persistent journal, idempotency keys, preflight validation and compensating recovery. It will not claim strict ACID guarantees.

## Live-server discovery

Run the macros in `diagnostics/` as a GM in a test world and share the output. They are read-only. Please redact player names and personal character data before sharing.
