# Multi-Agent Onboarding Case Reviewer — Step-by-Step Plan

## Goal

Build a reviewable full-stack demo that uses synthetic onboarding cases, coordinates specialised typed agents, and records an explainable recommendation. Agents advise; the application does not approve, reject, or execute banking actions automatically.

## Proposed stack and boundaries

- **Frontend:** React + TypeScript, Vite, a typed API client, and accessible component styling.
- **Backend:** Node.js + TypeScript + Express (or Fastify), with runtime request validation.
- **Database:** SQLite for a self-contained exercise, accessed through a typed ORM or parameterised SQL. Keep schema and migrations in source control.
- **Agent runtime:** A custom TypeScript supervisor initially; provider-independent agent interfaces allow a mock implementation now and an LLM adapter later.
- **Shared contracts:** A small shared package/module for case, agent, workflow, and recommendation types. Validate untrusted inputs and model outputs at runtime as well as at compile time.
- **Repository layout:** `frontend/`, `backend/`, optional `shared/`, `planning/`, root README, `.env.example`, and synthetic fixtures/seeds.

## Step-by-step build plan

### 1. Set up the exercise and repository

- Create the repository at the start of the session and share the screen for the exercise.
- Add a root README skeleton, `.gitignore`, `.env.example`, and the `frontend/`, `backend/`, `planning/` directories.
- Choose a package manager and establish consistent TypeScript, lint, and formatting settings.
- Make a baseline commit before implementation; make small, meaningful commits as each vertical slice is completed.

**Exit check:** A clean clone can install dependencies and the repository contains no real customer data or secrets.

### 2. Agree on the domain and typed contracts

- Define a synthetic onboarding case: customer/profile, identity, address, employment/company, supporting documents, and basic risk indicators.
- Define discriminated result types for each agent, with status (`complete`, `incomplete`, `failed`), findings, evidence references, confidence, and safe error details.
- Define workflow states, autonomy modes, retry metadata, audit events, and final recommendation (`approve`, `reject`, `refer`).
- Specify that `approve`/`reject` are recommendations only; no executable banking action is exposed.
- Add runtime schemas for API inputs and agent outputs so malformed or partial model responses cannot silently pass.

**Exit check:** Frontend and backend consume the same versioned contracts and invalid data can be rejected with a useful error.

### 3. Build persistence and synthetic fixtures (Backend)

- Create the relational schema and migration for cases, review runs, agent results, audit events, and final recommendations.
- Add deterministic seed data covering a complete case, a missing-document case, an identity mismatch, and elevated risk indicators.
- Implement repository functions and data access tests; make seeded cases visibly synthetic.
- Persist a workflow run before execution so interrupted runs remain inspectable.

**Exit check:** A fresh database can migrate and seed reproducible cases, and a case can be read back through the service layer.

### 4. Implement the agent contracts and agents (AI)

- Define a common agent interface: stable ID/version, goal, typed input, typed output, timeout, and bounded retry policy.
- Implement a **Document Completeness Agent** that compares required evidence with supplied document metadata and reports gaps.
- Implement an **Identity Consistency Agent** that checks consistency across synthetic identity/profile fields and reports mismatches; it does not authenticate a real person.
- Implement a **Risk Indicator Agent** that evaluates only supplied synthetic indicators and explains which rules/signals drove its assessment.
- Keep agents independent: each receives only the minimum case fields needed for its task and returns structured findings, not a final action.
- Begin with deterministic/mock agents for reliable demos. Add an optional LLM adapter behind the same interface only if time permits; validate its output and preserve the mock path.

**Exit check:** Each agent can be invoked in isolation with a fixture and returns a schema-valid result, including a controlled incomplete/failure result.

### 5. Implement the supervisor and workflow state machine (AI + Backend)

- Create an orchestrator that loads a case, creates a run, dispatches the three specialist agents, validates their outputs, and records each transition.
- Run independent specialist checks concurrently where safe; use explicit hand-offs and preserve deterministic ordering in the displayed trace.
- Retry only transient failures, with a small limit and recorded attempts. Convert exhausted failures or incomplete results into a safe manual-review path.
- Add a recommendation step that consumes specialist results, applies explicit deterministic policy rules, and returns a rationale with links to finding IDs.
- Define termination conditions: recommendation produced; exception/manual review required; or run safely terminated after bounded retry/fatal validation error.
- Keep orchestration idempotent per run and prevent duplicate recommendations on retry.

**Exit check:** Runs have an auditable state transition history, terminate predictably, and agent failure never becomes an implicit approval.

### 6. Implement autonomy and human decision controls (Backend + Frontend)

- Support **Human approval required**: every recommendation waits in a pending state for a reviewer decision.
- Support **Human review only on exception**: a clean, policy-eligible run can be marked recommendation-ready; missing, conflicting, low-confidence, or failed checks route to a human.
- Record who/what made each transition, decision, timestamp, reason, and the policy version. In the demo, the reviewer can be a named synthetic user.
- Make clear in UI and API that recommendation-ready is not an executed banking decision.

**Exit check:** Both modes produce distinct workflow states and a reviewer can inspect and record an override with a reason.

### 7. Build the backend API (Backend)

- Add endpoints to list/create/select synthetic cases, inspect a case, start a review, select autonomy mode, retrieve run status/trace, and submit a human decision.
- Validate all request bodies and return typed error shapes; use pagination or bounded results where appropriate.
- Add upload only for synthetic sample files if implemented; initially accept structured case input and bundled synthetic fixtures to reduce scope.
- Configure CORS narrowly for the local frontend, central error handling, request IDs, and health/readiness endpoints.

**Exit check:** API supports the complete review lifecycle and persists an audit trail; unauthorized or malformed decisions are rejected.

### 8. Build the React experience (Frontend)

- Create a case selector and a synthetic case creation form grouped by customer, identity/address, employment/company, documents, and risk indicators.
- Add a review setup panel for autonomy mode and a clear start-review action.
- Show workflow status and a chronological execution trace with agent name, responsibility, status, attempt, findings, and evidence.
- Show the final recommendation, rationale, unresolved issues, and explicit “recommendation only” labeling.
- Provide a reviewer decision panel when approval is required or an exception occurs; require a reason for an override.
- Include loading, empty, validation, API error, agent failure, and incomplete-output states. Ensure keyboard access and readable status cues beyond color.

**Exit check:** A user can select/create a synthetic case, run it, inspect every result, and complete the required review interaction.

### 9. Add tests and harden the demo

- Add at least one meaningful automated integration test for a full workflow, including expected recommendation and audit events.
- Cover schema validation, retry exhaustion, agent failure routing, both autonomy modes, and recommendation rules with focused tests as time allows.
- Ensure test fixtures are synthetic and deterministic; add a single command for tests and database setup.
- Review logging for secrets/PII, add request size limits, constrain upload types if uploads exist, and document model-provider data handling.

**Exit check:** The documented test command passes from a clean setup and failure paths are demonstrated.

### 10. Document, review, and hand over

- Complete README sections: architecture, responsibilities, orchestration, assumptions, completed functionality, limitations, security, setup, productionisation, and safe autonomy progression.
- Explain which AI development tools were used and which architectural/implementation decisions the candidate made personally.
- Verify `.env.example`, schema/migrations, seed data, and setup instructions match the repository.
- Review commit history for meaningful checkpoints and ensure no secrets or real banking/customer information are committed.
- Demonstrate a normal run and at least one exception/failure run during the screen-shared exercise.

**Exit check:** Another developer can clone, configure, seed, run, test, and understand the demo without undocumented steps.

## Suggested commit checkpoints

1. `chore: scaffold typed frontend and backend`
2. `feat: define onboarding and workflow contracts`
3. `feat: persist and seed synthetic onboarding cases`
4. `feat: add specialist review agents`
5. `feat: orchestrate reviews with bounded retries and audit trace`
6. `feat: expose case and review API`
7. `feat: add case review dashboard and exception handling`
8. `test: cover onboarding review workflow`
9. `docs: add setup, architecture, and safety notes`

## Safe progression toward autonomy

Start with deterministic agents and human approval for every recommendation. Next, allow exception-only human review for narrowly defined, low-risk synthetic scenarios while logging policy versions and measuring disagreement. Before any production autonomy, require validated data controls, security/privacy review, representative evaluation, drift monitoring, human override, kill switches, and explicit governance approval. This demonstration never executes a real onboarding decision.
