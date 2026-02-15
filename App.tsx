
import React, { useState, useEffect, useRef } from 'react';
import { APP_LOGO, VOICE_OPTIONS } from './constants';
import { HistoryItem, VoiceOption } from './types';
import { generateKannadaSpeech } from './services/geminiService';
import { decode, decodeAudioData, createWavBlob } from './utils/audioUtils';

const App: React.FC = () => {
  const [text, setText] = useState<string>('');
  const [selectedVoice, setSelectedVoice] = useState<VoiceOption>(VOICE_OPTIONS[0]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [currentlyPlayingId, setCurrentlyPlayingId] = useState<string | null>(null);
  const [latestAudio, setLatestAudio] = useState<HistoryItem | null>(null);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const savedHistory = localStorage.getItem('nimma_voice_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('nimma_voice_history', JSON.stringify(history));
  }, [history]);

  const playAudio = (url: string, id: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(url);
    audioRef.current = audio;
    setCurrentlyPlayingId(id);
    
    audio.play();
    audio.onended = () => setCurrentlyPlayingId(null);
    audio.onerror = () => setCurrentlyPlayingId(null);
  };

  const handleGenerate = async () => {
    if (!text.trim()) {
      setError("Please enter some text in Kannada.");
      return;
    }
    setError(null);
    setIsGenerating(true);
    setLatestAudio(null);

    try {
      const base64Data = await generateKannadaSpeech(text, selectedVoice.prebuiltName);
      const pcmData = decode(base64Data);
      
      const wavBlob = createWavBlob(pcmData, 24000);
      const audioUrl = URL.createObjectURL(wavBlob);

      const newItem: HistoryItem = {
        id: Date.now().toString(),
        text: text.length > 250 ? text.substring(0, 247) + '...' : text,
        timestamp: Date.now(),
        voiceName: selectedVoice.name,
        audioUrl: audioUrl,
      };

      setLatestAudio(newItem);
      setHistory(prev => [newItem, ...prev]);

      // Automatic modern playback
      playAudio(audioUrl, newItem.id);

    } catch (err: any) {
      console.error(err);
      setError("Failed to generate speech. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const clearHistory = () => {
    if (confirm("Clear all generation library?")) {
      setHistory([]);
      localStorage.removeItem('nimma_voice_history');
      setLatestAudio(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-black font-sans selection:bg-blue-100 pb-20">
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4 group">
            <div className="transition-transform duration-300 group-hover:scale-105">
              {APP_LOGO}
            </div>
            <div>
              <h1 className="text-2xl font-[900] text-black tracking-tight leading-none">Nimma Voice</h1>
              <p className="text-[10px] text-blue-600 uppercase tracking-[0.2em] font-black mt-1">KANNADA text-to-speech</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <span className="text-xs font-black text-black uppercase tracking-widest opacity-40">AI Engine v2.5</span>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Creation Hub */}
        <div className="lg:col-span-8 space-y-8">
          <section className="bg-white rounded-[32px] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden transition-all">
            <div className="p-8 md:p-10">
              <div className="flex items-center justify-between mb-6">
                <label htmlFor="tts-input" className="text-xs font-[900] text-black uppercase tracking-widest">
                  Text Input
                </label>
                <div className="flex items-center gap-2">
                   <span className="text-[10px] font-black text-blue-500 bg-blue-50 px-2 py-1 rounded">WARM TONE</span>
                   <span className="text-[10px] font-black text-gray-400 bg-gray-50 px-2 py-1 rounded uppercase">KN-IN</span>
                </div>
              </div>
              
              <textarea
                id="tts-input"
                className="w-full h-60 p-8 bg-gray-50/50 border border-gray-100 rounded-[24px] focus:ring-0 focus:border-black transition-all outline-none resize-none text-xl leading-relaxed kannada-font font-bold text-black placeholder:text-gray-300 placeholder:font-normal"
                placeholder="Type Kannada text to convert aloud..."
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              
              <div className="mt-10">
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-1.5 h-4 bg-black rounded-full"></div>
                  <p className="text-xs font-[900] text-black uppercase tracking-widest">Select Your Model</p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {VOICE_OPTIONS.map((voice) => (
                    <button
                      key={voice.id}
                      onClick={() => setSelectedVoice(voice)}
                      className={`relative p-5 rounded-[20px] border-2 transition-all group overflow-hidden ${
                        selectedVoice.id === voice.id
                          ? 'bg-black border-black text-white shadow-xl shadow-black/10'
                          : 'bg-white border-gray-100 text-black hover:border-gray-300'
                      }`}
                    >
                      <div className="relative z-10 flex flex-col items-center gap-1">
                        <span className={`text-[9px] font-black uppercase tracking-widest ${selectedVoice.id === voice.id ? 'text-blue-400' : 'text-gray-400'}`}>
                          {voice.gender}
                        </span>
                        <span className="text-sm font-black">{voice.name}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="mt-8 p-4 bg-red-50 text-red-900 rounded-2xl text-sm font-bold border border-red-100">
                  {error}
                </div>
              )}

              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className={`mt-10 w-full py-6 rounded-[24px] font-[900] text-xl flex items-center justify-center gap-4 transition-all uppercase tracking-widest ${
                  isGenerating 
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                    : 'bg-black text-white hover:bg-zinc-800 active:scale-[0.97] shadow-2xl shadow-black/20'
                }`}
              >
                {isGenerating ? (
                  <>
                    <svg className="animate-spin h-6 w-6 text-blue-500" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Synthesizing...
                  </>
                ) : (
                  <>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Generate Now
                  </>
                )}
              </button>
            </div>
          </section>

          {/* Latest Result Card (Modern UI) */}
          {latestAudio && (
            <section className="bg-white rounded-[32px] border-2 border-black p-8 shadow-2xl shadow-black/5 animate-in slide-in-from-bottom-6 duration-500 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full blur-3xl -mr-16 -mt-16"></div>
               <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
                  <div className="flex-1">
                     <div className="flex items-center gap-3 mb-3">
                        <span className="text-[10px] font-black text-white bg-blue-600 px-2 py-0.5 rounded uppercase tracking-tighter">Instant Playback</span>
                        <span className="text-xs font-black text-black opacity-30">{latestAudio.voiceName} Active</span>
                     </div>
                     <p className="text-black font-bold text-lg line-clamp-1 kannada-font leading-relaxed">{latestAudio.text}</p>
                  </div>
                  <div className="flex items-center gap-3 w-full md:w-auto">
                    <button 
                      onClick={() => playAudio(latestAudio.audioUrl, latestAudio.id)}
                      className="flex-1 md:flex-none flex items-center justify-center gap-3 bg-black text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all hover:scale-[1.02] active:scale-95 shadow-xl shadow-black/10"
                    >
                      {currentlyPlayingId === latestAudio.id ? (
                        <>
                          <div className="flex gap-1 items-end h-3">
                            <div className="w-1 bg-blue-500 animate-[bounce_0.6s_infinite] h-full"></div>
                            <div className="w-1 bg-blue-400 animate-[bounce_0.8s_infinite] h-2"></div>
                            <div className="w-1 bg-blue-300 animate-[bounce_0.5s_infinite] h-3"></div>
                          </div>
                          Playing
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd"/></svg>
                          Replay
                        </>
                      )}
                    </button>
                    <a 
                      href={latestAudio.audioUrl}
                      download={`NimmaVoice_${latestAudio.id}.wav`}
                      className="flex-1 md:flex-none flex items-center justify-center gap-2 border-2 border-black text-black px-6 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all hover:bg-black hover:text-white"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                      Save
                    </a>
                  </div>
               </div>
            </section>
          )}
        </div>

        {/* Sidebar / Library */}
        <div className="lg:col-span-4">
          <aside className="bg-white rounded-[32px] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] h-full flex flex-col overflow-hidden sticky top-28">
            <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between">
              <h2 className="font-[900] text-black text-xs uppercase tracking-[0.2em]">
                Library
              </h2>
              {history.length > 0 && (
                <button 
                  onClick={clearHistory}
                  className="text-[10px] font-black text-gray-300 hover:text-red-500 transition-colors uppercase tracking-widest"
                >
                  Clear All
                </button>
              )}
            </div>
            
            <div className="flex-1 overflow-y-auto max-h-[calc(100vh-300px)] lg:max-h-none p-6 space-y-4">
              {history.length === 0 ? (
                <div className="text-center py-20 flex flex-col items-center">
                  <div className="w-20 h-20 bg-gray-50 rounded-[24px] flex items-center justify-center mb-6 text-gray-200">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="text-black font-black text-xs uppercase tracking-widest opacity-40">Empty Library</p>
                </div>
              ) : (
                history.map((item) => (
                  <div key={item.id} className={`p-5 rounded-[24px] border transition-all group relative ${currentlyPlayingId === item.id ? 'border-black bg-gray-50 ring-1 ring-black shadow-lg shadow-black/5' : 'bg-white border-gray-100 hover:border-gray-200'}`}>
                    <p className="text-sm text-black line-clamp-2 mb-4 font-bold kannada-font leading-relaxed">{item.text}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className={`text-[10px] font-[900] uppercase tracking-tighter ${currentlyPlayingId === item.id ? 'text-blue-600' : 'text-gray-400'}`}>{item.voiceName}</span>
                        <span className="text-[9px] text-gray-400 font-bold uppercase">{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => playAudio(item.audioUrl, item.id)}
                          className={`p-3 rounded-xl transition-all shadow-sm ${currentlyPlayingId === item.id ? 'bg-black text-white' : 'bg-gray-50 text-black hover:bg-black hover:text-white'}`}
                          title="Play"
                        >
                          {currentlyPlayingId === item.id ? (
                            <div className="flex gap-0.5 items-end h-3 w-4">
                              <div className="w-1 bg-white animate-[bounce_0.6s_infinite] h-full"></div>
                              <div className="w-1 bg-white animate-[bounce_0.8s_infinite] h-2"></div>
                              <div className="w-1 bg-white animate-[bounce_0.5s_infinite] h-3"></div>
                            </div>
                          ) : (
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                            </svg>
                          )}
                        </button>
                        <a 
                          href={item.audioUrl}
                          download={`NimmaVoice_${item.id}.wav`}
                          className="p-3 bg-white text-black border border-gray-100 rounded-xl hover:border-black transition-all shadow-sm"
                          title="Download"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                        </a>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-6 py-16 border-t border-gray-100 mt-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 opacity-30 grayscale transition-all hover:grayscale-0 hover:opacity-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center text-white font-[900] text-sm">ಕ</div>
            <p className="text-black text-[10px] font-black uppercase tracking-[0.3em]">
              Nimma Voice Engine
            </p>
          </div>
          <p className="text-black text-[10px] font-black uppercase tracking-[0.1em]">
            © {new Date().getFullYear()} Precision Synthesis • Bengaluru
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
