import type en from "./en";

const ar: typeof en = {
  view: {
    estimatedLevel: "المستوى التقديري",
    meetsIntermediate: "يبلغ المستوى المتوسط",
    belowIntermediate: "أقل من المستوى المتوسط",
    yourRecording: "تسجيلك",
    wentWell: "ما الذي كان جيدًا",
    improveNext: "ما الذي يمكن تحسينه بعد ذلك",
    polishedHeading: "إجابتك بعد التحسين",
    polishedIntro:
      "المحتوى والأسلوب نفسهما، مع رفع مستوى اللغة إلى المستوى 4 في YKI. الكلمات التي تغيّرت تحتها خط.",
    noPolished: "لم يتم إنشاء نسخة محسّنة لهذه الإجابة. نص إجابتك موجود أدناه.",
    whatYouSaid: "ما قلته",
    polished: "بعد التحسين",
    corrections: "التصحيحات",
    becomes: "تصبح",
    modelAnswer: "إجابة نموذجية",
    modelAnswerIntro: "مثال جديد لإجابة في المستوى المتوسط.",
    levelScale: "المستوى {level} على مقياس من 1 إلى 6",
  },
  lock: {
    polishedTitle: "شاهد إجابتك بعد التحسين",
    polishedBody: "يعيد Pro كتابة إجابتك أنت في المستوى 4 من YKI ويضع خطًا تحت كل تغيير.",
    moreCorrections: {
      zero: "{n} تصحيحات إضافية",
      one: "تصحيح إضافي واحد",
      two: "تصحيحان إضافيان",
      few: "{n} تصحيحات إضافية",
      many: "{n} تصحيحًا إضافيًا",
      other: "{n} تصحيح إضافي",
    },
    correctionsBody: "يعرض Pro كل التصحيحات، مع ما يمكن قوله بدلًا من ذلك وسبب التصحيح.",
    getPro: "احصل على Pro",
    fromPrice: "ابتداءً من {price} € شهريًا.",
  },
  statsToggle: {
    exclude: "عدم احتسابها في الإحصاءات",
    include: "احتسابها في الإحصاءات",
    excludedNote: "هذه الإجابة غير محتسبة في إحصاءاتك.",
    excludedBadge: "خارج الإحصاءات",
    error: "تعذّر حفظ التغيير. تحقّق من الاتصال وحاول مرة أخرى.",
  },
  history: {
    eyebrow: "السجل",
    title: "جلسات التدريب",
    intro: "استمع إلى تسجيلاتك مرة أخرى وراجع كل التصحيحات.",
    introSignedIn:
      "استمع إلى تسجيلاتك مرة أخرى وراجع كل التصحيحات. تُحفظ الملاحظات في حسابك وتظهر على أي جهاز. تبقى التسجيلات على الجهاز الذي سُجّلت عليه.",
    introSignedOut:
      "استمع إلى تسجيلاتك مرة أخرى وراجع كل التصحيحات. تُحفظ الجلسات في هذا المتصفح فقط. سجّل الدخول لحفظها في حسابك ورؤيتها على أي جهاز.",
    seeStats: "عرض الإحصاءات",
    loadError: "تعذّر تحميل الجلسات المحفوظة.",
    openError: "تعذّر تحميل هذه الجلسة. تحقّق من الاتصال وحاول مرة أخرى.",
    deleteError: "تعذّر حذف هذه الجلسة. تحقّق من الاتصال وحاول مرة أخرى.",
    confirmDelete: "هل تريد حذف جلسة التدريب هذه نهائيًا؟",
    emptyTitle: "لا توجد جلسات بعد",
    emptyBody: "أكمل مهمة تحدّث، وسيظهر هنا تسجيلك ومستواك والتصحيحات.",
    startPracticing: "ابدأ التدريب",
    stats: {
      sessions: "الجلسات",
      averageLevel: "متوسط المستوى",
      bestLevel: "أفضل مستوى",
      timeSpeaking: "مدة التحدث",
    },
    belowIntermediate: "أقل من المتوسط",
    deleteSessionNamed: "حذف الجلسة: {title}",
    delete: "حذف",
    allSessions: "كل الجلسات",
    recordingUnavailable:
      "التسجيل غير متاح هنا. تبقى التسجيلات على الجهاز الذي سُجّلت عليه.",
    deleteSession: "حذف الجلسة",
    practiceNew: "تدرّب على مهمة جديدة",
  },
};

export default ar;
