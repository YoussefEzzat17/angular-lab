import { TOPIC_OBJECTIVES } from './topic-objectives';
import { TOPIC_OBJECTIVES_AR } from './topic-objectives.ar';

describe('Arabic topic objectives', () => {
  it('has the same topics as the English objectives, with the same number of items each', () => {
    expect(Object.keys(TOPIC_OBJECTIVES_AR).sort()).toEqual(Object.keys(TOPIC_OBJECTIVES).sort());
    for (const [id, items] of Object.entries(TOPIC_OBJECTIVES)) {
      expect(TOPIC_OBJECTIVES_AR[id as keyof typeof TOPIC_OBJECTIVES_AR].length).withContext(id).toBe(items.length);
    }
  });

  it('writes every objective in Arabic and balances the backticks that mark code', () => {
    for (const [id, items] of Object.entries(TOPIC_OBJECTIVES_AR)) {
      for (const text of items) {
        expect(/[؀-ۿ]/.test(text)).withContext(`${id}: ${text}`).toBeTrue();
        expect((text.match(/`/g) ?? []).length % 2).withContext(`${id}: ${text}`).toBe(0);
      }
    }
  });
});
