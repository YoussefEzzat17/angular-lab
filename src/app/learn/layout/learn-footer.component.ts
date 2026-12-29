import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { YOUTUBE_CHANNEL_URL } from '../../core/data/videos';
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { IconComponent } from '../../shared/icon.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-learn-footer',
  imports: [RouterLink, IconComponent, TranslatePipe],
  template: `
    <footer class="border-t border-stone-800 bg-stone-950 lg:pb-2 text-sm text-stone-500">
      <div class="mx-auto flex max-w-5xl flex-col items-center gap-3 px-6 py-5 lg:flex-row lg:justify-between">

        <!-- Left: logo always visible + description text on desktop only -->
        <div class="flex items-center gap-3">
          <span class="font-semibold text-gold-400" dir="ltr">
            &lt;Angular <span class="text-stone-100">Lab</span>&gt;
          </span>
          <span class="hidden text-stone-700 lg:inline" aria-hidden="true">—</span>
          <span class="hidden text-stone-500 lg:inline">{{ 'footer.tagline' | t }}</span>
        </div>

        <!-- Right: Feedback + Made by -->
        <div class="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-center lg:justify-end">
          <a routerLink="/feedback" class="inline-flex min-h-11 items-center gap-1.5 transition hover:text-gold-300"><app-icon name="message" class="h-4 w-4" />{{ 'nav.feedback' | t }}</a>
          <a routerLink="/privacy" class="inline-flex min-h-11 items-center transition hover:text-gold-300">{{ 'footer.privacy' | t }}</a>
          <a [routerLink]="errorsPath()" class="inline-flex min-h-11 items-center transition hover:text-gold-300" data-testid="footer-errors">{{ 'footer.errors' | t }}</a>
          <a [href]="youtube" target="_blank" rel="noopener noreferrer" [attr.aria-label]="'footer.youtubeAria' | t" data-testid="footer-youtube"
             class="inline-flex min-h-11 items-center gap-1.5 transition hover:text-gold-300"><app-icon name="play" class="h-4 w-4" />YouTube</a>
          <span class="hidden text-stone-700 lg:inline">·</span>
          <p>
            {{ 'footer.madeBy' | t }}
            <a href="https://youssef-ezzat.vercel.app/"
               target="_blank" rel="noopener noreferrer"
               class="font-semibold text-gold-300 underline-offset-4 transition hover:underline">
              Youssef Ezzat
            </a>
          </p>
        </div>
      </div>
    </footer>
  `,
})
export class LearnFooterComponent {
  protected readonly youtube = YOUTUBE_CHANNEL_URL;
  private readonly language = inject(LanguageService);
  /** The same address as `errorPath('', lang)`, written out so the footer does not pull the error index into the first load. */
  protected readonly errorsPath = computed(() => (this.language.lang() === 'ar' ? '/ar/errors' : '/errors'));
}
