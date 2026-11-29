import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot } from '@angular/router';

import { quizUnlockedGuard } from '../../learn/learn.guards';
import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { auditAccessibility } from '../../testing/a11y-audit';
import { RAW_KEY, physicalClasses, resetLanguage, useArabic, visibleText } from '../../testing/arabic';
import { ToastService } from '../services/toast.service';

/** Stub uses an untranslated topic so the player still pins English lesson bodies under lang=en. */
@Component({
  standalone: true,
  imports: [LessonPlayerComponent, LessonSectionDirective],
  changeDetection: ChangeDetectionStrategy.Default,
  template: `
    <app-lesson-player [topicId]="'facade'" [section]="'building'">
      <ng-template appLessonSection="problem"><p>Facade problem body</p></ng-template>
      <ng-template appLessonSection="services-overview"><p>Facade services-overview body</p></ng-template>
      <ng-template appLessonSection="building"><p>Facade building body</p></ng-template>
      <ng-template appLessonSection="wiring"><p>Facade wiring body</p></ng-template>
      <ng-template appLessonSection="try-it"><p>Facade try-it body</p></ng-template>
      <ng-template appLessonSection="patterns"><p>Facade patterns body</p></ng-template>
      <ng-template appLessonSection="knowledge-check"><p>Facade knowledge-check body</p></ng-template>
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
    expect(header.querySelector('ol li')!.textContent!.trim()).toBe('الخدمات والبيانات');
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

  it('shows no English-only notice and pins untranslated lesson bodies to lang=en dir=ltr', async () => {
    await useArabic();
    const root = render();
    expect(root.querySelector('[data-testid="english-only-notice"]')).toBeNull();

    const body = Array.from(root.querySelectorAll('[lang="en"]')).find((el) => el.getAttribute('dir') === 'ltr');
    expect(body).toBeTruthy();
    expect(body!.textContent).toContain('Facade building body');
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
    const route = { data: { topicId: 'template-tools' } } as unknown as ActivatedRouteSnapshot;

    TestBed.runInInjectionContext(() => quizUnlockedGuard(route, {} as RouterStateSnapshot));

    expect(info.calls.mostRecent().args[0]).toBe('الاختبار مقفل');
    expect(info.calls.mostRecent().args[1]).toMatch(/^أنهِ .+ لتفتحه\.$/);
  });
});
