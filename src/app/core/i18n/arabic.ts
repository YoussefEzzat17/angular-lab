import { lessonAr } from '../../learn/player/lesson.ar';
import { ar, arData } from './ar';
import type { ArabicBundle, Dict } from './types';

const FAMILY = 'IBM Plex Sans Arabic';
const ARABIC_RANGE = 'U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC';

/**
 * Everything Arabic, in one chunk loaded only when Arabic is chosen: the core and every area's strings (so later
 * navigation never shows English first), and the self-hosted font. The font covers only the Arabic range: English
 * words inside Arabic text keep the system font the English site uses.
 */
export const arabicBundle: ArabicBundle = { core: ar as Dict, data: arData, areas: { lesson: lessonAr as Dict } };

export function addArabicFont(doc: Document): void {
  if (typeof FontFace === 'undefined' || !doc.fonts || [...doc.fonts].some((face) => face.family === FAMILY)) return;
  for (const weight of ['400', '600']) {
    doc.fonts.add(new FontFace(FAMILY, `url(/fonts/ibm-plex-sans-arabic-${weight}.woff2) format('woff2')`, { weight, display: 'swap', unicodeRange: ARABIC_RANGE }));
  }
}
