import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { translator } from '../../core/i18n/translator';
import { homeEn } from '../home/home.en';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-not-found',
  standalone: true,
  template: `
    <section class="mx-auto max-w-xl px-4 py-24 text-center">
      <p class="text-sm font-bold text-gold-400">404</p>
      <h1 class="mt-2 text-4xl font-bold">{{ tr('notFound.title') }}</h1>
      <p class="mt-4 text-stone-400">{{ tr('notFound.body') }}</p>
      <button type="button" (click)="takeMeHome()" class="mt-8 min-h-11 rounded-xl bg-gold-solid px-5 py-3 font-semibold text-white transition hover:bg-gold-solid-hover">{{ tr('notFound.home') }}</button>
    </section>
  `,
})
export class NotFoundComponent {
  protected readonly tr = translator('home', homeEn);
  private router = inject(Router);
  takeMeHome(): void { this.router.navigate(['/']); }
}
