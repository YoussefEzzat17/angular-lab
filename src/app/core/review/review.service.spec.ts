import { TestBed } from '@angular/core/testing';

import type { QuizAttempt } from '../models/learning.models';
import { CLOCK } from '../services/clock';
import { ReviewService } from './review.service';

const NOW = new Date(2026, 11, 12, 9, 0);

function attempt(questionIds: string[], correctIds: string[]): QuizAttempt {
  return {
    id: 'a', topicId: 'signals', bankVersion: 1, submittedAt: NOW.toISOString(), questionIds, choiceOrder: {}, answers: {},
    correctIds, score: correctIds.length, total: questionIds.length, passed: false,
  };
}

describe('ReviewService', () => {
  let now: Date;

  function create(): ReviewService {
    TestBed.configureTestingModule({ providers: [{ provide: CLOCK, useValue: { now: () => now } }] });
    return TestBed.inject(ReviewService);
  }

  beforeEach(() => {
    localStorage.clear();
    now = NOW;
  });
  afterEach(() => localStorage.clear());

  it('queues quiz questions and brings the wrong one back tomorrow', () => {
    const reviews = create();
    reviews.recordQuiz(attempt(['signals-01', 'signals-02'], ['signals-02']));

    expect(reviews.dueCount()).toBe(0);
    expect(reviews.nextDue()).toBe('2026-12-13');
    now = new Date(2026, 11, 13, 9, 0);
    TestBed.resetTestingModule();
    const tomorrow = create();
    expect(tomorrow.due().map((i) => i.questionId)).toEqual(['signals-01']);
  });

  it('a right review moves the question days away, and the queue survives a reload', () => {
    const reviews = create();
    reviews.recordQuiz(attempt(['signals-01'], []));
    now = new Date(2026, 11, 13, 9, 0);
    reviews.answer('signals-01', true);

    TestBed.resetTestingModule();
    const reloaded = create();
    expect(reloaded.items()[0]).toEqual(jasmine.objectContaining({ level: 1, due: '2026-12-16' }));
  });

  it('fills the queue once from earlier quiz attempts', () => {
    localStorage.setItem('angular-lab:progress', JSON.stringify({
      version: 2, activity: [],
      topics: { signals: { sectionsDone: [], attempts: [attempt(['signals-01', 'signals-02'], ['signals-01'])] } },
    }));
    const reviews = create();

    expect(reviews.items().map((i) => [i.questionId, i.level])).toEqual([['signals-01', 1], ['signals-02', 0]]);
  });

  it('drops malformed stored items instead of trusting them', () => {
    localStorage.setItem('angular-lab:reviews', JSON.stringify([
      { questionId: 'signals-01', topicId: 'signals', level: 1, due: '2026-12-15', updatedAt: NOW.toISOString() },
      { questionId: 'Bad Id', topicId: 'signals', level: 1, due: '2026-12-15', updatedAt: NOW.toISOString() },
      { questionId: 'signals-02', topicId: 'signals', level: 9, due: '2026-12-15', updatedAt: NOW.toISOString() },
    ]));
    localStorage.setItem('angular-lab:reviews-seeded', 'true');

    expect(create().items().map((i) => i.questionId)).toEqual(['signals-01']);
  });
});
