import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { accountEn } from '../../account/account.en';
import { translator } from '../../core/i18n/translator';

/** The privacy policy Google's consent screen links to. Its strings live with the account page's. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-privacy',
  standalone: true,
  imports: [RouterLink],
  template: `
    <article class="mx-auto max-w-2xl px-4 py-12 text-stone-300 sm:px-6 sm:py-16">
      <h1 class="text-3xl font-bold text-stone-100">{{ tr('privacy.title') }}</h1>
      <p class="mt-2 text-sm text-stone-500">{{ tr('privacy.updated') }}</p>
      <p class="mt-6 leading-relaxed">{{ tr('privacy.intro') }}</p>

      <h2 class="mt-10 text-xl font-semibold text-stone-100">{{ tr('privacy.collectTitle') }}</h2>
      <ul class="mt-3 list-disc space-y-2 ps-5 leading-relaxed">
        <li>{{ tr('privacy.collectAccount') }}</li>
        <li>{{ tr('privacy.collectGoogle') }}</li>
        <li>{{ tr('privacy.collectProgress') }}</li>
        <li>{{ tr('privacy.collectGuest') }}</li>
      </ul>

      <h2 class="mt-10 text-xl font-semibold text-stone-100">{{ tr('privacy.useTitle') }}</h2>
      <p class="mt-3 leading-relaxed">{{ tr('privacy.useBody') }}</p>

      <h2 class="mt-10 text-xl font-semibold text-stone-100">{{ tr('privacy.storeTitle') }}</h2>
      <p class="mt-3 leading-relaxed">{{ tr('privacy.storeBody') }}</p>

      <h2 class="mt-10 text-xl font-semibold text-stone-100">{{ tr('privacy.analyticsTitle') }}</h2>
      <p class="mt-3 leading-relaxed">{{ tr('privacy.analyticsBody') }}</p>

      <h2 class="mt-10 text-xl font-semibold text-stone-100">{{ tr('privacy.googleTitle') }}</h2>
      <p class="mt-3 leading-relaxed">{{ tr('privacy.googleBody') }}</p>

      <h2 class="mt-10 text-xl font-semibold text-stone-100">{{ tr('privacy.deleteTitle') }}</h2>
      <p class="mt-3 leading-relaxed">
        {{ tr('privacy.deleteBefore') }}
        <a routerLink="/feedback" class="font-semibold text-gold-300 underline-offset-4 hover:underline">{{ tr('privacy.deleteLink') }}</a>
        {{ tr('privacy.deleteAfter') }}
      </p>
    </article>
  `,
})
export class PrivacyComponent {
  protected readonly tr = translator('account', accountEn);
}
