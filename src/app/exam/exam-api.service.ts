import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, firstValueFrom, timeout } from 'rxjs';

import type { AttemptView, CertificateView, ExamResult, ExamStatus } from './exam.models';

/** A free-tier server can take about a minute to wake up, so a call is given that long before it counts as lost. */
const REQUEST_TIMEOUT_MS = 60_000;

/**
 * Why an exam call failed. `code` is the server's machine code when it sent one (`cooldown`, `open_attempt`,
 * `graded`, `expired`, `in_progress`, `has_distinction`, `bank_not_ready`, `invalid_name`, ...), and otherwise one of
 * `validation`, `unauthorized`, `not_found`, `limited`, `unreachable` or `server`. `fields` carries the server's extras:
 * `cooldownUntil` for a cooldown, `attemptId` for `open_attempt`, `graded`, `expired` and `in_progress`.
 */
export class ExamApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly fields: Record<string, string> = {},
  ) {
    super(code);
    this.name = 'ExamApiError';
  }
}

/** The server's own codes are lower-case words with underscores; its human messages (validation) are not. */
const MACHINE_CODE = /^[a-z]+(?:_[a-z]+)*$/;

export function toExamError(error: unknown): ExamApiError {
  if (error instanceof ExamApiError) return error;
  if (!(error instanceof HttpErrorResponse)) return new ExamApiError(0, 'unreachable');
  const body = (error.error ?? {}) as { message?: unknown; fields?: unknown };
  const fields = typeof body.fields === 'object' && body.fields !== null ? (body.fields as Record<string, string>) : {};
  const sent = typeof body.message === 'string' && MACHINE_CODE.test(body.message) ? body.message : null;
  // The proxy answering for a server that is still starting (0 is a lost connection, 502/504 a gateway that gave up).
  const fallback =
    error.status === 0 || error.status === 502 || error.status === 504 ? 'unreachable'
    : error.status === 400 ? 'validation'
    : error.status === 401 ? 'unauthorized'
    : error.status === 404 ? 'not_found'
    : error.status === 429 ? 'limited'
    : error.status === 503 ? 'unreachable'
    : 'server';
  return new ExamApiError(error.status, sent ?? fallback, fields);
}

/** The exam and certificate API. Every failure rejects with an {@link ExamApiError}. */
@Injectable({ providedIn: 'root' })
export class ExamApiService {
  private readonly http = inject(HttpClient);

  status(): Promise<ExamStatus> {
    return this.call(this.http.get<ExamStatus>('/api/exam/status'));
  }

  start(confirmedName: string): Promise<AttemptView> {
    return this.call(this.http.post<AttemptView>('/api/exam/attempts', { confirmedName }));
  }

  attempt(id: string): Promise<AttemptView> {
    return this.call(this.http.get<AttemptView>(`/api/exam/attempts/${encodeURIComponent(id)}`));
  }

  /** Saves the choice positions picked for one question. An empty list clears the answer. */
  async saveAnswer(id: string, position: number, choices: number[]): Promise<void> {
    await this.call(this.http.put<void>(`/api/exam/attempts/${encodeURIComponent(id)}/answers/${position}`, { choices }));
  }

  submit(id: string): Promise<ExamResult> {
    return this.call(this.http.post<ExamResult>(`/api/exam/attempts/${encodeURIComponent(id)}/submit`, null));
  }

  result(id: string): Promise<ExamResult> {
    return this.call(this.http.get<ExamResult>(`/api/exam/attempts/${encodeURIComponent(id)}/result`));
  }

  /** Public: needs no login. */
  certificate(id: string): Promise<CertificateView> {
    return this.call(this.http.get<CertificateView>(`/api/certificates/${encodeURIComponent(id)}`));
  }

  /** Where the PDF is, for a plain download link. */
  pdfUrl(id: string): string {
    return `/api/certificates/${encodeURIComponent(id)}/pdf`;
  }

  private async call<T>(request: Observable<T>): Promise<T> {
    try {
      return await firstValueFrom(request.pipe(timeout(REQUEST_TIMEOUT_MS)));
    } catch (error) {
      throw toExamError(error);
    }
  }
}
