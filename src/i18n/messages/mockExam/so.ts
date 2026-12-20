import type en from "./en";

const so: typeof en = {
  label: "Imtixaan tijaabo ah · Pro",
  sections: {
    kerronta: {
      name: "Sheekeyn",
      inSentence: "sheekeynta",
      description: "Ka hadal mawduuc la yaqaan adigoo keligaa ah.",
    },
    puhelu: {
      name: "Wada-hadallo",
      inSentence: "wada-hadallada",
      description: "Laba wada-hadal oo la jilay, sida wicitaan taleefan oo arrin lagu qabsanayo.",
    },
    tilanne: {
      name: "Xaalado",
      inSentence: "xaaladaha",
      description: "Si degdeg ah uga jawaab xaalado maalinle ah oo gaagaaban, qiyaastii nus daqiiqo mid kasta.",
    },
    mielipide: {
      name: "Fikrad",
      inSentence: "fikradda",
      description: "Sheeg fikraddaada ee mawduuc ku saabsan oo sababee.",
    },
  },
  format: {
    heading: "Qaabka imtixaanka",
    taskCount: { one: "{n} hawl", other: "{n} hawlood" },
    taskSingle: "Hawsha {n}",
    taskRange: "Hawlaha {first}–{last}",
    timing: "{prep} fikir, {speak} hadal",
    seconds: "{n} ilbiriqsi",
    minutes: "{n} daqiiqo",
    each: "Mid kasta: {timing}",
    totalMinutes: { one: "(wadar ahaan {n} daqiiqo)", other: "(wadar ahaan {n} daqiiqo)" },
    summary:
      "{count} hawlood, qiyaastii {minutes} daqiiqo oo fikir iyo hadal ah. Kala horreyntu waxay la mid tahay imtixaanka hadalka ee heerka dhexe.",
  },
  locked: {
    title: "Ku celceli imtixaanka hadalka oo dhan",
    lead: "Imtixaanka tijaabada ah wuxuu isku xigxig u wadaa dhammaan afarta qaybood ee imtixaanka hadalka heerka dhexe, isagoo waqtigu la mid yahay kan dhabta ah. Dhammaadka waxaa la helayaa heer guud oo 1 ilaa 6 ah iyo jawaab-celin buuxda oo ku saabsan jawaab kasta. Wuxuu qaataa qiyaastii {minutes} daqiiqo, waana qayb ka mid ah Pro.",
    getPro: "Hel Pro",
    practiseSingle: "Ku celceli hawlo kali ah",
    priceFrom: "Pro laga bilaabo €{price}/bishii.",
    alreadyPro: "Pro horay ma u haysataa? <link>Gal</link>",
  },
  intro: {
    title: "Samee imtixaanka hadalka, bilow ilaa dhammaad",
    lead: "Dhammaan afarta qaybood ee imtixaanka hadalka heerka dhexe hal mar, iyadoo hawluhu mar kasta cusub yihiin. Dhammaadka waxaa la helayaa heer guud iyo jawaab-celin buuxda oo ku saabsan jawaab kasta.",
    beforeHeading: "Ka hor bilowga",
    tips: {
      quiet:
        "U qoondee qiyaastii {minutes} daqiiqo meel aamusan. Ma jiro badhan hakin, sida imtixaanka dhabta ah.",
      automatic:
        "Duubistu waxay si iskeed ah u bilaabataa marka waqtiga fikirku dhammaado, waxayna istaagtaa marka waqtiga hadalku dhammaado.",
      speakUp: "Wax ka sheeg hawl kasta. Jawaab gaaban ayaa dhibco ka badan aamusnaanta.",
      background:
        "Jawaabaha waxaa lagu qiimeeyaa gadaal inta aad sii socoto, markaa looma baahna in la sugo hawlaha dhexdooda.",
    },
    start: "Bilow imtixaanka tijaabada ah",
    micNote: "Browser-ku wuxuu weydiin doonaa oggolaansho makarafoonka.",
    micError: "Makarafoonka lama isticmaali karin. U oggolow makarafoonka browser-ka oo mar kale isku day.",
  },
  exam: {
    progress: "Imtixaan tijaabo ah · Hawsha {n}/{total}",
    quit: "Ka bax imtixaanka",
    confirmQuit:
      "Ma laga baxayaa imtixaanka tijaabada ah? Jawaabaha horay loo bixiyay waxay ku jiri doonaan taariikhda.",
    timer: "Saacad",
    recording: "Waa la duubayaa",
    thinking: "Waqtiga fikirka",
    stopsOnItsOwn: "Duubistu si iskeed ah ayay u istaagaysaa marka waqtigu dhammaado.",
    startsOnItsOwn: "Duubistu si iskeed ah ayay u bilaabanaysaa 0:00.",
    finishAndGoOn: "Dhammee oo sii wad",
    finishExam: "Dhammee imtixaanka",
    startNow: "Hadda bilow hadalka",
    part: "Qaybta {part} · {name}",
    partOf: "Qaybta {part} · {name} · {index}/{count}",
  },
  results: {
    label: "Imtixaan tijaabo ah · Natiijooyinka",
    title: "Natiijada hadalka",
    rating: "Jawaabaha waa la qiimeynayaa",
    progress: "{settled}/{total} jawaabood ayaa la qiimeeyay. Tani waxay qaadanaysaa qiyaastii hal daqiiqo.",
    noneRated: "Jawaabaha midna lama qiimeyn karin. Hoos mar kale isku day.",
    someFailed: {
      one: "{n} jawaab lama qiimeyn karin, laguma darin heerka guud. Hoos mar kale isku day.",
      other: "{n} jawaabood lama qiimeyn karin, laguma darin heerka guud. Hoos mar kale isku day.",
    },
    everyAnswer: "Jawaab kasta",
    viewHistory: "Eeg taariikhda",
    again: "Samee imtixaan tijaabo kale",
    overall: "Heerka guud",
    meets: "Wuxuu gaaray heerka dhexe",
    below: "Ka hooseeya heerka dhexe",
    solidPass: "Si adag ayaa loo gudbay heerka dhexe",
    pass: "Waa la gudbay heerka dhexe",
    notYet: "Weli lama gaarin heerka dhexe",
    average: "Celceliska afarta qaybood: {average}. Qayb kasta si siman ayay u xisaabtamaysaa.",
    spread:
      "Qaybta ugu xoogga badnayd waxay ahayd {best} ({bestName}), tan u baahan shaqo badanna waa {worst} ({worstName}).",
    ratingStatus: "Waa la qiimeynayaa",
    noSpeech: "Hadal ma jiro · 1 / 6",
    notRated: "Lama qiimeyn",
    silentNote: "Waxba kama aanaan maqlin jawaabtan, sidaa darteed waxay u xisaabtamaysaa heerka 1.",
    retry: "Mar kale qiimee",
  },
  errors: {
    freeLimit:
      "Jawaabaha bilaashka ah ee la qiimeeyo waa la isticmaalay. Pro waxay bixisaa jawaabo aan xad lahayn.",
    signInRequired:
      "Jawaabaha la heli karo iyadoo aan akoon la lahayn waa la isticmaalay. Gal (waa bilaash) si aad u hesho kuwo kale oo natiijooyinka loo kaydiyo.",
    transcribeLimit: "Xadka duubista maanta waa la gaaray. Fadlan berri soo noqo.",
  },
};

export default so;
