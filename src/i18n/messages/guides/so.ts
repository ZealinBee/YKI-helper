import { pluralForms } from "../../i18n";
import type en from "./en";

const so: typeof en = {
  seconds: "{n} ilbiriqsi",

  taskTypes: {
    kerronta: {
      heading: "Hawlaha sheekaynta",
      intro:
        "Hawsha kerronta waxaad keligaa uga hadashaa mawduuc aad taqaanno, sida gurigaaga, hiwaayad, safar ama qof muhiim kuu ah. Waxaa lagu siinayaa waqti aad ku fikirto, kadibna si joogto ah ayaad u hadlaysaa inta imtixaanku duubayo jawaabtaada.",
      tips: {
        shape: {
          title: "Jawaabta sii qaab cad",
          text: "Ku bilow hal jumlad oo magacaabaysa mawduuca, ka hadal laba ama saddex qodob oo faahfaahin leh, kuna dhammee jumlad gaaban oo xiritaan ah.",
        },
        outline: {
          title: "Su'aalaha hagaha u isticmaal qorshe ahaan",
          text: "Tilmaamaha hoos yaal hawsha ayaa ah waxa qiimeeyuhu filayo inuu maqlo. Mid kasta si isku xigta uga jawaab, marar dhif ah ayaad waayi doontaa wax aad tiraahdo.",
        },
        connect: {
          title: "Isku xir jumladahaaga",
          text: "Ereyada isku xira waxay hadalkaaga ka dhigaan mid socda, waxayna muujiyaan qaab-dhismeed heerka dhexe ah.",
        },
        tenses: {
          title: "Fiiro gaar ah u yeel waqtiyada falka",
          text: "Sheekooyinka ku saabsan waqtiga tagay waxay u baahan yihiin waqtiga tagay (imperfekti). Isku darka waqtiga joogga iyo kan tagay waa mid ka mid ah khaladaadka ugu badan ee sheekaynta.",
        },
      },
    },
    mielipide: {
      heading: "Hawlaha ra'yiga",
      intro:
        "Hawsha mielipide waxaad ku sheegtaa ra'yigaaga mawduuc ku saabsan oo aad sababeeysaa, tusaale ahaan shaqada fogaan, taleefannada dugsiga ama ku noolaanshaha magaalada iyo miyiga. Qiimeeyuhu wuxuu dhegeystaa ra'yi cad oo sababo lagu taageeray.",
      tips: {
        opinionFirst: {
          title: "Marka hore sheeg waxaad u malaynayso",
          text: "Ra'yigaaga ku sheeg jumladda koowaad si qiimeeyuhu u ogaado meesha aad taagan tahay.",
        },
        reasons: {
          title: "Sheeg laba ama saddex sababood",
          text: "Sabab kasta ku taageer tusaale gaaban oo nolosha maalinlaha ah. Sababaha iyo tusaalooyinka ayaa jawaabta ka qaada heerka 3 una gudbiya heerka 4.",
        },
        otherSide: {
          title: "Muuji dhinaca kale",
          text: "In si kooban loo xuso ra'yi ka duwan waxay muujinaysaa luuqad ballaaran.",
        },
        conclusion: {
          title: "Ku dhammee gabagabo",
          text: "Ugu dambayn, ra'yigaaga ku celi hal jumlad.",
        },
      },
    },
    tilanne: {
      heading: "Hawlaha xaaladda",
      intro:
        "Hawsha tilanne waxaad maqlaysaa xaalad gaaban oo maalinle ah, waxaadna uga jawaabaysaa sidii adigoo runtii halkaas jooga: caawimaad ka codsashada farmashiyaha, raalli-gelin deriska, ama u jawaabidda saaxiib. Waqtiga fikirka iyo hadalka waa gaaban yihiin, markaa waxaad u baahan tahay jawaab degdeg ah oo dabiici ah.",
      tips: {
        act: {
          title: "Fal, ha sharxin",
          text: "La hadal qofka xaaladda ku jira, ha ka hadlin xaaladda. Sheeg waxaad runtii odhan lahayd.",
        },
        brief: {
          title: "Gaaban oo dhammaystiran",
          text: "Laba ama saddex jumladood ayaa inta badan ku filan, laakiin waa inay qabtaan waxa hawshu weydiinayso: codsi, cabasho, raalli-gelin, mahadnaq ama soo jeedin.",
        },
        politeness: {
          title: "Ku habboonow edebta",
          text: "Dadka aanad aqoon iyo goobaha adeegga, qaababka shardiga ee edebta leh waxay u dhawaaqaan si dabiici ah, waxayna muujiyaan aqoon wanaagsan oo Finnishka ah.",
        },
        startNow: {
          title: "Isla markiiba bilow",
          text: "Duubistu waxay bilaabataa marka waqtiga fikirku dhammaado. Ku bilow salaan ama erey falcelin ah si aad u hesho ilbiriqsi adigoon aamusin.",
        },
      },
    },
    puhelu: {
      heading: "Hawlaha wicitaanka taleefanka",
      intro:
        "Hawsha puhelu waxaad ku fulinaysaa arrin wicitaan taleefan oo la jilay: ballansashada hool, wax ka weydiinta alaab, ama qabanqaabinta kulan. Hawshu waxay liis garaynaysaa waxa ay tahay inaad sheegto, qiimeeyuhuna wuxuu hubiyaa in qodob kastaa jiro.",
      tips: {
        open: {
          title: "U bilow sidii wicitaan dhab ah",
          text: "Salaan, sheeg cidda aad tahay iyo sababta aad u soo wacday ilbiriqsiyada ugu horreeya.",
        },
        coverAll: {
          title: "Ka hadal qodob kasta oo hawsha ku jira",
          text: "Tilmaan kasta u beddel hal jumlad ama su'aal, isla habka isku xigga. Ka tagidda qodob ayaa ka qiimo badan khalad yar oo naxwe.",
        },
        questions: {
          title: "Weydii su'aalo dhab ah",
          text: "Su'aaluhu waxay muujiyaan inaad maarayn karto wada-hadal, ma aha oo keliya hadal keli ah.",
        },
        close: {
          title: "Si edeb leh u xir",
          text: "Soo koob waxaad ku heshiiseen oo dhammee wicitaanka.",
        },
      },
    },
  },

  tips: {
    heading: "Sida looga jawaabo hawsha {label}",
    newToExam: "Imtixaanku ma kuu cusub yahay? Akhri <link>hagaha qaybta hadalka ee imtixaanka YKI</link>.",
  },

  related: {
    heading: "Hawlo kale oo {label} ah",
    all: pluralForms({
      one: "{n} hawl oo {type} ah",
      other: "Dhammaan {n}-da hawlood ee {type}",
    }),
  },

  hub: {
    breadcrumbHome: "Hadalka YKI",
    breadcrumbTaskType: "Nooca hawsha",
    tasks: "Hawlo",
    thinkingTime: "Waqtiga fikirka",
    speakingTime: "Waqtiga hadalka",
    startWith: "Ku bilow “{title}”",
    browseAll: pluralForms({ one: "Eeg {n} hawl", other: "Eeg dhammaan {n}-da hawlood" }),
  },

  speaking: {
    taskTypes: {
      heading: "Afarta nooc ee hawlaha hadalka YKI",
      intro:
        "Imtixaanka hadalka YKI ee heerka dhexe (<fi>keskitaso</fi>) waxaa lagu duubaa istuudiyaha luuqadda, iyadoo aan la joogin qof lala hadlo. Hawl kasta oo halkan ku jirta waxay raacdaa mid ka mid ah afarta nooc ee hawlaha imtixaanka, waxayna isticmaashaa waqtiyada fikirka iyo hadalka ee imtixaanka laftiisa. <link>Akhri hagaha oo dhan</link>.",
      meta: pluralForms({
        one: "{n} hawl · fikir {prep} ilbiriqsi · hadal {speak}",
        other: "{n} hawlood · fikir {prep} ilbiriqsi · hadal {speak}",
      }),
    },
    plans: {
      heading: "Bilaash ku bilow, Pro qaado marka aad diyaar garoobayso",
      intro:
        "Isku day akoon la'aan. Marka imtixaanku soo dhowaado, Pro wuxuu ku siinayaa tababar aan xad lahayn wuxuuna si sax ah u muujinayaa khaladaadka aad ka shaqayn lahayd.",
      free: {
        name: "Bilaash",
        price: "€0",
        answers: "{summary} (kuwa ugu horreeya ee {anon} akoon la'aan)",
        feedback: "Heerkaaga YKI, 3-da sixitaan ee ugu horreeya iyo talooyin",
        timings: "Nooc kasta oo hawl ah, oo leh waqtiyada imtixaanka laftiisa",
      },
      pro: {
        price: "€{n}",
        per: "/ bishii, ama €{yearly} sannadkii",
        unlimited: "Jawaabo la qiimeeyay oo aan xad lahayn",
        corrections: "Sixitaan kasta, iyo jawaabtaada oo la hagaajiyay",
        stats: "Tirakoob: khaladaadkaaga ugu badan, xirfadahaaga iyo heerkaaga waqti ka dib",
        mockExams: "Imtixaanno tijaabo ah oo dhammaystiran oo leh heer guud",
        cta: "Eeg Pro",
      },
    },
  },

  freeSummary: {
    total: pluralForms({
      one: "{n} jawaab oo la qiimeeyay oo bilaash ah",
      other: "{n} jawaabood oo la qiimeeyay oo bilaash ah",
    }),
    week: pluralForms({
      one: "{n} jawaab oo la qiimeeyay oo bilaash ah toddobaadkii",
      other: "{n} jawaabood oo la qiimeeyay oo bilaash ah toddobaadkii",
    }),
    day: pluralForms({
      one: "{n} jawaab oo la qiimeeyay oo bilaash ah maalintii",
      other: "{n} jawaabood oo la qiimeeyay oo bilaash ah maalintii",
    }),
  },

  yki: {
    updated: "Hage · La cusbooneysiiyay {date}",
    title: "Imtixaanka hadalka YKI, oo la sharxay",
    lead: "Wax kasta oo aad u baahan tahay inaad ka ogaato qaybta hadalka ee imtixaanka YKI ee heerka dhexe (<fi>puhumisen osakoe</fi>): sida hawluhu u egyihiin, intee waqti ah ayaad heleysaa, sida loo qiimeeyo, iyo sida loogu diyaar garoobo.",
    what: {
      heading: "Waa maxay imtixaanka hadalku",
      p1: "YKI (<fi>Yleinen kielitutkinto</fi>, Shahaadooyinka Qaranka ee Aqoonta Luuqadda) waa imtixaanka luuqadda ee dawladda Finland ee dadka waaweyn. Wuxuu leeyahay afar qaybood (hadal, fahamka dhegeysiga, qoraal iyo fahamka akhriska), qayb kastana waxay helaysaa heer u gaar ah.",
      p2: "Heerka dhexe (<fi>keskitaso</fi>) imtixaanka hadalka waxaa lagu qaadaa istuudiyaha luuqadda. Hawl kasta waad maqlaysaa oo akhrinaysaa, waxaad helaysaa waqti gaaban oo aad ku fikirto, jawaabtaadana waa la duubayaa. Ma jiro qof aad la hadasho, markaa waa inaad keligaa sii wadataa hadalka, taasina waa sababta ay tababarka cod dheer u tahay mid aad faa'iido u leh.",
    },
    tasks: {
      heading: "Afarta nooc ee hawlaha",
      intro: "Waqtiyada hoose waa kuwa caadiga ah ee nooc kasta oo hawl ah, iyadoo lagu salaynayo hawlaha tusaalaha rasmiga ah.",
      thinking: "Fikir {prep} ilbiriqsi",
      speaking: "Hadal {speak}",
      link: pluralForms({
        one: "{n} hawl tababar iyo talooyin",
        other: "{n} hawlood oo tababar iyo talooyin",
      }),
    },
    levels: {
      heading: "Sida heerarku u shaqeeyaan",
      intro:
        "YKI wuxuu isticmaalaa miisaan lix heer ah, oo loo qaybiyay saddex heer oo imtixaan. Imtixaanka heerka dhexe qayb kasta waxaa la siiyaa heer 3 ama 4; haddii waxqabadkaagu ka hooseeyo heerka 3, qaybtaas lagama gudbin. Heerarka YKI waxay qiyaas ahaan la jaan qaadaan miisaanka Yurub ee CEFR.",
      colTestLevel: "Heerka imtixaanka",
      colYkiLevels: "Heerarka YKI",
      colCefr: "Qiyaasta CEFR",
      outro:
        "Qiimeeyayaashu waxay eegaan sida aad u fuliso hawl kasta, sida aad si socota oo la fahmi karo u hadasho, iyo ballaadhka iyo saxnaanta ereyadaada iyo naxwahaaga. Jawaab heerka 4 ah inta badan waxay daboolaysaa wax kasta oo hawshu weydiiso, waxay fikradaha ku xiraysaa sababo iyo tusaalooyin, waxayna socotaa iyadoo aan hakad dheer lahayn.",
    },
    citizenship: {
      heading: "YKI iyo dhalashada Finland",
      body: "Dhalashada Finland waxay u baahan tahay ugu yaraan aqoon ku filan (heer 3) oo Finnish ama Iswiidhish ah, shahaadada YKI ee heerka dhexe ayaana ah habka caadiga ah ee lagu caddeeyo. Hay'adda Socdaalka Finland ayaa go'aamisa natiijooyinka qaybaha la aqbalo, xeerarkuna way isbeddeleen waqti ka dib, markaa eeg <link>shuruudaha aqoonta luuqadda ee Migri</link> ka hor intaadan ballansan imtixaan.",
    },
    prepare: {
      heading: "Sida loogu diyaar garoobo",
      aloud:
        "<b>Ku tababar cod dheer, adigoo waqti xisaabinaya.</b> Ka fikirka jawaab isku mid kama aha ku dhawaaqisteeda. Isticmaal waqtiyada dhabta ah ee fikirka iyo hadalka si xawaaraha imtixaanku kuugu ekaado wax caadi ah.",
      frames:
        "<b>Baro dhowr qaab oo bilow ah oo nooc kasta oo hawl ah.</b> Bilowyo sida <fi>“Minun mielestäni…”</fi> ama <fi>“Soitan, koska…”</fi> waxay ku siinayaan bilow kalsooni leh.",
      fix: "<b>Dib u dhegeyso oo hal shay mar kasta hagaaji.</b> Inta badan bartayaashu waxay ku celiyaan dhowr khalad oo isku mid ah, inta badan xaaladaha magacyada ee falalka ka dambeeya iyo qaababka waqtiga tagay. Hagaajintooda ayaa heerkaaga kor ugu qaadaysa si ka dhaqso badan barashada ereyo cusub.",
      range:
        "<b>Dabool dhammaan mawduucyada.</b> Imtixaanku wuxuu ka soo qaataa qaybaha nolosha maalinlaha ah: guriga, shaqada, waxbarashada, caafimaadka, adeegyada, safarka, waqtiga firaaqada iyo deegaanka. {count} hawlood oo tababar ah oo halkan ku jira ayaa dabooliya dhammaantood.",
      cta: "Bilow tababarka",
    },
    faq: {
      heading: "Su'aalaha inta badan la is weydiiyo",
      timingItem: "{label} ({type}): qiyaastii {prep} ilbiriqsi oo fikir ah iyo {speak} oo hadal ah",
      timingSeparator: "; ",
      items: {
        what: {
          q: "Waa maxay imtixaanka YKI?",
          a: "YKI (Yleinen kielitutkinto, Shahaadooyinka Qaranka ee Aqoonta Luuqadda) waa imtixaanka luuqadda ee dawladda Finland ee dadka waaweyn, waxaana maamula Hay'adda Qaranka ee Waxbarashada Finland (Opetushallitus). Waxaa lagu bixiyaa saddex heer (aasaasi, dhexe iyo sare), wuxuuna leeyahay afar qaybood: hadal, fahamka dhegeysiga, qoraal iyo fahamka akhriska. Qayb kastaa waxay helaysaa heer u gaar ah.",
        },
        happens: {
          q: "Maxaa ka dhaca imtixaanka hadalka YKI?",
          a: "Heerka dhexe, imtixaanka hadalka waxaad keligaa ku qaadataa istuudiyaha luuqadda. Waxaad maqlaysaa oo akhrinaysaa hawlo gaagaaban, waxaad helaysaa daqiiqad aad ku fikirto, jawaabahaaga afkana waa la duubayaa. Ma jiro qof toos ah oo aad la hadasho. Hawluhu waa sheekayn (kerronta), ra'yi bixin (mielipide), ka falcelinta xaalado maalinle ah (tilanne) iyo wada-hadallo la jilay sida wicitaanno taleefan (puhelu).",
        },
        scored: {
          q: "Sidee loo qiimeeyaa imtixaanka hadalka YKI?",
          a: "Qiimeeyayaal tababaran ayaa goor dambe dhegeysta duubitaannadaada, waxayna qaybta hadalka siiyaan heer ku jira miisaanka 1–6. Imtixaanka heerka dhexe natiijadu waa heer 3 ama 4; wixii ka hooseeya 3, qaybta lagama gudbin. Qiimeeyayaashu waxay eegaan sida aad u fuliso hawl kasta, sida aad si socota oo la fahmi karo u hadasho, iyo ballaadhka iyo saxnaanta ereyadaada iyo naxwahaaga.",
        },
        citizenship: {
          q: "Heerkee YKI ah ayaan u baahanahay dhalashada Finland?",
          a: "Dhalashada Finland waxay u baahan tahay ugu yaraan aqoon ku filan (heer 3) oo Finnish ama Iswiidhish ah, shahaadada YKI ee heerka dhexe ayaana ah habka caadiga ah ee lagu caddeeyo. Hay'adda Socdaalka Finland (Migri) ayaa go'aamisa natiijooyinka qaybaha la aqbalo, xeerarkeeduna way isbeddeleen waqti ka dib, markaa eeg bogga shuruudaha aqoonta luuqadda ee Migri ka hor intaadan ballansan imtixaan.",
        },
        timing: {
          q: "Intee waqti ah ayaan u haystaa fikirka iyo hadalka hawl kasta?",
          a: "Waxay ku xiran tahay nooca hawsha. Iyadoo lagu salaynayo hawlaha tusaalaha rasmiga ah: {timings}. Hawlaha xaaladda si ula kac ah ayay u gaaban yihiin, markaa ku tababar inaad isla markiiba jawaabto.",
        },
        accuracy: {
          q: "Intee le'eg ayuu sax yahay qiimaynta AI-ga?",
          a: "Qiimaynta AI-gu waa qiyaas ku salaysan sharraxaadda heerarka YKI, ma aha natiijo rasmi ah. Waxay ugu faa'iido badan tahay tababarka: arkidda khaladaadkaaga naxwe ee soo noqnoqda, maqlidda sida jawaabtaada oo la hagaajiyay u dhawaaqdo, iyo la socodka inaad ka socoto heerka 3 una socoto heerka 4.",
        },
        free: {
          q: "{site} ma bilaash baa?",
          a: "Waxaad ku bilaabi kartaa bilaash: waxaad helaysaa {summary}, kuwa ugu horreeya ee {anon} iyadoon akoon loo baahnayn. Pro wuxuu ku siinayaa jawaabo la qiimeeyay oo aan xad lahayn, jawaab-celin buuxda, tirakoob iyo imtixaanno tijaabo ah €{monthly} bishii ama €{yearly} sannadkii. Duubitaannadaada waxaa lagu kaydiyaa oo keliya browser-kaaga. Haddii aad gasho akoonkaaga, qoraallada jawaabahaaga iyo jawaab-celintaada waxaa sidoo kale lagu kaydiyaa akoonkaaga si aad uga eegto qalab kasta.",
        },
      },
    },
    sources:
      "Ilaha rasmiga ah: <oph>Hay'adda Qaranka ee Waxbarashada Finland (YKI)</oph>, <results>Natiijooyinka YKI</results>, <examples>hawlo tusaale ah (Jaamacadda Jyväskylä)</examples>. {site} waa qalab tababar oo madax-bannaan, mana xiriir la laha imtixaanka YKI.",
  },
};

export default so;
