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
  it('links the Getting Started lesson to its published explainer', () => {
    expect(TOPIC_VIDEOS['getting-started']).toEqual({ id: 'eTu7RyDikwk', minutes: 2 });
  });

  it('links the Signals lesson to its published explainer', () => {
    expect(TOPIC_VIDEOS.signals).toEqual({ id: 'WJ-51Lg0-Go', minutes: 2 });
  });

  it('links the Dependency Injection lesson to its published explainer', () => {
    expect(TOPIC_VIDEOS.di).toEqual({ id: 'pJCmE1F_n4s', minutes: 2 });
  });
});
