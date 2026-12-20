import type en from "./en";

const so: typeof en = {
  hero: {
    eyebrow: "YKI · Heerka dhexe 3–4",
    lead: "Ku tababar qaybta hadalka ee imtixaanka YKI. AI ayaa jawaabtaada ku qiimaysa miisaanka 1–6, waxayna kuu sheegaysaa waxa aad hagaajin karto.",
    startRandom: "Bilow hawl kadis ah",
    browseAll: "Eeg dhammaan hawlaha",
    free: {
      one: "Bilaash: {n} jawaab oo la qiimeeyay; {anon} ka mid ah waxaa la heli karaa iyadoo aan akoon la samayn. <pro>Pro</pro> waa xad la'aan, laga bilaabo {price} € bishii, waxaana ku jira jawaab-celin buuxda, tirakoob iyo imtixaanno tijaabo ah.",
      other:
        "Bilaash: {n} jawaabood oo la qiimeeyay; {anon} ka mid ah waxaa la heli karaa iyadoo aan akoon la samayn. <pro>Pro</pro> waa xad la'aan, laga bilaabo {price} € bishii, waxaana ku jira jawaab-celin buuxda, tirakoob iyo imtixaanno tijaabo ah.",
    },
    steps: [
      {
        title: "Dooro hawl",
        text: "Sheeko, ra'yi, xaalad ama wicitaan taleefan: afarta nooc ee hawlaha qaybta hadalka ee imtixaanka YKI.",
      },
      {
        title: "Duub jawaabtaada",
        text: "Haddii aad rabto, qaado waqtiga fekerka, kadibna hadal. Waqtiyadu waa sida imtixaanka dhabta ah.",
      },
      {
        title: "Hel heerkaaga",
        text: "Heer 1 ilaa 6 ah, sixitaan jumlad kasta, nooc la hagaajiyay oo jawaabtaada ah iyo talooyin.",
      },
    ],
  },
  sample: {
    label: "Tusaale qiimayn AI",
    title: "Natiijo tusaale ah",
    level: "Heerka la qiyaasay",
    meets: "Wuxuu gaarayaa heerka dhexe",
    correction: "Sixitaan",
  },
  browser: {
    heading: "Hawlaha",
    count: {
      one: "{n} mawduuc oo u eg imtixaanka, afar nooc oo hawlo ah.",
      other: "{n} mawduuc oo u eg imtixaanka, afar nooc oo hawlo ah.",
    },
    completed: "La dhammeeyay",
    tabsLabel: "Nooca hawsha",
    timing: "Waqtiga fekerka {prep} s, waqtiga hadalka {speak}.",
    howTo: "Sida looga jawaabo hawlaha {category}",
    search: "Raadi mawduucyo",
    hideCompleted: "Qari kuwa la dhammeeyay",
    randomTopic: "Mawduuc kadis ah",
    noMatch: "Ma jiro mawduuc ku habboon raadintaada.",
    noMatchHint: "Isku day eray kale, ama tirtir raadinta.",
    allDone: "Waxaad dhammaysay dhammaan mawduucyada halkan.",
    allDoneHint: "Dami “Qari kuwa la dhammeeyay” si aad mar kale ugu tababarto.",
  },
  task: {
    completed: "La dhammeeyay",
    completedAria: "La dhammeeyay: {title}",
    markDone: "Calaamadee in la dhammeeyay",
    markNotDone: "Calaamadee in aan la dhammayn",
    allTasks: "Dhammaan hawlaha {category}",
    ideas: "Fikrado aad ka hadli karto",
    thinkingTime: "Waqtiga fekerka",
    speakingTime: "Waqtiga hadalka",
    seconds: { one: "{n} ilbiriqsi", other: "{n} ilbiriqsi" },
    about: "qiyaastii {time}",
  },
  notes: {
    label: "Qoraaladaada",
    clear: "Tirtir",
    placeholder: "Qor erayo iyo weedho muhiim ah oo aad isticmaali doonto. Halkan ayay ku jiri doonaan inta aad hadlayso.",
  },
  steps: {
    label: "Horumarka",
    prepare: "Diyaargarow",
    speak: "Hadal",
    feedback: "Jawaab-celin",
    item: "{n}. {label}",
  },
  recorder: {
    label: "Duubaha",
    recording: "Waa la duubayaa",
    pastTime: "Waqtiga la soo jeediyay waa la dhaafay",
    ofAbout: "ilaa qiyaastii {time}",
    analysing: "Waa la falanqaynayaa",
    moment: "Tani waxay qaadanaysaa wax yar",
    transcribing: "Hadalkaaga waxaa loo beddelayaa qoraal",
    rating: "Jawaabtaada waa la qiimaynayaa",
    startSpeaking: "Bilow hadalka",
    takeThinking: "Qaado waqtiga fekerka ({n} s)",
    examNote: "Imtixaanka, duubistu si toos ah ayay u bilaabataa{br} marka waqtiga fekerku dhammaado.",
    startNow: "Hadda bilow hadalka",
    autoStart: "Duubistu si toos ah ayay u bilaabanaysaa marka ay gaarto 0:00.",
    stop: "Jooji oo hel jawaab-celin",
    speakNaturally: "Si dabiici ah u hadal. Khaladaadka yaryar waa caadi.",
  },
  mobile: {
    thinkAria: {
      one: "Qaado waqtiga fekerka ({n} ilbiriqsi)",
      other: "Qaado waqtiga fekerka ({n} ilbiriqsi)",
    },
    think: "Feker {n} s",
    thinking: "Fekerka",
    startNow: "Hadda bilow",
  },
  result: {
    tryAgain: "Isku day mar kale",
    nextTask: "Hawsha xigta",
    savedHistory: "Waxaa lagu kaydiyay taariikhdaada.",
    savedBrowser: "Waxaa lagu kaydiyay browser-kan.",
  },
  errors: {
    microphone:
      "Makarafoonka lama isticmaali karin. Browser-ka u ogolow makarafoonka, kadibna isku day mar kale.",
    silence: "Waxba ma aanu maqal. Hubi makarafoonkaaga, kadibna isku day mar kale.",
    tooLong: "Duubistu aad bay u dheer tahay. Fadlan jawaabtaada ku koob dhowr daqiiqo.",
    network:
      "Lama gaari karin adeegga aqoonsiga hadalka. Hubi isku xirkaaga, kadibna isku day mar kale.",
    transcribeLimit: "Waxaad gaartay xadka duubista maanta. Fadlan soo noqo berri.",
  },
  player: {
    label: "Duubistaada",
    play: "Daar",
    pause: "Hakad",
    seek: "U bood",
    position: "{current} / {total}",
    speed: "Xawaaraha dib-u-daarista",
    speedAria: "Xawaaraha dib-u-daarista {speed}×",
  },
};

export default so;
