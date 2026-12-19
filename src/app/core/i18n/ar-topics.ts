import type { TopicId } from '../models/learning.models';
import type { ArabicTopic } from './types';

/** Arabic for topic titles, descriptions and section titles. English stays in `core/data/topics.ts`. */
export const arTopics: Record<TopicId, ArabicTopic> = {
  'getting-started': {
    title: "البداية",
    description: "ثبّت الـ CLI، أنشئ مشروعًا، شغّله، واقرأ ما يولّده Angular لك.",
    sections: {
      'what-is': "ما هو Angular؟",
      'cli': "الـ Angular CLI",
      'project-tour': "جولة في المشروع",
      'first-change': "أول تغيير لك",
    },
  },
  'components': {
    title: "أساسيات الـ Component",
    description: "لبنة كل تطبيق Angular: class وقالب وأنماط، يربطها selector.",
    sections: {
      'anatomy': "تشريح الـ component",
      'selector': "الـ Selectors",
      'styling': "الأنماط والـ encapsulation",
      'try-it': "ابنِ بطاقة",
    },
  },
  'binding': {
    title: "الـ Data Binding",
    description: "الـ interpolation وproperty binding وevent binding والـ two-way binding جنبًا إلى جنب.",
    sections: {
      'overview': "الصورة الكبيرة",
      'interpolation': "الـ Interpolation",
      'property-binding': "الـ Property Binding",
      'event-binding': "الـ Event Binding",
      'two-way': "الـ Two-Way Binding",
      'practice': "تمرين",
    },
  },
  'pipes': {
    title: "الـ Pipes",
    description: "نسّق التواريخ والأسعار والنص مباشرة في القالب بـ | pipeName.",
    sections: {
      'builtin': "الـ Pipes المدمجة",
      'chain': "تسلسل الـ Pipes",
      'custom': "Pipes مخصّصة",
      'pure-impure': "Pure مقابل Impure",
      'try-it': "جرّب بنفسك",
    },
  },
  'directives': {
    title: "الـ Directives",
    description: "أضف سلوكًا لـ HTML العادي بـ structural وattribute directives.",
    sections: {
      'structural': "الـ Structural Directives",
      'track': "track — صفوف صادقة",
      'attribute': "الـ Attribute Directives",
      'built-in': "الـ Directives المدمجة",
      'try-it': "جرّب بنفسك",
    },
  },
  'template-tools': {
    title: "أدوات القالب",
    description: "ng-container وng-template و@let وngTemplateOutlet: أدوات صغيرة لقوالب مرتبة وقابلة لإعادة الاستخدام.",
    sections: {
      'container': "ng-container",
      'template': "ng-template",
      'let': "متغيرات @let",
      'outlet': "ngTemplateOutlet",
      'try-it': "جرّب بنفسك",
    },
  },
  'communication': {
    title: "تواصل الـ Components",
    description: "input() وoutput() وmodel() — كيف يتحدث الأب والابن.",
    sections: {
      'input': "input() — من الأب إلى الابن",
      'output': "output() — من الابن إلى الأب",
      'model': "model() — اتجاهان",
      'when-service': "أي أداة؟",
      'try-it': "جرّب بنفسك",
    },
  },
  'content-projection': {
    title: "الـ Content Projection والاستعلامات",
    description: "فتحات ng-content للأغلفة القابلة لإعادة الاستخدام، وviewChild / contentChild للوصول لما بداخلها.",
    sections: {
      'ng-content': "ng-content",
      'slots': "عدة فتحات",
      'queries': "viewChild وcontentChild",
      'try-it': "جرّب بنفسك",
    },
  },
  'lifecycle': {
    title: "دورة حياة الـ Component",
    description: "متى يُنشأ الـ component ويظهر ويتحدّث ويُدمَّر، وأين تضع الكود لكل لحظة.",
    sections: {
      'overview': "حياة الـ component",
      'init-destroy': "ابدأ ونظّف",
      'render': "بعد رسم الصفحة",
      'changes': "التفاعل مع التغييرات",
      'try-it': "شاهده مباشرة",
    },
  },
  'forms': {
    title: "نماذج Angular",
    description: "نماذج template-driven وreactive، مع التحقق، جنبًا إلى جنب.",
    sections: {
      'template-driven': "نماذج Template-Driven",
      'reactive': "نماذج Reactive",
      'validation': "التحقق",
      'comparison': "مقارنة جنبًا إلى جنب",
      'try-it': "جرّب بنفسك",
    },
  },
  'routing': {
    title: "الـ Routing",
    description: "الـ routes وrouter-outlet وrouterLink وقراءة معاملات المسار.",
    sections: {
      'basics': "الـ Routes وRouter Outlet",
      'matching': "كيف يُطابق الـ URL",
      'navigation': "التنقل",
      'params': "معاملات المسار",
      'nested': "مسارات متداخلة وresolvers",
      'guards-preview': "لمحة عن الـ Guards",
    },
  },
  'guards': {
    title: "حراس المسارات",
    description: "canActivate — قرّر هل يفتح المستخدم صفحة، وإلى أين يُوجَّه إن لم يُسمح.",
    sections: {
      'why': "لماذا الـ guards",
      'can-activate': "canActivate",
      'simulator': "محاكي الـ guard",
      'try-it': "جرّب فعليًا",
      'five-kinds': "أنواع الـ Guards الخمسة",
    },
  },
  'signals': {
    title: "الـ Signals",
    description: "signal() وcomputed() وeffect() — حالة Angular التفاعلية الحديثة.",
    sections: {
      'basics': "أساسيات signal()",
      'computed': "computed()",
      'effects': "effect()",
      'linked': "linkedSignal()",
      'component-signals': "input() وoutput()",
      'interop': "التوافق مع toSignal()",
      'try-it': "جرّب بنفسك",
    },
  },
  'signal-forms': {
    title: "نماذج الـ Signals",
    description: "نماذج مبنية على الـ signals: نموذج واحد، حقول مكتوبة الأنواع، وقواعد في مكان واحد. مستقرة منذ Angular 22.",
    sections: {
      'why': "لماذا Signal Forms؟",
      'model': "النموذج والحقول",
      'validation': "قواعد التحقق",
      'submit': "الأخطاء والإرسال",
      'try-it': "نموذج تسجيل",
    },
  },
  'rxjs': {
    title: "RxJS",
    description: "الـ Observables وoperators مثل switchMap وdebounceTime، وpipe الـ async.",
    sections: {
      'observables': "الـ Observables",
      'operators': "الـ Operators",
      'async-pipe': "الـ async Pipe",
      'subjects': "الـ Subjects",
      'memory-leaks': "تسريبات الذاكرة",
      'try-it': "جرّب بنفسك",
    },
  },
  'di': {
    title: "حقن التبعيات",
    description: "inject() والـ providers والنطاق — من ينشئ الخدمة ومن يشاركها.",
    sections: {
      'basics': "أساسيات inject()",
      'service': "كتابة service",
      'scope': "نطاق الـ Provider",
      'providers': "Providers مخصّصة",
      'lazy': "حمّل service لاحقًا",
    },
  },
  'http': {
    title: "Fetch وHTTP",
    description: "HttpClient والخدمات، وجلب بيانات حقيقية من API عام.",
    sections: {
      'httpclient': "HttpClient",
      'request-anatomy': "الطلبات ورموز الحالة",
      'service-pattern': "نمط الـ Service",
      'cold': "Observables باردة",
      'states': "حالات التحميل والخطأ",
      'try-it': "جرّب بنفسك",
    },
  },
  'resource': {
    title: "Resource API",
    description: "resource() وrxResource() وhttpResource(): بيانات غير متزامنة بحالات تحميل وخطأ مدمجة.",
    sections: {
      'basics': "أساسيات resource()",
      'states': "الحالات",
      'http-rx': "httpResource وrxResource",
      'try-it': "جرّب بنفسك",
    },
  },
  'interceptor': {
    title: "HttpInterceptor",
    description: "نقطة تفتيش واحدة يمرّ بها كل طلب صادر وكل استجابة واردة.",
    sections: {
      'basics': "ما هو الـ Interceptor؟",
      'auth-header': "إضافة ترويسات المصادقة",
      'error-handling': "معالجة الأخطاء",
      'chaining': "تسلسل الـ Interceptors",
      'try-it': "جرّب بنفسك",
    },
  },
  'facade': {
    title: "نمط الـ Facade",
    description: "باب أمامي بسيط فوق عدة خدمات — كيف تُبقي الـ components صغيرة والمنطق في مكان واحد.",
    sections: {
      'problem': "المشكلة",
      'services-overview': "الخدمات الأساسية",
      'building': "بناء الـ Facade",
      'wiring': "ربطه بالـ Component",
      'try-it': "جرّب بنفسك",
      'patterns': "أنماط ومزالق",
      'knowledge-check': "تحقق من فهمك",
    },
  },
  'change-detection': {
    title: "اكتشاف التغيير",
    description: "Eager مقابل OnPush — متى يعيد Angular فحص component، وكيف تجعله يعمل أقل.",
    sections: {
      'default': "كيف يقرّر Angular",
      'onpush': "استراتيجية OnPush",
      'signals-cd': "الـ Signals واكتشاف التغيير",
      'zoneless': "ما الذي يوقظ Angular",
    },
  },
  'lazy-loading': {
    title: "التحميل الكسول",
    description: "loadComponent وحِزم أولية أصغر لتحميل أول أسرع.",
    sections: {
      'basics': "loadComponent",
      'bundles': "تحليل الحِزم",
      'preloading': "استراتيجيات التحميل المسبق",
      'devtools': "القياس بـ DevTools",
    },
  },
  'defer': {
    title: "كتل @defer",
    description: "حمّل أجزاء من القالب لاحقًا: placeholders ومحفّزات وتحميل مسبق.",
    sections: {
      'basics': "أساسيات @defer",
      'triggers': "المحفّزات",
      'prefetch': "التحميل المسبق والمزالق",
      'try-it': "جرّب بنفسك",
    },
  },
  'images': {
    title: "صور محسّنة",
    description: "NgOptimizedImage: صفحات أوضح، تحميل أسرع، بلا قفزات في التخطيط.",
    sections: {
      'why': "لماذا الصور ثقيلة",
      'ngsrc': "ngSrc والحجم",
      'priority': "priority وfill وsizes",
      'try-it': "انظر ماذا يضيف Angular",
    },
  },
  'testing': {
    title: "الاختبار",
    description: "اكتب اختبارات صغيرة تفحص component أو service، وتعلّم قراءة اختبار فاشل.",
    sections: {
      'why': "لماذا نختبر؟",
      'anatomy': "تشريح الاختبار",
      'component': "اختبار component",
      'runner': "اكسره واقرأ الفشل",
    },
  },
  'accessibility': {
    title: "إمكانية الوصول",
    description: "ابنِ صفحات يستخدمها الجميع: عناصر حقيقية، لوحة المفاتيح، قارئات الشاشة، وAngular Aria.",
    sections: {
      'why': "لماذا إمكانية الوصول؟",
      'semantic': "استخدم العنصر المناسب",
      'keyboard': "لوحة المفاتيح والتركيز",
      'aria': "الإعلان وAngular Aria",
    },
  },
  'security': {
    title: "أساسيات الأمان",
    description: "كيف يمنع Angular السكربتات المحقونة، وما لا يحميه، ولماذا تجاوزه خطر.",
    sections: {
      'why': "ماذا ندافع عنه؟",
      'escaping': "Angular يهرب النص نيابة عنك",
      'bypass': "فخّ التجاوز",
      'practices': "ما لا يستطيعه Angular",
    },
  },
  'error-handling': {
    title: "معالجة الأخطاء",
    description: "التقط الأخطاء حيث تحدث، وعالج الباقي في مكان واحد، وأخبر المستخدم بوضوح.",
    sections: {
      'why': "الأخطاء ستحدث",
      'local': "التقطها عن قرب",
      'global': "مكان واحد للباقي",
      'ui': "أخبر المستخدم",
    },
  },
  'animations': {
    title: "الحركات",
    description: "animate.enter وanimate.leave: دخول وخروج سلس بـ CSS عادي، مع احترام تقليل الحركة.",
    sections: {
      'why': "لماذا نحرّك؟",
      'enter-leave': "الدخول والخروج",
      'css': "الـ CSS خلفها",
      'motion': "تقليل الحركة",
    },
  },
  'dynamic-components': {
    title: "Components ديناميكية",
    description: "اختر أي component يُعرض وقت التشغيل، بـ ngComponentOutlet أو بالكود.",
    sections: {
      'why': "لماذا ديناميكي؟",
      'outlet': "ngComponentOutlet",
      'create': "أنشئه بالكود",
      'when': "أي أداة؟",
    },
  },
  'drag-drop': {
    title: "السحب والإفلات",
    description: "أعد ترتيب القوائم وانقل العناصر بينها بالـ CDK، وأبقِها قابلة للاستخدام بلا فأرة.",
    sections: {
      'why': "لماذا الـ CDK؟",
      'list': "أعد ترتيب قائمة",
      'lists': "بين القوائم",
      'a11y': "بلا فأرة",
    },
  },
  'i18n': {
    title: "التدويل",
    description: "اعرض التواريخ والأرقام والنص كما يتوقع كل قارئ، وادعم اللغات من اليمين لليسار.",
    sections: {
      'why': "ما هي الـ locale؟",
      'formats': "التواريخ والمال والأرقام",
      'plurals': "الجموع",
      'translate': "ترجمة النص",
      'direction': "من اليمين لليسار",
    },
  },
  'ssr': {
    title: "SSR والـ Hydration",
    description: "أرسل HTML جاهزًا أولًا ثم اجعله تفاعليًا: عرض الخادم والـ prerender والـ hydration.",
    sections: {
      'why': "لماذا نعرض على خادم؟",
      'modes': "ثلاث طرق للعرض",
      'browser-only': "كود للمتصفح فقط",
      'routes': "أوضاع لكل مسار",
    },
  },
  'devtools': {
    title: "DevTools ودليل الأسلوب",
    description: "افحص تطبيقًا يعمل، واكتب الكود كما يوصي دليل أسلوب Angular.",
    sections: {
      'why': "أدوات المهنة",
      'devtools': "Angular DevTools",
      'style': "راجع component",
      'naming': "التسمية والبنية",
    },
  },
  'state-management': {
    title: "إدارة الحالة",
    description: "أين تعيش الحالة، وكيف تبني store صغيرًا بالـ signals، وكيف يفعل NgRx SignalStore الشيء نفسه بكود أقل.",
    sections: {
      'why': "أين تعيش الحالة؟",
      'service': "store تبنيه بيدك",
      'signalstore': "SignalStore قطعة قطعة",
      'async': "تحميل البيانات والقوائم",
      'choose': "الاختيار والاختبار والمزالق",
    },
  },
  'reading-errors': {
    title: "قراءة رسائل الأخطاء",
    description: "اقرأ الخطأ جزءًا جزءًا، وميّز أخطاء البناء من أخطاء التشغيل وHTTP، وجد السطر والإصلاح بنفسك.",
    sections: {
      'anatomy': "أجزاء الخطأ",
      'compile': "أخطاء البناء",
      'runtime': "الأخطاء في الـ console",
      'http': "أخطاء HTTP",
      'method': "روتين لأي خطأ",
    },
  },
  'migration': {
    title: "الترقية إلى Angular الحديث",
    description: "اقرأ كود Angular الأقدم، وحدّثه إصدارًا بعد إصدار، وانقله إلى standalone والـ signals وzoneless بالأدوات الرسمية.",
    sections: {
      'why': "لماذا ستقابل كودًا قديمًا",
      'update': "ng update، إصدارًا بعد إصدار",
      'patterns': "من القديم إلى الحديث",
      'zoneless': "بلا zone.js",
      'plan': "خطة ترقية آمنة",
    },
  },
  'deploy': {
    title: "البناء والنشر",
    description: "حوّل تطبيقك إلى ملفات، وضعها على مستضيف، وأبقِ المسارات والإعدادات تعمل هناك.",
    sections: {
      'why': "من جهازك إلى الإنترنت",
      'output': "ماذا ينتج ng build",
      'host': "الاستضافة والتحديث",
      'config': "الإعدادات والأسرار",
    },
  },
};
