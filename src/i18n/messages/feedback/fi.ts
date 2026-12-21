import type en from "./en";

const fi: typeof en = {
  view: {
    estimatedLevel: "Arvioitu taso",
    meetsIntermediate: "Keskitaso on saavutettu",
    belowIntermediate: "Alle keskitason",
    yourRecording: "Oma äänitys",
    wentWell: "Mikä meni hyvin",
    improveNext: "Mitä voit parantaa",
    polishedHeading: "Vastauksesi paremmalla kielellä",
    polishedIntro:
      "Sisältö ja tyyli ovat samat, mutta kieli on YKI-tason 4 kieltä. Muutetut sanat on alleviivattu.",
    noPolished: "Tähän vastaukseen ei tehty parannettua versiota. Näet alla oman vastauksesi tekstinä.",
    whatYouSaid: "Mitä sanoit",
    polished: "Parannettu",
    corrections: "Korjaukset",
    becomes: "muuttuu muotoon",
    modelAnswer: "Mallivastaus",
    modelAnswerIntro: "Uusi esimerkkivastaus keskitasolla.",
    levelScale: "Taso {level} asteikolla 1–6",
  },
  lock: {
    polishedTitle: "Katso vastauksesi paremmalla kielellä",
    polishedBody: "Pro kirjoittaa oman vastauksesi YKI-tasolle 4 ja alleviivaa jokaisen muutoksen.",
    moreCorrections: {
      one: "{n} korjaus lisää",
      other: "{n} korjausta lisää",
    },
    correctionsBody: "Pro näyttää kaikki korjaukset. Näet, mitä voit sanoa sen sijaan ja miksi.",
    getPro: "Hanki Pro",
    fromPrice: "Alkaen {price} € / kk.",
  },
  statsToggle: {
    exclude: "Älä laske tilastoihin",
    include: "Laske tilastoihin",
    excludedNote: "Tätä vastausta ei lasketa tilastoihisi.",
    excludedBadge: "Ei tilastoissa",
    error: "Muutosta ei voitu tallentaa. Tarkista yhteys ja yritä uudelleen.",
  },
  history: {
    eyebrow: "Historia",
    title: "Sinun harjoituksesi",
    intro: "Kuuntele äänityksesi uudelleen ja katso kaikki korjaukset.",
    introSignedIn:
      "Kuuntele äänityksesi uudelleen ja katso kaikki korjaukset. Palaute tallentuu tiliisi, ja näet sen millä laitteella tahansa. Äänitys jää laitteeseen, jolla teit sen.",
    introSignedOut:
      "Kuuntele äänityksesi uudelleen ja katso kaikki korjaukset. Harjoitukset tallentuvat vain tähän selaimeen. Kirjaudu sisään, niin ne tallentuvat tiliisi ja näet ne millä laitteella tahansa.",
    seeStats: "Katso tilastot",
    loadError: "Tallennettuja harjoituksia ei voitu ladata.",
    openError: "Harjoitusta ei voitu ladata. Tarkista nettiyhteys ja yritä uudelleen.",
    deleteError: "Harjoitusta ei voitu poistaa. Tarkista nettiyhteys ja yritä uudelleen.",
    confirmDelete: "Haluatko poistaa tämän harjoituksen? Sitä ei voi palauttaa.",
    emptyTitle: "Ei vielä harjoituksia",
    emptyBody: "Tee puhetehtävä. Sen jälkeen äänitys, taso ja korjaukset näkyvät tässä.",
    startPracticing: "Aloita harjoittelu",
    stats: {
      sessions: "Harjoitukset",
      averageLevel: "Tason keskiarvo",
      bestLevel: "Paras taso",
      timeSpeaking: "Puheaika",
    },
    belowIntermediate: "Alle keskitason",
    deleteSessionNamed: "Poista harjoitus: {title}",
    delete: "Poista",
    allSessions: "Kaikki harjoitukset",
    recordingUnavailable:
      "Äänitys ei ole saatavilla tässä. Äänitys jää laitteeseen, jolla teit sen.",
    deleteSession: "Poista harjoitus",
    practiceNew: "Harjoittele uutta tehtävää",
  },
};

export default fi;
