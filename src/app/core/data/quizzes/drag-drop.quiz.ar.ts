import type { ArabicQuizBank } from './arabic-quizzes';

export const DRAG_DROP_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "أين يعيش سحب وإفلات CDK؟",
      choices: [
        { id: "a", text: "@angular/forms" },
        { id: "b", text: "@angular/cdk/drag-drop" },
        { id: "c", text: "@angular/router" },
        { id: "d", text: "@angular/animations" },
      ],
      explanation: "جزء من Component Dev Kit الموجود أصلًا في هذا المشروع.",
    },
    {
      prompt: "ماذا يعلّم cdkDrag؟",
      choices: [
        { id: "a", text: "حاوية تقبل عناصر" },
        { id: "b", text: "عنصر يمكن التقاطه" },
        { id: "c", text: "مسار" },
        { id: "d", text: "حقل نموذج" },
      ],
      explanation: "cdkDropList هي الحاوية؛ cdkDrag هو العنصر.",
    },
    {
      prompt: "من يحدّث مصفوفتك بعد الإفلات؟",
      choices: [
        { id: "a", text: "الـ CDK تلقائيًا" },
        { id: "b", text: "اكتشاف تغيير Angular" },
        { id: "c", text: "معالج الإفلات لديك" },
        { id: "d", text: "المتصفح" },
      ],
      explanation: "الـ CDK يبلّغ أين هبط العنصر وأنت تغيّر بياناتك.",
    },
    {
      prompt: "أي حدث يبلّغ عن إفلات؟",
      choices: [
        { id: "a", text: "click" },
        { id: "b", text: "cdkDropListDropped" },
        { id: "c", text: "dragover فقط" },
        { id: "d", text: "ngModelChange" },
      ],
      explanation: "عالِج (cdkDropListDropped) واقرأ previousIndex وcurrentIndex.",
    },
    {
      prompt: "أي دالة تعيد ترتيب مصفوفة؟",
      choices: [
        { id: "a", text: "sortArray" },
        { id: "b", text: "swapItems" },
        { id: "c", text: "moveItemInArray" },
        { id: "d", text: "reorderList" },
      ],
      explanation: "moveItemInArray(array, previousIndex, currentIndex).",
    },
    {
      prompt: "ماذا يفعل cdkDragHandle؟",
      choices: [
        { id: "a", text: "يكبّر العنصر" },
        { id: "b", text: "يقيّد السحب بمقبض صغير" },
        { id: "c", text: "يعطّل السحب" },
        { id: "d", text: "يضيف حركة" },
      ],
      explanation: "المقبض وحده يبدأ السحب، فيبقى باقي العنصر قابلًا للنقر.",
    },
    {
      prompt: "ماذا يحدث إن نسيت تحديث المصفوفة في معالج الإفلات؟",
      choices: [
        { id: "a", text: "لا يظهر شيء أبدًا" },
        { id: "b", text: "قد تبدو الصفحة صحيحة أولًا ثم يعود الترتيب القديم" },
        { id: "c", text: "يُرمى خطأ" },
        { id: "d", text: "الـ CDK يحدّثها" },
      ],
      explanation: "بياناتك مصدر الحقيقة ولم تتغيّر.",
    },
    {
      prompt: "أي دالة تنقل عنصرًا بين مصفوفتين؟",
      choices: [
        { id: "a", text: "moveItemInArray" },
        { id: "b", text: "mergeArrays" },
        { id: "c", text: "transferArrayItem" },
        { id: "d", text: "swapArrays" },
      ],
      explanation: "transferArrayItem(previousData, currentData, previousIndex, currentIndex).",
    },
    {
      prompt: "ماذا يفعل cdkDropListGroup؟",
      choices: [
        { id: "a", text: "يرتّب القوائم" },
        { id: "b", text: "يخفي القوائم" },
        { id: "c", text: "يربط القوائم داخله لتنتقل العناصر بينها" },
        { id: "d", text: "يحفظ القوائم" },
      ],
      explanation: "بدونه يجب ربط القوائم بنفسك بـ cdkDropListConnectedTo.",
    },
    {
      prompt: "السحب والإفلات كافٍ كطريقة وحيدة لإعادة ترتيب قائمة.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "مستخدمو لوحة المفاتيح وقارئ الشاشة لا يستطيعون السحب. قدّم طريقة أخرى.",
    },
    {
      prompt: "ما بديل جيد للسحب؟",
      choices: [
        { id: "a", text: "معاينة أكبر" },
        { id: "b", text: "أزرار أعلى وأسفل تقوم بنفس التغيير" },
        { id: "c", text: "حوار تأكيد" },
        { id: "d", text: "لا حاجة لشيء" },
      ],
      explanation: "الأزرار تُوصل بلوحة المفاتيح وتعمل مع البرمجيات المساعدة.",
    },
    {
      prompt: "ماذا يجب أن تفعل بعد نقل بأزرار؟",
      choices: [
        { id: "a", text: "أعد تحميل الصفحة" },
        { id: "b", text: "امسح القائمة" },
        { id: "c", text: "أعلن النتيجة، مثلًا بـ LiveAnnouncer" },
        { id: "d", text: "عطّل الأزرار إلى الأبد" },
      ],
      explanation: "مستخدمو قارئ الشاشة يحتاجون سماع ما تغيّر.",
    }
  ],
};
