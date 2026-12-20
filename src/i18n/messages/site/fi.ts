import type en from "./en";

// Selkosuomi: short sentences and common words.
const fi: typeof en = {
  header: {
    mainNav: "Päävalikko",
    nav: {
      practice: "Harjoitus",
      guide: "Opas",
      mockExam: "Harjoituskoe",
      history: "Historia",
      stats: "Tilastot",
    },
  },
  footer: {
    tagline: "{name} — harjoittele YKI-testin keskitason puhumisen osakoetta.",
    privacyNote: "Äänitykset jäävät tähän selaimeen. Kirjaudu, niin näet palautteesi kaikilla laitteilla.",
    taskTypes: "Tehtävätyypit",
    more: "Lisää",
    guide: "Opas YKI-testin puhumisen osakokeeseen",
    pricing: "Hinnat",
    privacy: "Tietosuoja",
    terms: "Käyttöehdot",
  },
  account: {
    signIn: "Kirjaudu",
    menu: "Tilin valikko",
    signedIn: "Kirjautunut",
    planBilling: "Tilaus ja maksut",
    upgrade: "Ota Pro",
    fromPrice: "alkaen {price} €/kk",
    statistics: "Tilastot",
    mockExam: "Harjoituskoe",
    signOut: "Kirjaudu ulos",
  },
  consent: {
    region: "Evästeet",
    body: "Saammeko käyttää Google Ads -evästeitä? Niillä näemme, mitkä mainoksemme tuovat Pro-tilauksia. Sovellus toimii myös ilman niitä. <link>Tietosuojaseloste</link>",
    decline: "Kieltäydy",
    accept: "Hyväksy",
    settings: "Evästeasetukset",
  },
  signIn: {
    titleCheckout: "Kirjaudu ja ota Pro",
    title: "Tallenna edistymisesi",
    leadCheckout: "Pro liitetään tiliisi. Maksu avautuu heti, kun olet kirjautunut.",
    lead: "Ilmainen. Tuloksesi ovat tallessa kaikilla laitteilla, ja saat {summary}.",
    noPassword: "Käytä tiliä, joka sinulla jo on. Uutta salasanaa ei tarvita.",
    error: "Kirjautuminen ei onnistunut. Yritä uudelleen.",
    continueWith: "Jatka {provider}-tilillä",
    redirecting: "Siirrytään…",
    noProviders: "Kirjautumistapoja ei ole vielä asetettu. Lisää {id} ja {secret} tiedostoon {env}.",
  },
  free: {
    total: { one: "{n} ilmaisen arvioidun vastauksen", other: "{n} ilmaista arvioitua vastausta" },
    week: {
      one: "{n} ilmaisen arvioidun vastauksen viikossa",
      other: "{n} ilmaista arvioitua vastausta viikossa",
    },
    day: {
      one: "{n} ilmaisen arvioidun vastauksen päivässä",
      other: "{n} ilmaista arvioitua vastausta päivässä",
    },
  },
  limit: {
    signedOut: {
      one: "Olet käyttänyt {n} vastauksen, jonka saat ilman tiliä. Kirjaudu sisään (se on ilmaista). Saat {more} vastausta lisää, ja tuloksesi tallentuvat.",
      other:
        "Olet käyttänyt {n} vastausta, jotka saat ilman tiliä. Kirjaudu sisään (se on ilmaista). Saat {more} vastausta lisää, ja tuloksesi tallentuvat.",
    },
    signedIn: {
      total: {
        one: "Olet käyttänyt {n} ilmaisen arvioidun vastauksesi. Ota rajaton Pro alkaen {price} €/kk.",
        other: "Olet käyttänyt kaikki {n} ilmaista arvioitua vastaustasi. Ota rajaton Pro alkaen {price} €/kk.",
      },
      week: {
        one: "Olet käyttänyt tämän viikon {n} ilmaisen arvioidun vastauksen. Ota rajaton Pro alkaen {price} €/kk tai palaa ensi viikolla.",
        other:
          "Olet käyttänyt tämän viikon {n} ilmaista arvioitua vastausta. Ota rajaton Pro alkaen {price} €/kk tai palaa ensi viikolla.",
      },
      day: {
        one: "Olet käyttänyt tämän päivän {n} ilmaisen arvioidun vastauksen. Ota rajaton Pro alkaen {price} €/kk tai palaa huomenna.",
        other:
          "Olet käyttänyt tämän päivän {n} ilmaista arvioitua vastausta. Ota rajaton Pro alkaen {price} €/kk tai palaa huomenna.",
      },
    },
  },
  usage: {
    anonOut: {
      one: "Olet käyttänyt {n} vastauksen, jonka saat ilman tiliä. <signin>Kirjaudu ilmaiseksi</signin>, niin saat {extra} lisää ja tuloksesi tallentuvat. Tai <pro>ota rajaton Pro</pro> alkaen {price} €/kk.",
      other:
        "Olet käyttänyt {n} vastausta, jotka saat ilman tiliä. <signin>Kirjaudu ilmaiseksi</signin>, niin saat {extra} lisää ja tuloksesi tallentuvat. Tai <pro>ota rajaton Pro</pro> alkaen {price} €/kk.",
    },
    anonLeft: {
      one: "Ilmaisia vastauksia jäljellä ilman tiliä: {remaining}/{n}. <signin>Kirjaudu</signin>, niin saat {extra} lisää. Tai <pro>ota rajaton Pro</pro> alkaen {price} €/kk.",
      other:
        "Ilmaisia vastauksia jäljellä ilman tiliä: {remaining}/{n}. <signin>Kirjaudu</signin>, niin saat {extra} lisää. Tai <pro>ota rajaton Pro</pro> alkaen {price} €/kk.",
    },
    out: {
      total: {
        one: "Olet käyttänyt {n} ilmaisen arvioidun vastauksesi. <pro>Ota rajaton Pro</pro> alkaen {price} €/kk. Silloin jokainen vastaus arvioidaan, ja saat koko palautteen, tilastot ja harjoituskokeet.",
        other:
          "Olet käyttänyt kaikki {n} ilmaista arvioitua vastaustasi. <pro>Ota rajaton Pro</pro> alkaen {price} €/kk. Silloin jokainen vastaus arvioidaan, ja saat koko palautteen, tilastot ja harjoituskokeet.",
      },
      week: {
        one: "Olet käyttänyt tämän viikon {n} ilmaisen arvioidun vastauksen. <pro>Ota rajaton Pro</pro> alkaen {price} €/kk. Silloin jokainen vastaus arvioidaan, ja saat koko palautteen, tilastot ja harjoituskokeet.",
        other:
          "Olet käyttänyt tämän viikon {n} ilmaista arvioitua vastausta. <pro>Ota rajaton Pro</pro> alkaen {price} €/kk. Silloin jokainen vastaus arvioidaan, ja saat koko palautteen, tilastot ja harjoituskokeet.",
      },
      day: {
        one: "Olet käyttänyt tämän päivän {n} ilmaisen arvioidun vastauksen. <pro>Ota rajaton Pro</pro> alkaen {price} €/kk. Silloin jokainen vastaus arvioidaan, ja saat koko palautteen, tilastot ja harjoituskokeet.",
        other:
          "Olet käyttänyt tämän päivän {n} ilmaista arvioitua vastausta. <pro>Ota rajaton Pro</pro> alkaen {price} €/kk. Silloin jokainen vastaus arvioidaan, ja saat koko palautteen, tilastot ja harjoituskokeet.",
      },
    },
    left: {
      total: {
        one: "Ilmaisia arvioituja vastauksia jäljellä: {remaining}/{n}. <pro>Ota rajaton käyttö</pro> alkaen {price} €/kk.",
        other: "Ilmaisia arvioituja vastauksia jäljellä: {remaining}/{n}. <pro>Ota rajaton käyttö</pro> alkaen {price} €/kk.",
      },
      week: {
        one: "Ilmaisia arvioituja vastauksia jäljellä tällä viikolla: {remaining}/{n}. <pro>Ota rajaton käyttö</pro> alkaen {price} €/kk.",
        other:
          "Ilmaisia arvioituja vastauksia jäljellä tällä viikolla: {remaining}/{n}. <pro>Ota rajaton käyttö</pro> alkaen {price} €/kk.",
      },
      day: {
        one: "Ilmaisia arvioituja vastauksia jäljellä tänään: {remaining}/{n}. <pro>Ota rajaton käyttö</pro> alkaen {price} €/kk.",
        other:
          "Ilmaisia arvioituja vastauksia jäljellä tänään: {remaining}/{n}. <pro>Ota rajaton käyttö</pro> alkaen {price} €/kk.",
      },
    },
  },
  upsell: {
    label: "Tallenna tulos",
    title: "Tämä tulos on tallessa vain tässä selaimessa.",
    body: "Kirjaudu ilmaiseksi. Silloin tulos tallentuu tiliisi, ja näet sen kaikilla laitteilla.",
    bodyExtra: {
      one: "Kirjaudu ilmaiseksi. Silloin tulos tallentuu tiliisi, ja näet sen kaikilla laitteilla. Saat myös {n} arvioidun vastauksen lisää.",
      other:
        "Kirjaudu ilmaiseksi. Silloin tulos tallentuu tiliisi, ja näet sen kaikilla laitteilla. Saat myös {n} arvioitua vastausta lisää.",
    },
    cta: "Kirjaudu ja tallenna",
  },
  pricing: {
    title: "Valmistaudu YKI-testiin Prolla",
    lead: "Yksi tilaus, kolme tapaa maksaa. Samat ominaisuudet joka tavalla.",
    freePlan: "Ilmaisversio: {summary} (ensimmäiset {anon} ilman tiliä) ja osa palautteesta.",
    billingMissing: "Maksuja ei ole vielä asetettu. Lisää {key} ja {secret} tiedostoon {env}.",
    monthly: {
      title: "Pro · Kuukausi",
      per: "/ kk",
      note: "Voit lopettaa milloin vain.",
      cta: "Ota Pro kuukaudeksi",
    },
    yearly: {
      title: "Pro · Vuosi",
      per: "/ vuosi",
      note: "{price} € kuukaudessa. Noin 30 % halvempi kuin kuukausitilaus.",
      badge: "Edullisin",
      cta: "Ota Pro vuodeksi",
    },
    featureUnlimited: {
      total: "Rajattomasti tekoälyn arvioimia vastauksia (ilmaisessa {n})",
      week: "Rajattomasti tekoälyn arvioimia vastauksia (ilmaisessa {n} viikossa)",
      day: "Rajattomasti tekoälyn arvioimia vastauksia (ilmaisessa {n} päivässä)",
    },
    features: [
      "Koko palaute: kaikki korjaukset ja vastauksesi paranneltuna",
      "YKI-taso, korjaukset ja mallivastaus joka kerta",
      "Kaikki tehtävätyypit niin usein kuin haluat",
      "Tilastot edistymisestä: virhetyypit, taidot ja tasot tehtävätyypeittäin",
      "Kokonaiset harjoituskokeet oikean testin muodossa ja kokonaistaso",
    ],
    currentManage: "Nykyinen tilaus · Hallitse",
    switchInBilling: "Vaihda maksuasetuksissa",
    openingCheckout: "Avataan maksua…",
    checkoutError: "Maksun aloitus ei onnistunut. Yritä uudelleen.",
    billingError: "Maksuasetukset eivät auenneet. Yritä uudelleen.",
    footSignedIn: "Hinnat sisältävät arvonlisäveron. Stripe käsittelee maksut turvallisesti.",
    footSignedOut:
      "Kirjaudut ensin (yksi klikkaus Googlella). Näin Pro liitetään tiliisi. Hinnat sisältävät arvonlisäveron. Stripe käsittelee maksut turvallisesti.",
  },
  prepPass: {
    once: { one: "kerran · {n} päivä Prota", other: "kerran · {n} päivää Prota" },
    runsUntil: {
      one: "Passisi on voimassa {date} asti. Uusi passi lisää {n} päivän sen jälkeen.",
      other: "Passisi on voimassa {date} asti. Uusi passi lisää {n} päivää sen jälkeen.",
    },
    pitch: "Kaikki Pron ominaisuudet ennen koetta. Maksa kerran kortilla tai MobilePaylla. Tilaus ei jatku itsestään.",
    buy: "Osta passi",
    buyAnother: "Osta toinen passi",
  },
};

export default fi;
