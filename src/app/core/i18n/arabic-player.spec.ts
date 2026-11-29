import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot } from '@angular/router';

import { quizUnlockedGuard } from '../../learn/learn.guards';
import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { auditAccessibility } from '../../testing/a11y-audit';
import { RAW_KEY, physicalClasses, resetLanguage, useArabic, visibleText } from '../../testing/arabic';
import { ToastService } from '../services/toast.service';

@Component({
  standalone: true,
  imports: [LessonPlayerComponent, LessonSectionDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <app-lesson-player [topicId]="'binding'" [section]="'interpolation'">
      <ng-template appLessonSection="overview"><p>Overview body</p></ng-template>
      <ng-template appLessonSection="interpolation"><p>Interpolation body</p></ng-template>
      <ng-template appLessonSection="property-binding"><p>Property body</p></ng-template>
      <ng-template appLessonSection="event-binding"><p>Event body</p></ng-template>
      <ng-template appLessonSection="two-way"><p>Two-way body</p></ng-template>
    </app-lesson-player>
  `,
})
class HostComponent {}

describe('Arabic interface: lesson player', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    spyOn(HTMLElement.prototype, 'scrollIntoView');
  });

  afterEach(resetLanguage);

  function render(): HTMLElement {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('header: Arabic breadcrumb, meta, save button and tabs; lesson titles stay English', async () => {
    const englishFindings = auditAccessibility(render()).length;
    await useArabic();
    const root = render();
    const header = root.querySelector('header')!;

    expect(header.querySelector('nav')!.getAttribute('aria-label')).toBe('مسار التنقل');
    expect(header.querySelector('ol li')!.textContent!.trim()).toBe('الأساسيات');
    expect(header.querySelectorAll('ol app-icon.rtl\\:-scale-x-100').length).toBe(2);
    expect(header.querySelector('h1')!.textContent).toBeTruthy();
    expect(header.querySelector('h1 bdi')).toBeNull();
    expect(header.querySelector('[data-testid="section-meta"]')!.textContent!.replace(/\s+/g, ' ').trim()).toMatch(/^القسم .+ من .+ · شرح|^القسم .+ من .+ · جرّب بنفسك|^القسم .+ من .+ · مرجع/);
    expect(header.querySelector('button[aria-pressed]')!.getAttribute('aria-label')).toBe('احفظ هذا القسم لوقت لاحق');
    expect(header.querySelectorAll('nav')[1].getAttribute('aria-label')).toBe('أقسام الدرس');
    expect(header.querySelector('[data-section-tab] bdi')).toBeNull();
    expect(header.querySelector('[data-testid="quiz-tab-locked"]')!.getAttribute('title')).toContain('لتفتح الاختبار');

    expect(RAW_KEY.test(visibleText(root))).withContext(visibleText(root)).toBeFalse();
    expect(physicalClasses(root)).toEqual([]);
    expect(auditAccessibility(root).length).toBe(englishFindings);
  });

  it('shows an English-only notice and pins lesson bodies to lang=en dir=ltr', async () => {
    expect(render().querySelector('[data-testid="english-only-notice"]')).toBeNull();

    await useArabic();
    const root = render();
    const notice = root.querySelector('[data-testid="english-only-notice"]')!;
    expect(notice.textContent!.trim()).toBe('المحتوى أدناه بالإنجليزية فقط.');
    expect(notice.closest('[lang="en"]')).toBeNull();

    const body = Array.from(root.querySelectorAll('[lang="en"]')).find((el) => el.getAttribute('dir') === 'ltr');
    expect(body).toBeTruthy();
    expect(body!.textContent).toContain('Interpolation body');
  });

  it('saving a section shows an Arabic toast', async () => {
    await useArabic();
    const success = spyOn(TestBed.inject(ToastService), 'success');
    const root = render();

    (root.querySelector('button[aria-pressed]') as HTMLButtonElement).click();

    expect(success.calls.mostRecent().args[0]).toBe('أُضيف إلى الدروس المحفوظة');
  });

  it('bottom bar: Arabic names, and the arrows point the reading direction', async () => {
    await useArabic();
    const nav = render().querySelector('app-section-nav-bar nav')!;

    expect(nav.getAttribute('aria-label')).toBe('التنقل بين الأقسام');
    expect(nav.querySelector('[role="group"]')!.getAttribute('aria-label')).toMatch(/^القسم .+ من /);
    expect(nav.querySelector('[role="group"] button')!.getAttribute('aria-label')).toMatch(/^القسم .+: /);
    const arrows = Array.from(nav.querySelectorAll('span')).filter((s) => /^[←→]$/.test(s.textContent!.trim()));
    expect(arrows.length).toBe(2);
    arrows.forEach((a) => expect(a.classList).toContain('rtl:-scale-x-100'));
  });

  it('a locked quiz explains itself in Arabic', async () => {
    await useArabic();
    const info = spyOn(TestBed.inject(ToastService), 'info');
    const route = { data: { topicId: 'binding' } } as unknown as ActivatedRouteSnapshot;

    TestBed.runInInjectionContext(() => quizUnlockedGuard(route, {} as RouterStateSnapshot));

    expect(info.calls.mostRecent().args[0]).toBe('الاختبار مقفل');
    expect(info.calls.mostRecent().args[1]).toMatch(/^أنهِ .+ لتفتحه\.$/);
  });
});
