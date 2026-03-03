import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Brain, Send, Trophy, RefreshCw, Shield, Zap, User, Cpu } from 'lucide-react';
import { MindBattleService } from './services/mindBattleService';

interface Message {
  role: 'ai' | 'player';
  text: string;
  timestamp: number;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [playerScore, setPlayerScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<'player' | 'ai' | null>(null);
  
  const serviceRef = useRef<MindBattleService | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const parseScore = (text: string) => {
    const scoreMatch = text.match(/SCORE\s*\|\s*Player:\s*(\d+)\s*\|\s*AI:\s*(\d+)/i);
    if (scoreMatch) {
      const p = parseInt(scoreMatch[1]);
      const a = parseInt(scoreMatch[2]);
      setPlayerScore(p);
      setAiScore(a);
      
      if (p >= 5) {
        setGameOver(true);
        setWinner('player');
      } else if (a >= 5) {
        setGameOver(true);
        setWinner('ai');
      }
    }
  };

  const startGame = async () => {
    setIsLoading(true);
    try {
      const apiKey = process.env.GEMINI_API_KEY || '';
      const service = new MindBattleService(apiKey);
      serviceRef.current = service;
      
      const initialMessage = await service.startGame();
      setMessages([{ role: 'ai', text: initialMessage, timestamp: Date.now() }]);
      setGameStarted(true);
      setGameOver(false);
      setPlayerScore(0);
      setAiScore(0);
      setWinner(null);
    } catch (error) {
      console.error("Failed to start game:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading || gameOver) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'player', text: userMessage, timestamp: Date.now() }]);
    setIsLoading(true);

    try {
      const response = await serviceRef.current?.submitAnswer(userMessage);
      if (response) {
        setMessages(prev => [...prev, { role: 'ai', text: response, timestamp: Date.now() }]);
        parseScore(response);
      }
    } catch (error) {
      console.error("Failed to send answer:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-[#ff003c] selection:text-white relative overflow-hidden">
      <div className="scanline" />
      
      {/* Background Elements */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#ff003c] blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#00f2ff] blur-[120px] rounded-full" />
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 h-screen flex flex-col relative z-10">
        {/* Header */}
        <header className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#ff003c]/20 border border-[#ff003c]/40 rounded-lg">
              <Brain className="w-8 h-8 text-[#ff003c]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tighter glitch-text uppercase italic">Mind Battle</h1>
              <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest">AI vs Human Intelligence Duel</p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-mono text-white/40 uppercase">Scoreboard</span>
              <div className="flex items-center gap-4 mt-1">
                <div className="flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full">
                  <User className="w-3 h-3 text-[#00f2ff]" />
                  <span className="text-sm font-mono font-bold text-[#00f2ff]">{playerScore}</span>
                </div>
                <div className="text-white/20 font-mono text-xs">VS</div>
                <div className="flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full">
                  <Cpu className="w-3 h-3 text-[#ff003c]" />
                  <span className="text-sm font-mono font-bold text-[#ff003c]">{aiScore}</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Game Area */}
        <div className="flex-1 min-h-0 flex flex-col gap-4">
          {!gameStarted ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="max-w-md p-8 battle-card rounded-2xl border-white/10"
              >
                <div className="w-20 h-20 bg-[#ff003c]/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-[#ff003c]/30">
                  <Zap className="w-10 h-10 text-[#ff003c] fill-[#ff003c]" />
                </div>
                <h2 className="text-3xl font-bold mb-4 tracking-tight">The Arena Awaits</h2>
                <p className="text-white/60 mb-8 leading-relaxed">
                  Face the Mind Master in a duel of logic, riddles, and wit. 
                  First to 5 points claims dominance.
                </p>
                <button 
                  onClick={startGame}
                  className="w-full py-4 bg-[#ff003c] hover:bg-[#d90033] text-white font-bold rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2 group"
                >
                  <Shield className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                  ENTER BATTLE
                </button>
              </motion.div>
            </div>
          ) : (
            <>
              <div 
                ref={scrollRef}
                className="flex-1 overflow-y-auto space-y-6 pr-2 custom-scrollbar"
              >
                <AnimatePresence mode="popLayout">
                  {messages.map((msg) => (
                    <motion.div
                      key={msg.timestamp}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${msg.role === 'ai' ? 'justify-start' : 'justify-end'}`}
                    >
                      <div className={`max-w-[85%] p-4 rounded-2xl ${
                        msg.role === 'ai' 
                          ? 'bg-white/5 border border-white/10 rounded-tl-none' 
                          : 'bg-[#ff003c]/10 border border-[#ff003c]/30 rounded-tr-none'
                      }`}>
                        <div className="flex items-center gap-2 mb-2">
                          {msg.role === 'ai' ? (
                            <>
                              <Cpu className="w-3 h-3 text-[#ff003c]" />
                              <span className="text-[10px] font-mono text-[#ff003c] uppercase font-bold">Mind Master</span>
                            </>
                          ) : (
                            <>
                              <User className="w-3 h-3 text-[#00f2ff]" />
                              <span className="text-[10px] font-mono text-[#00f2ff] uppercase font-bold">Player</span>
                            </>
                          )}
                        </div>
                        <div className="text-sm leading-relaxed whitespace-pre-wrap font-medium">
                          {msg.text}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {isLoading && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex justify-start"
                    >
                      <div className="bg-white/5 border border-white/10 p-4 rounded-2xl rounded-tl-none flex gap-1">
                        <span className="w-1.5 h-1.5 bg-[#ff003c] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1.5 h-1.5 bg-[#ff003c] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-1.5 h-1.5 bg-[#ff003c] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Input Area */}
              <div className="mt-auto">
                {gameOver ? (
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={`p-6 rounded-2xl border flex flex-col items-center text-center ${
                      winner === 'player' 
                        ? 'bg-[#00f2ff]/10 border-[#00f2ff]/30' 
                        : 'bg-[#ff003c]/10 border-[#ff003c]/30'
                    }`}
                  >
                    <Trophy className={`w-12 h-12 mb-4 ${winner === 'player' ? 'text-[#00f2ff]' : 'text-[#ff003c]'}`} />
                    <h3 className="text-2xl font-bold mb-2 uppercase italic tracking-tight">
                      {winner === 'player' ? 'Victory Achieved' : 'Defeat Accepted'}
                    </h3>
                    <p className="text-sm text-white/60 mb-6">
                      {winner === 'player' 
                        ? 'You have surpassed the AI in this mental arena.' 
                        : 'The Mind Master remains undefeated. Your intellect was noted.'}
                    </p>
                    <button 
                      onClick={startGame}
                      className="px-8 py-3 bg-white text-black font-bold rounded-full hover:bg-white/90 transition-all flex items-center gap-2"
                    >
                      <RefreshCw className="w-4 h-4" />
                      REMATCH
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSend} className="relative">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Type your answer..."
                      disabled={isLoading}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-6 pr-16 focus:outline-none focus:border-[#ff003c]/50 focus:ring-1 focus:ring-[#ff003c]/50 transition-all placeholder:text-white/20"
                    />
                    <button
                      type="submit"
                      disabled={isLoading || !input.trim()}
                      className="absolute right-2 top-2 bottom-2 w-12 bg-[#ff003c] rounded-xl flex items-center justify-center hover:bg-[#d90033] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </form>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-8 pt-4 border-t border-white/5 flex justify-between items-center text-[10px] font-mono text-white/20 uppercase tracking-widest">
          <div>System: Online</div>
          <div>Difficulty: Adaptive</div>
          <div>Session: {new Date().toLocaleTimeString()}</div>
        </footer>
      </div>
    </div>
  );
}
