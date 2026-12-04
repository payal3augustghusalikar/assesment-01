const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001').replace(
  /\/$/,
  '',
);

export interface CaseSummary {
  id: string;
  displayName: string;
  status: string;
  updatedAt?: string;
}

export interface ReviewRunSummary {
  id: string;
  caseId: string;
  status: string;
  recommendation?: 'approve' | 'reject' | 'refer';
  rationale?: string;
}

export interface ApiHealth {
  status: 'ok' | 'degraded';
  service?: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function requestJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { Accept: 'application/json' },
      ...(signal ? { signal } : {}),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError('Could not reach the review service. Check that the backend is running.');
  }

  if (!response.ok) {
    throw new ApiError(
      response.status === 404
        ? 'The review service endpoint is not available yet.'
        : `The review service returned an error (${response.status}).`,
      response.status,
    );
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new ApiError('The review service returned an unreadable response.', response.status);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseCaseSummaries(value: unknown): CaseSummary[] {
  const candidates = Array.isArray(value)
    ? value
    : isRecord(value) && Array.isArray(value.items)
      ? value.items
      : null;

  if (!candidates) throw new ApiError('The review service returned an invalid case list.');

  return candidates.map((candidate, index) => {
    if (
      !isRecord(candidate) ||
      typeof candidate.id !== 'string' ||
      typeof candidate.status !== 'string'
    ) {
      throw new ApiError(`Case ${index + 1} in the response is incomplete.`);
    }
    return {
      id: candidate.id,
      displayName:
        typeof candidate.displayName === 'string'
          ? candidate.displayName
          : `Synthetic case ${candidate.id}`,
      status: candidate.status,
      ...(typeof candidate.updatedAt === 'string' ? { updatedAt: candidate.updatedAt } : {}),
    };
  });
}

function parseReviewRun(value: unknown): ReviewRunSummary {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.caseId !== 'string' ||
    typeof value.status !== 'string'
  ) {
    throw new ApiError('The review service returned an invalid review run.');
  }

  const recommendation = value.recommendation;
  return {
    id: value.id,
    caseId: value.caseId,
    status: value.status,
    ...(recommendation === 'approve' || recommendation === 'reject' || recommendation === 'refer'
      ? { recommendation }
      : {}),
    ...(typeof value.rationale === 'string' ? { rationale: value.rationale } : {}),
  };
}

export async function getApiHealth(signal?: AbortSignal): Promise<ApiHealth> {
  const value: unknown = await requestJson<unknown>('/health', signal);
  if (!isRecord(value) || (value.status !== 'ok' && value.status !== 'degraded')) {
    throw new ApiError('The review service returned an invalid health status.');
  }
  return {
    status: value.status,
    ...(typeof value.service === 'string' ? { service: value.service } : {}),
  };
}

export async function listCases(signal?: AbortSignal): Promise<CaseSummary[]> {
  return parseCaseSummaries(await requestJson<unknown>('/api/cases', signal));
}

export async function getReviewRun(id: string, signal?: AbortSignal): Promise<ReviewRunSummary> {
  return parseReviewRun(await requestJson<unknown>(`/api/reviews/${encodeURIComponent(id)}`, signal));
}

