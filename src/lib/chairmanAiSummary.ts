export type SummaryLanguage = 'en' | 'te';

export type SummaryIntent =
  | 'total'
  | 'zone_wise'
  | 'executive_wise'
  | 'agents'
  | 'anomaly';

export interface SeededSummary {
  intent: SummaryIntent;
  titleEn: string;
  titleTe: string;
  highlightsEn: string[];
  highlightsTe: string[];
  spokenEn: string;
  spokenTe: string;
}

export const SUMMARY_INTENTS: Array<{
  intent: SummaryIntent;
  labelEn: string;
  labelTe: string;
  samplePromptEn: string;
  samplePromptTe: string;
  exampleVariations: string[];
}> = [
  {
    intent: 'total',
    labelEn: 'Total Summary',
    labelTe: 'మొత్తం సారాంశం',
    samplePromptEn: "Give me today's total summary",
    samplePromptTe: 'ivvala total summary enti',
    exampleVariations: [
      'total summary cheppu',
      'total summary open chey',
      'total sumary chupiy',
      'total sumary enti',
      'ivvala total summary enti',
    ],
  },
  {
    intent: 'zone_wise',
    labelEn: 'Zone-wise Summary',
    labelTe: 'జోన్ వారీ సారాంశం',
    samplePromptEn: 'Give me zone wise summary',
    samplePromptTe: 'zone wiese summary cheppu',
    exampleVariations: [
      'zone wise summary cheppu',
      'zone wiese summary enti',
      'ivvala zone summary chupi',
      'zone summary open chey',
      'jone vaari summary cheppu',
    ],
  },
  {
    intent: 'executive_wise',
    labelEn: 'Executive-wise Summary',
    labelTe: 'ఎగ్జిక్యూటివ్ వారీ సారాంశం',
    samplePromptEn: 'Give me executive wise summary',
    samplePromptTe: 'executive summary cheppu',
    exampleVariations: [
      'executive wise summary cheppu',
      'executive summary enti',
      'executives summary open chey',
      'ivvala executive sumary chupiy',
      'exe vaari summary cheppu',
    ],
  },
  {
    intent: 'agents',
    labelEn: 'Agents Summary',
    labelTe: 'ఏజెంట్ల సారాంశం',
    samplePromptEn: 'Give me agents summary',
    samplePromptTe: 'agents summary cheppu',
    exampleVariations: [
      'agents summary cheppu',
      'agent summary enti',
      'ivvala agents sumary chupi',
      'agents summary open chey',
      'agent vaari summary cheppu',
    ],
  },
  {
    intent: 'anomaly',
    labelEn: 'Anomaly Summary',
    labelTe: 'అసాధారణాల సారాంశం',
    samplePromptEn: 'Give me anomaly summary',
    samplePromptTe: 'anamoly summary enti',
    exampleVariations: [
      'anomaly summary cheppu',
      'anamoly summary enti',
      'ivvala anomaly sumary chupiy',
      'anomaly summary open chey',
      'problems summary cheppu',
    ],
  },
];

export const SEEDED_SUMMARIES: Record<SummaryIntent, SeededSummary> = {
  total: {
    intent: 'total',
    titleEn: "Today's Total Summary",
    titleTe: 'ఈరోజు మొత్తం సారాంశం',
    highlightsEn: [
      'Total milk sales today: 48,250 litres',
      'Compared to yesterday: down by 6.2%',
      'Active agents: 218 of 240',
      'Top zone today: Karimnagar',
      'Needs attention: Nizamabad and Warangal',
    ],
    highlightsTe: [
      'ఈరోజు మొత్తం పాల అమ్మకాలు: 48,250 లీటర్లు',
      'నిన్నతో పోలిస్తే: 6.2% తగ్గింది',
      'యాక్టివ్ ఏజెంట్లు: 240లో 218 మంది',
      'ఈరోజు బెస్ట్ జోన్: కరీంనగర్',
      'శ్రద్ధ అవసరం: నిజామాబాద్, వరంగల్',
    ],
    spokenEn:
      "Sir, here is today's total summary. Total milk sales today are forty-eight thousand two hundred and fifty litres. That is about six percent lower than yesterday. Two hundred eighteen agents are active. Karimnagar is leading today, while Nizamabad and Warangal need your attention.",
    spokenTe:
      'Sir. ఈరోజు మొత్తం సారాంశం చెపుతున్నాను. ఈరోజు పాల అమ్మకాలు నలభై ఎనిమిది వేల రెండు వందల యాభై లీటర్లు ఉన్నాయి. నిన్నటి రోజుతో పోలిస్తే సుమారు ఆరు శాతం తగ్గాయి. రెండు వందల పద్దెనిమిది మంది ఏజెంట్లు పనిలో ఉన్నారు. కరీంనగర్ జోన్ బాగా నడుస్తోంది. నిజామాబాద్ మరియు వరంగల్ జోన్లపై మాత్రం ప్రత్యేకంగా దృష్టి పెట్టాలి.',
  },
  zone_wise: {
    intent: 'zone_wise',
    titleEn: 'Zone-wise Summary',
    titleTe: 'జోన్ వారీ సారాంశం',
    highlightsEn: [
      'Karimnagar: 12,800 L — best zone (+4%)',
      'Peddapalli: 9,400 L — stable',
      'Jagtial: 8,100 L — slight drop',
      'Warangal: 9,650 L — down vs yesterday',
      'Nizamabad: 8,300 L — largest drop among zones',
    ],
    highlightsTe: [
      'కరీంనగర్: 12,800 లీ — బెస్ట్ జోన్ (+4%)',
      'పెద్దపల్లి: 9,400 లీ — స్టేబుల్',
      'జగిత్యాల: 8,100 లీ — కొంచెం తగ్గింది',
      'వరంగల్: 9,650 లీ — నిన్న కంటే తగ్గింది',
      'నిజామాబాద్: 8,300 లీ — అన్ని జోన్లలో ఎక్కువ తగ్గింది',
    ],
    spokenEn:
      'Sir, here is the zone-wise summary. Karimnagar is the best zone today, with twelve thousand eight hundred litres. Peddapalli is stable. Jagtial has dropped a little. Warangal is down, and Nizamabad has the largest fall among all zones.',
    spokenTe:
      'Sir. జోన్ వారీ సారాంశం ఇది. ఈరోజు కరీంనగర్ జోన్ అన్నింటికంటే బాగా పని చేసింది. పన్నెండు వేల ఎనిమిది వందల లీటర్లు వచ్చాయి. పెద్దపల్లి జోన్ స్థిరంగా ఉంది. జగిత్యాలలో కొంచెం తగ్గుదల ఉంది. వరంగల్ తగ్గింది. నిజామాబాద్ అన్ని జోన్లలోనూ అత్యధికంగా తగ్గింది. దీనిపై ప్రధాన దృష్టి అవసరం.',
  },
  executive_wise: {
    intent: 'executive_wise',
    titleEn: 'Executive-wise Summary',
    titleTe: 'ఎగ్జిక్యూటివ్ వారీ సారాంశం',
    highlightsEn: [
      'Strong: Executive 4 and Executive 9 held or grew sales',
      'Weak: Executive 16 down 160 L vs yesterday',
      'Weak: Executive 11 down 130 L; Executive 15 down 110 L',
      'Warangal pressure: Executive 5 and Executive 8 lagging',
      'Field visits verified for Executive 16; Executive 15 flagged for review',
    ],
    highlightsTe: [
      'బాగున్నవారు: ఎగ్జిక్యూటివ్ 4, ఎగ్జిక్యూటివ్ 9',
      'బలహీనం: ఎగ్జిక్యూటివ్ 16 — నిన్నకంటే 160 లీ తగ్గింది',
      'బలహీనం: ఎగ్జిక్యూటివ్ 11 — 130 లీ; ఎగ్జిక్యూటివ్ 15 — 110 లీ',
      'వరంగల్ ఒత్తిడి: ఎగ్జిక్యూటివ్ 5, ఎగ్జిక్యూటివ్ 8',
      'ఫీల్డ్ విజిట్: ఎగ్జిక్యూటివ్ 16 వెరిఫై అయింది; ఎగ్జిక్యూటివ్ 15 రివ్యూ కావాలి',
    ],
    spokenEn:
      'Sir, here is the executive-wise summary. Executives four and nine are doing well. Executives sixteen, eleven, and fifteen in Nizamabad are weak today. In Warangal, executives five and eight are also behind. The duty check shows that Executive sixteen’s field visit looks genuine, but Executive fifteen needs another review.',
    spokenTe:
      'Sir. ఎగ్జిక్యూటివ్ వారీ సారాంశం చెపుతున్నాను. ఎగ్జిక్యూటివ్ నాలుగు మరియు తొమ్మిది బాగా పని చేశారు. నిజామాబాద్‌లోని ఎగ్జిక్యూటివ్ పదహారు, పదకొండు, పదిహేను ఈరోజు బలహీనంగా ఉన్నారు. వరంగల్‌లో ఐదు మరియు ఎనిమిది కూడా వెనకబడ్డారు. డ్యూటీ తనిఖీ ప్రకారం ఎగ్జిక్యూటివ్ పదహారు క్షేత్ర పర్యటన సరిగ్గా జరిగింది. కాని ఎగ్జిక్యూటివ్ పదిహేను విషయంలో మళ్లీ సమీక్ష అవసరం.',
  },
  agents: {
    intent: 'agents',
    titleEn: 'Agents Summary',
    titleTe: 'ఏజెంట్ల సారాంశం',
    highlightsEn: [
      '218 of 240 agents reported sales today',
      'Top concern: Agent 6 — 96 L yesterday to 41 L today',
      'Also weak: Agent 23, Agent 38, Agent 51, Agent 72',
      'Most drop is concentrated under a few executives in Nizamabad and Warangal',
      'Suggestion: call the weakest 5 agents before evening closing',
    ],
    highlightsTe: [
      '240లో 218 ఏజెంట్లు ఈరోజు సేల్స్ రిపోర్ట్ చేశారు',
      'పెద్ద ఆందోళన: ఏజెంట్ 6 — నిన్న 96 లీ, ఈరోజు 41 లీ',
      'ఇంకా బలహీనం: ఏజెంట్ 23, 38, 51, 72',
      'ఎక్కువ తగ్గుదల నిజామాబాద్, వరంగల్ కొంతమంది ఎగ్జిక్యూటివ్ల కిందే ఉంది',
      'సూచన: ఈరోజు సాయంత్రం ముందు బలహీనమైన 5 ఏజెంట్లకు కాల్ చేయండి',
    ],
    spokenEn:
      'Sir, here is the agents summary. Two hundred eighteen agents have reported today. The biggest concern is Agent six, who fell from ninety-six litres yesterday to forty-one litres today. Agents twenty-three, thirty-eight, fifty-one, and seventy-two are also weak. Most of this drop is under a few executives in Nizamabad and Warangal. Calling the weakest five agents before evening will help.',
    spokenTe:
      'Sir. ఏజెంట్ల సారాంశం చెపుతున్నాను. ఈరోజు రెండు వందల పద్దెనిమిది మంది ఏజెంట్లు నివేదిక ఇచ్చారు. అన్నిటికంటే ప్రధాన సమస్య ఏజెంట్ ఆరు. నిన్న తొంభై ఆరు లీటర్లు అమ్మినా, ఈరోజు నలభై ఒకటి లీటర్లు మాత్రమే వచ్చాయి. ఏజెంట్ ఇరవై మూడు, ముప్పై ఎనిమిది, యాభై ఒకటి మరియు డెబ్బై రెండు కూడా తగ్గారు. ఎక్కువ తగ్గుదల నిజామాబాద్ మరియు వరంగల్ జోన్లలోనే ఉంది. సాయంత్రం ముందు బలహీనమైన ఐదుగురు ఏజెంట్లకు ఫోన్ చేస్తే మంచిది.',
  },
  anomaly: {
    intent: 'anomaly',
    titleEn: 'Anomaly Summary',
    titleTe: 'అసాధారణాల / అనామలీ సారాంశం',
    highlightsEn: [
      'Sales anomaly: Nizamabad drop is sharper than normal day variation',
      'Agent anomaly: Agent 6 drop is unusually steep in one day',
      'Duty anomaly: Executive 15 location looks like home / spoof pattern',
      'Coverage anomaly: 22 agents have not reported yet',
      'Positive note: Executive 16 field visit looks verified',
    ],
    highlightsTe: [
      'సేల్స్ అనామలీ: నిజామాబాద్ తగ్గుదల సాధారణ రోజు కంటే ఎక్కువ',
      'ఏజెంట్ అనామలీ: ఏజెంట్ 6 ఒక్క రోజులో అమ్మకాలు చాలా తగ్గాయి',
      'డ్యూటీ అనామలీ: ఎగ్జిక్యూటివ్ 15 లొకేషన్ ఇంటి/స్పూఫ్ లాగా ఉంది',
      'కవరేజ్ అనామలీ: ఇంకా 22 ఏజెంట్లు రిపోర్ట్ చేయలేదు',
      'మంచి విషయం: ఎగ్జిక్యూటివ్ 16 ఫీల్డ్ విజిట్ వెరిఫై అయింది',
    ],
    spokenEn:
      'Sir, here is the anomaly summary. The sales drop in Nizamabad is higher than a normal day. Agent six’s fall is unusually sharp. Executive fifteen’s location looks suspicious and may have been captured from home. Twenty-two agents have still not reported. On the positive side, Executive sixteen’s field visit looks genuine.',
    spokenTe:
      'Sir. అసాధారణాల సారాంశం ఇది. నిజామాబాద్ అమ్మకాలు సాధారణ రోజు కంటే ఎక్కువగా తగ్గాయి. ఏజెంట్ ఆరు వద్ద ఒక్క రోజులోనే అమ్మకాలు చాలా తగ్గాయి. ఎగ్జిక్యూటివ్ పదిహేను లొకేషన్ అనుమానంగా ఉంది. బహుశా ఇంటి నుంచి పంపినట్టు కనిపిస్తోంది. ఇంకా ఇరవై రెండు మంది ఏజెంట్లు నివేదిక ఇవ్వలేదు. మంచి విషయం ఏమిటంటే, ఎగ్జిక్యూటివ్ పదహారు క్షేత్ర పర్యటన సరిగ్గా జరిగింది.',
  },
};

const TELUGU_CHAR_REGEX = /[\u0C00-\u0C7F]/;

/** Common Tanglish / Telugu request wrappers used as prefixes or suffixes. */
const REQUEST_WRAPPER =
  /(cheppu|chey|chupi|enti|kavali|kaavali|open|show|tell|give|please|plz|naaku|naku|ayya|andi|\bra\b|summary|సమ్మరీ|సారాంశ|చెప్పు|చూపించు|చూపు|ఏంటి|కావాలి|ఇవ్వు|ఈరోజు|ఇవ్వాల)/;

const INTENT_PATTERNS: Array<{ intent: SummaryIntent; patterns: RegExp[] }> = [
  {
    intent: 'anomaly',
    patterns: [
      /\banomaly\b/,
      /\banamol/,
      /\bsuspicious\b/,
      /\bspoof\b/,
      /\bproblem\b/,
      /\bissue\b/,
      /\balert\b/,
      /అనామల/,
      /అనుమాన/,
      /సమస్య/,
      /అసాధారణ/,
    ],
  },
  {
    intent: 'agents',
    patterns: [/\bagent\b/, /ఏజెంట/],
  },
  {
    intent: 'executive_wise',
    patterns: [/\bexecutive\b/, /ఎగ్జిక్యూటివ్/, /ఎగ్జిక్యూటివ/],
  },
  {
    intent: 'zone_wise',
    patterns: [/\bzone\b/, /\bzones\b/, /జోన్/, /ప్రాంత/],
  },
  {
    intent: 'total',
    patterns: [
      /\btotal\b/,
      /\boverall\b/,
      /\bfull\b/,
      /\bcomplete\b/,
      /\bcompany\b/,
      /\btoday\b.*\bsummary\b/,
      /\bsummary\b.*\btoday\b/,
      /మొత్తం/,
      /టోటల్/,
    ],
  },
];

function normalizeQuery(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/[^a-z0-9\u0c00-\u0c7f\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    // Common Tanglish / speech typos
    .replace(/\bsum+a+ry\b/g, 'summary')
    .replace(/\bsam+a+ry\b/g, 'summary')
    .replace(/\bsammary\b/g, 'summary')
    .replace(/\bwiese\b/g, 'wise')
    .replace(/\bwice\b/g, 'wise')
    .replace(/\bvaari\b/g, 'wise')
    .replace(/\bvaree\b/g, 'wise')
    .replace(/\bwarri\b/g, 'wise')
    .replace(/\bjone\b/g, 'zone')
    .replace(/\bjons\b/g, 'zones')
    .replace(/\bivvala\b/g, 'today')
    .replace(/\bivala\b/g, 'today')
    .replace(/\bee\s*roju\b/g, 'today')
    .replace(/\beerroju\b/g, 'today')
    .replace(/\beeeroju\b/g, 'today')
    .replace(/\bchupiy\b/g, 'chupi')
    .replace(/\bchoopi\b/g, 'chupi')
    .replace(/\bchupinchu\b/g, 'chupi')
    .replace(/\bchupinchandi\b/g, 'chupi')
    .replace(/\bchepandi\b/g, 'cheppu')
    .replace(/\bcheppandi\b/g, 'cheppu')
    .replace(/\bcheyi\b/g, 'chey')
    .replace(/\bcheyyi\b/g, 'chey')
    .replace(/\banamoly\b/g, 'anomaly')
    .replace(/\banomoly\b/g, 'anomaly')
    .replace(/\banomali\b/g, 'anomaly')
    .replace(/\bproblems?\b/g, 'problem')
    .replace(/\bissues?\b/g, 'issue')
    .replace(/\bexecutives?\b/g, 'executive')
    .replace(/\bexe\b/g, 'executive')
    .replace(/\bagents?\b/g, 'agent');
}

export function detectLanguage(text: string): SummaryLanguage {
  if (TELUGU_CHAR_REGEX.test(text)) return 'te';

  const normalized = normalizeQuery(text);
  // Tanglish voice requests should still reply in Telugu for the demo
  if (
    /(cheppu|chey|chupi|enti|kavali|ivvala|ivala|vaari|ayya|andi|naku|naaku)/.test(
      normalized
    )
  ) {
    return 'te';
  }

  return 'en';
}

export function detectSummaryIntent(text: string): SummaryIntent | null {
  const normalized = normalizeQuery(text);
  if (!normalized) return null;

  // Prefer specific topics first (anomaly → agents → executive → zone → total)
  for (const { intent, patterns } of INTENT_PATTERNS) {
    if (patterns.some((pattern) => pattern.test(normalized))) {
      return intent;
    }
  }

  // Vague "summary cheppu / enti / open chey" style → default to total
  if (/\bsummary\b/.test(normalized) || REQUEST_WRAPPER.test(normalized)) {
    return 'total';
  }

  return null;
}

export function getSeededSummary(intent: SummaryIntent): SeededSummary {
  return SEEDED_SUMMARIES[intent];
}

export function getSpokenText(
  summary: SeededSummary,
  language: SummaryLanguage
): string {
  return language === 'te' ? summary.spokenTe : summary.spokenEn;
}

export type VoiceGender = 'male' | 'female';

export function pickRandomVoiceGender(): VoiceGender {
  return Math.random() < 0.5 ? 'male' : 'female';
}

export function getSummaryAudioPath(
  intent: SummaryIntent,
  language: SummaryLanguage,
  gender: VoiceGender = 'male'
): string {
  return `/audio/chairman/${intent}-${language}-${gender}.mp3`;
}

export function getHighlights(
  summary: SeededSummary,
  language: SummaryLanguage
): string[] {
  return language === 'te' ? summary.highlightsTe : summary.highlightsEn;
}

export function getTitle(
  summary: SeededSummary,
  language: SummaryLanguage
): string {
  return language === 'te' ? summary.titleTe : summary.titleEn;
}

/** Simulates a live AI API call delay for the demo. */
export async function runDemoChairmanSummary(
  query: string,
  preferredLanguage?: SummaryLanguage
): Promise<{
  intent: SummaryIntent;
  language: SummaryLanguage;
  summary: SeededSummary;
  spoken: string;
  highlights: string[];
  title: string;
} | null> {
  const intent = detectSummaryIntent(query);
  if (!intent) return null;

  const language = preferredLanguage || detectLanguage(query);
  // Tanglish voice ("...cheppu / enti") should answer in Telugu even if UI was on English
  const replyLanguage =
    detectLanguage(query) === 'te' ? 'te' : language;
  const summary = getSeededSummary(intent);

  // Fake "real-time check" pause for demo realism
  await new Promise((resolve) => setTimeout(resolve, 1200 + Math.random() * 800));

  return {
    intent,
    language: replyLanguage,
    summary,
    spoken: getSpokenText(summary, replyLanguage),
    highlights: getHighlights(summary, replyLanguage),
    title: getTitle(summary, replyLanguage),
  };
}
