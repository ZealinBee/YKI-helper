import type en from "./en";

const zh: typeof en = {
  view: {
    estimatedLevel: "估计等级",
    meetsIntermediate: "达到中级水平",
    belowIntermediate: "低于中级水平",
    yourRecording: "你的录音",
    wentWell: "做得好的地方",
    improveNext: "接下来要改进的地方",
    polishedHeading: "润色后的回答",
    polishedIntro: "内容和风格不变，语言提升到 YKI 4 级。改动的词语带有下划线。",
    noPolished: "这次回答没有生成润色版本。下面是你的回答文本。",
    whatYouSaid: "你说的内容",
    polished: "润色后",
    corrections: "纠错",
    becomes: "改为",
    modelAnswer: "范例回答",
    modelAnswerIntro: "一个中级水平的全新范例回答。",
    levelScale: "等级 {level}（1 到 6 级）",
  },
  lock: {
    polishedTitle: "查看润色后的回答",
    polishedBody: "Pro 会把你自己的回答改写到 YKI 4 级，并为每处改动加下划线。",
    moreCorrections: {
      other: "还有 {n} 处纠错",
    },
    correctionsBody: "Pro 显示所有纠错，告诉你应该怎么说以及原因。",
    getPro: "获取 Pro",
    fromPrice: "每月 €{price} 起。",
  },
  statsToggle: {
    exclude: "不计入统计",
    include: "计入统计",
    excludedNote: "这次回答不计入你的统计。",
    excludedBadge: "不计入统计",
    error: "无法保存此更改。请检查网络连接后重试。",
  },
  history: {
    eyebrow: "历史记录",
    title: "你的练习记录",
    intro: "重新收听你的录音，查看每一处纠错。",
    introSignedIn:
      "重新收听你的录音，查看每一处纠错。反馈保存在你的账户中，在任何设备上都能查看。录音只保存在录制它的设备上。",
    introSignedOut:
      "重新收听你的录音，查看每一处纠错。练习记录只保存在此浏览器中。登录后即可保存到账户，并在任何设备上查看。",
    seeStats: "查看统计",
    loadError: "无法加载已保存的练习。",
    openError: "无法加载此练习。请检查网络连接后重试。",
    deleteError: "无法删除此练习。请检查网络连接后重试。",
    confirmDelete: "要永久删除这次练习吗？",
    emptyTitle: "还没有练习记录",
    emptyBody: "完成一个口语任务后，你的录音、等级和纠错会显示在这里。",
    startPracticing: "开始练习",
    stats: {
      sessions: "练习次数",
      averageLevel: "平均等级",
      bestLevel: "最高等级",
      timeSpeaking: "口语时长",
    },
    belowIntermediate: "低于中级",
    deleteSessionNamed: "删除练习：{title}",
    delete: "删除",
    allSessions: "所有练习",
    recordingUnavailable: "此处无法播放录音。录音只保存在录制它的设备上。",
    deleteSession: "删除练习",
    practiceNew: "练习新任务",
  },
};

export default zh;
