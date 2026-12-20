import type en from "./en";

const fa: typeof en = {
  categories: {
    kerronta: { name: "روایت", description: "به‌تنهایی درباره‌ی یک موضوع صحبت کنید." },
    mielipide: { name: "نظر", description: "نظر خود را درباره‌ی یک موضوع بگویید و دلیل بیاورید." },
    tilanne: { name: "موقعیت", description: "به یک موقعیت کوتاه روزمره سریع واکنش نشان دهید." },
    puhelu: {
      name: "تماس تلفنی",
      description: "در یک تماس شبیه‌سازی‌شده کاری را انجام دهید یا به پرسش‌ها پاسخ دهید.",
    },
  },
  mistakes: {
    case: {
      name: "حالت‌های اسم",
      description: "حالت پارتیتیو، ملکی، حالت‌های مکانی و حالت مفعول.",
    },
    verb: {
      name: "صورت‌های فعل",
      description: "زمان، شخص، وجه، مجهول، منفی و مصدرها.",
    },
    word_form: {
      name: "صورت‌های واژه",
      description: "تناوب همخوان‌ها، ستاک واژه‌ها، جمع و پسوندهای ملکی.",
    },
    agreement: {
      name: "مطابقت",
      description: "فاعل و فعل، یا صفت و اسم، با هم مطابقت ندارند.",
    },
    word_order: { name: "ترتیب واژه‌ها", description: "واژه‌ها به ترتیبی غیرطبیعی آمده‌اند." },
    word_choice: { name: "انتخاب واژه", description: "واژه یا عبارتی نادرست یا غیرطبیعی." },
    structure: {
      name: "ساختار جمله",
      description: "واژه‌ها، حروف ربط و جمله‌واره‌های جاافتاده یا اضافی.",
    },
    other: { name: "سایر", description: "خطاهایی که در گروه‌های دیگر نمی‌گنجند." },
  },
  criteria: {
    fluency: "روانی",
    vocabulary: "واژگان",
    grammar: "دستور زبان",
    task: "انجام تکلیف",
  },
  bands: {
    basic: "پایه",
    intermediate: "میانی",
    advanced: "پیشرفته",
  },
  language: {
    label: "زبان",
    choose: "زبان وب‌سایت را انتخاب کنید",
  },
  legalEnglishOnly: "این صفحه فقط به زبان انگلیسی در دسترس است و متن انگلیسی معتبر است.",
  errors: {
    generic: "مشکلی پیش آمد. لطفاً دوباره تلاش کنید.",
  },
};

export default fa;
