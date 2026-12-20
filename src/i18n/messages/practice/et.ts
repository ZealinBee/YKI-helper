import type en from "./en";

const et: typeof en = {
  hero: {
    eyebrow: "YKI · Kesktase 3–4",
    lead: "Harjuta YKI eksami suulist osa. Tehisintellekt hindab sinu vastust skaalal 1–6 ja ütleb, mida parandada.",
    startRandom: "Alusta juhusliku ülesandega",
    browseAll: "Vaata kõiki ülesandeid",
    free: {
      one: "Tasuta: {n} hinnatud vastus, esimesed {anon} ilma kontota. <pro>Pro</pro> on piiramatu alates {price} € kuus ning sisaldab täielikku tagasisidet, statistikat ja proovieksameid.",
      other:
        "Tasuta: {n} hinnatud vastust, esimesed {anon} ilma kontota. <pro>Pro</pro> on piiramatu alates {price} € kuus ning sisaldab täielikku tagasisidet, statistikat ja proovieksameid.",
    },
    steps: [
      {
        title: "Vali ülesanne",
        text: "Jutustamine, arvamus, olukord või telefonikõne: YKI suulise osa neli ülesandetüüpi.",
      },
      {
        title: "Salvesta oma vastus",
        text: "Võta soovi korral mõtlemisaeg, siis räägi. Ajad on samad mis päris eksamil.",
      },
      {
        title: "Saa teada oma tase",
        text: "Tase 1–6, lausehaaval parandused, lihvitud versioon sinu vastusest ja nõuanded.",
      },
    ],
  },
  sample: {
    label: "Näide tehisintellekti hinnangust",
    title: "Näidistulemus",
    level: "Hinnanguline tase",
    meets: "Vastab kesktasemele",
    correction: "Parandus",
  },
  browser: {
    heading: "Ülesanded",
    count: {
      one: "{n} eksamilaadne teema neljas ülesandetüübis.",
      other: "{n} eksamilaadset teemat neljas ülesandetüübis.",
    },
    completed: "Tehtud",
    tabsLabel: "Ülesande tüüp",
    timing: "Mõtlemisaeg {prep} s, rääkimisaeg {speak}.",
    howTo: "Kuidas vastata {category}-ülesannetele",
    search: "Otsi teemasid",
    hideCompleted: "Peida tehtud",
    randomTopic: "Juhuslik teema",
    noMatch: "Otsingule ei vasta ükski teema.",
    noMatchHint: "Proovi teist sõna või tühjenda otsing.",
    allDone: "Oled kõik siinsed teemad läbi teinud.",
    allDoneHint: "Lülita „Peida tehtud” välja, et neid uuesti harjutada.",
  },
  task: {
    completed: "Tehtud",
    completedAria: "Tehtud: {title}",
    markDone: "Märgi tehtuks",
    markNotDone: "Märgi tegemata",
    allTasks: "Kõik {category}-ülesanded",
    ideas: "Ideid vastuseks",
    thinkingTime: "Mõtlemisaeg",
    speakingTime: "Rääkimisaeg",
    seconds: { one: "{n} sekund", other: "{n} sekundit" },
    about: "umbes {time}",
  },
  notes: {
    label: "Sinu märkmed",
    clear: "Tühjenda",
    placeholder: "Kirjuta üles märksõnad ja fraasid, mida kasutada. Need jäävad siia ka rääkimise ajaks.",
  },
  steps: {
    label: "Edenemine",
    prepare: "Valmistu",
    speak: "Räägi",
    feedback: "Tagasiside",
    item: "{n}. {label}",
  },
  recorder: {
    label: "Salvesti",
    recording: "Salvestab",
    pastTime: "Soovitatud aeg on läbi",
    ofAbout: "soovitus umbes {time}",
    analysing: "Analüüsimine",
    moment: "See võtab hetke",
    transcribing: "Sinu kõne muudetakse tekstiks",
    rating: "Sinu vastust hinnatakse",
    startSpeaking: "Alusta rääkimist",
    takeThinking: "Võta mõtlemisaeg ({n} s)",
    examNote: "Eksamil algab salvestus automaatselt,{br} kui mõtlemisaeg lõpeb.",
    startNow: "Alusta rääkimist kohe",
    autoStart: "Salvestus algab automaatselt, kui taimer jõuab 0:00-ni.",
    stop: "Lõpeta ja saa tagasiside",
    speakNaturally: "Räägi loomulikult. Väikesed vead pole probleem.",
  },
  mobile: {
    thinkAria: {
      one: "Võta mõtlemisaeg ({n} sekund)",
      other: "Võta mõtlemisaeg ({n} sekundit)",
    },
    think: "Mõtle {n} s",
    thinking: "Mõtlemine",
    startNow: "Alusta kohe",
  },
  result: {
    tryAgain: "Proovi uuesti",
    nextTask: "Järgmine ülesanne",
    savedHistory: "Salvestatud sinu ajalukku.",
    savedBrowser: "Salvestatud selles brauseris.",
  },
  errors: {
    microphone:
      "Mikrofoni ei õnnestunud kasutada. Luba brauseris juurdepääs mikrofonile ja proovi uuesti.",
    silence: "Me ei kuulnud midagi. Kontrolli mikrofoni ja proovi uuesti.",
    tooLong: "Salvestus on liiga pikk. Palun hoia vastus mõne minuti piires.",
    network:
      "Kõnetuvastusteenusega ei saanud ühendust. Kontrolli internetiühendust ja proovi uuesti.",
    transcribeLimit: "Oled jõudnud tänase salvestuste limiidini. Tule homme tagasi.",
  },
  player: {
    label: "Sinu salvestus",
    play: "Esita",
    pause: "Paus",
    seek: "Keri",
    position: "{current} / {total}",
    speed: "Taasesituse kiirus",
    speedAria: "Taasesituse kiirus {speed}×",
  },
};

export default et;
