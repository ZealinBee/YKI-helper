import type en from "./en";

const zh: typeof en = {
  categories: {
    kerronta: { name: "叙述", description: "独自就一个话题进行讲述。" },
    mielipide: { name: "观点", description: "就一个话题发表你的观点并说明理由。" },
    tilanne: { name: "情景", description: "对简短的日常情景迅速作出反应。" },
    puhelu: {
      name: "电话",
      description: "在模拟通话中办理事务或回答问题。",
    },
  },
  mistakes: {
    case: { name: "名词格", description: "部分格、属格、方位格和宾语的格。" },
    verb: { name: "动词形式", description: "时态、人称、语气、被动态、否定和不定式。" },
    word_form: {
      name: "词形",
      description: "辅音交替、词干、复数和物主后缀。",
    },
    agreement: {
      name: "一致",
      description: "主语与动词、或形容词与名词不一致。",
    },
    word_order: { name: "语序", description: "词语顺序不自然。" },
    word_choice: { name: "用词", description: "用词或表达错误、不自然。" },
    structure: {
      name: "句子结构",
      description: "缺少或多余的词、连词和从句。",
    },
    other: { name: "其他", description: "不属于其他类别的错误。" },
  },
  criteria: {
    fluency: "流利度",
    vocabulary: "词汇",
    grammar: "语法",
    task: "任务完成度",
  },
  bands: {
    basic: "初级",
    intermediate: "中级",
    advanced: "高级",
  },
  language: {
    label: "语言",
    choose: "选择网站语言",
  },
  legalEnglishOnly: "本页面仅提供英文版本，以英文文本为准。",
  errors: {
    generic: "出了点问题，请重试。",
  },
};

export default zh;
