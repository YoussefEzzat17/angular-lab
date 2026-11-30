import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';

import { TopicTextPipe } from '../../core/i18n/topic-text.pipe';
import { translator } from '../../core/i18n/translator';
import type { TopicId } from '../../core/models/learning.models';
import { lessonEn } from './lesson.en';

export interface SectionNavItem {
  id: string;
  title: string;
  done: boolean;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-section-nav-bar',
  standalone: true,
  // Sticky lives on the host: a sticky element can only move inside its parent, and this host is the
  // flex item in the lesson column, so a sticky <nav> inside it (exactly as tall as itself) never moved.
  // bottom-0 is measured inside the scrolling column's padding, and below lg that padding already clears the
  // fixed mobile nav (4.375rem plus the safe area, see learn-layout), so the bar rests right on top of it.
  // From lg there is no padding and the bar sits on the viewport edge, so only then does it pad for the safe area.
  host: { class: 'sticky bottom-0 z-20 block' },
  imports: [TopicTextPipe],
  template: `
    <nav class="border-t border-stone-800 bg-stone-950/95 pb-2 backdrop-blur lg:pb-[max(0.5rem,env(safe-area-inset-bottom))]"
         [attr.aria-label]="tr('sectionNav.aria')">
      <div class="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2 sm:gap-4 sm:px-6 sm:py-3">

        <!-- Previous -->
        @if (prevSection(); as prev) {
          <button type="button" (click)="go.emit(prev.id)"
            class="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-stone-700 px-3 py-2 text-sm font-semibold text-stone-300 transition hover:bg-stone-800 sm:px-4">
            <span class="inline-block rtl:-scale-x-100">←</span>
            <span class="hidden sm:inline max-w-[100px] truncate">{{ prev.title | topicText: topicId() : prev.id }}</span>
          </button>
        } @else {
          <div class="w-10 sm:w-24"></div>
        }

        <!-- Dots -->
        <div class="flex items-center" role="group"
             [attr.aria-label]="tr('player.sectionOf', { number: currentIndex() + 1, count: sections().length })">
          @for (s of sections(); track s.id; let i = $index) {
            <button
              type="button"
              (click)="go.emit(s.id)"
              [attr.aria-label]="tr('sectionNav.dot', { number: i + 1, title: (s.title | topicText: topicId() : s.id) })"
              [attr.aria-current]="s.id === currentSectionId() ? 'step' : null"
              class="group grid h-11 w-6 place-items-center rounded-full"
            >
              <span
                class="rounded-full transition"
                [class]="s.id === currentSectionId()
                  ? 'h-3 w-3 bg-gold-500'
                  : s.done
                    ? 'h-2.5 w-2.5 bg-emerald-500/70'
                    : 'h-2.5 w-2.5 bg-stone-600 group-hover:bg-stone-500'"
              ></span>
            </button>
          }
        </div>

        <!-- Next / Quiz -->
        @if (isLastSection()) {
          <button type="button" (click)="goQuiz.emit()"
            class="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-gold-solid px-3 py-2 text-sm font-semibold text-white transition hover:bg-gold-solid-hover sm:px-4">
            <span class="hidden sm:inline">{{ tr('sectionNav.takeQuiz') }}</span>
            <span class="sm:hidden">{{ tr('player.quiz') }}</span>
            <span class="inline-block rtl:-scale-x-100">→</span>
          </button>
        } @else if (nextSection(); as next) {
          <button type="button" (click)="completeAndGo.emit(next.id)"
            class="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-gold-solid px-3 py-2 text-sm font-semibold text-white transition hover:bg-gold-solid-hover sm:px-4">
            <span class="hidden sm:inline max-w-[100px] truncate">{{ next.title | topicText: topicId() : next.id }}</span>
            <span class="inline-block rtl:-scale-x-100">→</span>
          </button>
        } @else {
          <div class="w-10 sm:w-24"></div>
        }
      </div>
    </nav>
  `,
})
export class SectionNavBarComponent {
  readonly topicId = input.required<TopicId>();
  readonly sections = input.required<SectionNavItem[]>();
  readonly currentSectionId = input.required<string>();
  readonly go = output<string>();
  readonly completeAndGo = output<string>();
  readonly goQuiz = output<void>();

  protected readonly tr = translator('lesson', lessonEn);

  protected readonly currentIndex = () => this.sections().findIndex((s) => s.id === this.currentSectionId());
  protected readonly prevSection = (): SectionNavItem | null => {
    const i = this.currentIndex();
    return i > 0 ? this.sections()[i - 1] : null;
  };
  protected readonly nextSection = (): SectionNavItem | null => {
    const i = this.currentIndex();
    return i >= 0 && i < this.sections().length - 1 ? this.sections()[i + 1] : null;
  };
  protected readonly isLastSection = () => this.currentIndex() === this.sections().length - 1;
}
