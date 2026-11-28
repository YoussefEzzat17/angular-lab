/** English for the lesson layout and the sidebar around it. Loaded with the layout, not in the main bundle. */
export const learnEn = {
  layout: {
    skipToContent: 'Skip to content',
    railAria: 'Collapsed sidebar',
    expand: 'Expand sidebar',
    groupAria: { other: '{{group}}: {{done}} of {{count}} topics completed. Opens the sidebar.' },
    groupTip: { other: '{{done}} of {{count}} topics done · {{sectionsDone}}/{{sections}} sections' },
  },
  sidebar: {
    topics: 'Topics',
    collapse: 'Collapse sidebar',
    sheetAria: 'Course navigation',
    sheetTitle: 'Course Topics',
    closeSheet: 'Close topics',
  },
  user: {
    learner: 'Learner',
    levelTitle: 'Level {{number}} · {{title}}',
    streak: { other: '{{count}}-day streak' },
    xpLine: '{{xp}} XP · {{left}} to go',
    xpTop: '{{xp}} XP · top level',
    ariaLevel: 'level {{number}}, {{title}}',
    ariaXp: '{{xp}} XP',
    ariaToNext: '{{left}} XP to level {{number}}',
    ariaTop: 'top level reached',
    separator: ', ',
    ariaOpen: '{{parts}}. Open your journey',
  },
};
