import type en from "./en";

const fi: typeof en = {
  label: "Harjoituskoe · Pro",
  sections: {
    kerronta: {
      name: "Kertominen",
      inSentence: "kertominen",
      description: "Kerrot yksin tutusta aiheesta.",
    },
    puhelu: {
      name: "Keskustelut",
      inSentence: "keskustelut",
      description: "Kaksi keskustelua. Esimerkiksi puhelu, jossa hoidat jonkin asian.",
    },
    tilanne: {
      name: "Tilanteet",
      inSentence: "tilanteet",
      description: "Vastaat nopeasti lyhyisiin arjen tilanteisiin. Jokaiseen on noin puoli minuuttia.",
    },
    mielipide: {
      name: "Puheenvuoro",
      inSentence: "puheenvuoro",
      description: "Kerrot mielipiteesi aiheesta ja perustelet sen.",
    },
  },
  format: {
    heading: "Kokeen rakenne",
    taskCount: { one: "{n} tehtävä", other: "{n} tehtävää" },
    taskSingle: "Tehtävä {n}",
    taskRange: "Tehtävät {first}–{last}",
    timing: "{prep} aikaa miettiä, {speak} aikaa puhua",
    seconds: "{n} s",
    minutes: "{n} min",
    each: "Jokaisessa: {timing}",
    totalMinutes: { one: "(yhteensä {n} minuutti)", other: "(yhteensä {n} minuuttia)" },
    summary:
      "{count} tehtävää, noin {minutes} minuuttia miettimistä ja puhumista. Järjestys on sama kuin keskitason puhumisen kokeessa.",
  },
  locked: {
    title: "Harjoittele koko puhumisen koe",
    lead: "Harjoituskokeessa teet keskitason puhumisen kokeen kaikki neljä osaa peräkkäin. Aikaa on yhtä paljon kuin oikeassa kokeessa. Lopuksi saat kokonaistason 1–6 ja palautteen jokaisesta vastauksesta. Koe kestää noin {minutes} minuuttia. Se kuuluu Pro-tilaukseen.",
    getPro: "Hanki Pro",
    practiseSingle: "Harjoittele yksittäisiä tehtäviä",
    priceFrom: "Pro alkaen {price} € / kk.",
    alreadyPro: "Onko sinulla jo Pro? <link>Kirjaudu sisään</link>",
  },
  intro: {
    title: "Tee koko puhumisen koe alusta loppuun",
    lead: "Keskitason puhumisen kokeen kaikki neljä osaa kerralla. Tehtävät ovat joka kerta uusia. Lopuksi saat kokonaistason ja palautteen jokaisesta vastauksesta.",
    beforeHeading: "Ennen kuin aloitat",
    tips: {
      quiet:
        "Varaa noin {minutes} minuuttia ja hiljainen paikka. Koetta ei voi pysäyttää, kuten ei oikeassakaan kokeessa.",
      automatic:
        "Nauhoitus alkaa itsestään, kun miettimisaika loppuu. Se loppuu, kun puhumisaika loppuu.",
      speakUp: "Sano jotain jokaisessa tehtävässä. Lyhyt vastaus on parempi kuin hiljaisuus.",
      background:
        "Vastaukset arvioidaan sillä aikaa, kun jatkat. Sinun ei tarvitse odottaa tehtävien välillä.",
    },
    start: "Aloita harjoituskoe",
    micNote: "Selain kysyy lupaa käyttää mikrofonia.",
    micError: "Mikrofonia ei voitu käyttää. Salli mikrofoni selaimessa ja yritä uudelleen.",
  },
  exam: {
    progress: "Harjoituskoe · Tehtävä {n}/{total}",
    quit: "Lopeta koe",
    confirmQuit: "Haluatko lopettaa harjoituskokeen? Vastaukset, jotka olet jo antanut, jäävät historiaan.",
    timer: "Ajastin",
    recording: "Nauhoitus",
    thinking: "Miettimisaika",
    stopsOnItsOwn: "Nauhoitus loppuu itsestään, kun aika loppuu.",
    startsOnItsOwn: "Nauhoitus alkaa itsestään, kun aika on 0:00.",
    finishAndGoOn: "Lopeta ja jatka",
    finishExam: "Lopeta koe",
    startNow: "Aloita puhuminen nyt",
    part: "Osa {part} · {name}",
    partOf: "Osa {part} · {name} · {index}/{count}",
  },
  results: {
    label: "Harjoituskoe · Tulokset",
    title: "Puhumisen tulos",
    rating: "Vastauksia arvioidaan",
    progress: "{settled}/{total} vastausta arvioitu. Tämä kestää noin minuutin.",
    noneRated: "Yhtään vastausta ei voitu arvioida. Yritä uudelleen alla.",
    someFailed: {
      one: "Yhtä vastausta ei voitu arvioida. Sitä ei lasketa kokonaistasoon. Yritä uudelleen alla.",
      other: "{n} vastausta ei voitu arvioida. Niitä ei lasketa kokonaistasoon. Yritä uudelleen alla.",
    },
    everyAnswer: "Kaikki vastaukset",
    viewHistory: "Katso historia",
    again: "Tee uusi harjoituskoe",
    overall: "Kokonaistaso",
    meets: "Keskitaso on saavutettu",
    below: "Alle keskitason",
    solidPass: "Selvästi keskitasolla",
    pass: "Keskitasolla",
    notYet: "Ei vielä keskitasolla",
    average: "Neljän osan keskiarvo: {average}. Jokainen osa on yhtä tärkeä.",
    // The part names are already Finnish, so no translation in brackets.
    spread: "Paras osasi oli {best}. Eniten harjoittelua tarvitsee {worst}.",
    ratingStatus: "Arvioidaan",
    noSpeech: "Ei puhetta · 1 / 6",
    notRated: "Ei arvioitu",
    silentNote: "Emme kuulleet tässä vastauksessa mitään. Siksi se on tasoa 1.",
    retry: "Arvioi uudelleen",
  },
  errors: {
    freeLimit: "Olet käyttänyt ilmaiset arvioidut vastauksesi. Pro-tilauksella vastauksia on rajattomasti.",
    signInRequired:
      "Olet käyttänyt vastaukset, jotka saa ilman tiliä. Kirjaudu sisään (se on ilmaista). Silloin saat lisää vastauksia, ja tuloksesi tallentuvat.",
    transcribeLimit: "Tämän päivän nauhoitukset on käytetty. Tule takaisin huomenna.",
  },
};

export default fi;
