import type en from "./en";

const et: typeof en = {
  view: {
    estimatedLevel: "Hinnanguline tase",
    meetsIntermediate: "Vastab kesktasemele",
    belowIntermediate: "Alla kesktaseme",
    yourRecording: "Sinu salvestis",
    wentWell: "Mis läks hästi",
    improveNext: "Mida järgmiseks parandada",
    polishedHeading: "Sinu vastus lihvituna",
    polishedIntro:
      "Sama sisu ja stiil, kuid keel on tõstetud YKI tasemele 4. Muudetud sõnad on alla joonitud.",
    noPolished: "Selle vastuse jaoks lihvitud versiooni ei loodud. Allpool on sinu vastuse tekst.",
    whatYouSaid: "Mida sa ütlesid",
    polished: "Lihvitud",
    corrections: "Parandused",
    becomes: "muutub",
    modelAnswer: "Näidisvastus",
    modelAnswerIntro: "Uus näidisvastus kesktasemel.",
    levelScale: "Tase {level} skaalal 1 kuni 6",
  },
  lock: {
    polishedTitle: "Vaata oma vastust lihvituna",
    polishedBody: "Pro kirjutab sinu enda vastuse ümber YKI tasemel 4 ja joonib iga muudatuse alla.",
    moreCorrections: {
      one: "Veel {n} parandus",
      other: "Veel {n} parandust",
    },
    correctionsBody: "Pro näitab kõiki parandusi: mida selle asemel öelda ja miks.",
    getPro: "Hangi Pro",
    fromPrice: "Alates {price} € kuus.",
  },
  statsToggle: {
    exclude: "Ära arvesta statistikas",
    include: "Arvesta statistikas",
    excludedNote: "Seda vastust sinu statistikas ei arvestata.",
    excludedBadge: "Statistikast väljas",
    error: "Muudatust ei õnnestunud salvestada. Kontrolli ühendust ja proovi uuesti.",
  },
  history: {
    eyebrow: "Ajalugu",
    title: "Sinu harjutused",
    intro: "Kuula oma salvestisi uuesti ja vaata üle kõik parandused.",
    introSignedIn:
      "Kuula oma salvestisi uuesti ja vaata üle kõik parandused. Tagasiside salvestatakse sinu kontole ja on nähtav igas seadmes. Salvestised jäävad seadmesse, kus need tegid.",
    introSignedOut:
      "Kuula oma salvestisi uuesti ja vaata üle kõik parandused. Harjutused on salvestatud ainult selles brauseris. Logi sisse, et hoida neid oma kontol ja näha neid igas seadmes.",
    seeStats: "Vaata statistikat",
    loadError: "Salvestatud harjutusi ei õnnestunud laadida.",
    openError: "Seda harjutust ei õnnestunud laadida. Kontrolli ühendust ja proovi uuesti.",
    deleteError: "Seda harjutust ei õnnestunud kustutada. Kontrolli ühendust ja proovi uuesti.",
    confirmDelete: "Kas kustutada see harjutus jäädavalt?",
    emptyTitle: "Harjutusi veel pole",
    emptyBody: "Tee üks kõneülesanne ja sinu salvestis, tase ning parandused ilmuvad siia.",
    startPracticing: "Alusta harjutamist",
    stats: {
      sessions: "Harjutused",
      averageLevel: "Keskmine tase",
      bestLevel: "Parim tase",
      timeSpeaking: "Rääkimise aeg",
    },
    belowIntermediate: "Alla kesktaseme",
    deleteSessionNamed: "Kustuta harjutus: {title}",
    delete: "Kustuta",
    allSessions: "Kõik harjutused",
    recordingUnavailable:
      "Salvestis pole siin saadaval. Salvestised jäävad seadmesse, kus need tegid.",
    deleteSession: "Kustuta harjutus",
    practiceNew: "Harjuta uut ülesannet",
  },
};

export default et;
