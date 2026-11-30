import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, effect, inject, input, output, signal, viewChild } from '@angular/core';

import { translator } from '../core/i18n/translator';
import { workspaceEn } from './workspace.en';

/** Monaco is served as static files from /editor/monaco (copied from node_modules by scripts/prepare-editor.mjs). */
const MONACO_BASE = '/editor/monaco/vs';

// Monaco has no type definitions in this app, so only its own types are used loosely here.
/* eslint-disable @typescript-eslint/no-explicit-any */
type Monaco = any;

let monacoLoading: Promise<Monaco> | undefined;

function loadMonaco(): Promise<Monaco> {
  monacoLoading ??= new Promise<Monaco>((resolve, reject) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = `${MONACO_BASE}/editor/editor.main.css`;
    document.head.append(css);

    const loader = document.createElement('script');
    loader.src = `${MONACO_BASE}/loader.js`;
    loader.onerror = () => reject(new Error('The editor could not be loaded.'));
    loader.onload = () => {
      const amd = (window as any).require;
      amd.config({ paths: { vs: MONACO_BASE } });
      amd(['vs/editor/editor.main'], () => resolve((window as any).monaco), () => reject(new Error('The editor could not be loaded.')));
    };
    document.head.append(loader);
  }).catch((error) => {
    monacoLoading = undefined; // allow a retry after a network failure
    throw error;
  });
  return monacoLoading;
}

const LANGUAGES: Record<string, string> = { ts: 'typescript', css: 'css', html: 'html' };

/** "r g b" from a CSS variable (the app's colour tokens) as a Monaco hex colour. */
function token(style: CSSStyleDeclaration, name: string, alpha = 1): string {
  const [r, g, b] = style.getPropertyValue(name).trim().split(/\s+/).map(Number);
  const hex = (n: number) => Math.round(n).toString(16).padStart(2, '0');
  return `#${hex(r)}${hex(g)}${hex(b)}${alpha < 1 ? hex(alpha * 255) : ''}`;
}

/**
 * Monaco (the editor inside VS Code) showing one file at a time. Each file keeps its own model, so undo history and
 * cursor position survive switching tabs. Type checking and TypeScript completions are off: Monaco does not know
 * Angular's types, and the preview reports real errors when the code runs.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-code-editor',
  standalone: true,
  // Monaco lays out from the left: in an RTL page it draws the text off screen, so the editor is always left to right.
  host: { class: 'relative block h-full min-h-0 w-full', dir: 'ltr' },
  template: `
    <div #host class="absolute inset-0" data-testid="monaco-host"></div>
    @if (status() === 'loading') {
      <p class="absolute inset-0 grid place-items-center text-sm text-stone-400" role="status" dir="auto">{{ tr('editorLoading') }}</p>
    } @else if (status() === 'failed') {
      <div class="absolute inset-0 grid place-items-center p-6 text-center text-sm text-stone-300" role="alert" dir="auto">
        <div>
          <p>{{ tr('editorFail') }}</p>
          <button type="button" (click)="start()" class="mt-3 min-h-11 rounded-xl border border-stone-700 px-4 font-semibold text-gold-300 hover:bg-stone-800">{{ tr('tryAgain') }}</button>
        </div>
      </div>
    }
  `,
})
export class CodeEditorComponent {
  protected readonly tr = translator('workspace', workspaceEn);

  /** The open file. */
  readonly path = input.required<string>();
  /** Its content. A change that did not come from typing replaces what the editor shows. */
  readonly value = input.required<string>();
  /** Every file in the project, so models of deleted files are released. */
  readonly paths = input.required<readonly string[]>();

  readonly valueChange = output<{ path: string; value: string }>();
  readonly run = output<void>();

  protected readonly status = signal<'loading' | 'ready' | 'failed'>('loading');
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');
  private monaco?: Monaco;
  private editor?: any;
  private readonly models = new Map<string, any>();
  private applying = false;
  private destroyed = false;

  constructor() {
    effect(() => {
      const path = this.path();
      const value = this.value();
      const paths = this.paths();
      if (this.status() !== 'ready') return;
      this.sync(path, value, paths);
    });
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.editor?.dispose();
      this.models.forEach((m) => m.dispose());
      this.models.clear();
    });
    // Not before the first render: the inputs are bound by then. Starting earlier worked only while Monaco was still
    // loading, and failed with "input is required but no value is available" when it was already cached.
    afterNextRender(() => this.start());
  }

  protected start(): void {
    this.status.set('loading');
    loadMonaco().then(
      (monaco) => {
        if (this.destroyed) return;
        this.monaco = monaco;
        try {
          this.create();
          this.status.set('ready');
        } catch (error) {
          console.error('The editor failed to start', error);
          this.editor?.dispose();
          this.editor = undefined;
          this.status.set('failed');
        }
      },
      () => !this.destroyed && this.status.set('failed'),
    );
  }

  private create(): void {
    const monaco = this.monaco;
    const el = this.host().nativeElement;
    const style = getComputedStyle(el);
    monaco.editor.defineTheme('angular-lab', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': token(style, '--stone-950'),
        'editor.foreground': token(style, '--stone-100'),
        'editorLineNumber.foreground': token(style, '--stone-500'),
        'editorLineNumber.activeForeground': token(style, '--gold-400'),
        'editorCursor.foreground': token(style, '--gold-400'),
        'editor.selectionBackground': token(style, '--gold-400', 0.35),
        'editor.lineHighlightBackground': token(style, '--stone-900'),
        'editorWidget.background': token(style, '--stone-900'),
        'editorGutter.background': token(style, '--stone-950'),
      },
    });
    const ts = monaco.languages.typescript;
    ts.typescriptDefaults.setDiagnosticsOptions({ noSemanticValidation: true, noSyntaxValidation: true, noSuggestionDiagnostics: true });
    // Colouring does not need Monaco's TypeScript language service, and turning its features off keeps its 7 MB worker from
    // being downloaded at all. The preview reports real errors when the code runs.
    ts.typescriptDefaults.setModeConfiguration({
      completionItems: false, hovers: false, documentSymbols: false, definitions: false, references: false, documentHighlights: false,
      rename: false, diagnostics: false, documentRangeFormattingEdits: false, signatureHelp: false, onTypeFormattingEdits: false,
      codeActions: false, inlayHints: false, selectionRanges: false,
    });
    ts.typescriptDefaults.setCompilerOptions({ target: ts.ScriptTarget.ES2022, experimentalDecorators: true, allowNonTsExtensions: true, noResolve: true });

    this.editor = monaco.editor.create(el, {
      theme: 'angular-lab',
      automaticLayout: true,
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      fontSize: 14,
      tabSize: 2,
      padding: { top: 12, bottom: 12 },
      fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
      renderLineHighlight: 'line',
      ariaLabel: this.tr('editorAriaLabel'),
    });
    this.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => this.run.emit());
    this.editor.onDidChangeModelContent(() => {
      if (this.applying) return;
      const model = this.editor.getModel();
      const entry = [...this.models.entries()].find(([, m]) => m === model);
      if (entry) this.valueChange.emit({ path: entry[0], value: model.getValue() });
    });
    this.sync(this.path(), this.value(), this.paths());
  }

  private sync(path: string, value: string, paths: readonly string[]): void {
    const monaco = this.monaco;
    for (const [p, model] of this.models) {
      if (!paths.includes(p)) {
        model.dispose();
        this.models.delete(p);
      }
    }
    let model = this.models.get(path);
    if (!model) {
      const language = LANGUAGES[path.split('.').pop() ?? ''] ?? 'plaintext';
      model = monaco.editor.createModel(value, language, monaco.Uri.parse(`inmemory://workspace/${path}`));
      this.models.set(path, model);
    }
    this.applying = true;
    try {
      if (model.getValue() !== value) model.setValue(value);
      if (this.editor.getModel() !== model) this.editor.setModel(model);
    } finally {
      this.applying = false;
    }
  }
}
