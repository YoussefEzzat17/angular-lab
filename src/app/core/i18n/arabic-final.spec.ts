import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AccountPageComponent } from '../../account/account-page.component';
import { FeedbackComponent } from '../../pages/feedback/feedback.component';
import { QuizResultComponent } from '../../learn/quiz/quiz-result.component';
import { SaveStatusComponent } from '../../workspace/save-status.component';
import { EDITOR_TYPES_URL } from '../../workspace/code-editor.component';
import { WorkspacePageComponent } from '../../workspace/workspace-page.component';
import { auditAccessibility } from '../../testing/a11y-audit';
import { RAW_KEY, physicalClasses, resetLanguage, useArabic, visibleText } from '../../testing/arabic';

describe('Arabic interface: account, feedback, quiz, workspace', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: EDITOR_TYPES_URL, useValue: null }] });
  });

  afterEach(resetLanguage);

  it('account page: Arabic chrome, logical positioning, no raw keys', async () => {
    const english = TestBed.createComponent(AccountPageComponent);
    english.detectChanges();
    const englishFindings = auditAccessibility(english.nativeElement).length;

    await useArabic();
    const fixture = TestBed.createComponent(AccountPageComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const text = visibleText(root);

    expect(text).toMatch(/أهلًا بعودتك|أنشئ حسابك/);
    expect(text).toContain('الدخول');
    expect(RAW_KEY.test(text)).withContext(text).toBeFalse();
    expect(physicalClasses(root)).toEqual([]);
    expect(auditAccessibility(root).length).toBe(englishFindings);
  });

  it('feedback page: Arabic form labels', async () => {
    await useArabic();
    const fixture = TestBed.createComponent(FeedbackComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const text = visibleText(root);

    expect(root.querySelector('h1')!.textContent).toContain('رأيك');
    expect(text).toContain('أرسل رأيك');
    expect(RAW_KEY.test(text)).withContext(text).toBeFalse();
    expect(physicalClasses(root)).toEqual([]);
  });

  it('quiz result: Arabic chrome with English kept for scores path', async () => {
    await useArabic();
    const fixture = TestBed.createComponent(QuizResultComponent);
    fixture.componentRef.setInput('attempt', {
      id: 'a1',
      topicId: 'components',
      bankVersion: 1,
      submittedAt: new Date().toISOString(),
      questionIds: [],
      choiceOrder: {},
      answers: {},
      correctIds: [],
      score: 5,
      total: 6,
      passed: true,
    });
    fixture.componentRef.setInput('questions', []);
    fixture.componentRef.setInput('topicId', 'components');
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const text = visibleText(root);

    expect(text).toContain('نجحت');
    expect(RAW_KEY.test(text)).withContext(text).toBeFalse();
    expect(physicalClasses(root)).toEqual([]);
  });

  it('workspace chrome: Arabic title and save status, logical utilities', async () => {
    await useArabic();
    const fixture = TestBed.createComponent(WorkspacePageComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    // The resets live in the "more actions" menu: open it so its labels are on screen too.
    (root.querySelector('[data-testid="more-actions"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    const text = visibleText(root);

    expect(root.querySelector('h1')!.textContent).toContain('مساحة العمل');
    expect(text).toContain('أعد الملف');
    expect(text).toContain('أعد المشروع');
    expect(text).toContain('محفوظ في هذا المتصفح');
    expect(RAW_KEY.test(text)).withContext(text).toBeFalse();
    expect(physicalClasses(root)).toEqual([]);
  });

  it('workspace: the editor and its layout stay left to right in Arabic, the file list and preview follow the page', async () => {
    await useArabic();
    const fixture = TestBed.createComponent(WorkspacePageComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;

    expect(root.querySelector('main')!.getAttribute('dir')).toBe('ltr');
    expect(root.querySelector('app-code-editor')!.getAttribute('dir')).toBe('ltr');
    expect(root.querySelector('main nav[aria-label]')!.getAttribute('dir')).toBe('rtl');
    expect(root.querySelector('app-preview-pane')!.closest('section')!.getAttribute('dir')).toBe('rtl');
  });

  it('save status flips with language', async () => {
    const fixture = TestBed.createComponent(SaveStatusComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Saved in this browser');

    await useArabic();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('محفوظ في هذا المتصفح');
  });
});
