import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { TOPICS } from '../data/topics';
import { ARABIC_QUIZ_LOADERS, hasArabicQuiz } from '../data/quizzes/arabic-quizzes';
import { QUIZ_BANK_LOADERS } from '../services/quiz.service';
import { ARABIC_LESSON_LOADERS, hasArabicLesson } from '../../learn/arabic-lessons';
import { TOPIC_LOADERS } from '../../learn/topic-loaders';
import { auditArabicScreen } from '../../testing/arabic-audit';
import { RAW_KEY, physicalClasses, resetLanguage, useArabic, visibleText } from '../../testing/arabic';
import { ARABIC_TASKS, hasArabicTask } from '../../workspace/arabic-tasks';
import { taskFor } from '../../workspace/topic-tasks';
import { TASK_TOPIC_IDS } from '../../workspace/task-topics';
import { ARABIC_CONTENT_COMPLETE } from './arabic-content';
import type { TopicId } from '../models/learning.models';

function expectCleanArabicScreen(root: HTMLElement, label: string): void {
  const r = auditArabicScreen(root);
  expect(r.englishRuns)
    .withContext(`${label} english runs: ${r.englishRuns.join(' | ')}`)
    .toEqual([]);
  expect(r.directionMix)
    .withContext(`${label} direction mix: ${r.directionMix.join(' | ')}`)
    .toEqual([]);
  expect(r.langEnArabic)
    .withContext(`${label} lang=en around Arabic: ${r.langEnArabic.join(' | ')}`)
    .toEqual([]);
}

describe('Arabic content gates', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(withXhr()), provideHttpClientTesting()],
    });
  });

  afterEach(resetLanguage);

  describe('registries', () => {
    it('Arabic lesson loaders only reference known topics with English loaders', () => {
      for (const id of Object.keys(ARABIC_LESSON_LOADERS) as TopicId[]) {
        expect(TOPIC_LOADERS[id]).withContext(id).toBeTruthy();
      }
    });

    it('Arabic task copy only references topics that have an English task', () => {
      const ids = Object.keys(ARABIC_TASKS) as TopicId[];
      expect(ids.length).toBeGreaterThanOrEqual(0);
      for (const id of ids) {
        expect(TASK_TOPIC_IDS.includes(id)).withContext(id).toBeTrue();
        expect(taskFor(id)?.checks.length).withContext(id).toBe(ARABIC_TASKS[id]!.checks.length);
        expect(ARABIC_TASKS[id]!.title.trim()).withContext(id).not.toBe('');
        expect(ARABIC_TASKS[id]!.intro.trim()).withContext(id).not.toBe('');
        expect(ARABIC_TASKS[id]!.hint.trim()).withContext(id).not.toBe('');
        for (const label of ARABIC_TASKS[id]!.checks) {
          expect(label.trim()).withContext(id).not.toBe('');
        }
      }
    });

    it('Arabic quiz loaders only reference known topics', () => {
      const ids = Object.keys(ARABIC_QUIZ_LOADERS) as TopicId[];
      expect(ids.length).toBeGreaterThanOrEqual(0);
      for (const id of ids) {
        expect(QUIZ_BANK_LOADERS[id]).withContext(id).toBeTruthy();
      }
    });

    it('completeness: every topic has Arabic lesson, quiz and Build it when required', () => {
      const missingLessons = TOPICS.map((t) => t.id).filter((id) => !hasArabicLesson(id));
      const missingQuizzes = TOPICS.map((t) => t.id).filter((id) => !hasArabicQuiz(id));
      const missingTasks = TASK_TOPIC_IDS.filter((id) => !hasArabicTask(id));

      if (!ARABIC_CONTENT_COMPLETE) {
        // Roll-out mode: counts must match what is registered so far (no silent drift).
        expect(missingLessons.length).toBe(TOPICS.length - Object.keys(ARABIC_LESSON_LOADERS).length);
        expect(missingQuizzes.length).toBe(TOPICS.length - Object.keys(ARABIC_QUIZ_LOADERS).length);
        expect(missingTasks.length).toBe(TASK_TOPIC_IDS.length - Object.keys(ARABIC_TASKS).length);
        return;
      }

      expect(missingLessons).withContext(`lessons: ${missingLessons.join(',')}`).toEqual([]);
      expect(missingQuizzes).withContext(`quizzes: ${missingQuizzes.join(',')}`).toEqual([]);
      expect(missingTasks).withContext(`tasks: ${missingTasks.join(',')}`).toEqual([]);
    });
  });

  describe('registered Arabic lessons', () => {
    const registered = Object.keys(ARABIC_LESSON_LOADERS) as TopicId[];

    for (const topicId of registered) {
      const topic = TOPICS.find((t) => t.id === topicId)!;

      it(`${topicId}: same section ids as English topic data, clean Arabic audit`, async () => {
        await useArabic();
        const load = ARABIC_LESSON_LOADERS[topicId]!;
        const component = (await load()) as Type<{ section?: string }>;

        for (const section of topic.sections) {
          const fixture = TestBed.createComponent(component);
          fixture.componentRef.setInput('section', section.id);
          fixture.detectChanges();
          await fixture.whenStable();
          const root = fixture.nativeElement as HTMLElement;

          expect(root.textContent!.trim().length).withContext(`${topicId}/${section.id} has content`).toBeGreaterThan(40);
          expect(/[؀-ۿ]/.test(root.textContent ?? '')).withContext(`${topicId}/${section.id} has Arabic`).toBeTrue();
          // Code samples may contain `status.set` / similar; those are not leaked i18n keys.
          const uiText = (() => {
            const clone = root.cloneNode(true) as HTMLElement;
            clone.querySelectorAll('pre, code, kbd, samp, .monaco-editor').forEach((el) => el.remove());
            return visibleText(clone);
          })();
          expect(RAW_KEY.test(uiText)).withContext(`${topicId}/${section.id} raw key`).toBeFalse();
          expect(physicalClasses(root)).withContext(`${topicId}/${section.id} physical`).toEqual([]);
          expectCleanArabicScreen(root, `${topicId}/${section.id}`);
        }
      });
    }
  });

  describe('registered Arabic quizzes (parity)', () => {
    const registered = Object.keys(ARABIC_QUIZ_LOADERS) as TopicId[];

    it('lists registered Arabic quiz topics (grows in STEP 4)', () => {
      expect(Array.isArray(registered)).toBeTrue();
    });

    for (const topicId of registered) {
      it(`${topicId}: Arabic quiz matches English question ids and choice counts`, async () => {
        const english = await QUIZ_BANK_LOADERS[topicId]();
        const arabic = await ARABIC_QUIZ_LOADERS[topicId]!();
        expect(arabic.questions.length).toBe(english.questions.length);
        for (let i = 0; i < english.questions.length; i++) {
          const en = english.questions[i];
          const ar = arabic.questions[i];
          expect(ar.prompt.trim()).withContext(`${topicId} q${i} prompt`).not.toBe('');
          expect(ar.explanation.trim()).withContext(`${topicId} q${i} explanation`).not.toBe('');
          expect(ar.choices.length).withContext(`${topicId} q${i}`).toBe(en.choices.length);
          expect(ar.choices.map((c) => c.id)).toEqual(en.choices.map((c) => c.id));
          expect(/[؀-ۿ]/.test(ar.prompt)).withContext(`${topicId} q${i} Arabic`).toBeTrue();
        }
      });
    }
  });
});

