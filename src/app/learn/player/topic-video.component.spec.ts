import { TestBed } from '@angular/core/testing';

import { TOPIC_VIDEOS, YOUTUBE_CHANNEL_URL } from '../../core/data/videos';
import type { TopicId } from '../../core/models/learning.models';
import { TopicVideoComponent } from './topic-video.component';

describe('TopicVideoComponent', () => {
  function render(topicId: TopicId): HTMLElement {
    const fixture = TestBed.createComponent(TopicVideoComponent);
    fixture.componentRef.setInput('topicId', topicId);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  const published = { ...TOPIC_VIDEOS };
  afterEach(() => {
    for (const key of Object.keys(TOPIC_VIDEOS) as TopicId[]) delete TOPIC_VIDEOS[key];
    Object.assign(TOPIC_VIDEOS, published);
  });

  it('points to the channel in a new tab while the topic has no video', () => {
    delete TOPIC_VIDEOS.binding;
    const link = render('binding').querySelector('[data-testid="topic-video-channel"]')!;

    expect(link.getAttribute('href')).toBe(YOUTUBE_CHANNEL_URL);
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toContain('noopener');
    expect(link.textContent).toContain('coming to our YouTube channel');
    expect(link.textContent).toContain('opens YouTube in a new tab');
  });

  it('opens the topic video on YouTube, with its thumbnail and length', () => {
    TOPIC_VIDEOS.signals = { id: 'abc123XYZ_0', minutes: 3 };
    const root = render('signals');
    const link = root.querySelector('[data-testid="topic-video"]')!;

    expect(root.querySelector('[data-testid="topic-video-channel"]')).toBeNull();
    expect(link.getAttribute('href')).toBe('https://www.youtube.com/watch?v=abc123XYZ_0');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.querySelector('img')?.getAttribute('src')).toBe('https://i.ytimg.com/vi/abc123XYZ_0/hqdefault.jpg');
    expect(link.querySelector('img')?.getAttribute('alt')).toBe('');
    expect(link.textContent).toContain('Watch the short explainer');
    expect(link.textContent).toContain('3 min');
  });
});

describe('TOPIC_VIDEOS', () => {
  it('links every published lesson to its explainer, in curriculum order', () => {
    expect(Object.entries(TOPIC_VIDEOS).map(([key, video]) => [key, video.id])).toEqual([
      ['getting-started', 'eTu7RyDikwk'],
      ['components', 'QjXG4nCWeHw'],
      ['binding', 'P7xLdHWli_I'],
      ['pipes', 'oLXNMD_DlGc'],
      ['directives', 'uy8NoJ9Nuxc'],
      ['template-tools', 'TfCXPqxASF8'],
      ['communication', 'ptMHpS6P5Rg'],
      ['content-projection', 'yIa8zVNcjWg'],
      ['lifecycle', 'HIosFZlRAuY'],
      ['forms', 'Zc2i_sZ_Hl0'],
      ['routing', 'FD7bJSPjfUA'],
      ['guards', 'e134OhIVHp8'],
      ['signals', 'p9HlAKzqsh8'],
      ['signal-forms', '9NUKLpOyHzU'],
      ['rxjs', 'Uz_bbDiWpf8'],
      ['di', 'miFYzXJZzWc'],
      ['http', 'v5_q0DKoUjk'],
      ['resource', '95Z9IEwAvh8'],
      ['interceptor', 'oJMw9rpqZUA'],
      ['facade', 'iM6Pc_wfjyA'],
      ['state-management', 'dwE9u-QE7No'],
      ['change-detection', 'omMxLZHtcug'],
    ]);
  });

  it('gives every explainer a well-formed YouTube id', () => {
    for (const video of Object.values(TOPIC_VIDEOS)) {
      expect(video.id).toMatch(/^[A-Za-z0-9_-]{11}$/);
      expect(video.minutes).toBe(2);
    }
  });

  it('no longer links any replaced video', () => {
    const ids = Object.values(TOPIC_VIDEOS).map((video) => video.id);
    const replacedIds = [
      'WJ-51Lg0-Go',
      'pJCmE1F_n4s',
      'PJo68G5QCbs',
      'ol3zOqIxnU0',
      'x1RDHs7hYLA',
      'vg8hAyDhmyQ',
      '7qBb_yRqFAE',
      'z2qVXisLVN0',
      'kowT69kDeZI',
      'n2lvszMWGpM',
      'ASDW4TDzZeE',
      '_eMMJAyyAG8',
    ];

    for (const replacedId of replacedIds) {
      expect(ids).not.toContain(replacedId);
    }
  });
});
