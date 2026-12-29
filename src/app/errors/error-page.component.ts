import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { LanguageService } from '../core/i18n/language.service';
import { translator } from '../core/i18n/translator';
import { DRILL_INDEX } from '../drills/drill-index';
import { CodeBlockDirective } from '../shared/code-block.directive';
import { errorPageFor, errorPath } from './error-index';
import { errorBySlug } from './errors-data';
import { errorsEn } from './errors.en';

/**
 * One error page (`/errors/ng0201`, `/ar/errors/ng0201`): the message as Angular prints it, what it means, the usual
 * causes, a before and after, and where to practise. Everything is the same for every reader, so it is written as HTML at build time.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-error-page',
  imports: [RouterLink, CodeBlockDirective],
  template: `
    <article class="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <nav [attr.aria-label]="tr('crumb')" class="text-sm text-stone-400">
        <a [routerLink]="indexPath()" class="hover:underline">{{ tr('crumb') }}</a>
        <span aria-hidden="true"> / </span>
        <span dir="ltr">{{ entry.code }}</span>
      </nav>

      <h1 class="mt-3 text-2xl font-bold text-stone-100 [text-wrap:balance] sm:text-3xl">{{ copy().heading }}</h1>

      <pre data-testid="error-message" data-plain lang="en" dir="ltr" [attr.aria-label]="tr('messageLabel')"
           class="mt-5 overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-stone-800 bg-stone-900 p-4 text-start text-sm text-stone-200">{{ entry.message }}</pre>

      <h2 class="mt-8 text-lg font-semibold text-stone-100">{{ tr('meansTitle') }}</h2>
      <p class="mt-2 max-w-[65ch] text-stone-300">{{ copy().means }}</p>

      <h2 class="mt-8 text-lg font-semibold text-stone-100">{{ tr('causesTitle') }}</h2>
      <ul class="mt-2 max-w-[65ch] list-disc space-y-1 ps-5 text-stone-300">
        @for (cause of copy().causes; track $index) {
          <li>{{ cause }}</li>
        }
      </ul>

      <h2 class="mt-8 text-lg font-semibold text-stone-100">{{ tr('fixTitle') }}</h2>
      <div class="mt-3 grid gap-4 md:grid-cols-2" dir="ltr" lang="en">
        <div class="min-w-0">
          <h3 class="text-sm font-semibold text-stone-400" [attr.lang]="lang()" [attr.dir]="dir()">{{ tr('before') }}</h3>
          <pre class="mt-2">{{ entry.before }}</pre>
        </div>
        <div class="min-w-0">
          <h3 class="text-sm font-semibold text-stone-400" [attr.lang]="lang()" [attr.dir]="dir()">{{ tr('after') }}</h3>
          <pre class="mt-2">{{ entry.after }}</pre>
        </div>
      </div>
      <p class="mt-3 max-w-[65ch] text-stone-300">{{ copy().fixNote }}</p>

      @if (copy().inEditor; as inEditor) {
        <section data-testid="in-editor" class="mt-8 rounded-xl border border-stone-800 bg-stone-900 p-4">
          <h2 class="text-lg font-semibold text-stone-100">{{ tr('inEditorTitle') }}</h2>
          <p class="mt-2 max-w-[65ch] text-stone-300">{{ inEditor }}</p>
        </section>
      }

      <section class="mt-8" data-testid="practise">
        <h2 class="text-lg font-semibold text-stone-100">{{ tr('practiseTitle') }}</h2>
        @if (practice(); as p) {
          @if (p.kind === 'drill') {
            <a [routerLink]="p.path" class="btn-primary mt-3">{{ tr('drillButton') }}</a>
            <p class="mt-2 text-sm text-stone-400">{{ p.title }}</p>
          } @else {
            <ul class="mt-3 space-y-2">
              <li><a [routerLink]="p.path" class="font-semibold text-gold-300 hover:underline">{{ tr('lessonLink') }}</a></li>
              <li><a [routerLink]="p.readingErrors" class="font-semibold text-gold-300 hover:underline">{{ tr('readingErrors') }}</a></li>
            </ul>
          }
        }
      </section>

      @if (related().length) {
        <section class="mt-8">
          <h2 class="text-lg font-semibold text-stone-100">{{ tr('relatedTitle') }}</h2>
          <ul class="mt-3 space-y-2">
            @for (r of related(); track r.code) {
              <li>
                <a [routerLink]="r.path" class="flex min-h-11 items-center gap-3 rounded-xl border border-stone-800 bg-stone-900 px-4 py-3 transition hover:bg-stone-800">
                  <span dir="ltr" class="w-20 shrink-0 text-start font-mono text-sm font-semibold text-gold-300">{{ r.code }}</span>
                  <span class="min-w-0 flex-1 text-stone-100">{{ r.name }}</span>
                </a>
              </li>
            }
          </ul>
        </section>
      }
    </article>
  `,
})
export class ErrorPageComponent {
  protected readonly tr = translator('errors', errorsEn);
  private readonly language = inject(LanguageService);
  protected readonly lang = this.language.lang;
  protected readonly dir = this.language.dir;

  /** The route is a literal path per error, so the slug always names an entry. */
  protected readonly entry = errorBySlug(inject(ActivatedRoute).snapshot.data['slug'])!;
  protected readonly copy = computed(() => this.entry[this.language.lang()]);
  protected readonly indexPath = computed(() => errorPath('', this.language.lang()));

  /** A drill button when the error has a drill; otherwise the lesson section and the Reading Errors lesson. */
  protected readonly practice = computed(() => {
    const lang = this.language.lang();
    const prefix = lang === 'ar' ? '/ar' : '';
    const practise = errorPageFor(this.entry.code)?.practise;
    if (!practise) return undefined;
    if ('drill' in practise) {
      const drill = DRILL_INDEX.find((d) => d.id === practise.drill);
      return drill ? { kind: 'drill' as const, path: `/drills/${drill.id}`, title: drill.title[lang] } : undefined;
    }
    return { kind: 'lesson' as const, path: `${prefix}/learn/${practise.topicId}/${practise.sectionId}`, readingErrors: `${prefix}/learn/reading-errors` };
  });

  protected readonly related = computed(() => {
    const lang = this.language.lang();
    return this.entry.related.flatMap((code) => {
      const page = errorPageFor(code);
      return page ? [{ code: page.code, name: page.name[lang], path: errorPath(page.code, lang) }] : [];
    });
  });
}
