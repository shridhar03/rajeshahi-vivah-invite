/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  invite.config.ts — EDIT THIS FILE ONLY to change the invitation content.
 *
 *  Every user-facing line lives here in Marathi (mr), English (en) and Hindi (hi).
 *  Dates use ISO-8601 with the India offset (+05:30) so the countdown and
 *  calendar files are correct for guests in any time zone.
 *  Replace every [BRACKETED] placeholder.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type Locale = "mr" | "en" | "hi";
export type L10n = Record<Locale, string>;

export interface Person {
  name: L10n;
  father: L10n;
  mother: L10n;
  gharane: L10n;
  city: L10n;
  /** Optional extra lines (grandparents, "नातू/नात" etc.) */
  extra?: L10n[];
}

export interface Venue {
  name: L10n;
  address: L10n;
  /** "lat,lng" used for the Directions link and stylised map pin */
  latLng: string;
  /** Google Maps share link (maps.app.goo.gl/...) */
  mapsUrl: string;
  /** Google Maps embed src (Share → Embed a map → copy the src="...") */
  embedSrc: string;
}

export interface WeddingEvent {
  id: string;
  name: L10n;
  /** ISO start, e.g. "2027-02-14T11:30:00+05:30" */
  start: string;
  /** ISO end */
  end: string;
  venue: Venue;
  dressCode: L10n;
  description: L10n;
  /** Arch tint for the events colonnade */
  tint: string;
  /** Special effect in the arch: "haldi" bursts turmeric powder */
  effect?: "haldi" | "petals" | "sparkle";
}

const mainVenue: Venue = {
  name: { mr: "[स्थळाचे नाव]", en: "[Venue Name]", hi: "[स्थल का नाम]" },
  address: {
    mr: "[पूर्ण पत्ता, शहर, पिन]",
    en: "[Full address, City, PIN]",
    hi: "[पूरा पता, शहर, पिन]",
  },
  latLng: "18.5204,73.8567",
  mapsUrl: "https://maps.google.com/?q=18.5204,73.8567",
  embedSrc: "https://www.google.com/maps?q=18.5204,73.8567&output=embed",
};

export const invite = {
  site: {
    title: {
      mr: "राजेशाही विवाह सोहळा",
      en: "A Royal Maratha Wedding",
      hi: "राजसी विवाह समारोह",
    },
    /** Shown in WhatsApp link previews */
    description: {
      mr: "आपणास सहकुटुंब सहपरिवार आग्रहाचे निमंत्रण",
      en: "You and your family are cordially invited",
      hi: "आपको सपरिवार सादर आमंत्रण",
    },
    defaultLocale: "mr" as Locale,
  },

  invocation: { mr: "॥ श्री गणेशाय नमः ॥", en: "॥ Shri Ganeshaya Namah ॥", hi: "॥ श्री गणेशाय नमः ॥" },

  blessing: {
    jaykar: { mr: "॥ जय भवानी ॥ जय शिवराय ॥", en: "॥ Jai Bhavani ॥ Jai Shivray ॥", hi: "॥ जय भवानी ॥ जय शिवराय ॥" },
    line: {
      mr: "छत्रपती शिवाजी महाराजांच्या कृपाशीर्वादाने…",
      en: "With the divine blessings of Chhatrapati Shivaji Maharaj…",
      hi: "छत्रपति शिवाजी महाराज के कृपाशीर्वाद से…",
    },
    kuldaivat: {
      mr: "आणि कुलदैवत [आई तुळजाभवानी / श्री खंडोबा] यांच्या आशीर्वादाने",
      en: "and the blessings of our Kuldaivat [Aai Tulja Bhavani / Shri Khandoba]",
      hi: "और कुलदैवत [आई तुलजा भवानी / श्री खंडोबा] के आशीर्वाद से",
    },
    /** Alt text for the portrait (accessibility) */
    portraitAlt: {
      mr: "छत्रपती शिवाजी महाराजांचे आदरपूर्वक चित्र",
      en: "A reverent painted portrait of Chhatrapati Shivaji Maharaj",
      hi: "छत्रपति शिवाजी महाराज का आदरपूर्ण चित्र",
    },
  },

  couple: {
    /** Monogram letters shown at the fort (Latin or Devanagari) */
    monogram: { mr: "व ❖ व", en: "G ❖ B", hi: "व ❖ व" },
    groom: {
      name: { mr: "चि. [वराचे पूर्ण नाव]", en: "Chi. [Groom Full Name]", hi: "चि. [वर का पूरा नाम]" },
      father: { mr: "[वडिलांचे नाव]", en: "[Father's Name]", hi: "[पिता का नाम]" },
      mother: { mr: "[आईचे नाव]", en: "[Mother's Name]", hi: "[माता का नाम]" },
      gharane: { mr: "[घराणे]", en: "[Family / Gharane]", hi: "[घराना]" },
      city: { mr: "[शहर]", en: "[City]", hi: "[शहर]" },
    } satisfies Person,
    bride: {
      name: { mr: "चि. सौ. कां. [वधूचे पूर्ण नाव]", en: "Chi. Sau. Ka. [Bride Full Name]", hi: "चि. सौ. कां. [वधू का पूरा नाम]" },
      father: { mr: "[वडिलांचे नाव]", en: "[Father's Name]", hi: "[पिता का नाम]" },
      mother: { mr: "[आईचे नाव]", en: "[Mother's Name]", hi: "[माता का नाम]" },
      gharane: { mr: "[घराणे]", en: "[Family / Gharane]", hi: "[घराना]" },
      city: { mr: "[शहर]", en: "[City]", hi: "[शहर]" },
    } satisfies Person,
    sonOf: { mr: "यांचे सुपुत्र", en: "son of", hi: "के सुपुत्र" },
    daughterOf: { mr: "यांची सुकन्या", en: "daughter of", hi: "की सुपुत्री" },
    and: { mr: "आणि", en: "and", hi: "और" },
    weds: { mr: "शुभविवाह", en: "are getting married", hi: "शुभविवाह" },
  },

  families: {
    groomSide: {
      title: { mr: "वरपक्ष", en: "The Groom's Family", hi: "वरपक्ष" },
      crest: "/art/crest-groom.svg",
      lines: [
        { mr: "श्री. [आजोबा] व सौ. [आजी]", en: "Shri [Grandfather] & Smt. [Grandmother]", hi: "श्री [दादा] एवं श्रीमती [दादी]" },
        { mr: "श्री. [वडील] व सौ. [आई]", en: "Shri [Father] & Smt. [Mother]", hi: "श्री [पिता] एवं श्रीमती [माता]" },
        { mr: "[घराणे], [शहर]", en: "[Gharane], [City]", hi: "[घराना], [शहर]" },
      ] as L10n[],
    },
    brideSide: {
      title: { mr: "वधूपक्ष", en: "The Bride's Family", hi: "वधूपक्ष" },
      crest: "/art/crest-bride.svg",
      lines: [
        { mr: "श्री. [आजोबा] व सौ. [आजी]", en: "Shri [Grandfather] & Smt. [Grandmother]", hi: "श्री [दादा] एवं श्रीमती [दादी]" },
        { mr: "श्री. [वडील] व सौ. [आई]", en: "Shri [Father] & Smt. [Mother]", hi: "श्री [पिता] एवं श्रीमती [माता]" },
        { mr: "[घराणे], [शहर]", en: "[Gharane], [City]", hi: "[घराना], [शहर]" },
      ] as L10n[],
    },
  },

  /** The main muhurta: drives the countdown dial */
  muhurta: {
    start: "2027-02-14T11:42:00+05:30",
    label: { mr: "शुभ मुहूर्त", en: "Auspicious Muhurta", hi: "शुभ मुहूर्त" },
    display: { mr: "रविवार, १४ फेब्रुवारी २०२७, सकाळी ११:४२", en: "Sunday, 14 February 2027, 11:42 AM", hi: "रविवार, 14 फरवरी 2027, सुबह 11:42" },
  },

  events: [
    {
      id: "sakharpuda",
      name: { mr: "साखरपुडा", en: "Sakharpuda", hi: "सगाई (साखरपुडा)" },
      start: "2027-02-10T18:00:00+05:30",
      end: "2027-02-10T21:00:00+05:30",
      venue: mainVenue,
      dressCode: { mr: "पारंपरिक पेहराव", en: "Traditional attire", hi: "पारंपरिक परिधान" },
      description: { mr: "साखरपुड्याचा गोड सोहळा", en: "The sweet engagement ceremony", hi: "मीठा सगाई समारोह" },
      tint: "#C9A227",
      effect: "sparkle",
    },
    {
      id: "kelvan",
      name: { mr: "केळवण", en: "Kelvan", hi: "केलवण" },
      start: "2027-02-11T19:00:00+05:30",
      end: "2027-02-11T22:00:00+05:30",
      venue: mainVenue,
      dressCode: { mr: "हिरवा व सोनेरी", en: "Green & gold", hi: "हरा और सुनहरा" },
      description: { mr: "आप्तेष्टांसोबत पारंपरिक भोजन", en: "A traditional family feast", hi: "परिवार के साथ पारंपरिक भोज" },
      tint: "#0B5D3B",
    },
    {
      id: "halad",
      name: { mr: "हळद", en: "Halad", hi: "हल्दी" },
      start: "2027-02-12T10:00:00+05:30",
      end: "2027-02-12T13:00:00+05:30",
      venue: mainVenue,
      dressCode: { mr: "पिवळा पेहराव", en: "Yellow attire", hi: "पीले वस्त्र" },
      description: { mr: "हळदीचा रंगतदार सोहळा", en: "The joyous turmeric ceremony", hi: "हल्दी का रंगीन समारोह" },
      tint: "#F2B705",
      effect: "haldi",
    },
    {
      id: "mehendi",
      name: { mr: "मेहंदी", en: "Mehendi", hi: "मेहंदी" },
      start: "2027-02-12T17:00:00+05:30",
      end: "2027-02-12T21:00:00+05:30",
      venue: mainVenue,
      dressCode: { mr: "हिरवा", en: "Shades of green", hi: "हरे रंग" },
      description: { mr: "मेहंदी आणि संगीत", en: "Henna and music", hi: "मेहंदी और संगीत" },
      tint: "#2E7D32",
      effect: "petals",
    },
    {
      id: "seemant",
      name: { mr: "सीमांत पूजन", en: "Seemant Pujan", hi: "सीमांत पूजन" },
      start: "2027-02-13T18:30:00+05:30",
      end: "2027-02-13T21:30:00+05:30",
      venue: mainVenue,
      dressCode: { mr: "पारंपरिक पेहराव", en: "Traditional attire", hi: "पारंपरिक परिधान" },
      description: { mr: "वरपक्षाचे स्वागत", en: "Welcoming the groom's family", hi: "वरपक्ष का स्वागत" },
      tint: "#FF7722",
    },
    {
      id: "lagna",
      name: { mr: "लग्न", en: "Lagna (Wedding)", hi: "विवाह" },
      start: "2027-02-14T10:30:00+05:30",
      end: "2027-02-14T14:00:00+05:30",
      venue: mainVenue,
      dressCode: { mr: "नऊवारी / फेटा", en: "Nauvari / Pheta", hi: "नौवारी / फेटा" },
      description: {
        mr: "अंतरपाट, मंगलाष्टके, सप्तपदी",
        en: "Antarpat, Mangalashtak, Saptapadi",
        hi: "अंतरपट, मंगलाष्टक, सप्तपदी",
      },
      tint: "#6B0F1A",
      effect: "petals",
    },
    {
      id: "reception",
      name: { mr: "स्वागत समारंभ", en: "Reception", hi: "स्वागत समारोह" },
      start: "2027-02-14T19:30:00+05:30",
      end: "2027-02-14T23:00:00+05:30",
      venue: mainVenue,
      dressCode: { mr: "राजेशाही संध्या पोशाख", en: "Royal evening wear", hi: "शाही संध्या परिधान" },
      description: { mr: "आशीर्वाद व स्नेहभोजन", en: "Blessings and dinner", hi: "आशीर्वाद एवं स्नेहभोज" },
      tint: "#1F6FB2",
      effect: "sparkle",
    },
  ] satisfies WeddingEvent[],

  venue: mainVenue,

  hosts: {
    title: { mr: "निमंत्रक", en: "Hosts", hi: "निमंत्रक" },
    names: [
      { mr: "[निमंत्रकांची नावे]", en: "[Host names]", hi: "[निमंत्रकों के नाम]" },
    ] as L10n[],
    closing: {
      mr: "आपल्या उपस्थितीने व शुभाशीर्वादाने हा सोहळा संपन्न व्हावा, ही नम्र विनंती.",
      en: "Your presence and blessings will make this celebration complete.",
      hi: "आपकी उपस्थिति और आशीर्वाद से यह समारोह संपन्न हो, यही विनम्र निवेदन।",
    },
  },

  finale: {
    title: { mr: "शुभमंगल सावधान", en: "Shubhamangal Savdhan", hi: "शुभमंगल सावधान" },
  },

  rsvp: {
    deadline: "2027-01-31T23:59:00+05:30",
    title: { mr: "दरबारी निमंत्रण पत्र", en: "The Royal Reply", hi: "दरबारी निमंत्रण पत्र" },
    maxGuests: 10,
  },

  /**
   * Personalised links /i/[slug]. Supabase `guests` table wins if configured;
   * this list is the offline fallback.
   */
  guests: {
    "patil-kaka": { mr: "पाटील काका", en: "Patil Kaka", hi: "पाटील काका" },
  } as Record<string, L10n>,

  share: {
    whatsappText: {
      mr: "राजेशाही विवाह सोहळ्याचे निमंत्रण 🙏",
      en: "You're invited to our royal wedding 🙏",
      hi: "राजसी विवाह समारोह का निमंत्रण 🙏",
    },
  },

  theme: {
    saffron: "#FF7722",
    maroon: "#6B0F1A",
    gold: "#C9A227",
    green: "#0B5D3B",
    peacock: "#1F6FB2",
    ivory: "#F8F1E3",
  },

  /** Optional real assets. Leave empty to use built-in procedural/synth versions. */
  assets: {
    portrait: "/art/shivaji-portrait.svg",
    audio: {
      sanai: "/audio/sanai-loop.mp3",
      tutari: "/audio/tutari.mp3",
      nagara: "/audio/nagara.mp3",
    },
  },
};

export type InviteConfig = typeof invite;

/** Pick the string for the active locale, falling back to English then Marathi. */
export function t(v: L10n | undefined, locale: string): string {
  if (!v) return "";
  return v[locale as Locale] ?? v.en ?? v.mr;
}
