# Multi-Agent Onboarding Case Reviewer

A full-stack demonstration of supervised, specialised agents reviewing **synthetic onboarding cases**. Agent output is advisory; this application does not make or execute real banking decisions.

## Project status

Phase 0 foundation is in place. Frontend, backend, shared contracts, persistence, and review workflow implementation are planned in [`planning/implementation-plan.md`](planning/implementation-plan.md) and tracked in [`planning/implementation-phases.md`](planning/implementation-phases.md).

## Repository layout

- `frontend/` — React + TypeScript user interface (next implementation phase).
- `backend/` — Node.js + TypeScript API and workflow services (next implementation phase).
- `shared/` — TypeScript contracts shared across frontend and backend (next implementation phase).
- `planning/` — project plan and phase-by-phase review checklist.

## Local setup

Requirements: Node.js 20 or later and npm 10 or later.

```powershell
Copy-Item .env.example .env
npm install
```

Development and test commands will be added as the frontend and backend are implemented. The planned local database is SQLite. Use synthetic information only; do not put real customer data or secrets in fixtures, commits, or logs.

## Configuration

See [`.env.example`](.env.example). The LLM provider settings are optional; the planned default is deterministic mock agents, so credentials are not required for the demo.

## Architecture and security

The planned workflow uses a backend supervisor to coordinate typed specialist results, persist state transitions, and explain its recommendation. Human approval and exception-only review are separate autonomy modes. Agent recommendations remain separate from executable actions. See the planning documents for detailed responsibilities, limitations, and productionisation work.

