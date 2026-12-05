import { routes } from './app.routes';

describe('app routes', () => {
  it('sends the old demo-app links to the home page', () => {
    for (const path of ['products', 'products/:id', 'favorites', 'watchlist']) {
      const route = routes.find((r) => r.path === path);
      expect(route?.redirectTo).withContext(path).toBe('');
      expect(route?.pathMatch).withContext(path).toBe('full');
    }
  });

  it('no longer loads a page for the demo app', () => {
    expect(JSON.stringify(routes.flatMap((r) => r.children ?? []).map((r) => r.path))).not.toMatch(/products|favorites|watchlist/);
  });

  it('opens the exam page inside the learn layout', () => {
    const learn = routes.find((r) => r.children?.some((c) => c.path === 'dashboard'));
    const exam = learn?.children?.find((c) => c.path === 'exam');
    expect(exam?.title).toBe('Final exam');
    expect(exam?.loadComponent).toBeDefined();
  });
});
