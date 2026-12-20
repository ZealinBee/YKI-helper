import type en from "./en";

const so: typeof en = {
  categories: {
    kerronta: { name: "Sheeko", description: "Mawduuc ka hadal adigoo keligaa ah." },
    mielipide: { name: "Fikrad", description: "Mawduuc ka sheeg fikraddaada oo sababee." },
    tilanne: { name: "Xaalad", description: "Si degdeg ah uga jawaab xaalad gaaban oo maalinle ah." },
    puhelu: {
      name: "Wicitaan taleefan",
      description: "Hawl qabso ama su'aalo ka jawaab wicitaan tababar ah.",
    },
  },
  mistakes: {
    case: {
      name: "Xaaladaha magaca",
      description: "Partitive, genitive, xaaladaha meelaha iyo xaaladda layeelaha.",
    },
    verb: {
      name: "Qaababka falka",
      description: "Waqtiga, qofka, habka, passive-ka, diidmada iyo infinitive-yada.",
    },
    word_form: {
      name: "Qaababka erayga",
      description: "Isbeddelka shibbanayaasha, asalka erayada, wadarta iyo dabaggaleyaasha lahaanshaha.",
    },
    agreement: {
      name: "Is-waafaqid",
      description: "Yeelaha iyo falka, ama tilmaamaha iyo magaca, oo aan is waafaqsanayn.",
    },
    word_order: { name: "Kala horreynta erayada", description: "Erayo u kala horreeya si aan dabiici ahayn." },
    word_choice: { name: "Doorashada erayada", description: "Eray ama oraah khaldan ama aan dabiici ahayn." },
    structure: {
      name: "Dhismaha weedha",
      description: "Erayo, xiriiriyeyaal iyo weedho hoose oo maqan ama dheeraad ah.",
    },
    other: { name: "Kale", description: "Khaladaad aan ku habboonayn kooxaha kale." },
  },
  criteria: {
    fluency: "Hadal socodsiin",
    vocabulary: "Erayada",
    grammar: "Naxwaha",
    task: "Dhammaystirka hawsha",
  },
  bands: {
    basic: "Aasaasi",
    intermediate: "Dhexe",
    advanced: "Sare",
  },
  language: {
    label: "Luqadda",
    choose: "Dooro luqadda bogga",
  },
  legalEnglishOnly:
    "Boggan waxaa lagu heli karaa Ingiriisi oo keliya. Qoraalka Ingiriisiga ayaa ah kan sharci ahaan dhaqangalka ah.",
  errors: {
    generic: "Wax baa khaldamay. Fadlan mar kale isku day.",
  },
};

export default so;
