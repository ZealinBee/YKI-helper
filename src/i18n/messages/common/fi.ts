import type en from "./en";

const fi: typeof en = {
  categories: {
    kerronta: { name: "Kerronta", description: "Puhu aiheesta yksin." },
    mielipide: { name: "Mielipide", description: "Kerro mielipiteesi aiheesta ja perustele se." },
    tilanne: { name: "Tilanne", description: "Reagoi nopeasti lyhyeen arkiseen tilanteeseen." },
    puhelu: {
      name: "Puhelu",
      description: "Hoida asia tai vastaa kysymyksiin harjoituspuhelussa.",
    },
  },
  mistakes: {
    case: { name: "Sijamuodot", description: "Partitiivi, genetiivi, paikallissijat ja objektin sija." },
    verb: {
      name: "Verbimuodot",
      description: "Aikamuoto, persoona, tapaluokka, passiivi, kieltomuoto ja infinitiivit.",
    },
    word_form: {
      name: "Sanamuodot",
      description: "Astevaihtelu, sanavartalot, monikko ja possessiivisuffiksit.",
    },
    agreement: {
      name: "Kongruenssi",
      description: "Subjekti ja verbi tai adjektiivi ja substantiivi eivät sovi yhteen.",
    },
    word_order: { name: "Sanajärjestys", description: "Sanat ovat oudossa järjestyksessä." },
    word_choice: { name: "Sanavalinta", description: "Väärä tai outo sana tai ilmaus." },
    structure: {
      name: "Lauserakenne",
      description: "Sanoja, konjunktioita tai sivulauseita puuttuu tai on liikaa.",
    },
    other: { name: "Muut", description: "Virheet, jotka eivät sovi muihin ryhmiin." },
  },
  criteria: {
    fluency: "Sujuvuus",
    vocabulary: "Sanasto",
    grammar: "Kielioppi",
    task: "Tehtävän suoritus",
  },
  bands: {
    basic: "Perustaso",
    intermediate: "Keskitaso",
    advanced: "Ylin taso",
  },
  language: {
    label: "Kieli",
    choose: "Valitse sivun kieli",
  },
  legalEnglishOnly: "Tämä sivu on vain englanniksi. Englanninkielinen teksti on voimassa.",
  errors: {
    generic: "Jokin meni vikaan. Yritä uudelleen.",
  },
};

export default fi;
