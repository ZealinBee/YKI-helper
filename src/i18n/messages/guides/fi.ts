import { pluralForms } from "../../i18n";
import type en from "./en";

const fi: typeof en = {
  seconds: "{n} s",

  taskTypes: {
    kerronta: {
      heading: "Kerrontatehtävät",
      intro:
        "Kerrontatehtävässä puhut yksin tutusta aiheesta, esimerkiksi kodista, harrastuksesta, matkasta tai tärkeästä ihmisestä. Saat ensin aikaa miettiä. Sitten puhut yhtäjaksoisesti, ja vastauksesi tallennetaan.",
      tips: {
        shape: {
          title: "Tee vastaukselle selvä rakenne",
          text: "Kerro ensimmäisessä lauseessa, mistä puhut. Kerro sitten kahdesta tai kolmesta asiasta ja anna yksityiskohtia. Lopeta lyhyeen loppulauseeseen.",
        },
        outline: {
          title: "Käytä apukysymyksiä runkona",
          text: "Tehtävän alla olevat apukysymykset kertovat, mitä arvioija haluaa kuulla. Vastaa jokaiseen kysymykseen järjestyksessä. Silloin sinulla on aina jotain sanottavaa.",
        },
        connect: {
          title: "Yhdistä lauseet",
          text: "Sidesanat tekevät puheesta sujuvaa. Ne näyttävät myös, että osaat tehdä keskitason rakenteita.",
        },
        tenses: {
          title: "Muista oikea aikamuoto",
          text: "Kun kerrot menneestä, käytä imperfektiä. Preesensin ja imperfektin sekoittaminen on yksi yleisimmistä virheistä kerrontatehtävissä.",
        },
      },
    },
    mielipide: {
      heading: "Mielipidetehtävät",
      intro:
        "Mielipidetehtävässä kerrot oman mielipiteesi jostakin aiheesta ja perustelet sen. Aihe voi olla esimerkiksi etätyö, puhelimet koulussa tai asuminen kaupungissa tai maalla. Arvioija kuuntelee, onko mielipiteesi selvä ja onko sinulla perusteluja.",
      tips: {
        opinionFirst: {
          title: "Kerro mielipiteesi ensin",
          text: "Sano mielipiteesi heti ensimmäisessä lauseessa. Silloin arvioija tietää, mitä mieltä olet.",
        },
        reasons: {
          title: "Anna kaksi tai kolme perustelua",
          text: "Anna jokaiselle perustelulle lyhyt esimerkki arkielämästä. Perustelut ja esimerkit nostavat vastauksen tasolta 3 tasolle 4.",
        },
        otherSide: {
          title: "Kerro myös toisesta näkökulmasta",
          text: "Kun mainitset lyhyesti myös toisen mielipiteen, näytät, että osaat käyttää monipuolista kieltä.",
        },
        conclusion: {
          title: "Lopeta yhteenvetoon",
          text: "Sano lopuksi mielipiteesi vielä kerran yhdellä lauseella.",
        },
      },
    },
    tilanne: {
      heading: "Tilannetehtävät",
      intro:
        "Tilannetehtävässä kuulet lyhyen arkisen tilanteen. Vastaat niin kuin olisit oikeasti tilanteessa: pyydät apua apteekissa, pyydät anteeksi naapurilta tai vastaat ystävälle. Miettimisaika ja puheaika ovat lyhyitä, joten vastaa nopeasti ja luontevasti.",
      tips: {
        act: {
          title: "Toimi, älä kuvaile",
          text: "Puhu tilanteen ihmiselle, älä puhu tilanteesta. Sano se, mitä oikeasti sanoisit.",
        },
        brief: {
          title: "Lyhyesti mutta kokonaan",
          text: "Kaksi tai kolme lausetta riittää yleensä. Lauseiden pitää kuitenkin tehdä se, mitä tehtävä pyytää: pyytää, valittaa, pyytää anteeksi, kiittää tai ehdottaa.",
        },
        politeness: {
          title: "Ole sopivan kohtelias",
          text: "Kun puhut vieraalle ihmiselle tai asiakaspalvelussa, kohtelias konditionaali kuulostaa luontevalta. Se näyttää myös, että osaat suomea hyvin.",
        },
        startNow: {
          title: "Aloita heti",
          text: "Tallennus alkaa, kun miettimisaika loppuu. Aloita tervehdyksellä tai reaktiosanalla. Niin saat hetken lisää aikaa, eikä tule hiljaisuutta.",
        },
      },
    },
    puhelu: {
      heading: "Puhelutehtävät",
      intro:
        "Puhelutehtävässä hoidat asian kuvitellussa puhelussa: varaat tilan, kysyt tuotteesta tai sovit tapaamisesta. Tehtävässä on lista asioista, jotka sinun pitää sanoa. Arvioija tarkistaa, että sanot jokaisen asian.",
      tips: {
        open: {
          title: "Aloita kuin oikea puhelu",
          text: "Tervehdi ja kerro heti alussa, kuka olet ja miksi soitat.",
        },
        coverAll: {
          title: "Sano jokainen tehtävän asia",
          text: "Tee jokaisesta ohjeesta yksi lause tai kysymys, samassa järjestyksessä. Jos jokin asia puuttuu, se on pahempi kuin pieni kielioppivirhe.",
        },
        questions: {
          title: "Kysy oikeita kysymyksiä",
          text: "Kysymykset näyttävät, että osaat keskustella etkä vain puhua yksin.",
        },
        close: {
          title: "Lopeta kohteliaasti",
          text: "Kerro lyhyesti, mitä sovitte, ja lopeta puhelu.",
        },
      },
    },
  },

  tips: {
    heading: "Näin vastaat {label}-tehtävään",
    newToExam: "Onko koe sinulle uusi? Lue <link>opas YKI-testin puhumisen osakokeeseen</link>.",
  },

  related: {
    heading: "Lisää {label}-tehtäviä",
    all: pluralForms({ one: "{n} {label}-tehtävä", other: "Kaikki {n} {label}-tehtävää" }),
  },

  hub: {
    breadcrumbHome: "YKI-puhuminen",
    breadcrumbTaskType: "Tehtävätyyppi",
    tasks: "Tehtäviä",
    thinkingTime: "Miettimisaika",
    speakingTime: "Puheaika",
    startWith: "Aloita tehtävästä ”{title}”",
    browseAll: pluralForms({ one: "Katso {n} tehtävä", other: "Katso kaikki {n} tehtävää" }),
  },

  speaking: {
    taskTypes: {
      heading: "YKI-puhumisen neljä tehtävätyyppiä",
      intro:
        "Keskitason YKI-testin puhumisen osakoe tallennetaan kielistudiossa. Sinulla ei ole keskusteluparia. Jokainen tehtävä täällä kuuluu johonkin kokeen neljästä tehtävätyypistä. Tehtävissä on samat miettimis- ja puheajat kuin kokeessa. <link>Lue koko opas</link>.",
      meta: pluralForms({
        one: "{n} tehtävä · miettiminen {prep} s · puhuminen {speak}",
        other: "{n} tehtävää · miettiminen {prep} s · puhuminen {speak}",
      }),
    },
    plans: {
      heading: "Aloita ilmaiseksi, ota Pro, kun koe lähestyy",
      intro:
        "Kokeile ilman käyttäjätiliä. Kun koe on lähellä, Pro antaa rajattomasti harjoitusta ja näyttää tarkasti, mitä virheitä sinun kannattaa korjata.",
      free: {
        name: "Ilmainen",
        price: "0 €",
        answers: "{summary} (ensimmäiset {anon} ilman käyttäjätiliä)",
        feedback: "YKI-tasosi, kolme ensimmäistä korjausta ja vinkit",
        timings: "Kaikki tehtävätyypit kokeen omilla ajoilla",
      },
      pro: {
        price: "{n} €",
        per: "/ kk tai {yearly} € vuodessa",
        unlimited: "Rajattomasti arvioituja vastauksia",
        corrections: "Kaikki korjaukset ja oma vastauksesi paranneltuna",
        stats: "Tilastot: yleisimmät virheesi, taitosi ja tasosi ajan mittaan",
        mockExams: "Kokonaiset harjoituskokeet ja kokonaistaso",
        cta: "Katso Pro",
      },
    },
  },

  freeSummary: {
    total: pluralForms({
      one: "{n} ilmainen arvioitu vastaus",
      other: "{n} ilmaista arvioitua vastausta",
    }),
    week: pluralForms({
      one: "{n} ilmainen arvioitu vastaus viikossa",
      other: "{n} ilmaista arvioitua vastausta viikossa",
    }),
    day: pluralForms({
      one: "{n} ilmainen arvioitu vastaus päivässä",
      other: "{n} ilmaista arvioitua vastausta päivässä",
    }),
  },

  yki: {
    updated: "Opas · Päivitetty {date}",
    title: "YKI-testin puhumisen osakoe selkeästi",
    lead: "Kaikki tärkeä keskitason YKI-testin puhumisen osakokeesta: millaisia tehtävät ovat, paljonko aikaa saat, miten vastaukset arvioidaan ja miten voit valmistautua.",
    what: {
      heading: "Mikä puhumisen osakoe on",
      p1: "YKI (<fi>Yleinen kielitutkinto</fi>) on Suomen valtion kielitutkinto aikuisille. Siinä on neljä osakoetta: puhuminen, kuullun ymmärtäminen, kirjoittaminen ja luetun ymmärtäminen. Jokainen osakoe saa oman tason.",
      p2: "Keskitasolla puhumisen osakoe tehdään kielistudiossa. Kuulet ja luet jokaisen tehtävän, saat vähän aikaa miettiä, ja vastauksesi tallennetaan. Sinulla ei ole keskusteluparia, joten sinun pitää puhua yksin koko ajan. Siksi on niin hyödyllistä harjoitella ääneen.",
    },
    tasks: {
      heading: "Neljä tehtävätyyppiä",
      intro: "Ajat ovat tavallisia aikoja kullekin tehtävätyypille. Ne perustuvat virallisiin esimerkkitehtäviin.",
      thinking: "Miettiminen {prep} s",
      speaking: "Puhuminen {speak}",
      link: pluralForms({
        one: "{n} harjoitustehtävä ja vinkit",
        other: "{n} harjoitustehtävää ja vinkit",
      }),
    },
    levels: {
      heading: "Miten tasot toimivat",
      intro:
        "YKI-testissä on kuusi taitotasoa. Ne on jaettu kolmeen testitasoon. Keskitason testissä jokainen osakoe saa tason 3 tai 4. Jos suoritus on alle tason 3, osakoe ei mene läpi. YKI-tasot vastaavat suunnilleen eurooppalaista CEFR-asteikkoa.",
      colTestLevel: "Testitaso",
      colYkiLevels: "YKI-tasot",
      colCefr: "Noin CEFR",
      outro:
        "Arvioijat katsovat, miten hyvin teet jokaisen tehtävän, miten sujuvasti ja ymmärrettävästi puhut ja miten monipuolinen ja tarkka sanastosi ja kielioppisi on. Tason 4 vastaus kertoo yleensä kaiken, mitä tehtävä pyytää. Siinä on perusteluja ja esimerkkejä, ja puhe jatkuu ilman pitkiä taukoja.",
    },
    citizenship: {
      heading: "YKI ja Suomen kansalaisuus",
      body: "Suomen kansalaisuutta varten tarvitset vähintään tyydyttävän (taso 3) suomen tai ruotsin kielen taidon. Tavallisesti taito osoitetaan keskitason YKI-todistuksella. Maahanmuuttovirasto päättää, mitkä osakokeiden tulokset hyväksytään, ja säännöt ovat muuttuneet. Lue siis <link>Migrin sivu kielitaitovaatimuksesta</link> ennen kuin varaat testin.",
    },
    prepare: {
      heading: "Miten valmistautua",
      aloud:
        "<b>Harjoittele ääneen ja ajan kanssa.</b> Vastauksen miettiminen ei ole sama asia kuin sen sanominen. Käytä kokeen oikeita miettimis- ja puheaikoja. Silloin kokeen tahti tuntuu tavalliselta.",
      frames:
        "<b>Opettele muutama valmis aloitus jokaiseen tehtävätyyppiin.</b> Aloitukset kuten <fi>”Minun mielestäni…”</fi> tai <fi>”Soitan, koska…”</fi> auttavat aloittamaan varmasti.",
      fix: "<b>Kuuntele vastauksesi ja korjaa yksi asia kerrallaan.</b> Useimmat oppijat tekevät samoja virheitä uudelleen, usein sijamuodoissa verbien jälkeen ja imperfektissä. Kun korjaat ne, tasosi nousee nopeammin kuin uusia sanoja opettelemalla.",
      range:
        "<b>Harjoittele kaikkia aiheita.</b> Kokeen aiheet tulevat arjesta: koti, työ, opiskelu, terveys, palvelut, matkustaminen, vapaa-aika ja ympäristö. Täällä on {count} harjoitustehtävää, ja ne kattavat kaikki nämä aiheet.",
      cta: "Aloita harjoittelu",
    },
    faq: {
      heading: "Usein kysyttyä",
      timingItem: "{label}: noin {prep} sekuntia miettimiseen ja {speak} puhumiseen",
      timingSeparator: "; ",
      items: {
        what: {
          q: "Mikä YKI-testi on?",
          a: "YKI (Yleinen kielitutkinto) on Suomen valtion kielitutkinto aikuisille. Sen järjestää Opetushallitus. Testi on kolmella tasolla: perustaso, keskitaso ja ylin taso. Siinä on neljä osakoetta: puhuminen, kuullun ymmärtäminen, kirjoittaminen ja luetun ymmärtäminen. Jokainen osakoe saa oman tason.",
        },
        happens: {
          q: "Mitä YKI-testin puhumisen osakokeessa tapahtuu?",
          a: "Keskitasolla teet puhumisen osakokeen yksin kielistudiossa. Kuulet ja luet lyhyitä tehtäviä, saat hetken aikaa miettiä, ja puhutut vastauksesi tallennetaan. Sinulla ei ole keskusteluparia. Tehtävät ovat kerronta, mielipide, arkiset tilanteet (tilanne) ja kuvitellut keskustelut, kuten puhelu.",
        },
        scored: {
          q: "Miten puhumisen osakoe arvioidaan?",
          a: "Koulutetut arvioijat kuuntelevat tallenteesi myöhemmin. He antavat puhumisen osakokeelle tason asteikolla 1–6. Keskitason testissä tulos on taso 3 tai 4. Jos tulos on alle 3, osakoe ei mene läpi. Arvioijat katsovat, miten hyvin teet jokaisen tehtävän, miten sujuvasti ja ymmärrettävästi puhut ja miten monipuolinen ja tarkka sanastosi ja kielioppisi on.",
        },
        citizenship: {
          q: "Mikä YKI-taso tarvitaan Suomen kansalaisuuteen?",
          a: "Suomen kansalaisuutta varten tarvitset vähintään tyydyttävän (taso 3) suomen tai ruotsin kielen taidon. Tavallisesti taito osoitetaan keskitason YKI-todistuksella. Maahanmuuttovirasto (Migri) päättää, mitkä osakokeiden tulokset hyväksytään, ja säännöt ovat muuttuneet. Lue siis Migrin sivu kielitaitovaatimuksesta ennen kuin varaat testin.",
        },
        timing: {
          q: "Paljonko aikaa on miettiä ja puhua jokaisessa tehtävässä?",
          a: "Se riippuu tehtävätyypistä. Virallisten esimerkkitehtävien mukaan: {timings}. Tilannetehtävät ovat tarkoituksella lyhyitä, joten harjoittele vastaamaan heti.",
        },
        accuracy: {
          q: "Miten tarkka tekoälyn arvio on?",
          a: "Tekoälyn arvio on arvio YKI-tasojen kuvausten perusteella. Se ei ole virallinen tulos. Se on hyödyllisin harjoitteluun: näet toistuvat kielioppivirheesi, kuulet, miltä oma vastauksesi kuulostaa paranneltuna, ja näet, nouseeko tasosi tasolta 3 kohti tasoa 4.",
        },
        free: {
          q: "Onko {site} ilmainen?",
          a: "Voit aloittaa ilmaiseksi: saat {summary}, ja ensimmäiset {anon} saat ilman käyttäjätiliä. Pro antaa rajattomasti arvioituja vastauksia, koko palautteen, tilastot ja harjoituskokeet hintaan {monthly} € kuukaudessa tai {yearly} € vuodessa. Äänitteesi tallennetaan vain omaan selaimeesi. Jos kirjaudut sisään, litterointisi ja palautteesi tallennetaan myös käyttäjätilillesi. Silloin voit katsoa niitä millä tahansa laitteella.",
        },
      },
    },
    sources:
      "Viralliset lähteet: <oph>Opetushallitus (YKI)</oph>, <results>YKI-tulokset</results>, <examples>esimerkkitehtävät (Jyväskylän yliopisto)</examples>. {site} on itsenäinen harjoittelutyökalu. Se ei ole osa YKI-testiä.",
  },
};

export default fi;
