import type en from "./en";

const et: typeof en = {
  label: "Proovieksam · Pro",
  sections: {
    kerronta: {
      name: "Jutustamine",
      inSentence: "jutustamine",
      description: "Räägi iseseisvalt tuttaval teemal.",
    },
    puhelu: {
      name: "Vestlused",
      inSentence: "vestlused",
      description: "Kaks simuleeritud vestlust, näiteks telefonikõned mõne asja ajamiseks.",
    },
    tilanne: {
      name: "Olukorrad",
      inSentence: "olukorrad",
      description: "Reageeri kiiresti lühikestele igapäevaolukordadele, umbes pool minutit igaühele.",
    },
    mielipide: {
      name: "Arvamus",
      inSentence: "arvamus",
      description: "Avalda teemal oma arvamust ja põhjenda seda.",
    },
  },
  format: {
    heading: "Ülesehitus",
    taskCount: { one: "{n} ülesanne", other: "{n} ülesannet" },
    taskSingle: "Ülesanne {n}",
    taskRange: "Ülesanded {first}–{last}",
    timing: "{prep} mõtlemiseks, {speak} rääkimiseks",
    seconds: "{n} s",
    minutes: "{n} min",
    each: "Igaüks: {timing}",
    totalMinutes: { one: "(kokku {n} minut)", other: "(kokku {n} minutit)" },
    summary:
      "{count} ülesannet, umbes {minutes} minutit mõtlemist ja rääkimist. Järjekord on sama nagu kesktaseme suulisel eksamil.",
  },
  locked: {
    title: "Harjuta kogu suulist eksamit",
    lead: "Proovieksamis teed kõik kesktaseme suulise eksami neli osa järjest ja sama ajastusega nagu päris eksamil. Lõpus saad üldtaseme vahemikus 1–6 ja täieliku tagasiside igale vastusele. See võtab umbes {minutes} minutit ja kuulub Pro paketti.",
    getPro: "Hangi Pro",
    practiseSingle: "Harjuta üksikuid ülesandeid",
    priceFrom: "Pro alates {price} € kuus.",
    alreadyPro: "Sul on juba Pro? <link>Logi sisse</link>",
  },
  intro: {
    title: "Tee suuline eksam algusest lõpuni",
    lead: "Kõik kesktaseme suulise eksami neli osa ühe korraga, iga kord uute ülesannetega. Lõpus saad üldtaseme ja täieliku tagasiside igale vastusele.",
    beforeHeading: "Enne alustamist",
    tips: {
      quiet:
        "Leia umbes {minutes} minutiks vaikne koht. Pausinuppu pole, täpselt nagu päris eksamil.",
      automatic:
        "Salvestus algab ise, kui mõtlemisaeg lõpeb, ja peatub, kui rääkimisaeg on täis.",
      speakUp: "Ütle igas ülesandes midagi. Lühike vastus annab rohkem punkte kui vaikus.",
      background:
        "Vastuseid hinnatakse taustal, kuni sa jätkad, nii et ülesannete vahel ei pea ootama.",
    },
    start: "Alusta proovieksamit",
    micNote: "Brauser küsib luba mikrofoni kasutamiseks.",
    micError: "Mikrofoni ei saanud kasutada. Luba brauseris mikrofoni kasutamine ja proovi uuesti.",
  },
  exam: {
    progress: "Proovieksam · Ülesanne {n}/{total}",
    quit: "Lõpeta eksam",
    confirmQuit: "Kas lõpetad proovieksami? Juba antud vastused jäävad sinu ajalukku.",
    timer: "Taimer",
    recording: "Salvestamine",
    thinking: "Mõtlemisaeg",
    stopsOnItsOwn: "Salvestus peatub ise, kui aeg on täis.",
    startsOnItsOwn: "Salvestus algab ise ajal 0:00.",
    finishAndGoOn: "Lõpeta ja jätka",
    finishExam: "Lõpeta eksam",
    startNow: "Alusta rääkimist kohe",
    part: "Osa {part} · {name}",
    partOf: "Osa {part} · {name} · {index}/{count}",
  },
  results: {
    label: "Proovieksam · Tulemused",
    title: "Sinu suulise eksami tulemus",
    rating: "Hindame sinu vastuseid",
    progress: "Hinnatud {settled}/{total} vastust. See võtab umbes minuti.",
    noneRated: "Ühtegi vastust ei õnnestunud hinnata. Proovi allpool uuesti.",
    someFailed: {
      one: "{n} vastust ei õnnestunud hinnata ja see jääb üldtasemest välja. Proovi allpool uuesti.",
      other: "{n} vastust ei õnnestunud hinnata ja need jäävad üldtasemest välja. Proovi allpool uuesti.",
    },
    everyAnswer: "Kõik vastused",
    viewHistory: "Vaata ajalugu",
    again: "Tee uus proovieksam",
    overall: "Üldtase",
    meets: "Vastab kesktasemele",
    below: "Alla kesktaseme",
    solidPass: "Kindlalt kesktasemel",
    pass: "Kesktasemel",
    notYet: "Veel mitte kesktasemel",
    average: "Nelja osa keskmine: {average}. Iga osa loeb võrdselt.",
    spread:
      "Sinu tugevaim osa oli {best} ({bestName}) ja kõige rohkem harjutamist vajab {worst} ({worstName}).",
    ratingStatus: "Hindamisel",
    noSpeech: "Kõnet pole · 1 / 6",
    notRated: "Hindamata",
    silentNote: "Me ei kuulnud selles vastuses midagi, seega loetakse see tasemeks 1.",
    retry: "Hinda uuesti",
  },
  errors: {
    freeLimit: "Oled oma tasuta hinnatud vastused ära kasutanud. Pro-ga on vastuseid piiramatult.",
    signInRequired:
      "Oled ära kasutanud vastused, mida saab ilma kontota. Logi sisse (see on tasuta), et saada juurde ja oma tulemused salvestada.",
    transcribeLimit: "Oled jõudnud tänase salvestuste piirini. Tule homme tagasi.",
  },
};

export default et;
