import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';

import { AnalyticsService } from '../core/analytics/analytics.service';
import { SLOW_AFTER_MS } from '../core/auth/account.service';
import { LanguageService } from '../core/i18n/language.service';
import { translator } from '../core/i18n/translator';
import { SITE_URL } from '../core/services/page-seo';
import { IconComponent } from '../shared/icon.component';
import { CertificateSheetComponent } from './certificate-sheet.component';
import { ExamApiService, toExamError } from './exam-api.service';
import { examEn } from './exam.en';
import type { CertificateView } from './exam.models';

const COPIED_FOR_MS = 2_500;

/**
 * /certificate/:id: the public page anyone can open to check a certificate. It needs no sign in and shows only what the
 * public endpoint sends (name, score, date, id; never an email). It carries the certificate, a way to download the PDF,
 * add it to LinkedIn and copy its address. Kept out of search results: it is a record, not content.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-certificate-page',
  standalone: true,
  imports: [RouterLink, IconComponent, CertificateSheetComponent],
  template: `
    <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      @if (phase() === 'loading') {
        <div class="card" role="status" data-testid="cert-loading">
          <p class="text-stone-300">{{ tr('cert.loading') }}</p>
          @if (slow()) {
            <p class="mt-2 text-sm text-stone-400">{{ tr('waking') }}</p>
          }
        </div>
      } @else if (phase() === 'missing') {
        <div class="card mx-auto max-w-xl text-center" data-testid="cert-not-found">
          <h1 class="text-2xl font-bold text-stone-100">{{ tr('cert.notFound.title') }}</h1>
          <p class="mt-3 text-stone-400">{{ tr('cert.notFound.body') }}</p>
          <a routerLink="/" class="btn-primary mt-6">{{ tr('cert.notFound.home') }}</a>
        </div>
      } @else if (phase() === 'failed') {
        <div class="card mx-auto max-w-xl" role="alert" data-testid="cert-error">
          <p class="text-stone-200">{{ errorText() }}</p>
          <button type="button" class="btn-secondary mt-4" (click)="load()" data-testid="cert-retry">{{ tr('retry') }}</button>
        </div>
      } @else if (certificate(); as cert) {
        <h1 class="sr-only">{{ tr('cert.title') }}</h1>
        <p class="flex items-center gap-2 font-semibold text-[rgb(var(--status-emerald))]" data-testid="cert-verified">
          <app-icon name="check" class="h-5 w-5 shrink-0" />
          <span>{{ tr('cert.verified') }}</span>
          <span class="font-normal text-stone-400">· {{ tr('cert.issued', { date: issuedOn() }) }}</span>
        </p>

        <app-certificate-sheet class="mt-5" [certificate]="cert" />

        <div class="mt-6 flex flex-wrap items-center gap-3">
          <a [href]="pdfUrl()" download class="btn-primary" data-testid="cert-download">
            <app-icon name="download" class="h-4 w-4" />
            {{ tr('cert.download') }}
          </a>
          <a [href]="linkedInUrl()" target="_blank" rel="noopener noreferrer" class="btn-secondary" data-testid="cert-linkedin">
            <app-icon name="plus" class="h-4 w-4" />
            {{ tr('cert.linkedin') }}
          </a>
          <button type="button" class="btn-secondary" (click)="copy()" data-testid="cert-copy">
            <app-icon name="copy" class="h-4 w-4" />
            {{ tr('cert.copy') }}
          </button>
        </div>
        <p class="mt-3 min-h-6 text-sm" aria-live="polite" data-testid="cert-copy-status">
          @switch (copyState()) {
            @case ('copied') { <span class="text-[rgb(var(--status-emerald))]">{{ tr('cert.copied') }}</span> }
            @case ('failed') { <span class="text-[rgb(var(--status-amber))]">{{ tr('cert.copyFailed') }}</span> }
          }
        </p>
        @if (copyState() === 'failed') {
          <input
            type="text" readonly dir="ltr" [value]="pageUrl()" [attr.aria-label]="tr('cert.linkLabel')" (focus)="select($event)"
            class="mt-2 w-full max-w-xl rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 font-mono text-sm text-stone-200" data-testid="cert-link"
          />
        }
      }
    </section>
  `,
})
export class CertificatePageComponent {
  private readonly api = inject(ExamApiService);
  private readonly analytics = inject(AnalyticsService);
  private readonly language = inject(LanguageService);
  private readonly meta = inject(Meta);
  protected readonly tr = translator('exam', examEn);

  /** The certificate id, from the route. */
  readonly id = input.required<string>();

  protected readonly phase = signal<'loading' | 'ready' | 'missing' | 'failed'>('loading');
  protected readonly certificate = signal<CertificateView | null>(null);
  protected readonly loadError = signal('server');
  protected readonly slow = signal(false);
  protected readonly copyState = signal<'idle' | 'copied' | 'failed'>('idle');

  protected readonly pageUrl = computed(() => `${SITE_URL}/certificate/${this.certificate()?.id ?? this.id()}`);
  protected readonly pdfUrl = computed(() => this.api.pdfUrl(this.certificate()?.id ?? this.id()));
  protected readonly issuedOn = computed(() => {
    const issued = new Date(this.certificate()?.issuedAt ?? '');
    if (Number.isNaN(issued.getTime())) return '';
    const locale = this.language.lang() === 'ar' ? 'ar' : 'en-GB';
    return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', numberingSystem: 'latn', timeZone: 'UTC' }).format(issued);
  });
  protected readonly linkedInUrl = computed(() => {
    const cert = this.certificate();
    if (!cert) return '';
    const issued = new Date(cert.issuedAt);
    const parts = [
      'startTask=CERTIFICATION_NAME',
      'name=Angular%20Lab%20Certificate',
      'organizationName=Angular%20Lab',
      `issueYear=${issued.getUTCFullYear()}`,
      `issueMonth=${issued.getUTCMonth() + 1}`,
      `certUrl=${encodeURIComponent(this.pageUrl())}`,
      `certId=${encodeURIComponent(cert.id)}`,
    ];
    return `https://www.linkedin.com/profile/add?${parts.join('&')}`;
  });

  private copyTimer: ReturnType<typeof setTimeout> | undefined;
  private viewed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.copyTimer));
    // A record, not content: search engines should not list people's certificates.
    this.meta.updateTag({ name: 'robots', content: 'noindex, follow' });

    effect(() => {
      const id = this.id();
      untracked(() => void this.load(id));
    });
  }

  protected async load(id: string = this.id()): Promise<void> {
    this.phase.set('loading');
    this.slow.set(false);
    const slowTimer = setTimeout(() => this.slow.set(true), SLOW_AFTER_MS);
    try {
      this.certificate.set(await this.api.certificate(id));
      this.phase.set('ready');
      if (!this.viewed) {
        this.viewed = true;
        this.analytics.track('certificate_viewed', 'final-exam');
      }
    } catch (error) {
      const failure = toExamError(error);
      this.loadError.set(failure.code);
      this.phase.set(failure.code === 'not_found' ? 'missing' : 'failed');
    } finally {
      clearTimeout(slowTimer);
    }
  }

  protected errorText(): string {
    switch (this.loadError()) {
      case 'unreachable': return this.tr('errors.unreachable');
      case 'limited': return this.tr('errors.limited');
      default: return this.tr('errors.server');
    }
  }

  protected async copy(): Promise<void> {
    clearTimeout(this.copyTimer);
    try {
      await navigator.clipboard.writeText(this.pageUrl());
      this.copyState.set('copied');
      this.copyTimer = setTimeout(() => this.copyState.set('idle'), COPIED_FOR_MS);
    } catch {
      // No clipboard access (an insecure page, or permission refused): show the address to copy by hand.
      this.copyState.set('failed');
    }
  }

  protected select(event: Event): void {
    (event.target as HTMLInputElement).select();
  }
}
