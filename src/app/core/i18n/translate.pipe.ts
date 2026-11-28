import { Pipe, PipeTransform, inject } from '@angular/core';

import type { CoreKey } from './en';
import { LanguageService } from './language.service';
import type { TranslationParams } from './types';

/** `{{ 'nav.journey' | t }}` for core strings. Impure so it follows a language switch; a lookup is cheap. */
@Pipe({ name: 't', pure: false })
export class TranslatePipe implements PipeTransform {
  private readonly language = inject(LanguageService);

  transform(key: CoreKey, params?: TranslationParams): string {
    return this.language.t(key, params);
  }
}
