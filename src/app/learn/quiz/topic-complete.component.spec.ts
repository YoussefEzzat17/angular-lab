import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';

import { TOPICS } from '../../core/data/topics';
import { ProgressService } from '../../core/services/progress.service';
import { RAW_KEY, resetLanguage, useArabic, visibleText } from '../../testing/arabic';
import { TopicCompleteComponent } from './topic-complete.component';

describe('TopicCompleteComponent', () => {
  /** `arabic` switches the interface before the page is drawn, which has to happen after the test module is set up. */
  async function render(topicId: string, arabic = false): Promise<HTMLElement> {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ActivatedRoute, useValue: { snapshot: { data: { topicId } } } }],
    });
    if (arabic) await useArabic();
    TestBed.inject(ProgressService).toggleManualComplete(topicId as never);
    const fixture = TestBed.createComponent(TopicCompleteComponent);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  afterEach(() => {
    localStorage.clear();
    resetLanguage();
  });

  const lastOfItsGroup = () => TOPICS.filter((t) => t.group === TOPICS[0].group).at(-1)!;
  const notLastOfItsGroup = () => TOPICS[0];

  it('asks "Ready for the final exam?" with a link to /exam when the topic is the last of its group', async () => {
    const line = (await render(lastOfItsGroup().id)).querySelector<HTMLElement>('[data-testid="complete-exam"]')!;

    expect(line.textContent).toContain('Ready for the final exam?');
    expect(line.querySelector('a')!.getAttribute('href')).toBe('/exam');
  });

  it('says nothing about the exam after a topic that has more of its group still ahead', async () => {
    expect(TOPICS.filter((t) => t.group === notLastOfItsGroup().group).length).toBeGreaterThan(1);

    expect((await render(notLastOfItsGroup().id)).querySelector('[data-testid="complete-exam"]')).toBeNull();
  });

  it('keeps one line and one link: it does not push the exam on the learner', async () => {
    const root = await render(lastOfItsGroup().id);

    expect(root.querySelectorAll('a[href="/exam"]').length).toBe(1);
  });

  it('asks in Arabic when the interface is Arabic', async () => {
    const root = await render(lastOfItsGroup().id, true);
    const line = root.querySelector<HTMLElement>('[data-testid="complete-exam"]')!;

    expect(line.textContent).toContain('هل أنت مستعد للامتحان النهائي؟');
    expect(RAW_KEY.test(visibleText(root))).toBeFalse();
  });
});
