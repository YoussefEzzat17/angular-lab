import { accountAr } from '../../account/account.ar';
import { adminAr } from '../../pages/admin/admin.ar';
import { learnAr } from '../../learn/learn.ar';
import { lessonAr } from '../../learn/player/lesson.ar';
import { quizAr } from '../../learn/quiz/quiz.ar';
import { onboardingAr } from '../onboarding/onboarding.ar';
import { feedbackAr } from '../../pages/feedback/feedback.ar';
import { homeAr } from '../../pages/home/home.ar';
import { progressAr } from '../../pages/progress.ar';
import { examAr } from '../../exam/exam.ar';
import { errorsAr } from '../../errors/errors.ar';
import { workspaceAr } from '../../workspace/workspace.ar';
import { ar, arData } from './ar';
import type { ArabicBundle, Dict } from './types';

const FAMILY = 'Alexandria';
const ARABIC_RANGE = 'U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC';

/**
 * Everything Arabic, in one chunk loaded only when Arabic is chosen: the core and every area's strings (so later
 * navigation never shows English first), and the self-hosted font. The font covers only the Arabic range: English
 * words inside Arabic text keep the system font the English site uses.
 */
export const arabicBundle: ArabicBundle = {
  core: ar as Dict,
  data: arData,
  areas: {
    lesson: lessonAr as Dict,
    learn: learnAr as Dict,
    home: homeAr as Dict,
    progress: progressAr as Dict,
    account: accountAr as Dict,
    feedback: feedbackAr as Dict,
    onboarding: onboardingAr as Dict,
    quiz: quizAr as Dict,
    workspace: workspaceAr as Dict,
    admin: adminAr as Dict,
    exam: examAr as Dict,
    errors: errorsAr as Dict,
  },
};

export function addArabicFont(doc: Document): void {
  if (typeof FontFace === 'undefined' || !doc.fonts || [...doc.fonts].some((face) => face.family === FAMILY)) return;
  // One variable font file covers every weight the interface uses (400 and 600).
  doc.fonts.add(new FontFace(FAMILY, "url(/fonts/alexandria-arabic.woff2) format('woff2')", { weight: '100 900', display: 'swap', unicodeRange: ARABIC_RANGE }));
}
