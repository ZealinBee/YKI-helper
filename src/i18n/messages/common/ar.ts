import type en from "./en";

const ar: typeof en = {
  categories: {
    kerronta: { name: "السرد", description: "التحدّث عن موضوع بشكل مستقل." },
    mielipide: { name: "الرأي", description: "إبداء الرأي في موضوع وتعليله." },
    tilanne: { name: "الموقف", description: "التفاعل بسرعة مع موقف يومي قصير." },
    puhelu: {
      name: "مكالمة هاتفية",
      description: "إنجاز مهمة أو الإجابة عن أسئلة في مكالمة تدريبية.",
    },
  },
  mistakes: {
    case: {
      name: "حالات الأسماء",
      description: "حالة البارتيتيف والملكية وحالات المكان وحالة المفعول به.",
    },
    verb: {
      name: "صيغ الأفعال",
      description: "الزمن والشخص والصيغة والمبني للمجهول والنفي وصيغ المصدر.",
    },
    word_form: {
      name: "صيغ الكلمات",
      description: "تبادل الصوامت وجذوع الكلمات والجمع ولواحق الملكية.",
    },
    agreement: {
      name: "المطابقة",
      description: "عدم التطابق بين الفاعل والفعل، أو بين الصفة والاسم.",
    },
    word_order: { name: "ترتيب الكلمات", description: "كلمات بترتيب غير طبيعي." },
    word_choice: { name: "اختيار الكلمات", description: "كلمة أو عبارة خاطئة أو غير طبيعية." },
    structure: {
      name: "بنية الجملة",
      description: "كلمات أو أدوات ربط أو جمل فرعية ناقصة أو زائدة.",
    },
    other: { name: "أخرى", description: "أخطاء لا تنتمي إلى المجموعات الأخرى." },
  },
  criteria: {
    fluency: "الطلاقة",
    vocabulary: "المفردات",
    grammar: "القواعد",
    task: "إنجاز المهمة",
  },
  bands: {
    basic: "أساسي",
    intermediate: "متوسط",
    advanced: "متقدم",
  },
  language: {
    label: "اللغة",
    choose: "اختيار لغة الموقع",
  },
  legalEnglishOnly: "هذه الصفحة متاحة باللغة الإنجليزية فقط، والنص الإنجليزي هو النص المعتمد.",
  errors: {
    generic: "حدث خطأ ما. يُرجى المحاولة مرة أخرى.",
  },
};

export default ar;
