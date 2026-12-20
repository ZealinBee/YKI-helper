import type en from "./en";

const so: typeof en = {
  header: {
    mainNav: "Menuuga ugu weyn",
    nav: {
      practice: "Tababar",
      guide: "Hage",
      mockExam: "Imtixaan tijaabo",
      history: "Taariikh",
      stats: "Tirakoob",
    },
  },
  footer: {
    tagline: "{name} — tababar qaybta hadalka ee imtixaanka YKI heerka dhexe.",
    privacyNote: "Duubitaannadu waxay ku jiraan browser-kan. Gal si aad jawaab-celintaada ugu aragto qalab kasta.",
    taskTypes: "Noocyada hawlaha",
    more: "Wax kale",
    guide: "Hagaha qaybta hadalka ee YKI",
    pricing: "Qiimaha",
    privacy: "Asturnaanta",
    terms: "Shuruudaha",
  },
  account: {
    signIn: "Gal",
    menu: "Menuuga akoonka",
    signedIn: "Waad gashay",
    planBilling: "Qorshaha iyo lacag-bixinta",
    upgrade: "U gudub Pro",
    fromPrice: "laga bilaabo €{price}/bishii",
    statistics: "Tirakoob",
    mockExam: "Imtixaan tijaabo",
    signOut: "Ka bax",
  },
  consent: {
    region: "Oggolaanshaha cookies",
    body: "Ma isticmaali karnaa cookies-ka Google Ads si aan u ogaanno xayeysiisyadeenna keena isdiiwaangelinta Pro? Looma baahna si app-ku u shaqeeyo. <link>Siyaasadda asturnaanta</link>",
    decline: "Diid",
    accept: "Aqbal",
    settings: "Dejinta cookies",
  },
  signIn: {
    titleCheckout: "Gal si aad u hesho Pro",
    title: "Kaydi horumarkaaga",
    leadCheckout: "Pro wuxuu ku xiran yahay akoonkaaga. Lacag-bixintu waxay furmaysaa isla marka aad gasho.",
    lead: "Bilaash. Natiijooyinkaagu waxay ku kaydsan yihiin qalab kasta, waxaadna helaysaa {summary}.",
    noPassword: "Isticmaal akoon aad hore u leedahay, looma baahna fure cusub.",
    error: "Galitaanku ma dhammaystirmin. Fadlan mar kale isku day.",
    continueWith: "Ku sii wad {provider}",
    redirecting: "Waa la gudbinayaa…",
    noProviders: "Weli lama dejin habab lagu galo. Ku dar {id} iyo {secret} {env}.",
  },
  free: {
    total: {
      one: "{n} jawaab oo bilaash ah oo la qiimeeyo",
      other: "{n} jawaabood oo bilaash ah oo la qiimeeyo",
    },
    week: {
      one: "{n} jawaab oo bilaash ah oo la qiimeeyo toddobaadkii",
      other: "{n} jawaabood oo bilaash ah oo la qiimeeyo toddobaadkii",
    },
    day: {
      one: "{n} jawaab oo bilaash ah oo la qiimeeyo maalintii",
      other: "{n} jawaabood oo bilaash ah oo la qiimeeyo maalintii",
    },
  },
  limit: {
    signedOut: {
      other:
        "Waxaad isticmaashay jawaabaha aad heli karto adigoon akoon lahayn ({n}). Gal (waa bilaash) si aad u hesho {more} kale oo aad u kaydiso natiijooyinkaaga.",
    },
    signedIn: {
      total: {
        other:
          "Waxaad isticmaashay jawaabahaaga bilaashka ah ee la qiimeeyo ({n}). Hel Pro xad la'aan ah, laga bilaabo €{price}/bishii.",
      },
      week: {
        other:
          "Waxaad isticmaashay jawaabahaaga bilaashka ah ee toddobaadkan ({n}). Hel Pro xad la'aan ah, laga bilaabo €{price}/bishii, ama soo noqo toddobaadka dambe.",
      },
      day: {
        other:
          "Waxaad isticmaashay jawaabahaaga bilaashka ah ee maanta ({n}). Hel Pro xad la'aan ah, laga bilaabo €{price}/bishii, ama soo noqo berri.",
      },
    },
  },
  usage: {
    anonOut: {
      other:
        "Waxaad isticmaashay jawaabaha aad heli karto adigoon akoon lahayn ({n}). <signin>Gal bilaash</signin> si aad u hesho {extra} kale oo aad u kaydiso natiijooyinkaaga, ama <pro>hel Pro xad la'aan ah</pro> laga bilaabo €{price}/bishii.",
    },
    anonLeft: {
      other:
        "Jawaabaha bilaashka ah ee kuu haray adigoon akoon lahayn: {remaining}/{n}. <signin>Gal</signin> si aad u hesho {extra} kale, ama <pro>hel Pro xad la'aan ah</pro> laga bilaabo €{price}/bishii.",
    },
    out: {
      total: {
        other:
          "Waxaad isticmaashay jawaabahaaga bilaashka ah ee la qiimeeyo ({n}). <pro>Hel Pro xad la'aan ah</pro> laga bilaabo €{price}/bishii: jawaab kasta waa la qiimeeyaa, jawaab-celin buuxda, tirakoob iyo imtixaanno tijaabo ah.",
      },
      week: {
        other:
          "Waxaad isticmaashay jawaabahaaga bilaashka ah ee toddobaadkan ({n}). <pro>Hel Pro xad la'aan ah</pro> laga bilaabo €{price}/bishii: jawaab kasta waa la qiimeeyaa, jawaab-celin buuxda, tirakoob iyo imtixaanno tijaabo ah.",
      },
      day: {
        other:
          "Waxaad isticmaashay jawaabahaaga bilaashka ah ee maanta ({n}). <pro>Hel Pro xad la'aan ah</pro> laga bilaabo €{price}/bishii: jawaab kasta waa la qiimeeyaa, jawaab-celin buuxda, tirakoob iyo imtixaanno tijaabo ah.",
      },
    },
    left: {
      total: {
        other:
          "Jawaabaha bilaashka ah ee la qiimeeyo ee kuu haray: {remaining}/{n}. <pro>Hel xad la'aan</pro> laga bilaabo €{price}/bishii.",
      },
      week: {
        other:
          "Jawaabaha bilaashka ah ee la qiimeeyo ee kuu haray toddobaadkan: {remaining}/{n}. <pro>Hel xad la'aan</pro> laga bilaabo €{price}/bishii.",
      },
      day: {
        other:
          "Jawaabaha bilaashka ah ee la qiimeeyo ee kuu haray maanta: {remaining}/{n}. <pro>Hel xad la'aan</pro> laga bilaabo €{price}/bishii.",
      },
    },
  },
  upsell: {
    label: "Kaydi natiijadaada",
    title: "Natiijadan waxay ku kaydsan tahay browser-kan oo keliya.",
    body: "Gal bilaash si aad ugu hayso akoonkaaga oo aad ugu aragto qalab kasta.",
    bodyExtra: {
      one: "Gal bilaash si aad ugu hayso akoonkaaga oo aad ugu aragto qalab kasta, oo aad u hesho {n} jawaab oo kale oo la qiimeeyo.",
      other:
        "Gal bilaash si aad ugu hayso akoonkaaga oo aad ugu aragto qalab kasta, oo aad u hesho {n} jawaabood oo kale oo la qiimeeyo.",
    },
    cta: "Gal si aad u kaydiso",
  },
  pricing: {
    title: "Ugu diyaargarow YKI Pro",
    lead: "Hal qorshe, saddex hab oo lacag-bixin ah. Isla astaamaha hab kasta.",
    freePlan: "Qorshaha bilaashka ah: {summary} (kuwa ugu horreeya {anon} akoon la'aan), iyo qayb ka mid ah jawaab-celinta.",
    billingMissing: "Lacag-bixinta weli lama dejin. Ku dar {key} iyo {secret} {env}.",
    monthly: {
      title: "Pro · Bille",
      per: "/ bishii",
      note: "Jooji wakhti kasta.",
      cta: "Hel Pro bille ah",
    },
    yearly: {
      title: "Pro · Sanadle",
      per: "/ sanadkii",
      note: "€{price} bishii — qiyaastii 30% ka jaban bille.",
      badge: "Qiimaha ugu fiican",
      cta: "Hel Pro sanadle ah",
    },
    featureUnlimited: {
      total: "Jawaabo xad la'aan ah oo AI qiimeyso (qorshaha bilaashka ah: {n})",
      week: "Jawaabo xad la'aan ah oo AI qiimeyso (qorshaha bilaashka ah: {n} toddobaadkii)",
      day: "Jawaabo xad la'aan ah oo AI qiimeyso (qorshaha bilaashka ah: {n} maalintii)",
    },
    features: [
      "Jawaab-celin buuxda: sixitaan kasta iyo jawaabtaada oo la hagaajiyay",
      "Heerka YKI, sixitaanno iyo jawaab tusaale ah mar kasta",
      "Ku tababar nooc kasta oo hawl ah inta aad rabto",
      "Tirakoobka horumarka: noocyada khaladaadka, xirfadaha iyo heerarka nooc kasta oo hawl ah",
      "Imtixaanno tijaabo oo dhammaystiran oo qaabka imtixaanka dhabta ah leh, iyo heer guud",
    ],
    currentManage: "Qorshaha hadda · Maamul",
    switchInBilling: "Ku beddel dejinta lacag-bixinta",
    openingCheckout: "Lacag-bixinta waa la furayaa…",
    checkoutError: "Lama bilaabi karin lacag-bixinta. Fadlan mar kale isku day.",
    billingError: "Lama furi karin lacag-bixinta. Fadlan mar kale isku day.",
    footSignedIn: "Qiimayaashu waxay ku jiraan VAT. Lacag-bixinta waxaa si ammaan ah u maamula Stripe.",
    footSignedOut:
      "Marka hore waad gelaysaa (hal gujin Google) si Pro ugu xirnaado akoonkaaga. Qiimayaashu waxay ku jiraan VAT. Lacag-bixinta waxaa si ammaan ah u maamula Stripe.",
  },
  prepPass: {
    once: { one: "hal mar · {n} maalin oo Pro ah", other: "hal mar · {n} maalmood oo Pro ah" },
    runsUntil: {
      one: "Baaskaagu wuxuu shaqaynayaa ilaa {date}. Mid kale wuxuu ku darayaa {n} maalin taariikhdaas kadib.",
      other: "Baaskaagu wuxuu shaqaynayaa ilaa {date}. Mid kale wuxuu ku darayaa {n} maalmood taariikhdaas kadib.",
    },
    pitch:
      "Dhammaan Pro inta aad u diyaargaroobayso imtixaanka. Hal mar ku bixi kaar ama MobilePay. Si toos ah uma cusboonaysiiso.",
    buy: "Hel baaska",
    buyAnother: "Ku dar baas kale",
  },
};

export default so;
