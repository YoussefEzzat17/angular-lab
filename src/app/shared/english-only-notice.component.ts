import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { LanguageService } from '../core/i18n/language.service';
import { TranslatePipe } from '../core/i18n/translate.pipe';

/**
 * Shown above English-only lesson bodies, quizzes and Build it tasks when the UI is Arabic.
 * Not dismissible. The content that follows should use `lang="en"` (and usually `dir="ltr"`).
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-english-only-notice',
  standalone: true,
  imports: [TranslatePipe],
  template: `
    @if (language.lang() === 'ar') {
      <p
        role="note"
        data-testid="english-only-notice"
        class="rounded-xl border border-stone-700/80 bg-stone-900/80 px-3 py-2 text-sm text-stone-300"
      >
        {{ 'common.englishOnly' | t }}
      </p>
    }
  `,
})
export class EnglishOnlyNoticeComponent {
  protected readonly language = inject(LanguageService);
}
