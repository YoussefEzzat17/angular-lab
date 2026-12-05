import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { TopicLessonHostComponent } from './topic-lesson-host.component';

@Component({ standalone: true, selector: 'app-fake-lesson', template: '<h2>Fake lesson</h2>' })
class FakeLessonComponent {
  readonly section = input<string>();
}

describe('TopicLessonHostComponent', () => {
  it('starts with the resolved lesson, so nothing is blank on the first render', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: ActivatedRoute, useValue: { snapshot: { data: { topicId: 'signals', lesson: FakeLessonComponent }, parent: null } } }],
    });
    const fixture = TestBed.createComponent(TopicLessonHostComponent);

    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Fake lesson');
  });
});
