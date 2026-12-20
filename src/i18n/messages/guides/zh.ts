import { pluralForms } from "../../i18n";
import type en from "./en";

const zh: typeof en = {
  seconds: "{n} 秒",

  taskTypes: {
    kerronta: {
      heading: "叙述题",
      intro:
        "在 kerronta 题中，你需要独自谈论一个熟悉的话题，比如你的家、爱好、一次旅行或一个对你很重要的人。你会先有思考时间，然后连续地说，考试系统会录下你的回答。",
      tips: {
        shape: {
          title: "让回答结构清晰",
          text: "先用一句话点明话题，再展开两三个要点并补充细节，最后用一句简短的话收尾。",
        },
        outline: {
          title: "把引导问题当作提纲",
          text: "题目下方的提示正是考官希望听到的内容。按顺序逐一回答，你就很少会无话可说。",
        },
        connect: {
          title: "把句子连起来",
          text: "连接词能让你说得更流利，也能体现中级水平的句子结构。",
        },
        tenses: {
          title: "注意时态",
          text: "讲过去的事要用过去时（imperfekti）。现在时和过去时混用是叙述题中最常见的错误之一。",
        },
      },
    },
    mielipide: {
      heading: "观点题",
      intro:
        "在 mielipide 题中，你要就某个话题表达观点并说明理由，例如远程办公、学校里的手机，或城市与乡村生活的比较。考官希望听到明确的立场和支持它的理由。",
      tips: {
        opinionFirst: {
          title: "先说出你的看法",
          text: "在第一句话里就表明观点，让考官知道你的立场。",
        },
        reasons: {
          title: "给出两三个理由",
          text: "每个理由都配一个来自日常生活的简短例子。正是理由和例子让回答从 3 级提升到 4 级。",
        },
        otherSide: {
          title: "也谈谈另一面",
          text: "简短地提及不同的观点，能展示更丰富的语言运用。",
        },
        conclusion: {
          title: "以总结收尾",
          text: "最后用一句话重申你的观点。",
        },
      },
    },
    tilanne: {
      heading: "情景题",
      intro:
        "在 tilanne 题中，你会听到一个简短的日常情景，并要像真的身处其中一样作出回应：在药店寻求帮助、向邻居道歉，或回复朋友。思考和说话的时间都很短，所以需要快速而自然的回应。",
      tips: {
        act: {
          title: "直接回应，不要描述",
          text: "对情景中的人说话，而不是描述这个情景。说出你真实会说的话。",
        },
        brief: {
          title: "简短但完整",
          text: "通常两三句话就够了，但必须完成题目要求的事情：请求、投诉、道歉、感谢或提出建议。",
        },
        politeness: {
          title: "注意礼貌程度",
          text: "对陌生人或在服务场合，礼貌的条件式听起来很自然，也能体现你良好的芬兰语水平。",
        },
        startNow: {
          title: "立刻开口",
          text: "思考时间一结束就开始录音。可以用问候语或语气词开头，既不冷场，又能多争取一秒钟。",
        },
      },
    },
    puhelu: {
      heading: "电话题",
      intro:
        "在 puhelu 题中，你要在模拟电话中办一件事：预订场地、咨询商品或约定见面。题目会列出你必须说到的内容，考官会检查每一点是否都说到了。",
      tips: {
        open: {
          title: "像真正打电话一样开场",
          text: "在最初几秒内问好，说明你是谁以及来电原因。",
        },
        coverAll: {
          title: "覆盖题目中的每一点",
          text: "把每条要求按原顺序变成一句话或一个问题。漏掉一点比犯一个小语法错误代价更大。",
        },
        questions: {
          title: "提出真正的问题",
          text: "提问能表明你可以进行互动对话，而不只是独白。",
        },
        close: {
          title: "礼貌地结束",
          text: "总结一下你们约定的内容，然后结束通话。",
        },
      },
    },
  },

  tips: {
    heading: "如何回答 {label} 题",
    newToExam: "第一次参加考试？请阅读<link>YKI 口语考试指南</link>。",
  },

  related: {
    heading: "更多 {label} 题",
    all: pluralForms({ other: "全部 {n} 道{type}题" }),
  },

  hub: {
    breadcrumbHome: "YKI 口语",
    breadcrumbTaskType: "题型",
    tasks: "题目",
    thinkingTime: "思考时间",
    speakingTime: "说话时间",
    startWith: "从“{title}”开始",
    browseAll: pluralForms({ other: "浏览全部 {n} 道题" }),
  },

  speaking: {
    taskTypes: {
      heading: "YKI 口语考试的四种题型",
      intro:
        "中级（<fi>keskitaso</fi>）YKI 口语考试在语言录音室进行，没有真人对话伙伴。这里的每道题都属于考试四种题型之一，并采用考试本身的思考和说话时间。<link>阅读完整指南</link>。",
      meta: pluralForms({ other: "{n} 道题 · 思考 {prep} 秒 · 说话 {speak}" }),
    },
    plans: {
      heading: "免费开始，备考时再升级 Pro",
      intro: "无需账户即可试用。考试临近时，Pro 为你提供无限练习，并准确指出需要改进的错误。",
      free: {
        name: "免费",
        price: "€0",
        answers: "{summary}（前 {anon} 次无需账户）",
        feedback: "你的 YKI 等级、前 3 条纠错和建议",
        timings: "所有题型，采用考试本身的计时",
      },
      pro: {
        price: "€{n}",
        per: "/ 月，或每年 €{yearly}",
        unlimited: "无限次评分回答",
        corrections: "全部纠错，以及润色后的你自己的回答",
        stats: "统计：你最常见的错误、各项能力和等级变化",
        mockExams: "完整模拟考试，给出总体等级",
        cta: "了解 Pro",
      },
    },
  },

  freeSummary: {
    total: pluralForms({ other: "{n} 次免费评分回答" }),
    week: pluralForms({ other: "每周 {n} 次免费评分回答" }),
    day: pluralForms({ other: "每天 {n} 次免费评分回答" }),
  },

  yki: {
    updated: "指南 · 更新于 {date}",
    title: "YKI 口语考试详解",
    lead: "关于中级 YKI 考试口语部分（<fi>puhumisen osakoe</fi>）你需要知道的一切：题目是什么样的、有多少时间、如何评分，以及如何准备。",
    what: {
      heading: "口语考试是什么",
      p1: "YKI（<fi>Yleinen kielitutkinto</fi>，芬兰国家语言能力证书考试）是芬兰面向成人的国家语言考试。它包括四个分项（口语、听力理解、写作和阅读理解），每个分项单独评定等级。",
      p2: "在中级（<fi>keskitaso</fi>）考试中，口语考试在语言录音室进行。你会听到并看到每道题，有一小段思考时间，然后你的回答会被录下来。没有人和你对话，所以你得自己一直说下去，这正是出声练习如此有用的原因。",
    },
    tasks: {
      heading: "四种题型",
      intro: "以下时间是各题型的常见时长，依据官方样题。",
      thinking: "思考 {prep} 秒",
      speaking: "说话 {speak}",
      link: pluralForms({ other: "{n} 道练习题及技巧" }),
    },
    levels: {
      heading: "等级如何划分",
      intro:
        "YKI 采用六级量表，分为三个考试级别。在中级考试中，每个分项评为 3 级或 4 级；如果表现低于 3 级，该分项不通过。YKI 等级大致对应欧洲 CEFR 量表。",
      colTestLevel: "考试级别",
      colYkiLevels: "YKI 等级",
      colCefr: "约等于 CEFR",
      outro:
        "考官会评估你完成每道题的程度、说话是否流利易懂，以及词汇和语法的丰富度与准确性。4 级的回答通常会涵盖题目要求的所有内容，用理由和例子把观点串联起来，并且没有长时间停顿。",
    },
    citizenship: {
      heading: "YKI 与芬兰国籍",
      body: "申请芬兰国籍需要至少达到满意水平（3 级）的芬兰语或瑞典语能力，通常用中级 YKI 证书来证明。芬兰移民局决定哪些分项成绩有效，而且规定曾多次变化，因此在报名考试前，请查看<link>移民局（Migri）的语言能力要求</link>。",
    },
    prepare: {
      heading: "如何准备",
      aloud:
        "<b>出声练习，并且计时。</b>在脑子里想好答案和真正说出来是两回事。使用真实的思考和说话时间，让考试节奏变得习以为常。",
      frames:
        "<b>为每种题型准备几个固定句式。</b>像 <fi>“Minun mielestäni…”</fi> 或 <fi>“Soitan, koska…”</fi> 这样的开头能让你自信地开口。",
      fix: "<b>回听录音，每次只改一个问题。</b>大多数学习者反复犯同样的几个错误，常见的是动词后的格和过去时形式。改掉这些错误，比背新单词更能快速提升等级。",
      range:
        "<b>覆盖所有话题。</b>考试题目来自日常生活领域：家庭、工作、学习、健康、服务、旅行、休闲和环境。这里的 {count} 道练习题涵盖了所有这些领域。",
      cta: "开始练习",
    },
    faq: {
      heading: "常见问题",
      timingItem: "{label}（{type}）：约 {prep} 秒思考，{speak} 说话",
      timingSeparator: "；",
      items: {
        what: {
          q: "什么是 YKI 考试？",
          a: "YKI（Yleinen kielitutkinto，芬兰国家语言能力证书考试）是芬兰面向成人的国家语言考试，由芬兰国家教育署（Opetushallitus）主办。考试分为三个级别（初级、中级和高级），包括四个分项：口语、听力理解、写作和阅读理解。每个分项单独评定等级。",
        },
        happens: {
          q: "YKI 口语考试考什么？",
          a: "在中级考试中，你独自在语言录音室参加口语考试。你会听到并看到一些简短的题目，有片刻思考时间，然后你的口头回答会被录下来。没有真人对话伙伴。题型包括叙述（kerronta）、表达观点（mielipide）、应对日常情景（tilanne），以及电话等模拟对话（puhelu）。",
        },
        scored: {
          q: "YKI 口语考试如何评分？",
          a: "经过培训的考官会在考后听你的录音，并按 1–6 级为口语分项评定等级。在中级考试中，结果为 3 级或 4 级；低于 3 级则该分项不通过。考官会评估你完成每道题的程度、说话是否流利易懂，以及词汇和语法的丰富度与准确性。",
        },
        citizenship: {
          q: "申请芬兰国籍需要什么 YKI 等级？",
          a: "申请芬兰国籍需要至少达到满意水平（3 级）的芬兰语或瑞典语能力，通常用中级 YKI 证书来证明。芬兰移民局（Migri）决定哪些分项成绩有效，而且其规定曾多次变化，因此在报名考试前，请查看移民局关于语言能力要求的页面。",
        },
        timing: {
          q: "每道题有多少思考和说话时间？",
          a: "这取决于题型。根据官方样题：{timings}。情景题刻意设计得很短，所以要练习立即作答。",
        },
        accuracy: {
          q: "AI 评分有多准确？",
          a: "AI 评分是根据 YKI 等级描述作出的估计，并非官方成绩。它最适合用于练习：发现你反复出现的语法错误，听听你自己的回答润色后是什么样子，并追踪你是否正从 3 级迈向 4 级。",
        },
        free: {
          q: "{site} 免费吗？",
          a: "你可以免费开始：你将获得 {summary}，其中前 {anon} 次无需账户。Pro 提供无限次评分回答、完整反馈、统计数据和模拟考试，价格为每月 €{monthly} 或每年 €{yearly}。你的录音只保存在你自己的浏览器中。如果你登录，你的转写文本和反馈也会保存到你的账户，方便你在任何设备上查看。",
        },
      },
    },
    sources:
      "官方来源：<oph>芬兰国家教育署（YKI）</oph>、<results>YKI 成绩</results>、<examples>样题（于韦斯屈莱大学）</examples>。{site} 是独立的练习工具，与 YKI 考试无关。",
  },
};

export default zh;
