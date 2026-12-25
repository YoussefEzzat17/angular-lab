import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { LanguageService } from '../i18n/language.service';
import { TranslatePipe } from '../i18n/translate.pipe';
import { ProgressService } from '../services/progress.service';
import { SearchPaletteService } from '../services/search-palette.service';
import { buildSearchIndex, searchIndex } from '../services/search-index';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-search-palette',
  imports: [TranslatePipe],
  template: `
    @if (palette.open()) {
      <div class="fixed inset-0 z-50 flex items-start justify-center bg-stone-950/80 px-4 pt-[12vh] backdrop-blur-sm" (click)="close()">
        <div
          class="w-full max-w-lg overflow-hidden rounded-2xl border border-stone-800 bg-stone-900 shadow-float"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center gap-3 border-b border-stone-800 px-4 py-3">
            <span class="text-stone-500">⌘K</span>
            <input
              type="text"
              autofocus
              [value]="query()"
              (input)="onQueryInput($event)"
              [placeholder]="'search.placeholder' | t"
              dir="auto"
              class="flex-1 bg-transparent text-sm text-stone-100 placeholder:text-stone-500 focus:outline-none"
              autocomplete="off"
            />
            <kbd class="rounded border border-stone-700 px-1.5 py-0.5 text-[10px] text-stone-500">Esc</kbd>
          </div>

          <div class="max-h-[50vh] overflow-y-auto p-2">
            @if (results().length === 0) {
              <p class="px-3 py-6 text-center text-sm text-stone-500">{{ 'search.empty' | t: { query: query() } }}</p>
            }
            @for (item of results(); track item.path; let i = $index) {
              <button
                type="button"
                (mouseenter)="activeIndex.set(i)"
                (click)="go(item.path)"
                class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start"
                [class.bg-gold-500/15]="i === activeIndex()"
                [class.text-gold-300]="i === activeIndex()"
                [class.hover:bg-stone-800]="i !== activeIndex()"
              >
                <span class="text-lg">{{ item.icon }}</span>
                <span class="min-w-0 flex-1">
                  <span class="flex items-center gap-2">
                    <span class="block truncate font-semibold text-stone-100">{{ item.title }}</span>
                    @if (item.kind === 'topic' && progress.isCompleted(item.path)) {
                      <span class="shrink-0 text-xs text-emerald-400">✓</span>
                    }
                  </span>
                  <span class="block truncate text-xs text-stone-500">{{ item.description }}</span>
                </span>
              </button>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class SearchPaletteComponent {
  private readonly router = inject(Router);
  readonly progress = inject(ProgressService);
  readonly palette = inject(SearchPaletteService);
  protected readonly language = inject(LanguageService);

  readonly query = signal('');
  readonly activeIndex = signal(0);

  private readonly index = computed(() => {
    const language = this.language;
    language.lang();
    return buildSearchIndex({
      topicTitle: (id, english) => language.topicTitle(id, english),
      topicDescription: (id, english) => language.topicDescription(id, english),
      sectionTitle: (topicId, sectionId, english) => language.sectionTitle(topicId, sectionId, english),
      sectionOf: (topic) => language.t('search.sectionOf', { topic }),
    });
  });

  readonly results = computed(() => searchIndex(this.index(), this.query()));

  constructor() {
    // A plain listener, not a host one: in this zoneless app a host listener would run change detection on every key
    // pressed anywhere (typing in the editor included). Only the signals this handler sets cause a render.
    const view = inject(DOCUMENT).defaultView;
    if (!view) return;
    const onKeydown = (event: KeyboardEvent) => this.onWindowKeydown(event);
    view.addEventListener('keydown', onKeydown);
    inject(DestroyRef).onDestroy(() => view.removeEventListener('keydown', onKeydown));
  }

  onWindowKeydown(event: KeyboardEvent): void {
    const isCmdK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
    if (isCmdK) {
      event.preventDefault();
      this.palette.toggle();
      this.query.set('');
      this.activeIndex.set(0);
      return;
    }
    if (!this.palette.open()) {
      return;
    }
    if (event.key === 'Escape') {
      this.close();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.activeIndex.update((i) => Math.min(i + 1, this.results().length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.activeIndex.update((i) => Math.max(i - 1, 0));
    } else if (event.key === 'Enter') {
      const item = this.results()[this.activeIndex()];
      if (item) {
        this.go(item.path);
      }
    }
  }

  onQueryInput(event: Event): void {
    this.onQueryChange((event.target as HTMLInputElement).value);
  }

  onQueryChange(value: string): void {
    this.query.set(value);
    this.activeIndex.set(0);
  }

  go(path: string): void {
    this.router.navigateByUrl(path);
    this.close();
  }

  close(): void {
    this.palette.close();
  }
}
