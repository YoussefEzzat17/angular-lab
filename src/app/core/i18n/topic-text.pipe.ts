import { Pipe, PipeTransform, inject } from '@angular/core';

import type { TopicId } from '../models/learning.models';
import { LanguageService } from './language.service';

/**
 * Topic or section title/description from the data, localized when Arabic is active.
 * `{{ topic.title | topicText: topic.id }}` or `{{ sec.title | topicText: topicId : sec.id }}`.
 * Pass `'description'` as the third arg for a topic description.
 */
@Pipe({ name: 'topicText', pure: false })
export class TopicTextPipe implements PipeTransform {
  private readonly language = inject(LanguageService);

  transform(english: string, topicId: TopicId, sectionIdOrField?: string): string {
    if (sectionIdOrField === 'description') return this.language.topicDescription(topicId, english);
    if (sectionIdOrField) return this.language.sectionTitle(topicId, sectionIdOrField, english);
    return this.language.topicTitle(topicId, english);
  }
}
