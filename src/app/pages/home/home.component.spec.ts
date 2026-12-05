import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { TOPIC_GROUPS, TOPICS, topicMinutes } from '../../core/data/topics';
import { ProgressService } from '../../core/services/progress.service';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  function setup(seed?: (progress: ProgressService) => void) {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    seed?.(TestBed.inject(ProgressService));
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  afterEach(() => localStorage.clear());

  it('shows the level and time on every topic card', () => {
    const root = setup();

    expect(root.textContent).toContain(`Beginner · ${topicMinutes(TOPICS[0])} min`);
  });

  it('shows one card per group, with every topic as a link, so all 34 stay in the page', () => {
    const root = setup();
    const groups = root.querySelectorAll('article[aria-labelledby^="group-"]');
    const links = [...root.querySelectorAll('article a[href^="/learn/"]')].map((a) => a.getAttribute('href'));

    expect(groups.length).toBe(TOPIC_GROUPS.length);
    expect(links).toEqual(TOPICS.map((t) => t.path));
  });

  it('no longer shows a Start here card', () => {
    const root = setup();

    expect(root.querySelector('[data-testid="start-here"]')).toBeNull();
  });

  it('makes the two hero buttons full width on a phone', () => {
    const root = setup();

    const buttons = Array.from(root.querySelectorAll('section a')).filter((a) =>
      ['Start Learning →', 'View Dashboard'].includes(a.textContent?.trim() ?? ''),
    );

    expect(buttons.length).toBe(2);
    for (const button of buttons) {
      expect(button.className).toContain('w-full');
      expect(button.className).toContain('sm:w-auto');
    }
  });
});
