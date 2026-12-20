import type en from "./en";

// Selkosuomi: short sentences and common words.
const fi: typeof en = {
  hero: {
    eyebrow: "YKI · Keskitaso 3–4",
    lead: "Harjoittele YKI-testin puhumisen osaa. Tekoäly arvioi vastauksesi asteikolla 1–6. Se kertoo myös, mitä voit parantaa.",
    startRandom: "Aloita satunnainen tehtävä",
    browseAll: "Katso kaikki tehtävät",
    free: {
      one: "Ilmaiseksi: {n} arvioitu vastaus. Ensimmäiset {anon} voit tehdä ilman tiliä. <pro>Pro</pro> on rajaton. Se maksaa alkaen {price} € kuukaudessa. Prossa on koko palaute, tilastot ja harjoituskokeet.",
      other:
        "Ilmaiseksi: {n} arvioitua vastausta. Ensimmäiset {anon} voit tehdä ilman tiliä. <pro>Pro</pro> on rajaton. Se maksaa alkaen {price} € kuukaudessa. Prossa on koko palaute, tilastot ja harjoituskokeet.",
    },
    steps: [
      {
        title: "Valitse tehtävä",
        text: "Kerronta, mielipide, tilanne tai puhelu. Nämä ovat YKI-testin puhumisen neljä tehtävätyyppiä.",
      },
      {
        title: "Nauhoita vastaus",
        text: "Voit ensin miettiä vähän aikaa. Sitten puhut. Ajat ovat samat kuin oikeassa kokeessa.",
      },
      {
        title: "Saat tasosi",
        text: "Saat tason 1–6, korjaukset lauseisiin, paremman version vastauksestasi ja vinkkejä.",
      },
    ],
  },
  sample: {
    label: "Esimerkki tekoälyn arviosta",
    title: "Esimerkkitulos",
    level: "Arvioitu taso",
    meets: "Vastaa keskitasoa",
    correction: "Korjaus",
  },
  browser: {
    heading: "Tehtävät",
    count: {
      one: "{n} kokeen kaltainen aihe neljässä tehtävätyypissä.",
      other: "{n} kokeen kaltaista aihetta neljässä tehtävätyypissä.",
    },
    completed: "Tehty",
    tabsLabel: "Tehtävätyyppi",
    timing: "Miettimisaika {prep} s, puheaika {speak}.",
    howTo: "Näin vastaat {category}-tehtäviin",
    search: "Hae aiheita",
    hideCompleted: "Piilota tehdyt",
    randomTopic: "Satunnainen aihe",
    noMatch: "Haulla ei löytynyt aiheita.",
    noMatchHint: "Kokeile toista sanaa tai tyhjennä haku.",
    allDone: "Olet tehnyt kaikki tämän osan aiheet.",
    allDoneHint: "Poista valinta ”Piilota tehdyt”, niin voit harjoitella niitä uudelleen.",
  },
  task: {
    completed: "Tehty",
    completedAria: "Tehty: {title}",
    markDone: "Merkitse tehdyksi",
    markNotDone: "Merkitse tekemättömäksi",
    allTasks: "Kaikki {category}-tehtävät",
    ideas: "Ideoita vastaukseen",
    thinkingTime: "Miettimisaika",
    speakingTime: "Puheaika",
    seconds: { one: "{n} sekunti", other: "{n} sekuntia" },
    about: "noin {time}",
  },
  notes: {
    label: "Muistiinpanot",
    clear: "Tyhjennä",
    placeholder: "Kirjoita tähän sanoja ja fraaseja, joita haluat käyttää. Ne näkyvät, kun puhut.",
  },
  steps: {
    label: "Vaiheet",
    prepare: "Valmistaudu",
    speak: "Puhu",
    feedback: "Palaute",
    item: "{n}. {label}",
  },
  recorder: {
    label: "Nauhoitus",
    recording: "Nauhoitetaan",
    pastTime: "Suositeltu aika on mennyt yli",
    ofAbout: "tavoite noin {time}",
    analysing: "Analysoidaan",
    moment: "Tämä kestää hetken",
    transcribing: "Puhettasi muutetaan tekstiksi",
    rating: "Vastaustasi arvioidaan",
    startSpeaking: "Aloita puhuminen",
    takeThinking: "Mieti ensin ({n} s)",
    examNote: "Kokeessa nauhoitus alkaa itse,{br} kun miettimisaika loppuu.",
    startNow: "Aloita puhuminen nyt",
    autoStart: "Nauhoitus alkaa itse, kun aika on 0:00.",
    stop: "Lopeta ja katso palaute",
    speakNaturally: "Puhu rauhassa. Pienet virheet eivät haittaa.",
  },
  mobile: {
    thinkAria: { one: "Mieti ensin ({n} sekunti)", other: "Mieti ensin ({n} sekuntia)" },
    think: "Mieti {n} s",
    thinking: "Miettimisaika",
    startNow: "Aloita nyt",
  },
  result: {
    tryAgain: "Yritä uudelleen",
    nextTask: "Seuraava tehtävä",
    savedHistory: "Tallennettu historiaasi.",
    savedBrowser: "Tallennettu tähän selaimeen.",
  },
  errors: {
    microphone: "Mikrofoni ei toiminut. Salli mikrofoni selaimessa ja yritä uudelleen.",
    silence: "Emme kuulleet mitään. Tarkista mikrofoni ja yritä uudelleen.",
    tooLong: "Nauhoitus on liian pitkä. Puhu enintään muutama minuutti.",
    network: "Puheentunnistukseen ei saatu yhteyttä. Tarkista verkkoyhteys ja yritä uudelleen.",
    transcribeLimit: "Olet käyttänyt tämän päivän nauhoitukset. Tule takaisin huomenna.",
  },
  player: {
    label: "Oma nauhoitus",
    play: "Toista",
    pause: "Tauko",
    seek: "Siirry kohtaan",
    position: "{current} / {total}",
    speed: "Toistonopeus",
    speedAria: "Toistonopeus {speed}×",
  },
};

export default fi;
