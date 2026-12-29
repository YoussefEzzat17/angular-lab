import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { LanguageService } from '../core/i18n/language.service';
import { translator } from '../core/i18n/translator';
import { ERROR_INDEX, errorPath, type ErrorIndexEntry } from './error-index';
import { errorsEn } from './errors.en';

/** /errors and /ar/errors: every error page in two lists, the ones in the console and the ones when building. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-errors-index',
  imports: [RouterLink],
  template: `
    <div class="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <h1 class="text-2xl font-bold text-stone-100 [text-wrap:balance] sm:text-3xl">{{ tr('indexHeading') }}</h1>
      <p class="mt-2 max-w-[60ch] text-sm text-stone-400">{{ tr('indexLead') }}</p>

      @for (group of groups(); track group.kind) {
        <section class="mt-8">
          <h2 class="text-lg font-semibold text-stone-100">{{ group.title }}</h2>
          <ul class="mt-3 space-y-2">
            @for (row of group.rows; track row.code) {
              <li>
                <a [routerLink]="row.path" class="flex min-h-11 items-center gap-3 rounded-xl border border-stone-800 bg-stone-900 px-4 py-3 transition hover:bg-stone-800">
                  <span dir="ltr" class="w-20 shrink-0 text-start font-mono text-sm font-semibold text-gold-300">{{ row.code }}</span>
                  <span class="min-w-0 flex-1 text-stone-100">{{ row.name }}</span>
                </a>
              </li>
            }
          </ul>
        </section>
      }
    </div>
  `,
})
export class ErrorsIndexComponent {
  protected readonly tr = translator('errors', errorsEn);
  private readonly language = inject(LanguageService);

  protected readonly groups = computed(() => {
    const lang = this.language.lang();
    const rows = (kind: ErrorIndexEntry['kind']) =>
      ERROR_INDEX.filter((e) => e.kind === kind).map((e) => ({ code: e.code, name: e.name[lang], path: errorPath(e.code, lang) }));
    return [
      { kind: 'runtime', title: this.tr('runtimeGroup'), rows: rows('runtime') },
      { kind: 'build', title: this.tr('buildGroup'), rows: rows('build') },
    ];
  });
}
