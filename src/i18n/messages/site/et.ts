import type en from "./en";

const et: typeof en = {
  header: {
    mainNav: "Peamenüü",
    nav: {
      practice: "Harjuta",
      guide: "Juhend",
      mockExam: "Proovieksam",
      history: "Ajalugu",
      stats: "Statistika",
    },
  },
  footer: {
    tagline: "{name} — harjutamine YKI kesktaseme suulise osa jaoks.",
    privacyNote: "Salvestised jäävad sellesse brauserisse. Logi sisse, et näha oma tagasisidet igas seadmes.",
    taskTypes: "Ülesandetüübid",
    more: "Veel",
    guide: "YKI suulise osa juhend",
    pricing: "Hinnad",
    privacy: "Privaatsus",
    terms: "Tingimused",
  },
  account: {
    signIn: "Logi sisse",
    menu: "Kontomenüü",
    signedIn: "Sisse logitud",
    planBilling: "Pakett ja arveldus",
    upgrade: "Võta Pro",
    fromPrice: "alates {price} €/kuus",
    statistics: "Statistika",
    mockExam: "Proovieksam",
    signOut: "Logi välja",
  },
  consent: {
    region: "Küpsiste nõusolek",
    body: "Kas võime kasutada Google Adsi küpsiseid, et näha, millised meie reklaamid toovad Pro-tellimusi? Rakenduse tööks pole neid vaja. <link>Privaatsuspoliitika</link>",
    decline: "Keeldu",
    accept: "Nõustu",
    settings: "Küpsiste seaded",
  },
  signIn: {
    titleCheckout: "Logi sisse, et saada Pro",
    title: "Salvesta oma edusammud",
    leadCheckout: "Pro seotakse sinu kontoga. Makse avaneb kohe pärast sisselogimist.",
    lead: "Tasuta. Sinu tulemused on igas seadmes alles ja saad {summary}.",
    noPassword: "Kasuta olemasolevat kontot, uut parooli pole vaja.",
    error: "Sisselogimine ei õnnestunud. Palun proovi uuesti.",
    continueWith: "Jätka teenusega {provider}",
    redirecting: "Suunamine…",
    noProviders: "Sisselogimise viise pole veel seadistatud. Lisa {id} ja {secret} faili {env}.",
  },
  free: {
    total: { one: "{n} tasuta hinnatud vastus", other: "{n} tasuta hinnatud vastust" },
    week: { one: "{n} tasuta hinnatud vastus nädalas", other: "{n} tasuta hinnatud vastust nädalas" },
    day: { one: "{n} tasuta hinnatud vastus päevas", other: "{n} tasuta hinnatud vastust päevas" },
  },
  limit: {
    signedOut: {
      one: "Oled kasutanud {n} vastuse, mille saad ilma kontota. Logi sisse (see on tasuta), et saada veel {more} ja salvestada oma tulemused.",
      other:
        "Oled kasutanud {n} vastust, mille saad ilma kontota. Logi sisse (see on tasuta), et saada veel {more} ja salvestada oma tulemused.",
    },
    signedIn: {
      total: {
        one: "Oled kasutanud oma {n} tasuta hinnatud vastuse. Vali piiramatu Pro alates {price} €/kuus.",
        other: "Oled kasutanud oma {n} tasuta hinnatud vastust. Vali piiramatu Pro alates {price} €/kuus.",
      },
      week: {
        one: "Oled sel nädalal kasutanud oma {n} tasuta hinnatud vastuse. Vali piiramatu Pro alates {price} €/kuus või tule tagasi järgmisel nädalal.",
        other:
          "Oled sel nädalal kasutanud oma {n} tasuta hinnatud vastust. Vali piiramatu Pro alates {price} €/kuus või tule tagasi järgmisel nädalal.",
      },
      day: {
        one: "Oled täna kasutanud oma {n} tasuta hinnatud vastuse. Vali piiramatu Pro alates {price} €/kuus või tule tagasi homme.",
        other:
          "Oled täna kasutanud oma {n} tasuta hinnatud vastust. Vali piiramatu Pro alates {price} €/kuus või tule tagasi homme.",
      },
    },
  },
  usage: {
    anonOut: {
      one: "Oled kasutanud {n} vastuse, mille saad ilma kontota. <signin>Logi tasuta sisse</signin>, et saada veel {extra} ja säilitada oma tulemused, või <pro>vali piiramatu Pro</pro> alates {price} €/kuus.",
      other:
        "Oled kasutanud {n} vastust, mille saad ilma kontota. <signin>Logi tasuta sisse</signin>, et saada veel {extra} ja säilitada oma tulemused, või <pro>vali piiramatu Pro</pro> alates {price} €/kuus.",
    },
    anonLeft: {
      one: "Tasuta vastuseid ilma kontota alles: {remaining}/{n}. <signin>Logi sisse</signin>, et saada veel {extra}, või <pro>vali piiramatu Pro</pro> alates {price} €/kuus.",
      other:
        "Tasuta vastuseid ilma kontota alles: {remaining}/{n}. <signin>Logi sisse</signin>, et saada veel {extra}, või <pro>vali piiramatu Pro</pro> alates {price} €/kuus.",
    },
    out: {
      total: {
        one: "Oled kasutanud oma {n} tasuta hinnatud vastuse. <pro>Vali piiramatu Pro</pro> alates {price} €/kuus: iga vastus hinnatud, täielik tagasiside, statistika ja proovieksamid.",
        other:
          "Oled kasutanud oma {n} tasuta hinnatud vastust. <pro>Vali piiramatu Pro</pro> alates {price} €/kuus: iga vastus hinnatud, täielik tagasiside, statistika ja proovieksamid.",
      },
      week: {
        one: "Oled sel nädalal kasutanud oma {n} tasuta hinnatud vastuse. <pro>Vali piiramatu Pro</pro> alates {price} €/kuus: iga vastus hinnatud, täielik tagasiside, statistika ja proovieksamid.",
        other:
          "Oled sel nädalal kasutanud oma {n} tasuta hinnatud vastust. <pro>Vali piiramatu Pro</pro> alates {price} €/kuus: iga vastus hinnatud, täielik tagasiside, statistika ja proovieksamid.",
      },
      day: {
        one: "Oled täna kasutanud oma {n} tasuta hinnatud vastuse. <pro>Vali piiramatu Pro</pro> alates {price} €/kuus: iga vastus hinnatud, täielik tagasiside, statistika ja proovieksamid.",
        other:
          "Oled täna kasutanud oma {n} tasuta hinnatud vastust. <pro>Vali piiramatu Pro</pro> alates {price} €/kuus: iga vastus hinnatud, täielik tagasiside, statistika ja proovieksamid.",
      },
    },
    left: {
      total: {
        one: "Tasuta hinnatud vastuseid alles: {remaining}/{n}. <pro>Vali piiramatu kasutus</pro> alates {price} €/kuus.",
        other: "Tasuta hinnatud vastuseid alles: {remaining}/{n}. <pro>Vali piiramatu kasutus</pro> alates {price} €/kuus.",
      },
      week: {
        one: "Tasuta hinnatud vastuseid sel nädalal alles: {remaining}/{n}. <pro>Vali piiramatu kasutus</pro> alates {price} €/kuus.",
        other:
          "Tasuta hinnatud vastuseid sel nädalal alles: {remaining}/{n}. <pro>Vali piiramatu kasutus</pro> alates {price} €/kuus.",
      },
      day: {
        one: "Tasuta hinnatud vastuseid täna alles: {remaining}/{n}. <pro>Vali piiramatu kasutus</pro> alates {price} €/kuus.",
        other: "Tasuta hinnatud vastuseid täna alles: {remaining}/{n}. <pro>Vali piiramatu kasutus</pro> alates {price} €/kuus.",
      },
    },
  },
  upsell: {
    label: "Salvesta tulemus",
    title: "See tulemus on salvestatud ainult selles brauseris.",
    body: "Logi tasuta sisse, et hoida seda oma kontol ja näha seda igas seadmes.",
    bodyExtra: {
      one: "Logi tasuta sisse, et hoida seda oma kontol ja näha seda igas seadmes, ning saad veel {n} hinnatud vastuse.",
      other: "Logi tasuta sisse, et hoida seda oma kontol ja näha seda igas seadmes, ning saad veel {n} hinnatud vastust.",
    },
    cta: "Logi sisse ja salvesta",
  },
  pricing: {
    title: "Harjuta YKI-ks Pro-ga",
    lead: "Üks pakett, kolm makseviisi. Võimalused on igal juhul samad.",
    freePlan: "Tasuta pakett: {summary} (esimesed {anon} ilma kontota), osaline tagasiside.",
    billingMissing: "Arveldus pole veel seadistatud. Lisa {key} ja {secret} faili {env}.",
    monthly: {
      title: "Pro · Kuu",
      per: "/ kuu",
      note: "Tühista igal ajal.",
      cta: "Võta Pro kuuks",
    },
    yearly: {
      title: "Pro · Aasta",
      per: "/ aasta",
      note: "{price} € kuus — umbes 30% odavam kui kuupakett.",
      badge: "Parim hind",
      cta: "Võta Pro aastaks",
    },
    featureUnlimited: {
      total: "Piiramatult tehisintellekti hinnatud vastuseid (tasuta paketis {n})",
      week: "Piiramatult tehisintellekti hinnatud vastuseid (tasuta paketis {n} nädalas)",
      day: "Piiramatult tehisintellekti hinnatud vastuseid (tasuta paketis {n} päevas)",
    },
    features: [
      "Täielik tagasiside: kõik parandused ja sinu vastus lihvitult",
      "YKI tase, parandused ja näidisvastus iga kord",
      "Harjuta kõiki ülesandetüüpe nii tihti, kui soovid",
      "Edusammude statistika: veatüübid, oskused ja tasemed ülesandetüüpide kaupa",
      "Täielikud proovieksamid päris testi vormingus koos üldtasemega",
    ],
    currentManage: "Praegune pakett · Halda",
    switchInBilling: "Vaheta arvelduse seadetes",
    openingCheckout: "Makse avamine…",
    checkoutError: "Makset ei õnnestunud alustada. Palun proovi uuesti.",
    billingError: "Arveldust ei õnnestunud avada. Palun proovi uuesti.",
    footSignedIn: "Hinnad sisaldavad käibemaksu. Makseid töötleb turvaliselt Stripe.",
    footSignedOut:
      "Esmalt logid sisse (üks klõps Google'iga), et Pro oleks seotud sinu kontoga. Hinnad sisaldavad käibemaksu. Makseid töötleb turvaliselt Stripe.",
  },
  prepPass: {
    once: { one: "üks kord · {n} päev Pro-d", other: "üks kord · {n} päeva Pro-d" },
    runsUntil: {
      one: "Sinu pääse kehtib kuni {date}. Uus pääse lisab pärast seda {n} päeva.",
      other: "Sinu pääse kehtib kuni {date}. Uus pääse lisab pärast seda {n} päeva.",
    },
    pitch:
      "Kõik Pro võimalused eksamiks valmistumise ajaks. Maksa üks kord kaardi või MobilePayga. See ei uuene automaatselt.",
    buy: "Osta pääse",
    buyAnother: "Lisa veel üks pääse",
  },
};

export default et;
