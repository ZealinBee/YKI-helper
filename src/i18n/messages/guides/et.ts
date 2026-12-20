import { pluralForms } from "../../i18n";
import type en from "./en";

const et: typeof en = {
  seconds: "{n} s",

  taskTypes: {
    kerronta: {
      heading: "Jutustamisülesanded",
      intro:
        "Kerronta-ülesandes räägid iseseisvalt tuttaval teemal, näiteks oma kodust, hobist, reisist või olulisest inimesest. Saad aega mõelda ja seejärel räägid järjest, kuni eksam su vastust salvestab.",
      tips: {
        shape: {
          title: "Anna vastusele selge ülesehitus",
          text: "Alusta ühe lausega, mis nimetab teema, käsitle kahte-kolme punkti koos üksikasjadega ja lõpeta lühikese kokkuvõtva lausega.",
        },
        outline: {
          title: "Kasuta abiküsimusi kavana",
          text: "Ülesande all olevad vihjed näitavad, mida hindaja kuulda tahab. Vasta igaühele järjekorras ja sul ei saa kunagi jutt otsa.",
        },
        connect: {
          title: "Seo laused omavahel",
          text: "Sidesõnad muudavad su kõne sujuvaks ja näitavad kesktasemele omast lauseehitust.",
        },
        tenses: {
          title: "Jälgi ajavorme",
          text: "Minevikust rääkides on vaja minevikuvormi (imperfekti). Oleviku ja mineviku segamine on üks levinumaid vigu jutustamisülesannetes.",
        },
      },
    },
    mielipide: {
      heading: "Arvamusülesanded",
      intro:
        "Mielipide-ülesandes ütled oma arvamuse mingil teemal ja põhjendad seda, näiteks kaugtöö, telefonide koolis või linna- ja maaelu kohta. Hindaja ootab selget seisukohta, mida toetavad põhjendused.",
      tips: {
        opinionFirst: {
          title: "Ütle kõigepealt, mida arvad",
          text: "Too oma arvamus välja esimeses lauses, et hindaja teaks kohe, mis seisukohal sa oled.",
        },
        reasons: {
          title: "Too kaks-kolm põhjendust",
          text: "Toeta iga põhjendust lühikese näitega igapäevaelust. Just põhjendused ja näited tõstavad vastuse tasemelt 3 tasemele 4.",
        },
        otherSide: {
          title: "Näita ka teist poolt",
          text: "Kui mainid lühidalt teistsugust vaadet, näitad laiemat keeleoskust.",
        },
        conclusion: {
          title: "Lõpeta kokkuvõttega",
          text: "Korda lõpuks oma arvamust ühe lausega.",
        },
      },
    },
    tilanne: {
      heading: "Olukorraülesanded",
      intro:
        "Tilanne-ülesandes kuuled lühikest igapäevast olukorda ja vastad nii, nagu oleksid päriselt kohal: palud apteegis abi, vabandad naabri ees või vastad sõbrale. Mõtlemis- ja rääkimisaeg on lühike, nii et vaja on kiiret ja loomulikku vastust.",
      tips: {
        act: {
          title: "Tegutse, ära kirjelda",
          text: "Räägi olukorras oleva inimesega, mitte olukorrast. Ütle seda, mida päriselt ütleksid.",
        },
        brief: {
          title: "Lühidalt, aga täielikult",
          text: "Tavaliselt piisab kahest-kolmest lausest, kuid need peavad tegema seda, mida ülesanne palub: paluma, kaebama, vabandama, tänama või ettepanekut tegema.",
        },
        politeness: {
          title: "Ole sobivalt viisakas",
          text: "Võõraste ja teenindajatega kõlavad viisakad tingiva kõneviisi vormid loomulikult ja näitavad head soome keele oskust.",
        },
        startNow: {
          title: "Alusta kohe",
          text: "Salvestamine algab, kui mõtlemisaeg lõpeb. Alusta tervituse või reaktsioonisõnaga, et võita sekund ilma vaikuseta.",
        },
      },
    },
    puhelu: {
      heading: "Telefonikõne ülesanded",
      intro:
        "Puhelu-ülesandes ajad asja kujuteldavas telefonikõnes: broneerid ruumi, küsid toote kohta või lepid kokku kohtumise. Ülesandes on loetletud, mida pead ütlema, ja hindaja kontrollib, et iga punkt oleks olemas.",
      tips: {
        open: {
          title: "Alusta nagu päris kõnes",
          text: "Tervita ja ütle esimeste sekundite jooksul, kes sa oled ja miks helistad.",
        },
        coverAll: {
          title: "Käsitle ülesande iga punkti",
          text: "Tee igast juhisest üks lause või küsimus, samas järjekorras. Puuduv punkt maksab rohkem kui väike grammatikaviga.",
        },
        questions: {
          title: "Esita päris küsimusi",
          text: "Küsimused näitavad, et oskad pidada dialoogi, mitte ainult monoloogi.",
        },
        close: {
          title: "Lõpeta viisakalt",
          text: "Võta kokku, milles kokku leppisite, ja lõpeta kõne.",
        },
      },
    },
  },

  tips: {
    heading: "Kuidas vastata {label}-ülesandele",
    newToExam: "Eksam on sulle uus? Loe <link>YKI suulise osa juhendit</link>.",
  },

  related: {
    heading: "Veel {label}-ülesandeid",
    all: pluralForms({
      one: "{n} ülesanne: {type}",
      other: "Kõik {n} ülesannet: {type}",
    }),
  },

  hub: {
    breadcrumbHome: "YKI suuline osa",
    breadcrumbTaskType: "Ülesande tüüp",
    tasks: "Ülesandeid",
    thinkingTime: "Mõtlemisaeg",
    speakingTime: "Rääkimisaeg",
    startWith: "Alusta ülesandega „{title}“",
    browseAll: pluralForms({ one: "Vaata {n} ülesannet", other: "Vaata kõiki {n} ülesannet" }),
  },

  speaking: {
    taskTypes: {
      heading: "YKI suulise osa neli ülesandetüüpi",
      intro:
        "Kesktaseme (<fi>keskitaso</fi>) YKI suuline osa salvestatakse keelestuudios, ilma elava vestluspartnerita. Iga siinne ülesanne järgib üht eksami neljast ülesandetüübist ja kasutab eksami enda mõtlemis- ja rääkimisaegu. <link>Loe kogu juhendit</link>.",
      meta: pluralForms({
        one: "{n} ülesanne · mõtlemine {prep} s · rääkimine {speak}",
        other: "{n} ülesannet · mõtlemine {prep} s · rääkimine {speak}",
      }),
    },
    plans: {
      heading: "Alusta tasuta, võta Pro, kui eksam läheneb",
      intro:
        "Proovi ilma kontota. Kui eksam on lähedal, annab Pro piiramatu harjutamise ja näitab täpselt, milliste vigadega tegeleda.",
      free: {
        name: "Tasuta",
        price: "0 €",
        answers: "{summary} (esimesed {anon} ilma kontota)",
        feedback: "Sinu YKI tase, esimesed 3 parandust ja nõuanded",
        timings: "Kõik ülesandetüübid eksami enda aegadega",
      },
      pro: {
        price: "{n} €",
        per: "/ kuu või {yearly} € aastas",
        unlimited: "Piiramatult hinnatud vastuseid",
        corrections: "Kõik parandused ja sinu enda vastus lihvituna",
        stats: "Statistika: sinu sagedasemad vead, oskused ja tase aja jooksul",
        mockExams: "Täielikud prooviseksamid koos üldtasemega",
        cta: "Vaata Pro-d",
      },
    },
  },

  freeSummary: {
    total: pluralForms({
      one: "{n} tasuta hinnatud vastus",
      other: "{n} tasuta hinnatud vastust",
    }),
    week: pluralForms({
      one: "{n} tasuta hinnatud vastus nädalas",
      other: "{n} tasuta hinnatud vastust nädalas",
    }),
    day: pluralForms({
      one: "{n} tasuta hinnatud vastus päevas",
      other: "{n} tasuta hinnatud vastust päevas",
    }),
  },

  yki: {
    updated: "Juhend · Uuendatud {date}",
    title: "YKI suuline osa lahti seletatuna",
    lead: "Kõik, mida pead teadma kesktaseme YKI eksami suulisest osast (<fi>puhumisen osakoe</fi>): millised on ülesanded, kui palju aega saad, kuidas hinnatakse ja kuidas valmistuda.",
    what: {
      heading: "Mis on suuline osa",
      p1: "YKI (<fi>Yleinen kielitutkinto</fi>, riiklik keeleoskuse eksam) on Soome riiklik keeleeksam täiskasvanutele. Sellel on neli osa (rääkimine, kuulamine, kirjutamine ja lugemine) ning igaüks saab oma taseme.",
      p2: "Kesktasemel (<fi>keskitaso</fi>) tehakse suuline osa keelestuudios. Kuuled ja loed iga ülesannet, saad natuke aega mõelda ja su vastus salvestatakse. Vestluspartnerit ei ole, nii et pead ise rääkimist jätkama, ja just seepärast on valjusti harjutamine nii kasulik.",
    },
    tasks: {
      heading: "Neli ülesandetüüpi",
      intro: "Allpool on iga ülesandetüübi tavapärased ajad, mis põhinevad ametlikel näidisülesannetel.",
      thinking: "Mõtlemine {prep} s",
      speaking: "Rääkimine {speak}",
      link: pluralForms({
        one: "{n} harjutusülesanne ja nõuanded",
        other: "{n} harjutusülesannet ja nõuanded",
      }),
    },
    levels: {
      heading: "Kuidas tasemed toimivad",
      intro:
        "YKI kasutab kuueastmelist skaalat, mis on jagatud kolmeks eksamitasemeks. Kesktaseme eksamil hinnatakse iga osa tasemega 3 või 4; kui sooritus jääb alla taseme 3, ei ole see osa sooritatud. YKI tasemed vastavad ligikaudu Euroopa CEFR-skaalale.",
      colTestLevel: "Eksami tase",
      colYkiLevels: "YKI tasemed",
      colCefr: "Umbes CEFR",
      outro:
        "Hindajad vaatavad, kui hästi täidad iga ülesande, kui sujuvalt ja arusaadavalt räägid ning kui mitmekesine ja täpne on su sõnavara ja grammatika. Taseme 4 vastus katab tavaliselt kõik, mida ülesanne küsib, seob mõtted põhjenduste ja näidetega ning jätkub ilma pikkade pausideta.",
    },
    citizenship: {
      heading: "YKI ja Soome kodakondsus",
      body: "Soome kodakondsuse saamiseks on vaja vähemalt rahuldavat (tase 3) soome või rootsi keele oskust ning tavaliselt tõendatakse seda kesktaseme YKI tunnistusega. Soome migratsiooniamet otsustab, milliste osade tulemused arvesse lähevad, ja reeglid on aja jooksul muutunud, seega vaata enne eksamile registreerumist <link>Migri keeleoskuse nõudeid</link>.",
    },
    prepare: {
      heading: "Kuidas valmistuda",
      aloud:
        "<b>Harjuta valjusti ja ajaga.</b> Vastuse läbimõtlemine ei ole sama, mis selle väljaütlemine. Kasuta päris mõtlemis- ja rääkimisaegu, et eksami tempo tunduks tavaline.",
      frames:
        "<b>Õpi iga ülesandetüübi jaoks paar valmis algust.</b> Sellised algused nagu <fi>„Minun mielestäni…“</fi> või <fi>„Soitan, koska…“</fi> aitavad kindlalt alustada.",
      fix: "<b>Kuula end üle ja paranda üks asi korraga.</b> Enamik õppijaid kordab samu vigu, sageli käändeid tegusõnade järel ja minevikuvorme. Nende parandamine tõstab su taset kiiremini kui uute sõnade õppimine.",
      range:
        "<b>Harjuta kõiki teemasid.</b> Eksam põhineb igapäevaelu valdkondadel: kodu, töö, õpingud, tervis, teenused, reisimine, vaba aeg ja keskkond. Siin on {count} harjutusülesannet, mis katavad need kõik.",
      cta: "Alusta harjutamist",
    },
    faq: {
      heading: "Korduma kippuvad küsimused",
      timingItem: "{label} ({type}): umbes {prep} sekundit mõtlemiseks ja {speak} rääkimiseks",
      timingSeparator: "; ",
      items: {
        what: {
          q: "Mis on YKI eksam?",
          a: "YKI (Yleinen kielitutkinto, riiklik keeleoskuse eksam) on Soome riiklik keeleeksam täiskasvanutele, mida korraldab Soome Haridusamet (Opetushallitus). Seda saab teha kolmel tasemel (alg-, kesk- ja kõrgtase) ning sellel on neli osa: rääkimine, kuulamine, kirjutamine ja lugemine. Iga osa saab oma taseme.",
        },
        happens: {
          q: "Mis toimub YKI suulisel osal?",
          a: "Kesktasemel teed suulise osa üksi keelestuudios. Kuuled ja loed lühikesi ülesandeid, saad hetke mõtlemiseks ja su suulised vastused salvestatakse. Elavat vestluspartnerit ei ole. Ülesanded on jutustamine (kerronta), arvamuse avaldamine (mielipide), igapäevastele olukordadele reageerimine (tilanne) ja kujuteldavad dialoogid, näiteks telefonikõned (puhelu).",
        },
        scored: {
          q: "Kuidas YKI suulist osa hinnatakse?",
          a: "Koolitatud hindajad kuulavad su salvestusi hiljem ja annavad suulisele osale taseme skaalal 1–6. Kesktaseme eksamil on tulemus tase 3 või 4; alla 3 ei ole osa sooritatud. Hindajad vaatavad, kui hästi täidad iga ülesande, kui sujuvalt ja arusaadavalt räägid ning kui mitmekesine ja täpne on su sõnavara ja grammatika.",
        },
        citizenship: {
          q: "Millist YKI taset on vaja Soome kodakondsuse saamiseks?",
          a: "Soome kodakondsuse saamiseks on vaja vähemalt rahuldavat (tase 3) soome või rootsi keele oskust ning tavaliselt tõendatakse seda kesktaseme YKI tunnistusega. Soome migratsiooniamet (Migri) otsustab, milliste osade tulemused arvesse lähevad, ja selle reeglid on aja jooksul muutunud, seega vaata enne eksamile registreerumist Migri keeleoskuse nõuete lehte.",
        },
        timing: {
          q: "Kui palju aega on igas ülesandes mõtlemiseks ja rääkimiseks?",
          a: "See sõltub ülesandetüübist. Ametlike näidisülesannete põhjal: {timings}. Olukorraülesanded on meelega lühikesed, nii et harjuta kohe vastamist.",
        },
        accuracy: {
          q: "Kui täpne on tehisintellekti hinnang?",
          a: "Tehisintellekti hinnang on YKI tasemekirjeldustel põhinev ligikaudne hinnang, mitte ametlik tulemus. Kõige kasulikum on see harjutamiseks: näed oma korduvaid grammatikavigu, kuuled, kuidas su enda vastus lihvituna kõlab, ja jälgid, kas liigud tasemelt 3 taseme 4 poole.",
        },
        free: {
          q: "Kas {site} on tasuta?",
          a: "Saad alustada tasuta: saad {summary}, esimesed {anon} ilma kontota. Pro annab piiramatult hinnatud vastuseid, täieliku tagasiside, statistika ja prooviseksamid hinnaga {monthly} € kuus või {yearly} € aastas. Sinu salvestused hoitakse ainult sinu enda brauseris. Kui logid sisse, salvestatakse su transkriptsioonid ja tagasiside ka sinu kontole, et saaksid neid vaadata mis tahes seadmes.",
        },
      },
    },
    sources:
      "Ametlikud allikad: <oph>Soome Haridusamet (YKI)</oph>, <results>YKI tulemused</results>, <examples>näidisülesanded (Jyväskylä Ülikool)</examples>. {site} on sõltumatu harjutamisvahend ega ole seotud YKI eksamiga.",
  },
};

export default et;
