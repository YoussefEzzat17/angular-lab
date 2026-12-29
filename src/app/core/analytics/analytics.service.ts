import { DOCUMENT, DestroyRef, Injectable, inject } from '@angular/core';

import { LANGUAGE_STORAGE_KEY } from '../i18n/language.service';
import { ProgressMilestone, ProgressService } from '../services/progress.service';
import { readStored, writeStored } from '../services/safe-storage';
import { DeviceClass, campaignSource, deviceClass, referrerSite } from './visit-info';

export type AnalyticsEventType =
  | 'visit'
  | 'topic_started'
  | 'section_completed'
  | 'quiz_passed'
  | 'quiz_failed'
  | 'editor_run'
  | 'build_done'
  /** The three exam events always use the topic id 'final-exam'. */
  | 'exam_started'
  | 'exam_submitted'
  | 'certificate_viewed'
  /** The hint ladder and the failing checks of a Build it task. Never carry anything the learner typed. */
  | 'hint_step'
  | 'guess_written'
  | 'solution_revealed'
  | 'compare_used'
  | 'check_failed'
  /** The two study-plan events always use the topic id 'study-plan'; detail is the pace (4 or 8) or the weeks pushed. */
  | 'plan_started'
  | 'plan_pushed'
  /** The two drill events use the drill id as the topic id; detail of 'drill_solved' is the Runs it took (1 or 2 digits). */
  | 'drill_opened'
  | 'drill_solved';

export interface AnalyticsEvent {
  type: AnalyticsEventType;
  /** Every type but 'visit', which belongs to no lesson. */
  topicId?: string;
  sectionId?: string;
  /** A small number as text: the rung of a 'hint_step', the check index of a 'check_failed'. */
  detail?: string;
  /** Only on a 'visit': the referring site's name, a device class and the language. */
  source?: string;
  device?: DeviceClass;
  lang?: 'en' | 'ar';
}

const VISITOR_KEY = 'angular-lab:visitor-id';
/** The server takes at most this many events per request. */
export const BATCH_SIZE = 20;
/** Events wait this long so a burst (several sections in a row) goes out as one request. */
export const FLUSH_AFTER_MS = 5_000;
/** If the server cannot be reached, this many events are kept for the next try and older ones are dropped. */
const MAX_QUEUED = 100;

/**
 * Sends what learners do to our own server (no third-party tracker), so the admin page can show where they stop. A
 * visitor is a random id kept in this browser; it carries no name or email. Each page load also sends one 'visit', so
 * the admin page can count people who came but never opened a lesson. Sending never gets in the learner's way:
 * a failure is dropped quietly, and nothing is sent during prerendering.
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly doc = inject(DOCUMENT);
  private readonly win = this.doc.defaultView;
  private readonly progress = inject(ProgressService);
  private readonly destroyRef = inject(DestroyRef);
  private queue: AnalyticsEvent[] = [];
  private timer: ReturnType<typeof setTimeout> | null = null;
  private readonly once = new Set<string>();
  private readonly failedChecks = new Set<string>();
  private started = false;

  /** Starts listening to progress, after sending on what happened before this code loaded. Browser only, once. */
  start(early: readonly ProgressMilestone[] = []): void {
    if (this.started || !this.win) return;
    this.started = true;
    this.enqueue(this.visit(this.win));
    early.forEach((m) => this.track(m.type, m.topicId, m.sectionId));
    // build_done is sent by the task page, which knows when a task is finished for the first time.
    const subs = [this.progress.milestones.subscribe((m) => this.track(m.type, m.topicId, m.sectionId))];
    // Leaving or hiding the page sends what is waiting; keepalive lets the request finish after the page is gone.
    const onHide = () => void this.flush(true);
    this.win.addEventListener('pagehide', onHide);
    const onVisibility = () => this.doc.visibilityState === 'hidden' && onHide();
    this.doc.addEventListener('visibilitychange', onVisibility);
    this.destroyRef.onDestroy(() => {
      subs.forEach((s) => s.unsubscribe());
      this.win?.removeEventListener('pagehide', onHide);
      this.doc.removeEventListener('visibilitychange', onVisibility);
    });
  }

  track(type: Exclude<AnalyticsEventType, 'visit'>, topicId: string, sectionId?: string, detail?: string): void {
    if (!this.started) return;
    this.enqueue({ type, topicId, ...(sectionId ? { sectionId } : {}), ...(detail ? { detail } : {}) });
  }

  /** A check the learner still fails after pressing Run: once per check and lesson on this page. */
  checkFailed(topicId: string, checkIndex: number): void {
    const key = `${topicId}#${checkIndex}`;
    if (this.failedChecks.has(key)) return;
    this.failedChecks.add(key);
    this.track('check_failed', topicId, undefined, String(checkIndex));
  }

  private visit(win: Window): AnalyticsEvent {
    const source = campaignSource(win.location.search) ?? referrerSite(this.doc.referrer, win.location.hostname);
    const lang = readStored<unknown>(LANGUAGE_STORAGE_KEY, 'en') === 'ar' ? 'ar' : 'en';
    return { type: 'visit', ...(source ? { source } : {}), device: deviceClass(win.innerWidth), lang };
  }

  private enqueue(event: AnalyticsEvent): void {
    this.queue = [...this.queue, event].slice(-MAX_QUEUED);
    if (this.queue.length >= BATCH_SIZE) {
      void this.flush();
    } else if (!this.timer) {
      this.timer = setTimeout(() => void this.flush(), FLUSH_AFTER_MS);
    }
  }

  /** The first press of Run per lesson on this page, so pressing it again and again counts once. */
  editorRun(topicId: string): void {
    if (this.once.has(topicId)) return;
    this.once.add(topicId);
    this.track('editor_run', topicId);
  }

  async flush(keepalive = false): Promise<void> {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    while (this.queue.length) {
      const events = this.queue.slice(0, BATCH_SIZE);
      this.queue = this.queue.slice(BATCH_SIZE);
      const sent = await this.send(events, keepalive);
      if (!sent) return;
    }
  }

  /** True when the server took the events or refused them for good; false means "try again later". */
  private async send(events: AnalyticsEvent[], keepalive: boolean): Promise<boolean> {
    const fetchFn = this.win?.fetch?.bind(this.win);
    if (!fetchFn) return true;
    try {
      const token = await this.csrfToken(fetchFn);
      const response = await fetchFn('/api/events', {
        method: 'POST',
        credentials: 'same-origin',
        keepalive,
        headers: { 'Content-Type': 'application/json', ...(token ? { 'X-XSRF-TOKEN': token } : {}) },
        body: JSON.stringify({ visitorId: this.visitorId(), events }),
      });
      // 429 or a sleeping server: keep them for the next try. 400 means the events themselves are wrong: drop them.
      if (response.status === 429 || response.status >= 500) {
        this.queue = [...events, ...this.queue].slice(-MAX_QUEUED);
        return false;
      }
      return true;
    } catch {
      this.queue = [...events, ...this.queue].slice(-MAX_QUEUED);
      return false;
    }
  }

  /** The CSRF cookie is set by any earlier answer from the API; if there was none yet, ask for it once. */
  private async csrfToken(fetchFn: typeof fetch): Promise<string | null> {
    const read = () => /(?:^|;\s*)XSRF-TOKEN=([^;]+)/.exec(this.doc.cookie)?.[1] ?? null;
    if (!read()) await fetchFn('/api/auth/csrf', { credentials: 'same-origin' });
    const token = read();
    return token ? decodeURIComponent(token) : null;
  }

  /** A random id for this browser, made on first use. */
  visitorId(): string {
    const stored = readStored<string | null>(VISITOR_KEY, null);
    if (typeof stored === 'string' && /^[0-9a-f-]{36}$/i.test(stored)) return stored;
    const id = newUuid(this.win);
    writeStored(VISITOR_KEY, id);
    return id;
  }
}

/** crypto.randomUUID needs a secure context; plain-http test hosts get a random version-4 id built by hand. */
function newUuid(win: (Window & typeof globalThis) | null): string {
  if (typeof win?.crypto?.randomUUID === 'function') return win.crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}
