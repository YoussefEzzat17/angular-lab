import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Location } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { AnalyticsService } from '../core/analytics/analytics.service';
import { LanguageService } from '../core/i18n/language.service';
import { TranslatePipe } from '../core/i18n/translate.pipe';
import { translator } from '../core/i18n/translator';
import { IconComponent } from '../shared/icon.component';
import { LogoMarkComponent } from '../shared/logo-mark.component';
import { CodeEditorComponent } from './code-editor.component';
import { ConfirmDialogComponent } from './confirm-dialog.component';
import { PreviewPaneComponent } from './preview-pane.component';
import { SaveStatusComponent } from './save-status.component';
import { ENTRY_FILE, ProjectFiles } from './starters';
import { WorkspaceService } from './workspace.service';
import { workspaceEn } from './workspace.en';
import { downloadProject } from './zip';

/**
 * The workspace: the learner's project with a code editor, a file list and a live preview. It is stored in this browser, so
 * it works for guests, and kept in the account too when the learner is signed in.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-workspace-page',
  imports: [FormsModule, RouterLink, IconComponent, CodeEditorComponent, ConfirmDialogComponent, PreviewPaneComponent, SaveStatusComponent, TranslatePipe, LogoMarkComponent],
  host: {
    class: 'theme-dark-scope block',
    '(document:click)': 'closeMoreOutside($event)',
    '(document:keydown.escape)': 'moreOpen.set(false)',
  },
  template: `
    <div class="flex h-dvh min-h-0 flex-col bg-stone-950 text-stone-100">
      <!-- Three groups: where you are, where you can go, what you can do. The resets sit in a menu, away from Run. -->
      <header class="flex items-center gap-2 border-b border-stone-800 bg-stone-900 px-3 py-2 sm:gap-3 sm:px-4">
        <!-- The workspace fills the screen, so the way out has to be obvious: back to where the learner was. -->
        <button type="button" (click)="goBack()" [attr.aria-label]="tr('backAria')" data-testid="workspace-back"
                class="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-stone-700 text-stone-200 transition hover:bg-stone-800">
          <app-icon name="chevron-left" class="h-4 w-4 rtl:-scale-x-100" />
        </button>
        <!-- One line, read like a path: the logo, then this page, then its save state as a quiet pill. -->
        <a routerLink="/" [attr.aria-label]="'nav.homeAria' | t" class="hidden min-h-11 shrink-0 items-center rounded-lg px-1 text-base sm:flex">
          <app-logo-mark />
        </a>
        <app-icon name="chevron-right" class="hidden h-4 w-4 shrink-0 text-stone-600 rtl:-scale-x-100 sm:block" aria-hidden="true" />
        <h1 class="shrink-0 text-sm font-semibold text-stone-100 sm:text-base">{{ tr('title') }}</h1>
        <app-save-status class="min-w-0" />

        <span class="hidden h-6 w-px shrink-0 bg-stone-800 lg:block" aria-hidden="true"></span>
        <nav class="hidden items-center gap-1 lg:flex" [attr.aria-label]="'nav.primaryAria' | t">
          <a routerLink="/journey" class="flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium text-stone-300 transition hover:bg-stone-800 hover:text-stone-100">
            <app-icon name="map" class="h-4 w-4 shrink-0" />{{ 'nav.journey' | t }}
          </a>
          <a routerLink="/dashboard" class="flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium text-stone-300 transition hover:bg-stone-800 hover:text-stone-100">
            <app-icon name="gauge" class="h-4 w-4 shrink-0" />{{ 'nav.dashboard' | t }}
          </a>
          <a routerLink="/capstone" data-testid="workspace-capstone" class="flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium text-stone-300 transition hover:bg-stone-800 hover:text-stone-100">
            <app-icon name="layers" class="h-4 w-4 shrink-0" />{{ 'nav.capstone' | t }}
          </a>
        </nav>

        <div class="ms-auto flex shrink-0 items-center gap-2">
          @if (stale()) {
            <span class="hidden text-xs font-semibold text-gold-300 xl:inline" data-testid="stale-hint">{{ tr('previewStale') }}</span>
          }
          <button type="button" (click)="download()" [attr.aria-label]="tr('downloadZip')" data-testid="download-zip"
                  class="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border border-stone-700 px-3 text-sm font-semibold text-stone-200 transition hover:bg-stone-800">
            <app-icon name="download" class="h-4 w-4" />
            <span class="hidden sm:inline" aria-hidden="true">{{ tr('downloadZip') }}</span>
          </button>
          <div class="relative" #moreMenu>
            <button type="button" (click)="moreOpen.set(!moreOpen())" [attr.aria-expanded]="moreOpen()" aria-haspopup="menu"
                    [attr.aria-label]="tr('moreActions')" data-testid="more-actions"
                    class="grid h-11 w-11 place-items-center rounded-xl border border-stone-700 text-stone-200 transition hover:bg-stone-800"
                    [class.bg-stone-800]="moreOpen()">
              <app-icon name="more" class="h-4 w-4" />
            </button>
            @if (moreOpen()) {
              <div role="menu" class="motion-pop-in absolute end-0 top-12 z-40 w-56 origin-top-right rtl:origin-top-left rounded-2xl border border-stone-800 bg-stone-900 p-1.5 shadow-float">
                <button type="button" role="menuitem" (click)="moreOpen.set(false); askResetFile()" data-testid="reset-file"
                        class="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-start text-sm font-semibold text-stone-200 transition hover:bg-stone-800">
                  <app-icon name="refresh" class="h-4 w-4 shrink-0 text-stone-400" />{{ tr('resetFile') }}
                </button>
                <button type="button" role="menuitem" (click)="moreOpen.set(false); askResetProject()" data-testid="reset-project"
                        class="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-start text-sm font-semibold text-red-300 transition hover:bg-red-500/10">
                  <app-icon name="trash" class="h-4 w-4 shrink-0" />{{ tr('resetProject') }}
                </button>
              </div>
            }
          </div>
          <button type="button" (click)="run()" class="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white transition hover:bg-gold-solid-hover" data-testid="run">
            <app-icon name="play" class="h-4 w-4" />
            {{ tr('run') }}
          </button>
        </div>
      </header>

      <!-- On a phone one panel shows at a time; from md up everything is side by side. -->
      <div class="flex gap-2 border-b border-stone-800 px-3 py-2 md:hidden" role="tablist" [attr.aria-label]="tr('panelsAria')">
        <button type="button" role="tab" [attr.aria-selected]="panel() === 'code'" (click)="panel.set('code')" class="min-h-11 flex-1 rounded-xl text-sm font-semibold" [class.tab-on]="panel() === 'code'">{{ tr('code') }}</button>
        <button type="button" role="tab" [attr.aria-selected]="panel() === 'preview'" (click)="panel.set('preview')" class="min-h-11 flex-1 rounded-xl text-sm font-semibold" [class.tab-on]="panel() === 'preview'">{{ tr('preview') }}</button>
      </div>

      <!-- Files, code, preview from left to right in both languages: the editor is left to right. -->
      <main class="grid min-h-0 flex-1 gap-3 p-3 md:grid-cols-[13rem_minmax(0,1fr)_minmax(0,1fr)]" dir="ltr" [class.on-code]="panel() === 'code'">
        <nav class="min-h-0 flex-col gap-1 overflow-auto md:flex" [attr.dir]="language.dir()" [class.hidden]="panel() !== 'code'" [class.flex]="panel() === 'code'" [attr.aria-label]="tr('filesAria')">
          <ul class="flex flex-row gap-1 overflow-x-auto md:flex-col md:overflow-x-visible">
            @for (path of workspace.paths(); track path) {
              <li class="flex shrink-0 items-center md:shrink">
                <button
                  type="button" (click)="workspace.select(path)" [attr.aria-current]="path === workspace.active() ? 'true' : null"
                  class="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-xl px-2.5 text-start font-mono text-xs transition"
                  [class.file-on]="path === workspace.active()" [attr.data-testid]="'file-' + path"
                >
                  <app-icon name="file" class="h-4 w-4 shrink-0" />
                  <span class="truncate" lang="en" dir="ltr">{{ path }}</span>
                  @if (workspace.changed().has(path)) {
                    <span class="ms-auto h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" [attr.title]="tr('changed')" [attr.aria-label]="tr('changedSr')"></span>
                  }
                </button>
                @if (path !== entry) {
                  <button
                    type="button" (click)="askDelete(path)" [attr.aria-label]="tr('deleteFileAria', { path })"
                    class="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-stone-400 transition hover:bg-stone-800 hover:text-stone-100"
                  >
                    <app-icon name="trash" class="h-4 w-4" />
                  </button>
                }
              </li>
            }
          </ul>

          <form (ngSubmit)="addFile()" class="mt-1 flex items-center gap-1 md:mt-2">
            <label class="sr-only" for="new-file">{{ tr('newFileLabel') }}</label>
            <input
              id="new-file" name="newFile" [(ngModel)]="newName" [placeholder]="tr('newFilePlaceholder')" autocomplete="off" spellcheck="false"
              class="min-h-11 w-full min-w-0 rounded-xl border border-stone-700 bg-stone-900 px-2.5 font-mono text-xs text-stone-100 outline-none focus:border-gold-400"
              data-testid="new-file" lang="en" dir="ltr"
            />
            <button type="submit" class="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-stone-700 text-stone-200 hover:bg-stone-800" [attr.aria-label]="tr('addFile')">
              <app-icon name="plus" class="h-4 w-4" />
            </button>
          </form>
          @if (fileError(); as message) {
            <p class="text-xs" style="color: rgb(var(--status-rose))" role="alert" lang="en" dir="ltr">{{ message }}</p>
          }
        </nav>

        <section class="min-h-0 overflow-hidden rounded-xl border border-stone-800" [class.hidden]="panel() !== 'code'" [class.md:block]="true" [attr.aria-label]="tr('editorAria')">
          <app-code-editor
            [path]="workspace.active()" [value]="workspace.activeContent()" [paths]="workspace.paths()" [files]="workspace.files()"
            (valueChange)="workspace.edit($event.path, $event.value)" (run)="run()"
          />
        </section>

        <section class="min-h-0" [attr.dir]="language.dir()" [class.hidden]="panel() !== 'preview'" [class.md:block]="true" [attr.aria-label]="tr('previewAria')">
          <app-preview-pane />
        </section>
      </main>
    </div>

    @if (confirm(); as c) {
      <app-confirm-dialog [title]="c.title" [message]="c.message" [confirmLabel]="c.confirmLabel" (confirmed)="accept()" (cancelled)="confirm.set(null)" />
    }
  `,
  styles: `
    .tab-on { background: rgb(var(--card-surface)); color: rgb(var(--gold-300)); }
    .file-on { background: rgb(var(--card-surface)); color: rgb(var(--gold-300)); }
    nav button:not(.file-on) { color: rgb(var(--stone-300)); }
    nav button:not(.file-on):hover { background: rgb(var(--stone-800)); }
    /* On a phone the file list takes its own height and the editor (or the preview) fills the rest. */
    main { grid-template-rows: minmax(0, 1fr); }
    main.on-code { grid-template-rows: auto minmax(0, 1fr); }
    @media (min-width: 768px) {
      main, main.on-code { grid-template-rows: minmax(0, 1fr); }
      section.hidden { display: block; }
      nav.hidden { display: flex; }
    }
  `,
})
export class WorkspacePageComponent {
  protected readonly tr = translator('workspace', workspaceEn);
  protected readonly workspace = inject(WorkspaceService);
  protected readonly language = inject(LanguageService);
  private readonly analytics = inject(AnalyticsService);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  protected readonly entry = ENTRY_FILE;

  protected readonly panel = signal<'code' | 'preview'>('code');
  /** The question being asked before something is thrown away, or null. */
  protected readonly confirm = signal<{ title: string; message: string; confirmLabel: string; action: () => void } | null>(null);
  protected readonly fileError = signal<string | null>(null);
  protected newName = '';

  private readonly preview = viewChild.required(PreviewPaneComponent);
  private readonly lastRun = signal<ProjectFiles | null>(null);
  /** True when the files differ from what the preview is showing. */
  protected readonly stale = computed(() => this.lastRun() !== null && this.lastRun() !== this.workspace.files());

  constructor() {
    afterNextRender(() => this.run(false));
  }

  /** Back to the page the learner came from, or the Dashboard when the workspace was the first page of the visit. */
  /** The menu with the two resets: kept out of the way of Run, and the destructive one in red. */
  protected readonly moreOpen = signal(false);
  private readonly moreMenu = viewChild<ElementRef<HTMLElement>>('moreMenu');

  protected closeMoreOutside(event: Event): void {
    if (this.moreOpen() && !this.moreMenu()?.nativeElement.contains(event.target as Node)) this.moreOpen.set(false);
  }

  protected goBack(): void {
    if (this.router.lastSuccessfulNavigation()?.previousNavigation) this.location.back();
    else void this.router.navigateByUrl('/dashboard');
  }

  /** Runs the project. Pressing Run on a phone also switches to the preview, because only one panel shows there. */
  protected run(showPreview = true): void {
    this.workspace.flush();
    const files = this.workspace.files();
    this.lastRun.set(files);
    if (showPreview) this.panel.set('preview');
    // showPreview is false only for the run the page does by itself on opening.
    if (showPreview) this.analytics.editorRun('workspace');
    this.preview().run(files);
    // Wide screens show both panels, so only a phone actually switches.
    if (typeof matchMedia !== 'undefined' && matchMedia('(min-width: 768px)').matches) this.panel.set('code');
  }

  /** Takes the project out of the browser as a .zip, so the learner owns their code. */
  protected download(): void {
    this.workspace.flush();
    downloadProject(this.workspace.files());
  }

  protected askResetFile(): void {
    const path = this.workspace.active();
    if (!this.workspace.changed().has(path)) return; // nothing of the learner's to lose
    this.confirm.set({
      title: this.tr('resetFileTitle', { path }),
      message: this.tr('resetFileBody', { path }),
      confirmLabel: this.tr('resetFileConfirm'),
      action: () => this.workspace.resetFile(path),
    });
  }

  /** Resetting everything throws away all of the learner's code, so it says exactly what will be lost and asks first. */
  protected askResetProject(): void {
    const total = this.workspace.paths().length;
    const changed = this.workspace.changed().size;
    const what =
      changed === 0
        ? this.tr('resetProjectUnchanged', { count: total })
        : this.tr('resetProjectChanged', { count: total, changed });
    this.confirm.set({
      title: this.tr('resetProjectTitle'),
      message: `${what} ${this.tr('resetProjectBody2')}`,
      confirmLabel: this.tr('resetProjectConfirm'),
      action: () => {
        this.workspace.reset();
        this.run();
      },
    });
  }

  protected askDelete(path: string): void {
    this.confirm.set({
      title: this.tr('deleteTitle', { path }),
      message: this.tr('deleteBody'),
      confirmLabel: this.tr('deleteConfirm'),
      action: () => this.workspace.deleteFile(path),
    });
  }

  protected accept(): void {
    const pending = this.confirm();
    this.confirm.set(null);
    pending?.action();
  }

  protected addFile(): void {
    const error = this.workspace.addFile(this.newName);
    this.fileError.set(error);
    if (!error) this.newName = '';
  }
}
