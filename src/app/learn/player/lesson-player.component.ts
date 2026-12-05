import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, computed, contentChildren, effect, ElementRef, inject, Injector, input, signal, untracked, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { TOPIC_GROUPS, TOPICS } from '../../core/data/topics';
import { BuildProgressService } from '../../workspace/build-progress.service';
import { hasTask } from '../../workspace/task-topics';
import { BookmarkService } from '../../core/services/bookmark.service';
import { LearningFacade } from '../../core/services/learning.facade';
import { ProgressService } from '../../core/services/progress.service';
import { ToastService } from '../../core/services/toast.service';
import { FeedbackPromptComponent } from '../../shared/feedback-prompt.component';
import { IconComponent } from '../../shared/icon.component';
import { SECTION_KIND_ICONS, SECTION_KIND_LABELS } from '../../shared/learning-icons';
import { IN_LESSON_PLAYER } from '../../shared/lesson-context';
import { RevealDirective } from '../../shared/reveal.directive';
import type { RevealDirection } from '../../shared/reveal.service';
import { LanguageService } from '../../core/i18n/language.service';
import { DataTextPipe } from '../../core/i18n/data-text.pipe';
import { TopicTextPipe } from '../../core/i18n/topic-text.pipe';
import { translator } from '../../core/i18n/translator';
import { hasArabicLesson } from '../arabic-lessons';
import { lessonEn } from './lesson.en';
import { LessonSectionDirective } from './lesson-section.directive';
import { SectionNavBarComponent, SectionNavItem } from './section-nav-bar.component';

import type { TopicId } from '../../core/models/learning.models';

/** How long the end of a section must stay on screen before it counts as read; skips flicks and layout shifts. */
export const SECTION_END_SETTLE_MS = 600;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-lesson-player',
  standalone: true,
  imports: [NgTemplateOutlet, RouterLink, IconComponent, SectionNavBarComponent, FeedbackPromptComponent, DataTextPipe, TopicTextPipe, RevealDirective],
  template: `
    <div class="flex min-h-[calc(100dvh-4rem)] flex-col">
      <!-- Lesson header: where you are, what this section is, and every step of the topic -->
      <header #sectionTop class="mx-auto w-full max-w-5xl px-4 pt-6 sm:px-6 sm:pt-8">
        @if (topicMeta(); as t) {
          <nav [attr.aria-label]="tr('overview.breadcrumb')">
            <ol class="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-stone-400">
              <li>{{ groupTitle() | data: 'groups' : t.group }}</li>
              <li aria-hidden="true"><app-icon name="chevron-right" class="h-3.5 w-3.5 text-stone-600 rtl:-scale-x-100" /></li>
              <li>
                <a [routerLink]="['/learn', t.id]" class="rounded font-medium text-stone-300 underline-offset-4 hover:text-gold-300 hover:underline">{{ t.title | topicText: t.id }}</a>
              </li>
              <li aria-hidden="true"><app-icon name="chevron-right" class="h-3.5 w-3.5 text-stone-600 rtl:-scale-x-100" /></li>
              @if (currentSection(); as cur) {
                <li aria-current="page" class="text-stone-200">{{ cur.title | topicText: t.id : cur.id }}</li>
              }
            </ol>
          </nav>

          <div class="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div class="min-w-0">
              @if (currentSection(); as cur) {
                <h1 #heading tabindex="-1" class="text-2xl font-bold text-stone-100 [text-wrap:balance] focus:outline-none sm:text-3xl">
                  <span class="block overflow-hidden pb-1"><span appReveal="line" class="block">{{ cur.title | topicText: t.id : cur.id }}</span></span>
                </h1>
              }
  
              <p class="mt-2 text-sm text-stone-500" data-testid="section-meta">
                {{ tr('player.sectionOf', { number: currentIndex() + 1, count: t.sections.length }) }}
                @if (currentSection(); as s) {
                  · {{ kindLabels[s.kind] | data: 'sectionKinds' : s.kind }} · {{ tr('player.minutes', { count: s.minutes }) }}
                }
              </p>
            </div>
            <button type="button"
              (click)="toggleBookmark()"
              [attr.aria-pressed]="isBookmarked()"
              [attr.aria-label]="tr(isBookmarked() ? 'player.savedAria' : 'player.saveAria')"
              class="btn-base shrink-0 self-start border"
              [class]="isBookmarked() ? 'border-gold-500/40 bg-gold-500/15 text-gold-300' : 'border-stone-700 text-stone-300 hover:border-gold-400/50 hover:text-gold-300'"
            >
              @if (isBookmarked()) {
                <svg viewBox="0 0 24 24" width="16" height="16" class="shrink-0" fill="currentColor" aria-hidden="true">
                  <path d="M5 3h14a1 1 0 0 1 1 1v17l-8-5-8 5V4a1 1 0 0 1 1-1z" />
                </svg>
                {{ tr('player.saved') }}
              } @else {
                <svg viewBox="0 0 24 24" width="16" height="16" class="shrink-0" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M5 3h14a1 1 0 0 1 1 1v17l-8-5-8 5V4a1 1 0 0 1 1-1z" />
                </svg>
                {{ tr('player.saveForLater') }}
              }
            </button>
          </div>

          <!-- Section tabs: the topic's real sections, then the quiz. Links, because every section has its own URL. -->
          <!-- relative: the sr-only labels are absolutely positioned; without it they escape the scroll clip and widen the page on phones. -->
          <nav [attr.aria-label]="tr('player.tabsAria')" class="relative -mx-4 mt-6 overflow-x-auto border-b border-stone-800 px-4 sm:-mx-6 sm:px-6">
            <ol class="flex min-w-max gap-1">
              @for (s of navItems(); track s.id; let i = $index) {
                <li>
                  <a
                    [routerLink]="['/learn', t.id, s.id]"
                    [attr.aria-current]="s.id === activeSectionId() ? 'step' : null"
                    [attr.data-section-tab]="s.id"
                    class="-mb-px flex min-h-11 items-center gap-2 border-b-2 px-3 text-sm font-semibold transition"
                    [class]="s.id === activeSectionId()
                      ? 'border-gold-400 text-gold-300'
                      : 'border-transparent text-stone-400 hover:border-stone-600 hover:text-stone-100'"
                  >
                    @if (s.done) {
                      <app-icon name="check" class="h-4 w-4 text-emerald-400" />
                    } @else {
                      <app-icon [name]="kindIcons[t.sections[i].kind]" class="h-4 w-4 opacity-70" />
                    }
                    {{ s.title | topicText: t.id : s.id }}
                    <span class="sr-only">({{ kindLabels[t.sections[i].kind] | data: 'sectionKinds' : t.sections[i].kind }}{{ s.done ? tr('player.doneSuffix') : '' }})</span>
                  </a>
                </li>
              }
              @if (hasTask()) {
                <li>
                  <a [routerLink]="['/learn', t.id, 'build']" data-testid="build-tab"
                     class="-mb-px flex min-h-11 items-center gap-2 border-b-2 border-transparent px-3 text-sm font-semibold text-stone-300 transition hover:border-stone-600 hover:text-gold-300">
                    @if (build.isBuilt(t.id)) {
                      <app-icon name="check" class="h-4 w-4 text-emerald-400" />
                    } @else {
                      <app-icon name="code" class="h-4 w-4" />
                    }
                    {{ tr('player.buildIt') }}
                    @if (build.isNew(t.id)) {
                      <span class="rounded-full bg-gold-500/15 px-1.5 text-[10px] font-semibold text-gold-300">{{ tr('player.new') }}</span>
                    } @else if (!build.isBuilt(t.id)) {
                      <span class="text-[10px] font-normal text-stone-500">{{ tr('player.optional') }}</span>
                    }
                  </a>
                </li>
              }
              <li>
                @if (quizUnlocked()) {
                  <a [routerLink]="['/learn', t.id, 'quiz']"
                     class="-mb-px flex min-h-11 items-center gap-2 border-b-2 border-transparent px-3 text-sm font-semibold text-stone-300 transition hover:border-stone-600 hover:text-gold-300">
                    <app-icon name="help" class="h-4 w-4" />
                    {{ tr('player.quiz') }}
                  </a>
                } @else {
                  <span aria-disabled="true" data-testid="quiz-tab-locked"
                        [attr.title]="sectionsLeftLabel()"
                        class="flex min-h-11 cursor-not-allowed items-center gap-2 px-3 text-sm font-semibold text-stone-500">
                    <app-icon name="lock" class="h-4 w-4" />
                    {{ tr('player.quiz') }}
                    <span class="sr-only">{{ tr('player.lockedSr', { reason: sectionsLeftLabel() }) }}</span>
                  </span>
                }
              </li>
            </ol>
          </nav>
        }
      </header>

      <!-- Moves to the next section from the bottom bar are announced here, since focus stays on that bar. -->
      <p class="sr-only" aria-live="polite">{{ announcement() }}</p>


      <!-- Content. Sections were written as standalone pages, so their top padding and first margin tighten under the
           header. The scroll margin keeps a control focused by keyboard clear of the sticky bar (and the mobile nav). -->
      <div class="flex-1 [&>section>:first-child]:mt-0 [&>section]:pt-6 sm:[&>section]:pt-8 [&_*]:scroll-mb-[calc(10rem+env(safe-area-inset-bottom))] lg:[&_*]:scroll-mb-24">
        <!-- Untranslated bodies stay English-pinned; Arabic lesson bodies follow the page direction. -->
        <div
          [attr.lang]="arabicBody() ? null : language.englishOnly()"
          [attr.dir]="arabicBody() ? null : (language.lang() === 'ar' ? 'ltr' : null)"
        >
          @for (sec of sectionDirectives(); track sec.appLessonSection()) {
            @if (sec.appLessonSection() === activeSectionId()) {
              <div appReveal="slide" [revealDirection]="sectionDirection()" [revealDelay]="80">
                <ng-container [ngTemplateOutlet]="sec.tpl" [ngTemplateOutletInjector]="sectionInjector" />
              </div>
            }
          }
        </div>
        <!-- After the last section: a pointer to the optional build task, so it is not missed. -->
        @if (hasTask() && isLastSection()) {
          <aside class="mx-auto mt-8 w-full max-w-5xl px-4 sm:px-6" aria-labelledby="bridge-title" data-testid="build-bridge">
            <div class="flex flex-col gap-4 rounded-2xl border border-stone-800 bg-stone-900 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h2 id="bridge-title" class="text-base font-bold text-stone-100">{{ tr('player.bridgeTitle') }}</h2>
                <p class="mt-1 max-w-[60ch] text-sm text-stone-400">
                  {{ tr('player.bridgeLead') }} <strong class="font-semibold text-stone-200">{{ tr('player.buildIt') }}</strong> {{ tr('player.bridgeRest') }}
                </p>
              </div>
              <a [routerLink]="['/learn', topicId(), 'build']" class="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-xl border border-gold-500/50 px-4 text-sm font-semibold text-gold-300 transition hover:bg-gold-500/10 sm:self-center">
                <app-icon name="code" class="h-4 w-4" />
                {{ tr('player.buildIt') }}
              </a>
            </div>
          </aside>
        }
        <!-- The last section ends with a quiet invitation to say what was unclear. -->
        @if (isLastSection()) {
          <app-feedback-prompt />
        }
        <!-- Reaching this marker means the learner has seen the whole section. -->
        <div #endOfSection aria-hidden="true" data-testid="end-of-section" class="h-px"></div>
      </div>

      <!-- Sticky bottom nav -->
      <app-section-nav-bar
        [topicId]="topicId()"
        [sections]="navItems()"
        [currentSectionId]="activeSectionId()"
        (go)="navigateTo($event)"
        (completeAndGo)="completeAndNavigate($event)"
        (goQuiz)="goToQuiz()"
      />
    </div>
  `,
})
export class LessonPlayerComponent {
  readonly topicId = input.required<TopicId>();
  /** Section id from the URL. Passed in by the page component, which receives it via withComponentInputBinding. */
  readonly section = input<string>();

  protected readonly facade = inject(LearningFacade);
  protected readonly build = inject(BuildProgressService);
  private readonly progress = inject(ProgressService);
  private readonly bookmarks = inject(BookmarkService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  protected readonly language = inject(LanguageService);
  protected readonly tr = translator('lesson', lessonEn);
  /** True when this topic has an Arabic body and Arabic is the active UI language. */
  protected readonly arabicBody = computed(() => this.language.lang() === 'ar' && hasArabicLesson(this.topicId()));

  protected readonly kindIcons = SECTION_KIND_ICONS;
  protected readonly kindLabels = SECTION_KIND_LABELS;

  protected readonly sectionDirectives = contentChildren(LessonSectionDirective);
  private readonly sectionTop = viewChild<ElementRef<HTMLElement>>('sectionTop');
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');
  private readonly endOfSection = viewChild<ElementRef<HTMLElement>>('endOfSection');

  /** Tells the sections they are inside the player, so their own headings step down below its h1. */
  protected readonly sectionInjector = Injector.create({
    providers: [{ provide: IN_LESSON_PLAYER, useValue: true }],
    parent: this.injector,
  });

  protected readonly announcement = signal('');
  private previousSectionId: string | null = null;
  /** True while a move comes from the bottom bar: focus stays on its button and the move is announced instead. */
  private keepFocus = false;

  protected readonly topicMeta = computed(() => TOPICS.find((t) => t.id === this.topicId()) ?? null);

  protected readonly groupTitle = computed(() => TOPIC_GROUPS.find((g) => g.id === this.topicMeta()?.group)?.title ?? '');

  /** Lessons with a build task show a "Build it" tab next to the quiz. */
  protected readonly hasTask = computed(() => hasTask(this.topicId()));
  protected readonly isLastSection = computed(() => {
    const sections = this.topicMeta()?.sections ?? [];
    return sections.length > 0 && this.activeSectionId() === sections[sections.length - 1].id;
  });

  protected readonly quizUnlocked = computed(() => this.progress.allSectionsDone(this.topicId()));

  protected readonly sectionsLeftLabel = computed(() => {
    const id = this.topicId();
    const left = (this.topicMeta()?.sections ?? []).filter((s) => !this.progress.isSectionDone(id, s.id)).length;
    return this.tr('player.sectionsLeft', { count: left });
  });

  protected readonly activeSectionId = computed(() => {
    const s = this.section();
    const meta = this.topicMeta();
    if (!meta) return '';
    if (s && meta.sections.some((sec) => sec.id === s)) return s;
    // Default: last visited section (if it still exists) or the first section
    // untracked: visiting a section writes progress state, and that must not re-run the active-section computation.
    const last = untracked(() => this.progress.getLastSection(this.topicId()));
    if (last && meta.sections.some((sec) => sec.id === last)) return last;
    return meta.sections[0]?.id ?? '';
  });

  protected readonly currentIndex = computed(() => {
    const meta = this.topicMeta();
    if (!meta) return 0;
    return meta.sections.findIndex((s) => s.id === this.activeSectionId());
  });

  private lastSectionIndex = -1;
  /** Which way the learner moved, so the new section slides in from that side. Null on the first section shown. */
  protected readonly sectionDirection = computed((): RevealDirection => {
    const index = this.currentIndex();
    const previous = this.lastSectionIndex;
    this.lastSectionIndex = index;
    if (previous < 0 || previous === index) return null;
    return index > previous ? 'forward' : 'back';
  });

  protected readonly currentSection = computed(() => {
    const meta = this.topicMeta();
    if (!meta) return null;
    return meta.sections.find((s) => s.id === this.activeSectionId()) ?? null;
  });

  protected readonly navItems = computed((): SectionNavItem[] => {
    const meta = this.topicMeta();
    if (!meta) return [];
    return meta.sections.map((s) => ({
      id: s.id,
      title: s.title,
      done: this.progress.isSectionDone(this.topicId(), s.id),
    }));
  });

  protected readonly isBookmarked = computed(() => this.bookmarks.isBookmarked(this.topicId(), this.activeSectionId()));

  constructor() {
    // Runs again when the :section param changes, because Angular reuses this component across sections.
    effect(() => {
      const sectionId = this.activeSectionId();
      if (!sectionId) return;
      untracked(() => {
        this.facade.visitSection(this.topicId(), sectionId);
        const changed = this.previousSectionId !== null && this.previousSectionId !== sectionId;
        this.previousSectionId = sectionId;
        afterNextRender(() => (changed ? this.onSectionChanged() : this.revealCurrentTab()), { injector: this.injector });
      });
    });

    // A section counts as done once its end has been on screen for a moment, however the learner got there:
    // scrolling, keyboard, touch, or a section short enough to need no scrolling at all.
    effect((onCleanup) => {
      const sectionId = this.activeSectionId();
      const marker = this.endOfSection()?.nativeElement;
      if (!sectionId || !marker || typeof IntersectionObserver === 'undefined') return;
      const topicId = untracked(() => this.topicId());
      if (untracked(() => this.progress.isSectionDone(topicId, sectionId))) return;

      let settle: ReturnType<typeof setTimeout> | undefined;
      const observer = new IntersectionObserver(
        ([entry]) => {
          clearTimeout(settle);
          if (!entry?.isIntersecting) return;
          settle = setTimeout(() => {
            if (this.document.visibilityState === 'hidden') return;
            observer.disconnect();
            this.markSectionRead(topicId, sectionId);
          }, SECTION_END_SETTLE_MS);
        },
        // The sticky bottom bar covers the last stretch of the viewport; the marker must clear it.
        { rootMargin: '0px 0px -72px 0px' },
      );
      observer.observe(marker);
      onCleanup(() => {
        clearTimeout(settle);
        observer.disconnect();
      });
    });

    // Correct the URL when the :section param names a section that does not exist.
    effect(() => {
      const s = this.section();
      const meta = this.topicMeta();
      const active = this.activeSectionId();
      if (meta && s && s !== active) {
        untracked(() => void this.router.navigate(['/learn', this.topicId(), active], { replaceUrl: true }));
      }
    });
  }

  private markSectionRead(topicId: TopicId, sectionId: string): void {
    if (this.progress.isSectionDone(topicId, sectionId)) return;
    this.facade.completeSection(topicId, sectionId);
    this.announcement.set(this.tr('player.markedDone'));
  }

  toggleBookmark(): void {
    const wasSaved = this.isBookmarked();
    this.bookmarks.toggle(this.topicId(), this.activeSectionId());

    const description = [this.topicMeta()?.title, this.currentSection()?.title].filter(Boolean).join(' · ') || undefined;
    if (wasSaved) {
      this.toast.info(this.tr('player.removedFromSaved'), description);
    } else {
      this.toast.success(this.tr('player.addedToSaved'), description);
    }
  }

  navigateTo(sectionId: string): void {
    this.keepFocus = true;
    void this.router.navigate(['/learn', this.topicId(), sectionId]);
  }

  completeAndNavigate(nextSectionId: string): void {
    this.facade.completeSection(this.topicId(), this.activeSectionId());
    this.keepFocus = true;
    void this.router.navigate(['/learn', this.topicId(), nextSectionId]);
  }

  goToQuiz(): void {
    this.facade.completeSection(this.topicId(), this.activeSectionId());
    void this.router.navigate(['/learn', this.topicId(), 'quiz']);
  }

  /**
   * A new section opens at its top, wherever the learner was. Moves from the tabs, the sidebar or a link put focus
   * on the new h1, so the next Tab starts in the new section; moves from the bottom bar leave focus on its button
   * (pressing Next again is the common next step) and announce the new section instead. The lesson layout scrolls
   * its content column, not the window, so the header is scrolled into view. A JS smooth scroll ignores the CSS
   * reduced-motion rule, so check it here.
   */
  private onSectionChanged(): void {
    const reduceMotion = this.document.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    this.sectionTop()?.nativeElement.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' });
    this.revealCurrentTab();

    const focusLost = !this.document.activeElement || this.document.activeElement === this.document.body;
    if (this.keepFocus && !focusLost) {
      const meta = this.topicMeta();
      this.announcement.set(this.tr('player.movedTo', { number: this.currentIndex() + 1, count: meta?.sections.length ?? 0, title: this.currentSection()?.title ?? '' }));
    } else {
      this.heading()?.nativeElement.focus({ preventScroll: true });
    }
    this.keepFocus = false;
  }

  /** On a phone the tab row scrolls sideways; keep the current tab in view. */
  private revealCurrentTab(): void {
    const tab = this.sectionTop()?.nativeElement.querySelector<HTMLElement>(`[data-section-tab="${CSS.escape(this.activeSectionId())}"]`);
    const row = tab?.closest('nav');
    if (!tab || !row) return;
    const tabBox = tab.getBoundingClientRect();
    const rowBox = row.getBoundingClientRect();
    // No clamp at 0: the browser clamps scrollLeft itself, and in right-to-left rows it runs from 0 down to negative.
    row.scrollLeft = row.scrollLeft + tabBox.left - rowBox.left - row.clientWidth / 2 + tabBox.width / 2;
  }
}
