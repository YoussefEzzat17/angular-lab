import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, UrlTree } from '@angular/router';

import { TOPICS } from '../core/data/topics';
import { ProgressService } from '../core/services/progress.service';
import { ToastService } from '../core/services/toast.service';
import { quizUnlockedGuard } from './learn.guards';

const topic = TOPICS.find((t) => t.id === 'binding')!;

describe('quizUnlockedGuard', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });
  afterEach(() => localStorage.clear());

  const run = () =>
    TestBed.runInInjectionContext(() => quizUnlockedGuard({ data: { topicId: topic.id } } as unknown as ActivatedRouteSnapshot, {} as never));

  it('says how many sections are left instead of redirecting silently', () => {
    const progress = TestBed.inject(ProgressService);
    const toast = TestBed.inject(ToastService);
    const info = spyOn(toast, 'info');
    progress.completeSection(topic.id, topic.sections[0].id);

    const result = run() as UrlTree;

    const left = topic.sections.length - 1;
    expect(info).toHaveBeenCalledOnceWith('The quiz is locked', `Finish ${left} more ${left === 1 ? 'section' : 'sections'} to unlock it.`);
    expect(TestBed.inject(Router).serializeUrl(result)).toBe(`/learn/${topic.id}/${topic.sections[1].id}`);
  });

  it('lets the learner in, with no message, once every section is done', () => {
    const progress = TestBed.inject(ProgressService);
    const info = spyOn(TestBed.inject(ToastService), 'info');
    topic.sections.forEach((s) => progress.completeSection(topic.id, s.id));

    expect(run()).toBeTrue();
    expect(info).not.toHaveBeenCalled();
  });
});
