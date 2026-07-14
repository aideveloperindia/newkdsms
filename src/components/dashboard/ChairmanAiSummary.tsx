'use client';

import { useEffect, useRef, useState } from 'react';
import {
  MicrophoneIcon,
  StopIcon,
  SpeakerWaveIcon,
  SparklesIcon,
  LanguageIcon,
} from '@heroicons/react/24/outline';
import {
  SUMMARY_INTENTS,
  SummaryIntent,
  SummaryLanguage,
  runDemoChairmanSummary,
} from '@/lib/chairmanAiSummary';

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  }
}

function splitForNaturalPauses(text: string): string[] {
  const parts: string[] = [];
  let buffer = '';

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    buffer += ch;
    if (ch === '.' || ch === '?' || ch === '!' || ch === ',' || ch === ';' || ch === '।') {
      const trimmed = buffer.trim();
      if (trimmed) {
        parts.push(trimmed);
      }
      buffer = '';
    }
  }

  const rest = buffer.trim();
  if (rest) {
    parts.push(rest);
  }

  return parts.length > 0 ? parts : [text];
}

function pickNaturalVoice(language: SummaryLanguage): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const scored = voices
    .map((voice) => {
      const lang = voice.lang.toLowerCase();
      const name = voice.name.toLowerCase();
      let score = 0;

      if (language === 'te') {
        if (lang.startsWith('te')) score += 100;
        else if (lang.includes('en-in')) score += 20;
        else return { voice, score: -1 };
      } else {
        if (lang.includes('en-in')) score += 100;
        else if (lang.startsWith('en')) score += 70;
        else return { voice, score: -1 };
      }

      if (
        name.includes('natural') ||
        name.includes('neural') ||
        name.includes('enhanced') ||
        name.includes('premium') ||
        name.includes('studio')
      ) {
        score += 60;
      }
      if (name.includes('google')) score += 45;
      if (name.includes('microsoft') || name.includes('azure')) score += 40;
      if (
        name.includes('samantha') ||
        name.includes('ravi') ||
        name.includes('veena') ||
        name.includes('priya') ||
        name.includes('neerja')
      ) {
        score += 25;
      }
      if (!voice.localService) score += 15;

      return { voice, score };
    })
    .filter((item) => item.score >= 0)
    .sort((a, b) => b.score - a.score);

  return scored[0]?.voice || null;
}

function speakText(text: string, language: SummaryLanguage) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;

  window.speechSynthesis.cancel();

  const chunks = splitForNaturalPauses(text);
  const voice = pickNaturalVoice(language);
  let index = 0;

  const speakNext = () => {
    if (index >= chunks.length) return;

    const chunk = chunks[index];
    const utterance = new SpeechSynthesisUtterance(chunk);
    utterance.lang = language === 'te' ? 'te-IN' : 'en-IN';
    // Slightly slower + soft pitch feels less robotic than default
    utterance.rate = language === 'te' ? 0.86 : 0.9;
    utterance.pitch = 1.05;
    utterance.volume = 1;

    if (voice) {
      utterance.voice = voice;
    }

    const endsWithSoftPause = /[,;]$/.test(chunk);
    const pauseMs = endsWithSoftPause ? 340 : 620;

    utterance.onend = () => {
      index += 1;
      if (index < chunks.length) {
        window.setTimeout(speakNext, pauseMs);
      }
    };

    utterance.onerror = () => {
      index += 1;
      if (index < chunks.length) {
        window.setTimeout(speakNext, 200);
      }
    };

    window.speechSynthesis.speak(utterance);
  };

  // Voices often load async on first visit
  if (!window.speechSynthesis.getVoices().length) {
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.onvoiceschanged = null;
      speakNext();
    };
    // Fallback if voiceschanged never fires
    window.setTimeout(speakNext, 250);
    return;
  }

  speakNext();
}

export default function ChairmanAiSummary() {
  const [language, setLanguage] = useState<SummaryLanguage>('te');
  const [query, setQuery] = useState('');
  const [listening, setListening] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [heardText, setHeardText] = useState('');
  const [activeIntent, setActiveIntent] = useState<SummaryIntent | null>(null);
  const [title, setTitle] = useState('');
  const [highlights, setHighlights] = useState<string[]>([]);
  const [spoken, setSpoken] = useState('');
  const [spokenLanguage, setSpokenLanguage] = useState<SummaryLanguage>('te');
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSpeechSupported(Boolean(Recognition));
    if (window.speechSynthesis) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  const runSummary = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      setError(language === 'te' ? 'దయచేసి ఏదైనా అడగండి' : 'Please ask something first');
      return;
    }

    setChecking(true);
    setError('');
    setHeardText(trimmed);
    setActiveIntent(null);
    setTitle('');
    setHighlights([]);
    setSpoken('');

    try {
      const result = await runDemoChairmanSummary(trimmed, language);
      if (!result) {
        setError(
          language === 'te'
            ? 'అర్థం కాలేదు. టోటల్ / జోన్ / ఎగ్జిక్యూటివ్ / ఏజెంట్ / అనామలీ సమ్మరీ అని అడగండి.'
            : 'Could not understand. Ask for total, zone, executive, agents, or anomaly summary.'
        );
        return;
      }

      setActiveIntent(result.intent);
      setTitle(result.title);
      setHighlights(result.highlights);
      setSpoken(result.spoken);
      setSpokenLanguage(result.language);
      speakText(result.spoken, result.language);
    } finally {
      setChecking(false);
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const startListening = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      setError(
        language === 'te'
          ? 'ఈ బ్రౌజర్‌లో వాయిస్ సపోర్ట్ లేదు. కింద టైప్ చేసి అడగండి.'
          : 'Voice not supported in this browser. Type your request below.'
      );
      return;
    }

    setError('');
    const recognition = new Recognition();
    recognition.lang = language === 'te' ? 'te-IN' : 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript || '';
      setQuery(transcript);
      setHeardText(transcript);
      void runSummary(transcript);
    };

    recognition.onerror = (event) => {
      setListening(false);
      setError(
        language === 'te'
          ? `వాయిస్ లోపం: ${event.error}. టైప్ చేసి కూడా అడగవచ్చు.`
          : `Voice error: ${event.error}. You can also type your request.`
      );
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  return (
    <div className="card border border-amber-200 bg-gradient-to-br from-amber-50/90 to-white space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <SparklesIcon className="w-7 h-7 text-amber-600 mt-0.5" />
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {language === 'te' ? 'చైర్మన్ AI సమ్మరీ అసిస్టెంట్' : 'Chairman AI Summary Assistant'}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {language === 'te'
                ? 'తెలుగు/ఇంగ్లీష్‌లో అడగండి. డెమోలో 5 సీడెడ్ సమ్మరీలు వస్తాయి. ప్రొడక్షన్‌లో రియల్ AI API వాడతాం.'
                : 'Ask in Telugu or English. Demo uses 5 seeded summaries. Production will use a real AI API key.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <LanguageIcon className="w-5 h-5 text-gray-500" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as SummaryLanguage)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm"
          >
            <option value="te">తెలుగు</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
        {SUMMARY_INTENTS.map((item) => (
          <button
            key={item.intent}
            type="button"
            onClick={() => {
              const prompt = language === 'te' ? item.samplePromptTe : item.samplePromptEn;
              setQuery(prompt);
              void runSummary(prompt);
            }}
            className={`text-left rounded-lg border px-3 py-2 text-sm transition-colors ${
              activeIntent === item.intent
                ? 'border-amber-500 bg-amber-100 text-amber-950'
                : 'border-gray-200 bg-white hover:border-amber-300 hover:bg-amber-50'
            }`}
          >
            <p className="font-semibold">{language === 'te' ? item.labelTe : item.labelEn}</p>
            <p className="text-xs text-gray-500 mt-1 line-clamp-2">
              {language === 'te' ? item.samplePromptTe : item.samplePromptEn}
            </p>
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-dashed border-amber-200 bg-white/70 px-3 py-2">
        <p className="text-xs font-medium text-gray-600 mb-1.5">
          {language === 'te'
            ? 'ఇలా కూడా అడగవచ్చు (prefix / suffix అన్నీ OK):'
            : 'Natural voice variations also work (any prefix / suffix):'}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {(
            activeIntent
              ? SUMMARY_INTENTS.find((item) => item.intent === activeIntent)?.exampleVariations
              : SUMMARY_INTENTS[0].exampleVariations
          )?.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => {
                setQuery(example);
                void runSummary(example);
              }}
              className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs text-gray-700 hover:border-amber-400 hover:bg-amber-50"
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {speechSupported ? (
          <button
            type="button"
            onClick={listening ? stopListening : startListening}
            disabled={checking}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white ${
              listening ? 'bg-red-600 hover:bg-red-700' : 'bg-amber-600 hover:bg-amber-700'
            } disabled:opacity-60`}
          >
            {listening ? (
              <>
                <StopIcon className="w-5 h-5" />
                {language === 'te' ? 'ఆపు' : 'Stop'}
              </>
            ) : (
              <>
                <MicrophoneIcon className="w-5 h-5" />
                {language === 'te' ? 'తెలుగులో మాట్లాడండి' : 'Speak now'}
              </>
            )}
          </button>
        ) : (
          <p className="text-sm text-gray-500 self-center">
            {language === 'te'
              ? 'వాయిస్ సపోర్ట్ లేదు — టైప్ చేసి అడగండి'
              : 'Voice not available — type your request'}
          </p>
        )}

        {spoken && (
          <button
            type="button"
            onClick={() => speakText(spoken, spokenLanguage)}
            className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-white px-4 py-2.5 text-sm font-medium text-amber-800 hover:bg-amber-50"
          >
            <SpeakerWaveIcon className="w-5 h-5" />
            {language === 'te' ? 'మళ్లీ వినిపించు' : 'Speak again'}
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              void runSummary(query);
            }
          }}
          placeholder={
            language === 'te'
              ? 'ఉదా: total summary cheppu / ivvala total summary enti'
              : "e.g. total summary cheppu / ivvala zone wise summary enti"
          }
          className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
        <button
          type="button"
          onClick={() => void runSummary(query)}
          disabled={checking}
          className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
        >
          {checking
            ? language === 'te'
              ? 'చెక్ చేస్తున్నాం...'
              : 'Checking live data...'
            : language === 'te'
              ? 'సమ్మరీ ఇవ్వు'
              : 'Get summary'}
        </button>
      </div>

      {listening && (
        <p className="text-sm text-red-600 font-medium animate-pulse">
          {language === 'te' ? 'వింటున్నాం… మాట్లాడండి' : 'Listening… please speak'}
        </p>
      )}

      {checking && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {language === 'te'
            ? 'రియల్ టైమ్‌లో సేల్స్, జోన్లు, డ్యూటీ డేటా చెక్ చేస్తున్నాం…'
            : 'Running a real-time check across sales, zones, and duty data…'}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {(title || heardText) && !checking && (
        <div className="rounded-lg border border-gray-200 bg-white p-4 space-y-3">
          {heardText && (
            <p className="text-xs text-gray-500">
              {language === 'te' ? 'విన్నది / అడిగింది:' : 'Heard / asked:'}{' '}
              <span className="text-gray-800 font-medium">{heardText}</span>
            </p>
          )}

          {title && (
            <>
              <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
              <ul className="space-y-2">
                {highlights.map((item) => (
                  <li key={item} className="flex gap-2 text-sm text-gray-700">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="rounded-lg bg-gray-50 border border-gray-100 px-3 py-3 text-sm text-gray-800 leading-relaxed">
                {spoken}
              </div>
            </>
          )}
        </div>
      )}

      <p className="text-xs text-gray-500 border-t pt-3">
        {language === 'te'
          ? 'డెమో: 5 సీడెడ్ వేరియేషన్లు — టోటల్, జోన్ వారీ, ఎగ్జిక్యూటివ్ వారీ, ఏజెంట్లు, అనామలీ. ప్రొడక్షన్‌లో OPENAI_API_KEY / Gemini వంటి రియల్ AI కనెక్ట్ అవుతుంది.'
          : 'Demo: 5 seeded variations — total, zone-wise, executive-wise, agents, anomaly. Production will connect a real AI API key (OpenAI / Gemini).'}
      </p>
    </div>
  );
}
