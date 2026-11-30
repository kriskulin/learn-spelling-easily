// @ts-nocheck
import React, { useState } from 'react';
import { Trophy, Star, Volume2, Volume1, Check, ArrowRight, RefreshCcw } from 'lucide-react';
import { GoogleGenerativeAI } from '@google/generative-ai';

export default function App() {
  const [mode, setMode] = useState('welcome');
  const [userName, setUserName] = useState('');
  const [targetWord, setTargetWord] = useState('');
  const [points, setPoints] = useState(0);
  const [lessonData, setLessonData] = useState(null);

  const [typeCount, setTypeCount] = useState(0);
  const [typeInput, setTypeInput] = useState('');
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [sentenceInput, setSentenceInput] = useState('');
  const [reviewInput, setReviewInput] = useState('');

  const fetchLessonData = async (word) => {
    setMode('loading');
    try {
      const rawKey = import.meta.env.VITE_GEMINI_API_KEY || "";
      const apiKey = rawKey.trim();

      if (!apiKey) {
        throw new Error("API key is missing in .env.local file");
      }

      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-flash-lite-latest" });

      const prompt = `Act as a teacher for a child. Analyze the word "${word}". Return ONLY a JSON object with this exact structure:
      {
        "meaning": "A simple, kid-friendly definition",
        "synonyms": ["synonym1", "synonym2"],
        "syllables": ["syl", "la", "bles"],
        "sentences": ["Kid friendly sentence 1 with ${word}.", "Sentence 2 with ${word}.", "Sentence 3 with ${word}."]
      }`;

      const result = await model.generateContent(prompt);
      let rawText = result.response.text();

      rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsedData = JSON.parse(rawText);

      setLessonData(parsedData);
      setMode('learn');
      setTypeCount(0);
      setTypeInput('');
    } catch (error) {
      console.error(error);
      alert("Error: " + error.message);
      setMode('welcome');
    }
  };

  const playAudio = (rate) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(targetWord);
    utterance.rate = rate;
    window.speechSynthesis.speak(utterance);
  };

  const handleTypeCheck = () => {
    if (typeInput.toLowerCase().trim() === targetWord.toLowerCase().trim()) {
      setTypeCount(prev => prev + 1);
      setTypeInput('');
      setPoints(prev => prev + 5);
      if (typeCount + 1 >= 2) {
        setTimeout(() => {
          setMode('sentence');
          setSentenceIndex(0);
        }, 500);
      }
    } else {
      alert("Not quite! Take a close look at the letters and try again.");
    }
  };

  const handleSentenceCheck = () => {
    if (sentenceInput.toLowerCase().trim() === targetWord.toLowerCase().trim()) {
      setPoints(prev => prev + 10);
      setSentenceInput('');
      if (sentenceIndex < 2) {
        setSentenceIndex(prev => prev + 1);
      } else {
        setMode('review');
      }
    } else {
      alert("Try again! Sound it out.");
    }
  };

  const handleReviewSubmit = () => {
    if (reviewInput.trim().length > 1) {
      setTargetWord(reviewInput.trim());
      fetchLessonData(reviewInput.trim());
      setReviewInput('');
    } else {
      setMode('welcome');
      setTargetWord('');
    }
  };

  if (mode === 'welcome') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-3 sm:p-6">
        <div className="bg-white/95 backdrop-blur-sm p-6 sm:p-10 rounded-3xl sm:rounded-[3rem] shadow-2xl w-full max-w-xl text-center border-4 border-white">
          <h1 className="text-4xl sm:text-6xl font-black text-blue-500 mb-3 sm:mb-4 drop-shadow-sm">
            Spelling Buddy
          </h1>
          <div className="flex justify-center items-center gap-2 mb-6 sm:mb-8 text-xl sm:text-2xl font-bold text-orange-400">
            <Trophy size={28} className="text-yellow-400" />
            <span>{points} Points</span>
          </div>

          <div className="space-y-5">
            {!userName ? (
              <div>
                <p className="text-xl sm:text-2xl text-gray-700 font-bold mb-4">
                  What's your name, superstar?
                </p>
                <input
                  className="w-full min-w-0 bg-white text-center text-2xl sm:text-3xl p-4 sm:p-6 rounded-full border-4 border-blue-200 focus:border-blue-500 focus:outline-none text-blue-700 font-bold placeholder-gray-400"
                  placeholder="Type your name..."
                  onKeyDown={(e) => e.key === 'Enter' && setUserName(e.currentTarget.value)}
                  onBlur={(e) => setUserName(e.target.value)}
                />
              </div>
            ) : (
              <div>
                <p className="text-2xl sm:text-3xl text-gray-700 font-bold mb-3 sm:mb-5">
                  Hi, {userName}! 👋
                </p>
                <p className="text-lg sm:text-2xl text-gray-600 font-bold mb-4">
                  What word are we learning today?
                </p>
                <div className="flex flex-col gap-3 sm:gap-4">
                  <input
                    value={targetWord}
                    onChange={(e) => setTargetWord(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && targetWord && fetchLessonData(targetWord)}
                    className="w-full min-w-0 bg-white text-center text-2xl sm:text-4xl p-4 sm:p-6 rounded-full border-4 border-purple-200 focus:border-purple-500 focus:outline-none text-purple-700 font-black placeholder-gray-400"
                    placeholder="e.g., science"
                  />
                  <button
                    onClick={() => fetchLessonData(targetWord)}
                    disabled={!targetWord}
                    className="w-full bg-gradient-to-r from-green-400 to-emerald-500 text-white font-black text-xl sm:text-2xl p-4 sm:p-6 rounded-full shadow-lg active:scale-95 sm:hover:scale-105 transition-transform disabled:opacity-50 flex justify-center items-center gap-2 sm:gap-3"
                  >
                    Start Learning <ArrowRight size={26} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
        <div className="animate-spin text-blue-500 mb-6">
          <RefreshCcw size={64} />
        </div>
        <p className="text-2xl sm:text-3xl font-black text-blue-800 animate-pulse bg-white/60 px-6 sm:px-8 py-3 sm:py-4 rounded-full">
          Building your lesson...
        </p>
      </div>
    );
  }

  if (mode === 'learn') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-3 sm:p-6">
        <div className="bg-white/95 backdrop-blur-sm p-4 sm:p-8 rounded-3xl sm:rounded-[3rem] shadow-2xl w-full max-w-2xl border-4 border-white overflow-hidden">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-5 sm:mb-8 bg-blue-50 px-4 py-3 rounded-2xl sm:rounded-full">
            <span className="text-sm sm:text-xl font-bold text-gray-500">
              Step 1: Understand & Practice
            </span>
            <div className="flex items-center text-orange-500 font-black text-base sm:text-xl bg-orange-100 px-3 sm:px-4 py-1 sm:py-2 rounded-full gap-1.5">
              <Star size={20} fill="currentColor" /> {points}
            </div>
          </div>

          <div className="mb-6 sm:mb-8 text-center bg-purple-50 p-4 sm:p-6 rounded-2xl sm:rounded-3xl border-2 border-purple-100">
            <h2 className="text-lg sm:text-2xl font-bold text-purple-800 mb-2">
              What does it mean?
            </h2>
            <p className="text-base sm:text-xl text-gray-700 font-semibold leading-snug">
              {lessonData?.meaning}
            </p>
            <div className="mt-4 flex flex-wrap justify-center items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-gray-400 uppercase tracking-wider w-full sm:w-auto">
                Similar words:
              </span>
              {lessonData?.synonyms?.map((syn, i) => (
                <span
                  key={i}
                  className="bg-white text-purple-600 px-3 py-1 rounded-full text-xs sm:text-sm font-bold shadow-sm border border-purple-100"
                >
                  {syn}
                </span>
              ))}
            </div>
          </div>

          <div className="mb-6 sm:mb-10 text-center">
            <h2 className="text-lg sm:text-2xl font-bold text-blue-800 mb-4 sm:mb-6">
              Let's sound it out!
            </h2>
            <div className="flex justify-center gap-2 sm:gap-3 mb-6 flex-wrap">
              {lessonData?.syllables?.map((syl, i) => (
                <div
                  key={i}
                  className="bg-gradient-to-b from-blue-400 to-blue-600 text-white text-2xl sm:text-4xl font-black px-4 sm:px-6 py-3 sm:py-4 rounded-2xl shadow-lg"
                >
                  {syl}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
              <button
                onClick={() => playAudio(1.0)}
                className="flex items-center justify-center gap-2 bg-blue-100 text-blue-700 px-3 sm:px-6 py-3 sm:py-4 rounded-2xl sm:rounded-full font-bold text-sm sm:text-lg active:scale-95 hover:bg-blue-200 transition-all"
              >
                <Volume2 size={22} className="shrink-0" />
                <span>Normal</span>
              </button>
              <button
                onClick={() => playAudio(0.5)}
                className="flex items-center justify-center gap-2 bg-indigo-100 text-indigo-700 px-3 sm:px-6 py-3 sm:py-4 rounded-2xl sm:rounded-full font-bold text-sm sm:text-lg active:scale-95 hover:bg-indigo-200 transition-all"
              >
                <Volume1 size={22} className="shrink-0" />
                <span>Slow</span>
              </button>
            </div>
          </div>

          <div className="bg-green-50 p-4 sm:p-8 rounded-2xl sm:rounded-3xl border-2 border-green-200 text-center">
            <h3 className="text-lg sm:text-2xl font-bold text-green-800 mb-3 sm:mb-4">
              Type the word ({typeCount}/2)
            </h3>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                value={typeInput}
                onChange={(e) => setTypeInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleTypeCheck()}
                className="w-full min-w-0 sm:flex-1 bg-white text-2xl sm:text-3xl p-3 sm:p-4 rounded-2xl border-4 border-green-300 focus:border-green-500 focus:outline-none text-center font-bold text-green-900 placeholder-gray-400"
                placeholder="Type here..."
                autoFocus
              />
              <button
                onClick={handleTypeCheck}
                className="w-full sm:w-auto shrink-0 bg-green-500 text-white px-6 py-3 sm:p-4 rounded-2xl shadow-lg active:scale-95 sm:hover:scale-105 transition-transform flex items-center justify-center gap-2 font-black text-xl"
              >
                <Check size={28} />
                <span className="sm:hidden">Check</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'sentence') {
    const currentSentence = lessonData?.sentences[sentenceIndex] || "";
    const sentenceParts = currentSentence.split(new RegExp(`(${targetWord})`, 'gi'));

    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-3 sm:p-6">
        <div className="bg-white/95 backdrop-blur-sm p-5 sm:p-10 rounded-3xl sm:rounded-[3rem] shadow-2xl w-full max-w-3xl border-4 border-white text-center overflow-hidden">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-6 sm:mb-8 bg-blue-50 px-4 py-3 rounded-2xl sm:rounded-full">
            <span className="text-sm sm:text-xl font-bold text-gray-500">
              Step 2: Fill in the blank ({sentenceIndex + 1}/3)
            </span>
            <div className="flex items-center text-orange-500 font-black text-base sm:text-xl bg-orange-100 px-3 sm:px-4 py-1 sm:py-2 rounded-full gap-1.5">
              <Star size={20} fill="currentColor" /> {points}
            </div>
          </div>

          <p className="text-2xl sm:text-4xl leading-relaxed font-bold text-gray-800 mb-8 sm:mb-10 break-words">
            {sentenceParts.map((part, i) =>
              part.toLowerCase() === targetWord.toLowerCase() ? (
                <span
                  key={i}
                  className="inline-block mx-1 sm:mx-2 border-b-4 sm:border-b-8 border-blue-400 text-blue-600 px-3 sm:px-4 pb-0.5 bg-blue-50 rounded-t-xl min-w-[100px] sm:min-w-[150px]"
                >
                  {sentenceInput || "____"}
                </span>
              ) : (
                <span key={i}>{part}</span>
              )
            )}
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-3 max-w-lg mx-auto">
            <input
              value={sentenceInput}
              onChange={(e) => setSentenceInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSentenceCheck()}
              className="w-full min-w-0 sm:flex-1 bg-white text-2xl sm:text-3xl p-4 sm:p-5 rounded-2xl border-4 border-blue-300 focus:border-blue-500 focus:outline-none text-center font-bold text-gray-800 placeholder-gray-400"
              placeholder="Type missing word"
              autoFocus
            />
            <button
              onClick={handleSentenceCheck}
              className="w-full sm:w-auto shrink-0 bg-blue-500 text-white px-8 py-4 sm:py-5 rounded-2xl shadow-lg active:scale-95 sm:hover:scale-105 transition-transform text-xl sm:text-2xl font-bold"
            >
              Check
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'review') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-3 sm:p-6">
        <div className="bg-white/95 backdrop-blur-sm p-6 sm:p-10 rounded-3xl sm:rounded-[3rem] shadow-2xl w-full max-w-2xl text-center border-4 border-white">
          <Trophy size={64} className="text-yellow-400 mx-auto mb-4 sm:mb-6 drop-shadow-md" />
          <h2 className="text-3xl sm:text-5xl font-black text-gray-800 mb-3">
            Lesson Complete!
          </h2>
          <p className="text-xl sm:text-2xl font-bold text-orange-500 mb-6 sm:mb-8">
            You earned {points} points so far!
          </p>

          <div className="bg-gray-50 p-5 sm:p-8 rounded-2xl sm:rounded-3xl mb-6 sm:mb-8 border-2 border-gray-200">
            <h3 className="text-lg sm:text-2xl font-bold text-gray-700 mb-4 sm:mb-6">
              Were any other words in those sentences tricky?
            </h3>
            <input
              value={reviewInput}
              onChange={(e) => setReviewInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleReviewSubmit()}
              className="w-full min-w-0 bg-white text-xl sm:text-2xl p-4 sm:p-5 rounded-2xl border-4 border-gray-300 focus:border-blue-500 focus:outline-none text-center font-bold text-gray-800 placeholder-gray-400 mb-3"
              placeholder="Type a new word to learn..."
            />
            <p className="text-sm sm:text-base text-gray-500 font-bold">
              (Leave blank and click next if you're done)
            </p>
          </div>

          <button
            onClick={handleReviewSubmit}
            className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-black text-xl sm:text-2xl p-4 sm:p-6 rounded-full shadow-lg active:scale-95 sm:hover:scale-105 transition-transform"
          >
            {reviewInput.trim().length > 1 ? "Learn this new word!" : "Learn a different word"}
          </button>
        </div>
      </div>
    );
  }

  return null;
}
