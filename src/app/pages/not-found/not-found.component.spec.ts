import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { NotFoundComponent, suggestTopics } from './not-found.component';
import { SearchPaletteService } from '../../core/services/search-palette.service';

describe('suggestTopics', () => {
  it('suggests lessons that share a word with the broken address', () => {
    expect(suggestTopics('/learn/signal').map((t) => t.id)).toEqual(['signals', 'signal-forms']);
    expect(suggestTopics('/http-client').map((t) => t.id)).toEqual(['http']);
  });

  it('does not match a short lesson id inside a longer word', () => {
    expect(suggestTopics('/audio').map((t) => t.id)).not.toContain('di');
  });

  it('falls back to the first three lessons when nothing matches', () => {
    expect(suggestTopics('/does-not-exist').map((t) => t.id)).toEqual(['getting-started', 'components', 'binding']);
  });
});

describe('NotFoundComponent', () => {
  it('offers to continue, to search and to go home, and lists three lessons', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(NotFoundComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('h1')!.textContent).toContain('This page drifted away.');
    expect(el.textContent).toContain('Continue learning');
    expect(el.querySelectorAll('ul a').length).toBe(3);

    el.querySelector('button')!.click();
    expect(TestBed.inject(SearchPaletteService).open()).toBeTrue();
  });
});
