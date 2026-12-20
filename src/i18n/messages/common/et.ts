import type en from "./en";

const et: typeof en = {
  categories: {
    kerronta: { name: "Jutustamine", description: "Räägi teemast iseseisvalt." },
    mielipide: { name: "Arvamus", description: "Avalda teemal oma arvamust ja põhjenda seda." },
    tilanne: { name: "Olukord", description: "Reageeri kiiresti lühikesele igapäevasele olukorrale." },
    puhelu: {
      name: "Telefonikõne",
      description: "Aja asja või vasta küsimustele harjutuskõnes.",
    },
  },
  mistakes: {
    case: { name: "Käänded", description: "Partitiiv, genitiiv, kohakäänded ja sihitise kääne." },
    verb: {
      name: "Verbivormid",
      description: "Aeg, isik, kõneviis, passiiv, eitus ja infinitiivid.",
    },
    word_form: {
      name: "Sõnavormid",
      description: "Astmevaheldus, sõnatüved, mitmus ja omastusliited.",
    },
    agreement: {
      name: "Ühildumine",
      description: "Alus ja öeldis või omadussõna ja nimisõna ei ühildu.",
    },
    word_order: { name: "Sõnajärg", description: "Sõnad on ebaloomulikus järjekorras." },
    word_choice: { name: "Sõnavalik", description: "Vale või ebaloomulik sõna või väljend." },
    structure: {
      name: "Lauseehitus",
      description: "Puuduvad või liigsed sõnad, sidesõnad ja kõrvallaused.",
    },
    other: { name: "Muu", description: "Vead, mis ei sobi teistesse rühmadesse." },
  },
  criteria: {
    fluency: "Sujuvus",
    vocabulary: "Sõnavara",
    grammar: "Grammatika",
    task: "Ülesande täitmine",
  },
  bands: {
    basic: "Algtase",
    intermediate: "Kesktase",
    advanced: "Kõrgtase",
  },
  language: {
    label: "Keel",
    choose: "Vali veebilehe keel",
  },
  legalEnglishOnly: "See leht on saadaval ainult inglise keeles. Kehtib ingliskeelne tekst.",
  errors: {
    generic: "Midagi läks valesti. Palun proovi uuesti.",
  },
};

export default et;
