import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, InjectionToken, afterNextRender, effect, inject, input, output, signal, viewChild } from '@angular/core';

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
    // A retry adds its own tags: drop the failed ones so the page does not collect copies.
    document.querySelectorAll(`link[href^="${MONACO_BASE}/editor/"], script[src="${MONACO_BASE}/loader.js"]`).forEach((el) => el.remove());
    throw error;
  });
  return monacoLoading;
}

const LANGUAGES: Record<string, string> = { ts: 'typescript', css: 'css', html: 'html' };

/**
 * Where Angular's, rxjs's and Jasmine's type definitions are (written by scripts/prepare-editor.mjs: virtual path to
 * .d.ts text). null keeps the editor to colouring only, which is what unit tests of pages that show it want.
 */
export const EDITOR_TYPES_URL = new InjectionToken<string | null>('EDITOR_TYPES_URL', { factory: () => '/editor/types/angular.json' });
let typesLoading: Promise<void> | undefined;

/** Everything Monaco's TypeScript service can do, on or off. On only once the Angular types are there. */
function languageFeatures(on: boolean) {
  return {
    completionItems: on, hovers: on, documentSymbols: false, definitions: false, references: false, documentHighlights: on,
    rename: false, diagnostics: on, documentRangeFormattingEdits: false, signatureHelp: on, onTypeFormattingEdits: false,
    codeActions: false, inlayHints: false, selectionRanges: false,
  };
}

/**
 * Gives Monaco's TypeScript service the Angular types once per page, then turns on type checking. Until the types
 * arrive (or if they cannot be loaded) only colouring works, so the learner never sees "cannot find module" for
 * @angular/core.
 */
function loadTypes(monaco: Monaco, url: string): Promise<void> {
  typesLoading ??= fetch(url)
    .then((response) => {
      if (!response.ok) throw new Error(`types: ${response.status}`);
      return response.json() as Promise<Record<string, string>>;
    })
    .then((libs) => {
      const ts = monaco.languages.typescript;
      for (const [path, content] of Object.entries(libs)) ts.typescriptDefaults.addExtraLib(content, path);
      // Only now start the TypeScript worker: without the types it would underline every Angular import.
      ts.typescriptDefaults.setModeConfiguration(languageFeatures(true));
      typesReady = true;
      recheck(monaco);
    })
    .catch((error) => {
      typesLoading = undefined;
      console.warn('The editor runs without Angular types', error);
    });
  return typesLoading;
}

let typesReady = false;

/**
 * Checks every file again. Monaco checks a file when it changes, so a file checked before the file it imports had a
 * model would keep a stale "cannot find module" error. Setting the options again makes it check them all.
 */
function recheck(monaco: Monaco): void {
  if (!typesReady) return;
  monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({ noSemanticValidation: false, noSyntaxValidation: false, noSuggestionDiagnostics: true });
}

/** Where a project file lives for Monaco. One folder, so `import ... from './order-card'` finds the other files. */
const fileUri = (monaco: Monaco, path: string) => monaco.Uri.parse(`file:///workspace/${path}`);

/** "r g b" from a CSS variable (the app's colour tokens) as a Monaco hex colour. */
function token(style: CSSStyleDeclaration, name: string, alpha = 1): string {
  const [r, g, b] = style.getPropertyValue(name).trim().split(/\s+/).map(Number);
  const hex = (n: number) => Math.round(n).toString(16).padStart(2, '0');
  return `#${hex(r)}${hex(g)}${hex(b)}${alpha < 1 ? hex(alpha * 255) : ''}`;
}

/**
 * Monaco (the editor inside VS Code) showing one file at a time. Each file keeps its own model, so undo history and
 * cursor position survive switching tabs. Every project file has a model, so imports between them resolve. Once
 * Angular's types are loaded, TypeScript completes names, shows signatures on hover and underlines type errors.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-code-editor',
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
  private readonly typesUrl = inject(EDITOR_TYPES_URL);

  /** The open file. */
  readonly path = input.required<string>();
  /** Its content. A change that did not come from typing replaces what the editor shows. */
  readonly value = input.required<string>();
  /** Every file in the project, so models of deleted files are released. */
  readonly paths = input.required<readonly string[]>();
  /** The content of every file, so the files that are not open are known to TypeScript too (for imports between them). */
  readonly files = input<Readonly<Record<string, string>>>({});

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
      const files = this.files();
      if (this.status() !== 'ready') return;
      this.sync(path, value, paths, files);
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
    // Type checking waits for the Angular types (loadTypes turns it on); until then only syntax colouring runs.
    ts.typescriptDefaults.setDiagnosticsOptions({ noSemanticValidation: true, noSyntaxValidation: true, noSuggestionDiagnostics: true });
    // What helps a learner: completions, hovers, signatures, highlights and underlined errors. They start once the
    // types load (loadTypes). Jumping to a definition or renaming across files would need the other files open in this
    // one editor, so those stay off.
    ts.typescriptDefaults.setModeConfiguration(languageFeatures(typesReady));
    // The same settings as a new Angular project, so the editor flags what ng serve would.
    ts.typescriptDefaults.setCompilerOptions({
      target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.NodeJs,
      lib: ['es2022', 'dom'], strict: true, experimentalDecorators: true, useDefineForClassFields: false,
      skipLibCheck: true, allowNonTsExtensions: true, noEmit: true,
    });
    // Send every model to the TypeScript worker, not only the open one, so imports between files resolve.
    ts.typescriptDefaults.setEagerModelSync(true);
    if (this.typesUrl) void loadTypes(monaco, this.typesUrl);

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
    this.sync(this.path(), this.value(), this.paths(), this.files());
  }

  private sync(path: string, value: string, paths: readonly string[], files: Readonly<Record<string, string>>): void {
    for (const [p, model] of this.models) {
      if (!paths.includes(p)) {
        model.dispose();
        this.models.delete(p);
      }
    }
    // The other TypeScript files get a model too, so imports between them resolve and their types are known.
    const before = this.models.size;
    for (const [p, content] of Object.entries(files)) {
      if (p !== path && p.endsWith('.ts') && paths.includes(p)) this.modelFor(p, content, false);
    }
    const model = this.modelFor(path, value, true);
    if (this.models.size !== before) recheck(this.monaco);
    if (this.editor.getModel() !== model) {
      this.applying = true;
      try {
        this.editor.setModel(model);
      } finally {
        this.applying = false;
      }
    }
  }

  /** The model of one file, created if needed and brought up to date. Only the open file's edits come from typing. */
  private modelFor(path: string, value: string, open: boolean): any {
    let model = this.models.get(path);
    if (!model) {
      const uri = fileUri(this.monaco, path);
      // A model with this address can outlive an editor that is being replaced (moving between pages): reuse it.
      const existing = this.monaco.editor.getModel(uri);
      const language = LANGUAGES[path.split('.').pop() ?? ''] ?? 'plaintext';
      model = existing ?? this.monaco.editor.createModel(value, language, uri);
      this.models.set(path, model);
      if (existing && existing.getValue() !== value) existing.setValue(value);
    } else if (model.getValue() !== value) {
      this.applying = open;
      try {
        model.setValue(value);
      } finally {
        this.applying = false;
      }
    }
    return model;
  }
}
