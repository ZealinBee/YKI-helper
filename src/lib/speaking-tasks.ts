// YKI keskitaso (intermediate, levels 3–4 / B1–B2) speaking-practice task bank.
//
// The tasks mirror the real puhumisen osakoe of the Yleinen kielitutkinto. The
// exam uses four recurring task types, all performed alone in a language studio:
//   - Kerronta   (monologue: tell about a topic)
//   - Mielipide  (give and justify an opinion on a topic)
//   - Tilanne    (react quickly in a short everyday situation)
//   - Puhelu     (a simulated phone call / dialogue)
//
// Sources: the authentic example prompts published by the Jyväskylä yliopisto
// YKI team (ykitesti.solki.jyu.fi) and published YKI practice materials
// (osaansuomea.fi, Yle YKI-treenit). The verbatim official/published prompts are
// kept intact; the rest follow the same task types and the exam's official topic
// domains (arki, vapaa-aika, harrastukset, opiskelu, työ, terveys, asuminen,
// matkustaminen, asiointi ja palvelut, perhe, ruoka, ympäristö, media, raha).
// Prep and speaking times follow the exam's own timings where the official
// example gives them; the rest use the exam's typical values per task type.

export type TaskCategory = "kerronta" | "mielipide" | "tilanne" | "puhelu";

export interface SpeakingTask {
  id: string;
  category: TaskCategory;
  /** Short human title shown in the topic picker. */
  title: string;
  /** The full task instruction, in Finnish, as it would appear in the exam. */
  prompt: string;
  /** Optional guiding questions to help the learner structure the answer. */
  hints?: string[];
  /** Seconds the exam gives to prepare (thinking time). */
  prepSeconds: number;
  /** Seconds the exam gives to speak. */
  speakSeconds: number;
}

// --- AI evaluation result (shared with /api/evaluate and the speaking UI) ---

export interface Correction {
  /** What the learner said (verbatim fragment). */
  original: string;
  /** A corrected, natural version. */
  corrected: string;
  /** A short, clear explanation of the fix, in simple Finnish. */
  explanation: string;
}

export interface Feedback {
  /** YKI proficiency level 1–6. Keskitaso targets 3–4. */
  level: number;
  /** Short label for the level, e.g. "Keskitaso (taso 3)". */
  levelLabel: string;
  /** An encouraging overall summary, in Finnish. */
  overall: string;
  /** What the learner did well. */
  strengths: string[];
  /** Concrete language corrections drawn from the answer. */
  corrections: Correction[];
  /**
   * The learner's OWN answer, lightly polished: same content, style and
   * structure, with only grammar mistakes fixed and the language raised to a
   * solid YKI level 4. No new ideas, no change of voice.
   */
  polishedText: string;
  /** A model answer at keskitaso level the learner can learn from. */
  improvedAnswer: string;
  /** A few actionable tips for next time. */
  tips: string[];
}

export const CATEGORY_LABELS: Record<TaskCategory, string> = {
  kerronta: "Kerronta",
  mielipide: "Mielipide",
  tilanne: "Tilanne",
  puhelu: "Puhelu",
};

export const CATEGORY_DESCRIPTIONS: Record<TaskCategory, string> = {
  kerronta: "Kerro jostakin aiheesta yhtäjaksoisesti.",
  mielipide: "Kerro mielipiteesi ja perustele se.",
  tilanne: "Reagoi nopeasti lyhyeen arkitilanteeseen.",
  puhelu: "Hoida asia simuloidussa puhelinkeskustelussa.",
};

export const SPEAKING_TASKS: SpeakingTask[] = [
  // --- Kerronta (monologue) ---
  {
    id: "kerronta-tarkea-ihminen",
    category: "kerronta",
    title: "Tärkeä ihminen",
    prompt: "Kerro, kuka on sinulle tärkeä ihminen ja miksi hän on tärkeä.",
    hints: [
      "Kuka hän on ja millainen hän on?",
      "Kuinka kauan hän on ollut sinulle tärkeä?",
      "Mitä teette yhdessä?",
      "Mikä on parasta tässä ihmisessä ja miksi?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-harrastus",
    category: "kerronta",
    title: "Harrastus",
    prompt:
      "Kerro harrastuksestasi tai jostakin asiasta, jota teet mielelläsi vapaa-ajalla.",
    hints: [
      "Mitä harrastat ja kuinka usein?",
      "Miten aloitit tämän harrastuksen?",
      "Mikä siinä on mukavinta?",
      "Suosittelisitko sitä muille?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-matka",
    category: "kerronta",
    title: "Mieleenpainuva matka",
    prompt: "Kerro matkasta, joka jäi hyvin mieleesi.",
    hints: [
      "Minne matkustit ja kenen kanssa?",
      "Milloin matka oli?",
      "Mitä teitte matkalla?",
      "Miksi matka jäi mieleesi?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-koti",
    category: "kerronta",
    title: "Koti ja asuinpaikka",
    prompt: "Kerro kodistasi ja asuinalueestasi.",
    hints: [
      "Millainen koti sinulla on?",
      "Millainen alue on, jossa asut?",
      "Mitä palveluja lähellä on?",
      "Viihdytkö siellä ja miksi?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-tyopaiva",
    category: "kerronta",
    title: "Tavallinen päivä",
    prompt: "Kerro tavallisesta työ- tai opiskelupäivästäsi.",
    hints: [
      "Mihin aikaan päiväsi alkaa?",
      "Mitä teet päivän aikana?",
      "Kenen kanssa olet tekemisissä?",
      "Millainen on hyvä päivä?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-ruoka",
    category: "kerronta",
    title: "Lempiruoka",
    prompt:
      "Kerro ruoasta, josta pidät. Se voi olla kotimaasi ruokaa tai suomalaista ruokaa.",
    hints: [
      "Mikä ruoka on ja miltä se maistuu?",
      "Milloin syöt sitä?",
      "Osaatko tehdä sitä itse?",
      "Kuka opetti sinut tekemään sitä?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-juhla",
    category: "kerronta",
    title: "Juhla",
    prompt:
      "Kerro jostakin juhlasta tai juhlapäivästä, jota vietät mielelläsi.",
    hints: [
      "Mikä juhla on ja milloin sitä vietetään?",
      "Kenen kanssa juhlit?",
      "Mitä perinteitä juhlaan kuuluu?",
      "Miksi pidät tästä juhlasta?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-ystava",
    category: "kerronta",
    title: "Paras ystävä",
    prompt: "Kerro parhaasta ystävästäsi.",
    hints: [
      "Kuka hän on ja miten tutustuitte?",
      "Millainen hän on luonteeltaan?",
      "Mitä teette yhdessä?",
      "Miksi hän on sinulle tärkeä?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-kesa",
    category: "kerronta",
    title: "Kesä",
    prompt: "Kerro, mitä teet yleensä kesällä.",
    hints: [
      "Missä vietät kesää?",
      "Mitä teet lomalla?",
      "Kenen kanssa olet?",
      "Mikä on kesässä parasta?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-suomen-kieli",
    category: "kerronta",
    title: "Suomen opiskelu",
    prompt: "Kerro, miten opit suomea ja mikä siinä on helppoa tai vaikeaa.",
    hints: [
      "Kuinka kauan olet opiskellut suomea?",
      "Miten opit parhaiten?",
      "Mikä on ollut vaikeaa?",
      "Miksi opiskelet suomea?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-elokuva-kirja",
    category: "kerronta",
    title: "Elokuva tai kirja",
    prompt: "Kerro elokuvasta tai kirjasta, josta pidit.",
    hints: [
      "Mikä elokuva tai kirja se on?",
      "Mistä se kertoo?",
      "Miksi pidit siitä?",
      "Suosittelisitko sitä muille?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-viikonloppu",
    category: "kerronta",
    title: "Viikonloppu",
    prompt: "Kerro, mitä teet tavallisena viikonloppuna.",
    hints: [
      "Miten viikonloppusi yleensä alkaa?",
      "Mitä teet lauantaina ja sunnuntaina?",
      "Lepäätkö vai teetkö paljon asioita?",
      "Millainen olisi täydellinen viikonloppu?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-lemmikki",
    category: "kerronta",
    title: "Lemmikkieläin",
    prompt:
      "Kerro lemmikkieläimestä — omastasi tai sellaisesta, jonka haluaisit.",
    hints: [
      "Mikä eläin se on tai olisi?",
      "Miksi pidät siitä?",
      "Kuka huolehtii siitä?",
      "Mitä hyvää lemmikeistä on?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-tulevaisuus",
    category: "kerronta",
    title: "Tulevaisuuden suunnitelmat",
    prompt: "Kerro suunnitelmistasi ja haaveistasi tulevaisuutta varten.",
    hints: [
      "Mitä haluat tehdä ensi vuonna?",
      "Millaisia haaveita sinulla on?",
      "Missä haluaisit asua?",
      "Miten aiot saavuttaa tavoitteesi?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },

  // --- Mielipide (opinion) ---
  {
    id: "mielipide-rahankaytto",
    category: "mielipide",
    title: "Perheen rahankäyttö",
    prompt:
      "Kerro mielipiteesi perheen rahankäytöstä. Kerro esimerkiksi: Mihin perheen rahat menevät? Kuka päättää perheessä, mihin rahaa käytetään?",
    hints: [
      "Mihin rahaa yleensä kuluu eniten?",
      "Kuka tekee ostopäätökset?",
      "Kannattaako rahaa säästää ja miksi?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-laakkeet",
    category: "mielipide",
    title: "Lääkkeiden käyttö",
    prompt:
      "Kerro mielipiteesi lääkkeiden mainonnasta ja käytöstä. Käyttävätkö ihmiset mielestäsi liikaa lääkkeitä?",
    hints: [
      "Milloin lääkkeitä kannattaa käyttää?",
      "Näkyykö lääkemainoksia liikaa?",
      "Mitä muita keinoja terveyden hoitoon on?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-somen-kaytto",
    category: "mielipide",
    title: "Sosiaalinen media",
    prompt:
      "Kerro mielipiteesi sosiaalisesta mediasta. Onko siitä enemmän hyötyä vai haittaa?",
    hints: [
      "Mihin itse käytät sosiaalista mediaa?",
      "Mitä hyviä puolia siinä on?",
      "Mitä ongelmia siitä voi tulla?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-etatyo",
    category: "mielipide",
    title: "Etätyö",
    prompt:
      "Kerro mielipiteesi etätyöstä. Onko parempi tehdä työtä kotona vai työpaikalla?",
    hints: [
      "Mitä hyötyä etätyöstä on?",
      "Mitä haittoja siinä voi olla?",
      "Kumman itse valitsisit ja miksi?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-avio-avoliitto",
    category: "mielipide",
    title: "Avioliitto vai avoliitto",
    prompt:
      "Kerro mielipiteesi parisuhteesta. Jos saat valita, kumman valitset: avioliiton vai avoliiton? Perustele.",
    hints: [
      "Mitä eroa niillä on?",
      "Mitä hyvää ja huonoa kummassakin on?",
      "Mikä on sinulle tärkeää parisuhteessa?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-julkinen-liikenne",
    category: "mielipide",
    title: "Julkinen liikenne",
    prompt:
      "Kerro mielipiteesi julkisesta liikenteestä. Pitäisikö bussien ja junien olla ilmaisia? Perustele.",
    hints: [
      "Käytätkö itse julkista liikennettä?",
      "Mitä hyötyä siitä olisi, jos se olisi ilmaista?",
      "Kuka maksaisi kustannukset?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-kannykka-koulussa",
    category: "mielipide",
    title: "Kännykkä koulussa",
    prompt:
      "Kerro mielipiteesi: saako lasten käyttää kännykkää koulussa? Perustele.",
    hints: [
      "Mitä hyötyä kännykästä voi olla koulussa?",
      "Mitä haittoja siitä on?",
      "Pitäisikö olla sääntöjä?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-liikunta",
    category: "mielipide",
    title: "Liikunta",
    prompt:
      "Kerro mielipiteesi liikunnasta. Liikkuvatko ihmiset mielestäsi tarpeeksi?",
    hints: [
      "Kuinka tärkeää liikunta on?",
      "Miksi kaikki eivät liiku?",
      "Miten ihmisiä voisi kannustaa liikkumaan?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-kierratys",
    category: "mielipide",
    title: "Ympäristö ja kierrätys",
    prompt:
      "Kerro mielipiteesi ympäristöstä. Onko kierrätys tärkeää? Mitä sinä teet ympäristön hyväksi?",
    hints: [
      "Kierrätätkö itse ja miten?",
      "Mitä muuta voi tehdä ympäristön hyväksi?",
      "Kenen vastuulla ympäristön suojelu on?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-tv",
    category: "mielipide",
    title: "Television katselu",
    prompt:
      "Kerro mielipiteesi televisiosta. Katsotaanko televisiota nykyään liikaa? Perustele.",
    hints: [
      "Kuinka paljon itse katsot televisiota?",
      "Millaisia ohjelmia pidät hyvinä?",
      "Onko television katselusta haittaa?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-liharuoka",
    category: "mielipide",
    title: "Liha ja ruokavalio",
    prompt:
      "Kerro mielipiteesi ruokavaliosta. Pitäisikö ihmisten syödä vähemmän lihaa? Perustele.",
    hints: [
      "Onko lihan syöminen tärkeää?",
      "Mitä hyötyä kasvisruoasta on?",
      "Miten itse syöt?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-opiskelu-ulkomailla",
    category: "mielipide",
    title: "Opiskelu ulkomailla",
    prompt:
      "Kerro mielipiteesi: kannattaako nuorten lähteä opiskelemaan ulkomaille? Perustele.",
    hints: [
      "Mitä hyötyä ulkomailla opiskelusta on?",
      "Mitä vaikeuksia siihen voi liittyä?",
      "Lähtisitkö itse?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-nettiostokset",
    category: "mielipide",
    title: "Ostokset netissä",
    prompt:
      "Kerro mielipiteesi: onko parempi tehdä ostokset netissä vai kaupassa? Perustele.",
    hints: [
      "Mitä hyvää nettiostoksissa on?",
      "Mitä hyvää kaupassa käymisessä on?",
      "Miten itse teet ostoksesi?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },

  // --- Tilanne (quick reaction) ---
  {
    id: "tilanne-saa",
    category: "tilanne",
    title: "Millainen sää?",
    prompt:
      "Puhut puhelimessa ystäväsi kanssa. Ystäväsi kysyy, millainen sää on ollut viime aikoina. Vastaa.",
    prepSeconds: 15,
    speakSeconds: 20,
  },
  {
    id: "tilanne-apteekki",
    category: "tilanne",
    title: "Apteekissa",
    prompt:
      "Sinulla on jokin vaiva, ja tarvitset siihen lääkettä. Selitä asiasi apteekissa ja pyydä apua.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-remontti",
    category: "tilanne",
    title: "Epäonnistunut remontti",
    prompt:
      "Olet teettänyt remonttia asunnossasi. Et ole tyytyväinen lopputulokseen. Soita remontin tekijälle ja kerro, miten remontti on epäonnistunut.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-myohastyminen",
    category: "tilanne",
    title: "Myöhästyt juhlista",
    prompt:
      "Ystäväsi on kutsunut sinut syntymäpäivilleen. Juhlat alkavat kuudelta illalla, mutta pääset tulemaan vasta kahdeksalta. Soita ystävällesi, pahoittele ja kerro asiasta.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-naapuri-meteli",
    category: "tilanne",
    title: "Naapurin meteli",
    prompt:
      "Naapurisi pitää kovaa meteliä myöhään illalla, etkä saa nukuttua. Mene puhumaan naapurillesi asiasta kohteliaasti.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-viallinen-tuote",
    category: "tilanne",
    title: "Viallinen tuote",
    prompt:
      "Ostit kaupasta tuotteen, joka osoittautui vialliseksi. Mene kauppaan ja pyydä uutta tuotetta tai rahojasi takaisin.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-ravintola-varaus",
    category: "tilanne",
    title: "Pöytävaraus",
    prompt:
      "Haluat varata pöydän ravintolasta perjantai-illaksi. Soita ravintolaan ja tee varaus.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-tien-neuvominen",
    category: "tilanne",
    title: "Neuvo tie",
    prompt:
      "Turisti pysäyttää sinut kadulla ja kysyy, miten hän pääsee rautatieasemalle. Neuvo hänelle tie.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-laakariaika",
    category: "tilanne",
    title: "Lääkäriaika",
    prompt:
      "Sinun täytyy varata aika lääkärille. Soita terveyskeskukseen ja kerro, mikä sinua vaivaa.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-lomapyynto",
    category: "tilanne",
    title: "Lomapyyntö",
    prompt:
      "Haluat pitää lomaa ensi kuussa. Pyydä esimieheltäsi lupa ja kerro, milloin haluaisit lomaa.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-illalliskutsu",
    category: "tilanne",
    title: "Kutsu illalliselle",
    prompt:
      "Haluat kutsua ystäväsi illalliselle kotiisi. Soita hänelle ja esitä kutsu.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-kadonnut-laukku",
    category: "tilanne",
    title: "Unohtunut laukku",
    prompt:
      "Unohdit laukkusi bussiin. Soita löytötavaratoimistoon ja kysy, onko laukku löytynyt. Kuvaile laukkuasi.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-kampaaja-peruminen",
    category: "tilanne",
    title: "Peru aika",
    prompt:
      "Sinulla on aika kampaajalle, mutta et pääsekään tulemaan. Soita kampaamoon ja peru aika kohteliaasti.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-naapurin-pyynto",
    category: "tilanne",
    title: "Naapurin pyyntö",
    prompt:
      "Naapurisi pyytää sinua kastelemaan hänen kukkiaan hänen lomansa aikana. Vastaa pyyntöön.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-bussi-myohassa",
    category: "tilanne",
    title: "Bussi on myöhässä",
    prompt:
      "Olet menossa työhaastatteluun, mutta bussi on pahasti myöhässä. Soita ja kerro tilanteesta.",
    prepSeconds: 20,
    speakSeconds: 30,
  },

  // --- Puhelu (dialogue / phone call) ---
  {
    id: "puhelu-juhlasali",
    category: "puhelu",
    title: "Juhlasalin vuokraus",
    prompt:
      "Aiot järjestää isot juhlat. Tarvitset juhlaa varten tilan ja päätät vuokrata juhlasalin. Keksi itse, mikä juhla on kyseessä. Soitat juhlapalveluun: esittele itsesi, kerro, milloin ja kuinka monelle hengelle juhlat ovat, kysy tarjoilusta ja hinnasta.",
    hints: [
      "Esittele itsesi ja kerro asiasi.",
      "Kerro juhlan ajankohta ja vieraiden määrä.",
      "Kysy tarjoilusta ja hinnasta.",
      "Päätä puhelu kohteliaasti.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-myynti",
    category: "puhelu",
    title: "Tavaran myynti",
    prompt:
      "Olet laittanut myytävänä-ilmoituksen lehteen. Saat puhelun kiinnostuneelta ostajalta. Keksi itse, mitä tavaraa olet myymässä. Vastaa puheluun, kuvaile tavaraa, vastaa ostajan kysymyksiin ja ehdota tapaamisaikaa ja -paikkaa.",
    hints: [
      "Vastaa puhelimeen ja kerro, mitä myyt.",
      "Kuvaile tavaraa: kunto, ikä, hinta.",
      "Ehdota, missä ja milloin voitte tavata.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-junat",
    category: "puhelu",
    title: "Junan aikataulut",
    prompt:
      "Olet lähdössä perheesi kanssa lomalle ensi viikolla. Soitat rautatieasemalle ja kysyt junien aikatauluja. Kerro, minne ja milloin haluatte matkustaa, ja kysy sopivista junavuoroista ja lippujen hinnoista.",
    hints: [
      "Kerro, minne ja milloin haluatte matkustaa.",
      "Kysy sopivia junavuoroja.",
      "Kysy lippujen hinnoista.",
    ],
    prepSeconds: 20,
    speakSeconds: 60,
  },
  {
    id: "puhelu-huoltoyhtio",
    category: "puhelu",
    title: "Ongelma kotona",
    prompt:
      "Sinulla on ongelma kotona, esimerkiksi hana vuotaa tai lämmitys ei toimi. Soita huoltoyhtiöön, kuvaile ongelma ja sovi, milloin korjaaja voi tulla.",
    hints: [
      "Kerro, kuka olet ja missä asut.",
      "Kuvaile ongelma tarkasti.",
      "Sovi korjaajan tuloajasta.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-hotellivaraus",
    category: "puhelu",
    title: "Hotellihuoneen varaus",
    prompt:
      "Suunnittelet lomamatkaa. Soita hotelliin ja varaa huone. Kerro ajankohta ja henkilömäärä sekä kysy hinnasta ja aamiaisesta.",
    hints: [
      "Kerro, milloin ja kuinka monelle henkilölle.",
      "Kysy huoneen hinnasta.",
      "Kysy aamiaisesta ja muista palveluista.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-kurssi-ilmoittautuminen",
    category: "puhelu",
    title: "Kurssille ilmoittautuminen",
    prompt:
      "Haluat ilmoittautua suomen kielen kurssille. Soita kansalaisopistoon, kysy kurssin ajankohdasta, hinnasta ja tasosta ja ilmoittaudu kurssille.",
    hints: [
      "Kerro, mille kurssille haluat.",
      "Kysy ajankohdasta ja hinnasta.",
      "Ilmoittaudu ja anna tietosi.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-asunnon-vuokraus",
    category: "puhelu",
    title: "Vuokra-asunto",
    prompt:
      "Näit ilmoituksen vuokrattavasta asunnosta. Soita vuokranantajalle ja kysy asunnosta: koko, vuokra, sijainti ja milloin voisit tulla katsomaan asuntoa.",
    hints: [
      "Kysy asunnon koosta ja vuokrasta.",
      "Kysy sijainnista ja kunnosta.",
      "Sovi, milloin voit tulla katsomaan.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-lentojen-muutos",
    category: "puhelu",
    title: "Lennon muuttaminen",
    prompt:
      "Sinun täytyy muuttaa lentosi ajankohtaa. Soita lentoyhtiöön, kerro tilanteesi ja kysy, mitä vaihtoehtoja on.",
    hints: [
      "Kerro varauksesi tiedot.",
      "Kerro, miksi haluat muuttaa lentoa.",
      "Kysy vaihtoehdoista ja mahdollisista maksuista.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-haastattelu",
    category: "puhelu",
    title: "Toimittajan haastattelu",
    prompt:
      "Kaupunkiuutisten toimittaja soittaa sinulle ja haluaa haastatella sinua vapaa-ajastasi ja harrastuksistasi. Vastaa toimittajan kysymyksiin.",
    hints: [
      "Kerro, mitä teet vapaa-ajallasi.",
      "Kerro harrastuksistasi.",
      "Perustele, miksi pidät niistä.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-gallup-arki",
    category: "puhelu",
    title: "Gallup-kysely arjesta",
    prompt:
      "Sinulle soitetaan gallup-kyselystä. Kyselijä kysyy tavallisesta arjestasi ja päivärutiineistasi. Vastaa kysymyksiin.",
    hints: [
      "Kerro, millainen tavallinen päiväsi on.",
      "Kerro rutiineistasi aamulla ja illalla.",
      "Kerro, mitä teet vapaa-ajalla.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
];

export function getTask(id: string): SpeakingTask | undefined {
  return SPEAKING_TASKS.find((t) => t.id === id);
}
