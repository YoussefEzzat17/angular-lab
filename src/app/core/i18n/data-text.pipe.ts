import { Pipe, PipeTransform, inject } from '@angular/core';

import { LanguageService } from './language.service';
import type { ArabicData } from './types';

/** `{{ group.title | data: 'groups' : group.id }}`: the English from the data, or its Arabic by id. */
@Pipe({ name: 'data', pure: false })
export class DataTextPipe implements PipeTransform {
  private readonly language = inject(LanguageService);

  transform<K extends Exclude<keyof ArabicData, 'topics'>>(english: string, kind: K, id: keyof ArabicData[K]): string {
    return this.language.data(kind, id, english);
  }
}
