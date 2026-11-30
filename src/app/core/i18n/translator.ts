import { inject } from '@angular/core';

import { LanguageService } from './language.service';
import type { Area, Dict, KeyOf, TranslationParams } from './types';

/** For a lazy area: `protected readonly tr = translator('lesson', lessonEn)`, then `{{ tr('overview.start') }}` with typed keys. */
export function translator<T extends Dict>(area: Area, english: T): (key: KeyOf<T>, params?: TranslationParams) => string {
  const language = inject(LanguageService);
  return (key, params) => language.translate(area, english, key, params);
}
