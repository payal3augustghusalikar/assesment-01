# Implementation Phases — Review Checklist

Use this document as a progress tracker alongside [the step-by-step plan](implementation-plan.md). Complete and review the acceptance checks for a phase before moving its dependent work forward. Checkboxes are intentionally unchecked until implementation is completed.

## Phase 0 — Shared foundation

- [x] Create the Git repository (`main` branch initialized). Share the screen throughout the exercise, as required by the exercise brief.
- [x] Establish `frontend/`, `backend/`, `planning/`, and `shared/` contracts location.
- [x] Select npm workspaces, root scripts, strict shared TypeScript settings, Prettier rules, and environment variable conventions.
- [x] Add `.gitignore`, `.env.example`, README skeleton, and repository documentation. Initial baseline commit is still to be made.
- [x] Document synthetic-only data rules and recommendation-versus-action boundary.

**Review gate:** Clean setup is documented; there are no secrets or real customer/banking records in the repository.

## Frontend implementation

### FE-1 — Application shell and API boundary

- [x] Create the React + TypeScript app and a typed API client.
- [x] Add views for case selection, case entry placeholder, and review detail.
- [x] Add loading, empty, and API error presentation. Field validation is part of FE-2.
- [x] Configure local API origin through `VITE_API_BASE_URL` environment configuration.

**Review gate:** Production build succeeds; the frontend can start independently and shows a connection message when the backend is unavailable.

### FE-2 — Synthetic case selection and entry

- [ ] List/select seeded synthetic cases and label examples as synthetic.
- [ ] Provide a structured case form for profile, identity, address, employment/company, supporting documents, and risk indicators.
- [ ] Validate required fields and show field-level errors.
- [ ] Submit case creation through the API; avoid collecting unnecessary sensitive data.

**Review gate:** A user can select a fixture or create a valid synthetic case.

### FE-3 — Review launch and autonomy selection

- [ ] Offer the two modes: human approval required and human review only on exception.
- [ ] Explain the mode and that recommendations do not execute banking actions.
- [ ] Start a run and display queued/running/terminal state.

**Review gate:** Selected mode is sent to the backend and shown on the resulting run.

### FE-4 — Trace, findings, and outcome

- [ ] Render ordered workflow events and each agent's responsibility, status, attempt count, and structured findings.
- [ ] Display evidence references, incomplete checks, and safe error messages.
- [ ] Present recommendation and rationale, including a persistent “recommendation only” label.
- [ ] Poll or refresh run status without losing the selected case/run context.

**Review gate:** A reviewer can explain how the outcome was reached from the displayed trace.

### FE-5 — Human review and accessibility

- [ ] Show approval/review controls only when workflow state permits them.
- [ ] Require a reason for a human decision or override and display the recorded decision afterward.
- [ ] Support keyboard navigation, labels, focus states, and non-color status cues.
- [ ] Handle API errors, expired/unknown runs, and agent exceptions visibly.

**Review gate:** Both autonomy modes have clear user journeys and no invalid reviewer action is offered.

## Backend implementation

### BE-1 — Contracts, validation, and configuration

- [ ] Define shared TypeScript contracts for case, run, agent result, audit event, autonomy mode, and recommendation.
- [ ] Add runtime validation at API and agent boundaries.
- [ ] Define typed error responses and centralized error handling.
- [ ] Load configuration from environment and provide safe local defaults where appropriate.

**Review gate:** Invalid request and output shapes are rejected with stable, non-sensitive errors.

### BE-2 — Relational persistence and seeds

- [ ] Add relational schema/migrations for cases, runs, agent results, events, and reviewer decisions.
- [ ] Add deterministic synthetic seed cases for normal and exception scenarios.
- [ ] Implement repository/service functions with parameterised access.
- [ ] Persist state transitions and timestamps for auditability.

**Review gate:** Fresh database migration and seed setup work as documented and results can be queried through services.

### BE-3 — Workflow and state management

- [ ] Define legal run states and allowed transitions.
- [ ] Create a review run before dispatching agents; attach a request/correlation ID.
- [ ] Persist agent start, completion, incomplete, retry, and failure events.
- [ ] Enforce bounded retry, timeout, idempotency, and terminal conditions.
- [ ] Route malformed, conflicting, or exhausted results to manual review; never default to approve.

**Review gate:** Restarted or failed runs remain inspectable and cannot produce duplicate final recommendations.

### BE-4 — API lifecycle

- [ ] Implement case list/create/detail endpoints.
- [ ] Implement review start, run detail/trace, and reviewer decision endpoints.
- [ ] Validate autonomy mode and decision eligibility against persisted workflow state.
- [ ] Add health/readiness endpoint, request limits, request ID logging, and narrow local CORS policy.
- [ ] If upload is implemented, limit it to documented synthetic formats, size, and content types.

**Review gate:** API supports the full user journey and rejects malformed or out-of-state decisions.

### BE-5 — Tests and operational safety

- [ ] Add a meaningful automated end-to-end or integration test of a seeded case through recommendation and audit persistence.
- [ ] Add tests for failure, retry exhaustion, incomplete output, and both autonomy modes.
- [ ] Keep logs free of secrets and unnecessary case content; document provider data handling.
- [ ] Provide documented commands for migration, seeding, development, and tests.

**Review gate:** Tests are deterministic and run from a clean local setup.

## AI and orchestration implementation

### AI-1 — Agent design and typed interface

- [ ] Write down each agent's goal, minimum required input, output schema, and prohibited responsibilities.
- [ ] Create a versioned agent interface with timeout, attempt metadata, and explicit complete/incomplete/failed statuses.
- [ ] Validate outputs at runtime and normalize malformed responses to controlled failures.
- [ ] Keep prompts/configuration separate from orchestration and record agent/policy versions.

**Review gate:** Every agent is independently invocable and its input/output contract is testable.

### AI-2 — Specialist agents

- [ ] **Document Completeness Agent:** compare document metadata against required evidence and identify missing/expired/inconsistent items.
- [ ] **Identity Consistency Agent:** compare supplied synthetic identity attributes across case fields and identify discrepancies; do not claim identity verification.
- [ ] **Risk Indicator Agent:** summarize configured synthetic risk signals and their evidence; do not invent facts or make the final recommendation.
- [ ] Give each agent only the fields it needs and return finding IDs/evidence references.

**Review gate:** Fixture tests demonstrate distinct responsibilities and structured findings from all three agents.

### AI-3 — Supervisor and controlled hand-offs

- [ ] Have the supervisor create a run context and dispatch the independent specialists.
- [ ] Validate and persist each result before passing the collected findings to recommendation policy.
- [ ] Add a recommendation step that consumes specialist results, applies explicit policy rules, and explains its decision using finding IDs.
- [ ] Treat incomplete, contradictory, invalid, or failed results as exception conditions.
- [ ] Make termination conditions and bounded retries explicit in the state machine.

**Review gate:** Trace shows who ran, what they returned, which hand-off occurred, and why the workflow terminated.

### AI-4 — Mock/provider strategy and evaluation

- [ ] Implement deterministic mock agents first so the demo works without credentials or network access.
- [ ] Define an optional provider adapter behind the same interfaces if an LLM is used.
- [ ] Keep API keys server-side, use `.env.example` placeholders, and never place secrets in prompts/logs/UI.
- [ ] Validate provider output against schemas and retain safe failure behavior when unavailable.
- [ ] Compare provider output with fixture expectations; document that confidence is advisory and not a calibrated probability.

**Review gate:** The complete demo runs in mock mode; provider failure cannot bypass policy or human review.

## Integration and release review

- [ ] Connect the frontend to the backend using the shared contracts.
- [ ] Walk through a clean case in each autonomy mode.
- [ ] Walk through a missing-document or agent-failure case and verify it routes to review.
- [ ] Verify recommendation is never presented as an executed decision.
- [ ] Complete README, `.env.example`, schema/seed instructions, known limitations, security considerations, productionisation, and safe autonomy progression.
- [ ] Disclose AI development tools used and identify decisions made personally.
- [ ] Review commit history and confirm all examples remain synthetic.

**Final review gate:** Another developer can clone and run the project, inspect the workflow trace, run at least one meaningful automated test, and understand the safety boundaries.
