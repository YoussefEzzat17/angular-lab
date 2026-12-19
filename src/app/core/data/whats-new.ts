/**
 * What changed on the site, newest first, in both languages. Dates are the day the change reached the live site
 * (its merge into main). Add an entry here when a change is something a learner would notice.
 */
export interface WhatsNewEntry {
  date: string;
  en: { title: string; body: string };
  ar: { title: string; body: string };
}

export const WHATS_NEW: readonly WhatsNewEntry[] = [
  {
    date: '2026-12-19',
    en: {
      title: 'The Capstone, and a smarter editor',
      body: 'Build My Library, one app in six steps that joins what the lessons taught. The editor now completes Angular names, shows what they are on hover and underlines mistakes. When the preview shows an error, a card says what it means and where to look. Three new lessons arrived too: State Management, Migrating to Modern Angular, and Reading Error Messages.',
    },
    ar: {
      title: 'المشروع الختامي ومحرر أذكى',
      body: 'ابنِ مكتبتي: تطبيقًا واحدًا في ست خطوات يجمع ما علّمته الدروس. وصار المحرر يكمل أسماء Angular ويشرحها عند الوقوف عليها ويضع خطًا تحت الأخطاء. وحين تعرض المعاينة خطأً تقول بطاقة ماذا يعني وأين تبحث. ووصلت أيضًا ثلاثة دروس جديدة: إدارة الحالة، والترقية إلى Angular الحديث، وقراءة رسائل الأخطاء.',
    },
  },
  {
    date: '2026-12-06',
    en: {
      title: 'Final exam and certificate',
      body: 'A timed exam of 50 multiple-choice questions on Angular 22. Pass it to get a certificate with a QR code that anyone can check, as a PDF or straight on LinkedIn.',
    },
    ar: {
      title: 'الامتحان النهائي والشهادة',
      body: 'امتحان بوقت محدد فيه 50 سؤال اختيار من متعدد عن Angular 22. انجح فيه لتحصل على شهادة برمز QR يستطيع أي أحد التحقق منه، كملف PDF أو على LinkedIn مباشرة.',
    },
  },
  {
    date: '2026-12-04',
    en: {
      title: 'A faster site',
      body: 'The whole app now runs zoneless, like the lessons teach, so pages react with less work in the browser.',
    },
    ar: {
      title: 'موقع أسرع',
      body: 'التطبيق كله يعمل الآن بلا zone.js، كما تشرح الدروس، فتستجيب الصفحات بمجهود أقل في المتصفح.',
    },
  },
  {
    date: '2026-11-30',
    en: {
      title: 'Angular Lab in Arabic',
      body: 'Every lesson, quiz and Build it task is now in Arabic too, with code kept left to right. Switch the language from the top bar.',
    },
    ar: {
      title: 'Angular Lab بالعربية',
      body: 'كل درس واختبار ومهمة «ابنِها بنفسك» متاحة الآن بالعربية، والكود يبقى من اليسار إلى اليمين. غيّر اللغة من الشريط العلوي.',
    },
  },
  {
    date: '2026-11-30',
    en: {
      title: 'Sign in with Google',
      body: 'Create an account in one click and keep your progress on every device.',
    },
    ar: {
      title: 'الدخول بحساب Google',
      body: 'أنشئ حسابًا بضغطة واحدة واحتفظ بتقدّمك على كل أجهزتك.',
    },
  },
  {
    date: '2026-11-28',
    en: {
      title: 'Build it: write real Angular in the browser',
      body: 'Each lesson ends with a task in a code editor with a live preview. The tasks add up to one project, saved to your account and ready to download as a zip.',
    },
    ar: {
      title: 'ابنِها بنفسك: اكتب Angular حقيقيًا في المتصفح',
      body: 'كل درس ينتهي بمهمة في محرر كود مع معاينة مباشرة. المهام تتجمّع في مشروع واحد يُحفظ في حسابك ويمكن تنزيله كملف zip.',
    },
  },
  {
    date: '2026-11-26',
    en: {
      title: 'Accounts and progress sync',
      body: 'Sign in to keep your lessons, quizzes, streak and bookmarks on any browser. Guests keep everything on their own device.',
    },
    ar: {
      title: 'الحسابات ومزامنة التقدّم',
      body: 'سجّل الدخول لتحتفظ بدروسك واختباراتك وأيامك المتتالية ومحفوظاتك على أي متصفح. الزائر يحتفظ بكل شيء على جهازه.',
    },
  },
  {
    date: '2026-10-31',
    en: {
      title: 'Five new lessons',
      body: 'Getting Started, Components, Lifecycle, Template Tools and Signal Forms, each with a quiz and illustrations.',
    },
    ar: {
      title: 'خمسة دروس جديدة',
      body: 'البداية، وأساسيات الـ Component، ودورة حياة الـ Component، وأدوات القالب، ونماذج الـ Signals، ولكل منها اختبار ورسوم توضيحية.',
    },
  },
];
