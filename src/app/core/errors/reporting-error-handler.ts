import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { ErrorHandler, Injectable, PLATFORM_ID, inject } from '@angular/core';

/** A page that loops on an error must not flood the server: a few distinct messages per page load is enough to notice. */
const MAX_REPORTS = 5;
const PATH = /^\/[A-Za-z0-9/_.-]{0,200}$/;

/** What the server accepts: the message, the page path without its query string, and the start of the stack. */
export function toReport(error: unknown, pathname: string): { message: string; path?: string; stack?: string } | null {
  const real = error instanceof Error ? error : (error as { rejection?: unknown })?.rejection instanceof Error ? (error as { rejection: Error }).rejection : null;
  const message = (real ? `${real.name}: ${real.message}` : String(error)).trim().slice(0, 300);
  if (!message) return null;
  return {
    message,
    path: PATH.test(pathname) ? pathname : undefined,
    stack: real?.stack?.slice(0, 2000),
  };
}

/**
 * Angular's own handler (it still logs to the console), plus a report to /api/errors, so a page that breaks for
 * learners shows on the admin page. Reporting never throws and never retries: it must not cause errors of its own.
 */
@Injectable()
export class ReportingErrorHandler extends ErrorHandler {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly doc = inject(DOCUMENT);
  private readonly sent = new Set<string>();

  override handleError(error: unknown): void {
    super.handleError(error);
    if (!this.browser) return;
    const report = toReport(error, this.doc.location.pathname);
    if (!report || this.sent.has(report.message) || this.sent.size >= MAX_REPORTS) return;
    this.sent.add(report.message);
    void this.send(report).catch(() => undefined);
  }

  private async send(report: object): Promise<void> {
    const win = this.doc.defaultView;
    if (!win?.fetch) return;
    const read = () => /(?:^|;\s*)XSRF-TOKEN=([^;]+)/.exec(this.doc.cookie)?.[1] ?? null;
    if (!read()) await win.fetch('/api/auth/csrf', { credentials: 'same-origin' });
    const token = read();
    await win.fetch('/api/errors', {
      method: 'POST',
      credentials: 'same-origin',
      keepalive: true,
      headers: { 'Content-Type': 'application/json', ...(token ? { 'X-XSRF-TOKEN': decodeURIComponent(token) } : {}) },
      body: JSON.stringify(report),
    });
  }
}
