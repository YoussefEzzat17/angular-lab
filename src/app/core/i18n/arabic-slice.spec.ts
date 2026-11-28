import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';

import { TopNavbarComponent } from '../../learn/layout/top-navbar.component';
import { TopicOverviewComponent } from '../../learn/player/topic-overview.component';
import { CourseSidebarComponent } from '../../learn/sidebar/course-sidebar.component';
import { auditAccessibility } from '../../testing/a11y-audit';
import { LanguageService } from './language.service';

/** A translation key that leaked onto the screen, such as `nav.journey` or `overview.start`. */
const RAW_KEY = /\b(nav|account|lang|sidebar|common|status|levels|sectionKinds|topics|overview)\.[a-zA-Z]+/;
const PHYSICAL = /(^|\s)(ml|mr|pl|pr|left|right)-|(^|\s)border-[lr](-\d)?(\s|$)|(^|\s)text-(left|right)(\s|$)|(^|\s)rounded-[lr]-/;

function visibleText(root: HTMLElement): string {
  const attrs = Array.from(root.querySelectorAll('[aria-label], [title]')).map((el) => `${el.getAttribute('aria-label') ?? ''} ${el.getAttribute('title') ?? ''}`);
  return `${root.textContent} ${attrs.join(' ')}`;
}

describe('Arabic interface (stage 1 slice)', () => {
  let root: HTMLElement;

  async function arabic(): Promise<void> {
    await TestBed.inject(LanguageService).use('ar');
  }

  beforeEach(() => {
    localStorage.clear();
    root = document.documentElement;
  });

  afterEach(() => {
    localStorage.clear();
    root.lang = 'en';
    root.dir = 'ltr';
  });

  describe('top navbar', () => {
    async function render() {
      TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', children: [] }])] });
      await arabic();
      const fixture = TestBed.createComponent(TopNavbarComponent);
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      return { fixture, el: fixture.nativeElement as HTMLElement };
    }

    it('is Arabic and right-to-left, with no raw keys and no accessibility problems', async () => {
      const { el } = await render();

      expect(root.dir).toBe('rtl');
      expect(root.lang).toBe('ar');
      expect(el.querySelector('a[href="/journey"]')!.textContent!.trim()).toBe('رحلتك');
      expect(el.querySelector('a[href="/dashboard"]')!.getAttribute('aria-label')).toBe('لوحة التقدم');
      expect(RAW_KEY.test(visibleText(el))).toBeFalse();
      expect(auditAccessibility(el)).toEqual([]);
    });

    it('keeps the logo left-to-right and offers English, marked as English', async () => {
      const { el } = await render();

      expect(el.querySelector('a[href="/"]')!.getAttribute('dir')).toBe('ltr');
      const label = el.querySelector('[data-testid="language-switch"] [lang]')!;
      expect(label.getAttribute('lang')).toBe('en');
      expect(label.textContent!.trim()).toBe('English');
    });

    it('switches with the keyboard focus staying on the switch', async () => {
      const { fixture, el } = await render();
      const button = el.querySelector<HTMLButtonElement>('[data-testid="language-switch"]')!;
      button.focus();

      button.click();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(root.dir).toBe('ltr');
      expect(document.activeElement).toBe(button);
      expect(button.textContent).toContain('العربية');
      expect(button.querySelector('[lang]')!.getAttribute('lang')).toBe('ar');
    });
  });

  describe('sidebar tree', () => {
    async function render(url: string) {
      TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', children: [] }])] });
      await TestBed.inject(Router).navigateByUrl(url);
      await arabic();
      const fixture = TestBed.createComponent(CourseSidebarComponent);
      fixture.detectChanges();
      return fixture.nativeElement.querySelector('nav[aria-label="محتوى الكورس"]') as HTMLElement;
    }

    it('shows Arabic group titles and labels, with no raw keys and no accessibility problems', async () => {
      const nav = await render('/learn/signals/basics');

      expect(nav).not.toBeNull();
      expect(nav.textContent).toContain('التفاعلية');
      expect(nav.textContent).toContain('الاختبار');
      expect(RAW_KEY.test(visibleText(nav))).toBeFalse();
      expect(auditAccessibility(nav)).toEqual([]);
    });

    it('mirrors: the line, branches and tinted block use logical classes only', async () => {
      const nav = await render('/learn/signals/basics');

      const branch = nav.querySelector('[data-testid="curriculum-branch"]')!;
      expect(branch.className).toContain('border-s');
      expect(branch.className).toContain('ms-[1.1875rem]');
      expect(branch.querySelector(':scope > li > span[aria-hidden="true"]')!.className).toContain('start-0');
      expect(nav.querySelector('[data-testid="curriculum-sections"]')!.className).toContain('border-s-2');
      const physical = Array.from(nav.querySelectorAll('[class]')).filter((el) => PHYSICAL.test(el.getAttribute('class')!));
      expect(physical.map((el) => el.getAttribute('class'))).toEqual([]);
    });

    it('keeps the "done of total" counters left-to-right', async () => {
      const nav = await render('/learn/signals/basics');

      const counters = Array.from(nav.querySelectorAll('button bdi'));
      expect(counters.length).toBeGreaterThan(0);
      expect(counters.every((c) => c.getAttribute('dir') === 'ltr' && /^\d+\/\d+$/.test(c.textContent!.trim()))).toBeTrue();
    });

    it('isolates the English topic and section titles and marks them as English', async () => {
      const nav = await render('/learn/signals/basics');

      const titles = Array.from(nav.querySelectorAll('a bdi'));
      expect(titles.map((t) => t.textContent)).toContain('computed()');
      expect(titles.every((t) => t.getAttribute('lang') === 'en')).toBeTrue();
    });
  });

  describe('lesson overview', () => {
    async function render() {
      TestBed.configureTestingModule({
        providers: [provideRouter([]), { provide: ActivatedRoute, useValue: { snapshot: { data: { topicId: 'signals' } } } }],
      });
      await arabic();
      const fixture = TestBed.createComponent(TopicOverviewComponent);
      fixture.detectChanges();
      return fixture.nativeElement as HTMLElement;
    }

    it('is Arabic, with no raw keys and no accessibility problems', async () => {
      const el = await render();

      expect(el.querySelector('[data-testid="topic-level"]')!.textContent!.trim()).toBe('متوسط');
      expect(el.querySelector('nav')!.getAttribute('aria-label')).toBe('مسار التنقل');
      expect(el.querySelector('a.btn-primary')!.textContent).toContain('ابدأ');
      expect(RAW_KEY.test(visibleText(el))).toBeFalse();
      expect(auditAccessibility(el)).toEqual([]);
    });

    it('mirrors the "next" chevrons', async () => {
      const el = await render();

      const chevrons = Array.from(el.querySelectorAll('app-icon[name="chevron-right"]'));
      expect(chevrons.length).toBeGreaterThan(0);
      expect(chevrons.every((c) => c.classList.contains('rtl:-scale-x-100'))).toBeTrue();
    });

    it('keeps the diagram left-to-right and isolates the English title, description and objectives', async () => {
      const el = await render();

      expect(el.querySelector('app-topic-illustration')!.getAttribute('dir')).toBe('ltr');
      for (const selector of ['h1 bdi', 'h1 + p bdi', 'ul li bdi']) {
        const node = el.querySelector(selector);
        expect(node).withContext(selector).not.toBeNull();
        expect(node!.getAttribute('lang')).withContext(selector).toBe('en');
      }
    });
  });

  it('keeps code panels and <pre> left-to-right inside a right-to-left page', async () => {
    TestBed.configureTestingModule({});
    await arabic();
    const host = document.createElement('div');
    host.innerHTML = '<div class="code-panel"><pre>const a = 1;</pre></div><p>نص <code>signal()</code></p>';
    document.body.appendChild(host);

    expect(getComputedStyle(host.querySelector('.code-panel')!).direction).toBe('ltr');
    expect(getComputedStyle(host.querySelector('pre')!).direction).toBe('ltr');
    expect(getComputedStyle(host.querySelector('code')!).direction).toBe('ltr');
    expect(getComputedStyle(host.querySelector('p')!).direction).toBe('rtl');
    host.remove();
  });
});
