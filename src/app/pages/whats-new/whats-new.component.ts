import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { WHATS_NEW } from '../../core/data/whats-new';
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

/** The site's change log, newest first. The lesson overviews' "Angular 22" badge links here. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-whats-new',
  imports: [TranslatePipe],
  template: `
    <article class="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 class="text-3xl font-bold text-stone-100">{{ 'whatsNew.title' | t }}</h1>
      <p class="mt-3 leading-relaxed text-stone-400">{{ 'whatsNew.intro' | t }}</p>

      <ol class="mt-10 space-y-8 border-s border-stone-800 ps-6" data-testid="whats-new">
        @for (entry of entries(); track entry.date + entry.title) {
          <li class="relative">
            <span class="absolute -start-[1.84rem] top-1.5 h-3 w-3 rounded-full border-2 border-stone-950 bg-gold-400" aria-hidden="true"></span>
            <time class="text-xs font-semibold text-stone-500" [attr.datetime]="entry.date">{{ entry.when }}</time>
            <h2 class="mt-1 text-lg font-semibold text-stone-100">{{ entry.title }}</h2>
            <p class="mt-2 leading-relaxed text-stone-300">{{ entry.body }}</p>
          </li>
        }
      </ol>
    </article>
  `,
})
export class WhatsNewComponent {
  private readonly language = inject(LanguageService);

  protected readonly entries = computed(() => {
    const lang = this.language.lang();
    const format = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    return WHATS_NEW.map((entry) => ({ date: entry.date, when: format.format(new Date(entry.date)), ...entry[lang] }));
  });
}
