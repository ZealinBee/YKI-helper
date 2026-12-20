import type en from "./en";

const zh: typeof en = {
  header: {
    mainNav: "主导航",
    nav: {
      practice: "练习",
      guide: "指南",
      mockExam: "模拟考试",
      history: "历史记录",
      stats: "统计",
    },
  },
  footer: {
    tagline: "{name} — YKI 中级口语考试练习。",
    privacyNote: "录音只保存在此浏览器中。登录后即可在任何设备上查看你的反馈。",
    taskTypes: "题型",
    more: "更多",
    guide: "YKI 口语考试指南",
    pricing: "价格",
    privacy: "隐私",
    terms: "条款",
  },
  account: {
    signIn: "登录",
    menu: "账户菜单",
    signedIn: "已登录",
    planBilling: "套餐与账单",
    upgrade: "升级到 Pro",
    fromPrice: "每月 €{price} 起",
    statistics: "统计",
    mockExam: "模拟考试",
    signOut: "退出登录",
  },
  consent: {
    region: "Cookie 同意",
    body: "我们可以使用 Google Ads Cookie 来了解哪些广告带来了 Pro 订阅吗？应用的正常使用不需要它们。<link>隐私政策</link>",
    decline: "拒绝",
    accept: "接受",
    settings: "Cookie 设置",
  },
  signIn: {
    titleCheckout: "登录以获取 Pro",
    title: "保存你的进度",
    leadCheckout: "Pro 与你的账户绑定。登录后会立即打开付款页面。",
    lead: "免费。你的结果可在任何设备上查看，并可获得 {summary}。",
    noPassword: "使用你现有的账户，无需设置新密码。",
    error: "登录未完成，请重试。",
    continueWith: "使用 {provider} 继续",
    redirecting: "正在跳转…",
    noProviders: "尚未配置任何登录方式。请将 {id} 和 {secret} 添加到 {env}。",
  },
  free: {
    total: { other: "{n} 次免费评分回答" },
    week: { other: "每周 {n} 次免费评分回答" },
    day: { other: "每天 {n} 次免费评分回答" },
  },
  limit: {
    signedOut: {
      other: "你已用完无需账户即可使用的 {n} 次回答。登录（免费）即可再获得 {more} 次，并保存你的结果。",
    },
    signedIn: {
      total: { other: "你已用完 {n} 次免费评分回答。升级到无限次的 Pro，每月 €{price} 起。" },
      week: {
        other: "你已用完本周的 {n} 次免费评分回答。升级到无限次的 Pro（每月 €{price} 起），或下周再来。",
      },
      day: {
        other: "你已用完今天的 {n} 次免费评分回答。升级到无限次的 Pro（每月 €{price} 起），或明天再来。",
      },
    },
  },
  usage: {
    anonOut: {
      other:
        "你已用完无需账户即可使用的 {n} 次回答。<signin>免费登录</signin>即可再获得 {extra} 次并保存结果，或<pro>升级到无限次的 Pro</pro>，每月 €{price} 起。",
    },
    anonLeft: {
      other:
        "未登录时还剩 {remaining}/{n} 次免费回答。<signin>登录</signin>可再获得 {extra} 次，或<pro>升级到无限次的 Pro</pro>，每月 €{price} 起。",
    },
    out: {
      total: {
        other:
          "你已用完 {n} 次免费评分回答。<pro>升级到无限次的 Pro</pro>，每月 €{price} 起：每次回答都有评分，还有完整反馈、统计和模拟考试。",
      },
      week: {
        other:
          "你已用完本周的 {n} 次免费评分回答。<pro>升级到无限次的 Pro</pro>，每月 €{price} 起：每次回答都有评分，还有完整反馈、统计和模拟考试。",
      },
      day: {
        other:
          "你已用完今天的 {n} 次免费评分回答。<pro>升级到无限次的 Pro</pro>，每月 €{price} 起：每次回答都有评分，还有完整反馈、统计和模拟考试。",
      },
    },
    left: {
      total: { other: "还剩 {remaining}/{n} 次免费评分回答。<pro>升级为无限次</pro>，每月 €{price} 起。" },
      week: { other: "本周还剩 {remaining}/{n} 次免费评分回答。<pro>升级为无限次</pro>，每月 €{price} 起。" },
      day: { other: "今天还剩 {remaining}/{n} 次免费评分回答。<pro>升级为无限次</pro>，每月 €{price} 起。" },
    },
  },
  upsell: {
    label: "保存你的结果",
    title: "此结果仅保存在此浏览器中。",
    body: "免费登录，即可将其保存到你的账户，并在任何设备上查看。",
    bodyExtra: {
      other: "免费登录，即可将其保存到你的账户并在任何设备上查看，还能再获得 {n} 次评分回答。",
    },
    cta: "登录并保存",
  },
  pricing: {
    title: "用 Pro 备考 YKI",
    lead: "一个套餐，三种付款方式，功能完全相同。",
    freePlan: "免费套餐：{summary}（前 {anon} 次无需账户），提供部分反馈。",
    billingMissing: "尚未配置付款。请将 {key} 和 {secret} 添加到 {env}。",
    monthly: {
      title: "Pro · 月付",
      per: "/ 月",
      note: "可随时取消。",
      cta: "获取月付 Pro",
    },
    yearly: {
      title: "Pro · 年付",
      per: "/ 年",
      note: "每月 €{price}，比月付便宜约 30%。",
      badge: "最超值",
      cta: "获取年付 Pro",
    },
    featureUnlimited: {
      total: "无限次 AI 评分回答（免费套餐为 {n} 次）",
      week: "无限次 AI 评分回答（免费套餐为每周 {n} 次）",
      day: "无限次 AI 评分回答（免费套餐为每天 {n} 次）",
    },
    features: [
      "完整反馈：所有纠正以及润色后的回答",
      "每次都有 YKI 等级、纠正和范例回答",
      "所有题型随意练习，不限次数",
      "进度统计：按题型查看错误类型、各项能力和等级",
      "按真实考试形式进行的完整模拟考试，并给出总体等级",
    ],
    currentManage: "当前套餐 · 管理",
    switchInBilling: "在账单设置中切换",
    openingCheckout: "正在打开付款页面…",
    checkoutError: "无法开始付款，请重试。",
    billingError: "无法打开账单设置，请重试。",
    footSignedIn: "价格已含增值税。付款由 Stripe 安全处理。",
    footSignedOut: "你需要先登录（使用 Google 一键登录），以便将 Pro 绑定到你的账户。价格已含增值税。付款由 Stripe 安全处理。",
  },
  prepPass: {
    once: { other: "一次性付款 · {n} 天 Pro" },
    runsUntil: { other: "你的通行证有效期至 {date}。再购买一张会在该日期之后增加 {n} 天。" },
    pitch: "备考期间享受 Pro 的全部功能。使用银行卡或 MobilePay 一次性付款，不会自动续费。",
    buy: "获取通行证",
    buyAnother: "再加一张通行证",
  },
};

export default zh;
