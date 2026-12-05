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

  it('opens the exam being taken as a page of its own, with the attempt id in the path', () => {
    const attempt = routes.find((r) => r.path === 'exam/attempt/:id');
    expect(attempt?.title).toBe('Final exam');
    expect(attempt?.loadComponent).toBeDefined();
    expect(attempt?.component).toBeUndefined();
  });

  it('opens the exam result inside the learn layout, with the attempt id in the path', () => {
    const learn = routes.find((r) => r.children?.some((c) => c.path === 'dashboard'));
    const result = learn?.children?.find((c) => c.path === 'exam/result/:id');
    expect(result?.title).toBe('Exam result');
    expect(result?.loadComponent).toBeDefined();
  });

  it('opens a certificate for anyone, in the site layout, without the save prompt', () => {
    const site = routes.find((r) => r.children?.some((c) => c.path === 'privacy'));
    const certificate = site?.children?.find((c) => c.path === 'certificate/:id');
    expect(certificate?.title).toBe('Certificate');
    expect(certificate?.data).toEqual({ savePrompt: false });
    expect(certificate?.canActivate ?? []).toEqual([]);
    expect(certificate?.loadComponent).toBeDefined();
  });
});
