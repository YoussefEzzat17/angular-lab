import { Pipe, PipeTransform, inject } from '@angular/core';

import type { TranslationKey } from './en';
import { LanguageService, type TranslationParams } from './language.service';

/** `{{ 'nav.home' | t }}`. Impure so it follows a language switch; a lookup is cheap. */
@Pipe({ name: 't', pure: false })
export class TranslatePipe implements PipeTransform {
  private readonly language = inject(LanguageService);

  transform(key: TranslationKey, params?: TranslationParams): string {
    return this.language.t(key, params);
  }
}
