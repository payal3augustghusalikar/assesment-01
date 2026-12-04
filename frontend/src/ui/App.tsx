import { useEffect, useState } from 'react';
import { ApiError, getApiHealth, getReviewRun, listCases } from '../api';
import type { ApiHealth, CaseSummary, ReviewRunSummary } from '../api';

type Page = 'cases' | 'new-case' | 'review';

function currentPage(): { page: Page; id?: string } {
  const path = window.location.pathname.replace(/\/$/, '') || '/';
  if (path === '/cases/new') return { page: 'new-case' };
  const reviewMatch = path.match(/^\/reviews\/([^/]+)$/);
  if (reviewMatch?.[1]) return { page: 'review', id: decodeURIComponent(reviewMatch[1]) };
  return { page: 'cases' };
}

function App() {
  const route = currentPage();
  const [health, setHealth] = useState<ApiHealth | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getApiHealth(controller.signal)
      .then(setHealth)
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setHealthError(error instanceof Error ? error.message : 'Service status is unavailable.');
      });
    return () => controller.abort();
  }, []);

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Main navigation">
        <a className="brand" href="/" aria-label="Casework home">
          <span className="brand-mark" aria-hidden="true">C</span>
          <span>casework<span className="brand-period">.</span></span>
        </a>
        <p className="nav-label">WORKSPACE</p>
        <nav className="nav-links">
          <a className={route.page === 'cases' ? 'nav-link active' : 'nav-link'} href="/">
            <span aria-hidden="true">▦</span> Cases
          </a>
          <a className={route.page === 'new-case' ? 'nav-link active' : 'nav-link'} href="/cases/new">
            <span aria-hidden="true">＋</span> New case
          </a>
        </nav>
        <div className="sidebar-note">
          <span className="note-icon" aria-hidden="true">◇</span>
          <p>Every example in this workspace is synthetic.</p>
        </div>
        <div className="profile-chip">
          <span className="avatar" aria-hidden="true">DR</span>
          <span><strong>Demo reviewer</strong><small>Local workspace</small></span>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span aria-hidden="true">/</span><strong>{pageTitle(route.page)}</strong></div>
          <div className="service-status" role="status" aria-live="polite">
            <span className={`status-dot ${health ? 'online' : ''}`} aria-hidden="true" />
            {health ? 'API connected' : healthError ? 'API unavailable' : 'Connecting to API'}
          </div>
        </header>

        {healthError && (
          <div className="connection-banner" role="status">
            <strong>Backend connection unavailable.</strong> The interface is ready; start the backend to load cases.
          </div>
        )}

        <div className="page-content">
          {route.page === 'cases' && <CasesPage />}
          {route.page === 'new-case' && <NewCasePage />}
          {route.page === 'review' && <ReviewPage id={route.id ?? ''} />}
        </div>
        <footer className="page-footer">Synthetic data only <span aria-hidden="true">·</span> Recommendations are advisory and do not execute decisions.</footer>
      </main>
    </div>
  );
}

function pageTitle(page: Page): string {
  if (page === 'new-case') return 'New case';
  if (page === 'review') return 'Review detail';
  return 'Cases';
}

function CasesPage() {
  const [cases, setCases] = useState<CaseSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    listCases(controller.signal)
      .then(setCases)
      .catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === 'AbortError') return;
        setError(reason instanceof Error ? reason.message : 'Cases could not be loaded.');
      });
    return () => controller.abort();
  }, []);

  return (
    <>
      <div className="page-heading">
        <div><p className="eyebrow">ONBOARDING REVIEW</p><h1>Cases</h1><p className="subheading">Review synthetic applications with a clear, auditable agent trail.</p></div>
        <a className="button primary" href="/cases/new"><span aria-hidden="true">＋</span> Create case</a>
      </div>
      <section className="summary-row" aria-label="Case summary">
        <SummaryCard label="Open cases" value={cases ? String(cases.length).padStart(2, '0') : '—'} icon="▤" />
        <SummaryCard label="Review runs" value="—" icon="◷" detail="Workflow history arrives in a later phase" />
        <SummaryCard label="Needs attention" value="—" icon="⚑" detail="Exception queue arrives in a later phase" />
      </section>
      <section className="panel case-panel">
        <div className="panel-heading"><div><h2>Recent cases</h2><p>Sample onboarding records for this demonstration</p></div><span className="soft-tag">SYNTHETIC</span></div>
        {cases === null && !error && <LoadingState label="Loading cases…" />}
        {error && <InlineError message={error} onRetry={() => window.location.reload()} />}
        {cases?.length === 0 && <EmptyState />}
        {cases && cases.length > 0 && (
          <div className="case-list">
            {cases.map((item) => (
              <a className="case-row" href={`/reviews/${encodeURIComponent(item.id)}`} key={item.id}>
                <span className="case-avatar" aria-hidden="true">{item.displayName.slice(0, 1).toUpperCase()}</span>
                <span className="case-name"><strong>{item.displayName}</strong><small>Case {item.id}</small></span>
                <span className="case-state">{item.status}</span>
                <span className="row-arrow" aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

function SummaryCard({ label, value, icon, detail }: { label: string; value: string; icon: string; detail?: string }) {
  return <article className="summary-card"><span className="summary-icon" aria-hidden="true">{icon}</span><p>{label}</p><strong>{value}</strong>{detail && <small>{detail}</small>}</article>;
}

function EmptyState() {
  return <div className="empty-state"><span className="empty-icon" aria-hidden="true">▧</span><h3>No cases yet</h3><p>Create a synthetic case to begin a review. Case entry will be enabled in the next frontend phase.</p><a className="button secondary" href="/cases/new">Go to case setup <span aria-hidden="true">→</span></a></div>;
}

function LoadingState({ label }: { label: string }) {
  return <div className="loading-state" role="status"><span className="spinner" aria-hidden="true" />{label}</div>;
}

function InlineError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <div className="inline-error" role="alert"><span><strong>Could not load this view.</strong><small>{message}</small></span><button className="button secondary" onClick={onRetry}>Try again</button></div>;
}

function NewCasePage() {
  return <>
    <div className="page-heading"><div><p className="eyebrow">SYNTHETIC DATA</p><h1>New case</h1><p className="subheading">Set up a sample onboarding record for agent review.</p></div></div>
    <section className="panel placeholder-panel"><span className="empty-icon" aria-hidden="true">＋</span><h2>Case setup is next</h2><p>The application shell and API boundary are ready. The synthetic case form, field validation, and save action are part of FE-2.</p><a className="text-link" href="/">Back to cases <span aria-hidden="true">→</span></a></section>
  </>;
}

function ReviewPage({ id }: { id: string }) {
  const [run, setRun] = useState<ReviewRunSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError('A review ID is required in the URL.');
      return;
    }
    const controller = new AbortController();
    getReviewRun(id, controller.signal)
      .then(setRun)
      .catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === 'AbortError') return;
        setError(reason instanceof ApiError ? reason.message : 'Review details could not be loaded.');
      });
    return () => controller.abort();
  }, [id]);

  return <>
    <div className="page-heading"><div><p className="eyebrow">CASE REVIEW</p><h1>Review detail</h1><p className="subheading">Inspect the current state and recommendation for this run.</p></div><a className="button secondary" href="/">← All cases</a></div>
    <section className="panel review-panel">
      {error && <InlineError message={error} onRetry={() => window.location.reload()} />}
      {!error && !run && <LoadingState label="Loading review…" />}
      {run && <><div className="review-status"><span className="status-dot online" />{run.status}</div><dl className="review-details"><div><dt>Run ID</dt><dd>{run.id}</dd></div><div><dt>Case ID</dt><dd>{run.caseId}</dd></div>{run.recommendation && <div><dt>Recommendation</dt><dd className="recommendation">{run.recommendation}</dd></div>}{run.rationale && <div><dt>Rationale</dt><dd>{run.rationale}</dd></div>}</dl><p className="advisory-note">This is an advisory recommendation only. No banking action is taken.</p></>}
    </section>
  </>;
}

export default App;
