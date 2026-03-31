import React, { useState, useRef, useEffect } from 'react';
import { Trophy, Medal, Upload, Star, AlertTriangle, TrendingDown, Crown, Activity } from 'lucide-react';

// Dati iniziali estratti dal tuo file CSV
const initialData = [
  { name: "robi", score: 87, importance: 5, date: "25/03/2026 15.05.46" },
  { name: "GanDuce", score: 74, importance: 5, date: "25/03/2026 18.49.21" },
  { name: "Felu", score: 71, importance: 2, date: "25/03/2026 14.53.03" },
  { name: "Sir Devid", score: 57, importance: 3, date: "25/03/2026 21.48.46" },
  { name: "giorgix ", score: 50, importance: 4, date: "25/03/2026 20.12.51" },
  { name: "Tommy", score: 45, importance: 3, date: "25/03/2026 15.07.26" },
  { name: "Frume", score: 21, importance: 2, date: "25/03/2026 16.20.44" },
];

export default function App() {
  const [leaderboard, setLeaderboard] = useState([]);
  const fileInputRef = useRef(null);

  // Inizializza e ordina la classifica al caricamento
  useEffect(() => {
    const sorted = [...initialData].sort((a, b) => b.score - a.score);
    setLeaderboard(sorted);
  }, []);

  const getStatus = (score) => {
    if (score >= 80) return { label: 'PRIME', icon: <Crown size={14} className="ml-1" />, color: 'bg-yellow-400 text-yellow-900 border-yellow-500 shadow-[0_0_10px_rgba(250,204,21,0.5)]' };
    if (score <= 20) return { label: 'SPRIME', icon: <TrendingDown size={14} className="ml-1" />, color: 'bg-red-500 text-white border-red-600 shadow-[0_0_10px_rgba(239,68,68,0.5)]' };
    return { label: 'NORMALE', icon: <Activity size={14} className="ml-1" />, color: 'bg-blue-400 text-blue-950 border-blue-500' };
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      parseCSV(text);
    };
    reader.readAsText(file);
  };

  const parseCSV = (text) => {
    const lines = text.split('\n').map(l => l.trim()).filter(l => l);
    if (lines.length < 2) return;

    const parsedData = [];
    
    // Partiamo da 1 per saltare l'intestazione
    for (let i = 1; i < lines.length; i++) {
      // Gestione semplice della divisione per virgola (ignorando virgole nei testi tra virgolette per questo caso specifico)
      // Per una regex più complessa se i nomi hanno virgole: lines[i].match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g)
      const cols = lines[i].split(',');
      
      if (cols.length >= 5) {
        // Pulisci le colonne da eventuali virgolette
        const cleanCols = cols.map(c => c.replace(/^"|"$/g, '').trim());
        
        parsedData.push({
          date: cleanCols[0],
          email: cleanCols[1],
          name: cleanCols[2],
          score: parseInt(cleanCols[3], 10),
          importance: parseInt(cleanCols[4], 10) || 0
        });
      }
    }

    const sorted = parsedData.sort((a, b) => b.score - a.score);
    setLeaderboard(sorted);
  };

  const renderStars = (count) => {
    return Array.from({ length: 5 }).map((_, index) => (
      <Star 
        key={index} 
        size={14} 
        className={index < count ? "text-yellow-400 fill-yellow-400" : "text-slate-600"} 
      />
    ));
  };

  // Prepara i dati per il podio (primi 3)
  const top3 = leaderboard.slice(0, 3);
  const restOfPlayers = leaderboard.slice(3);

  // Ordine per la visualizzazione grafica del podio: 2°, 1°, 3°
  const podiumOrder = top3.length === 3 ? [top3[1], top3[0], top3[2]] : top3;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row items-center justify-between mb-12 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl">
          <div className="flex items-center gap-4 mb-4 md:mb-0">
            <div className="bg-gradient-to-br from-yellow-400 to-orange-500 p-3 rounded-xl shadow-lg shadow-yellow-500/20">
              <Trophy className="text-slate-950" size={32} />
            </div>
            <div>
              <h1 className="text-3xl font-black bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent uppercase tracking-tight">
                Classifica del Prime
              </h1>
              <p className="text-slate-400 text-sm mt-1">Chi è al top della forma? Scopriamolo.</p>
            </div>
          </div>
          
          <div>
            <input 
              type="file" 
              accept=".csv" 
              ref={fileInputRef}
              onChange={handleFileUpload} 
              className="hidden" 
              id="csv-upload"
            />
            <label 
              htmlFor="csv-upload" 
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 transition-colors px-5 py-3 rounded-xl cursor-pointer font-semibold shadow-lg shadow-indigo-500/20"
            >
              <Upload size={20} />
              <span>Carica CSV Aggiornato</span>
            </label>
          </div>
        </header>

        {/* Podium Section */}
        {top3.length >= 3 && (
          <div className="flex items-end justify-center gap-2 md:gap-6 mb-16 pt-8 h-64">
            {/* 2nd Place */}
            <div className="flex flex-col items-center w-28 md:w-36 animate-[bounce_1s_ease-in-out_0.2s_1]">
              <div className="text-center mb-2">
                <p className="font-bold text-lg truncate w-full px-2" title={podiumOrder[0].name}>{podiumOrder[0].name}</p>
                <div className="flex items-center justify-center gap-1 text-slate-400">
                  <span className="font-mono">{podiumOrder[0].score}/100</span>
                </div>
              </div>
              <div className="w-full h-32 bg-gradient-to-t from-slate-800 to-slate-300/20 rounded-t-xl border-t-4 border-slate-300 flex justify-center pt-4 relative shadow-[0_0_15px_rgba(203,213,225,0.2)]">
                <Medal size={32} className="text-slate-300 drop-shadow-md" />
                <span className="absolute top-14 text-4xl font-black text-slate-700/50">2</span>
              </div>
            </div>

            {/* 1st Place */}
            <div className="flex flex-col items-center w-32 md:w-44 z-10 animate-[bounce_1s_ease-in-out_1]">
              <Crown className="text-yellow-400 mb-2 drop-shadow-[0_0_10px_rgba(250,204,21,0.8)]" size={36} />
              <div className="text-center mb-2">
                <p className="font-black text-xl text-yellow-400 truncate w-full px-2" title={podiumOrder[1].name}>{podiumOrder[1].name}</p>
                <div className="flex items-center justify-center gap-1 text-yellow-500/80">
                  <span className="font-mono font-bold">{podiumOrder[1].score}/100</span>
                </div>
              </div>
              <div className="w-full h-44 bg-gradient-to-t from-yellow-900/40 to-yellow-500/30 rounded-t-xl border-t-4 border-yellow-400 flex justify-center pt-4 relative shadow-[0_0_30px_rgba(250,204,21,0.3)]">
                <Trophy size={40} className="text-yellow-400 drop-shadow-lg" />
                <span className="absolute top-16 text-6xl font-black text-yellow-700/30">1</span>
              </div>
            </div>

            {/* 3rd Place */}
            <div className="flex flex-col items-center w-28 md:w-36 animate-[bounce_1s_ease-in-out_0.4s_1]">
              <div className="text-center mb-2">
                <p className="font-bold text-lg text-orange-200 truncate w-full px-2" title={podiumOrder[2].name}>{podiumOrder[2].name}</p>
                <div className="flex items-center justify-center gap-1 text-orange-300/60">
                  <span className="font-mono">{podiumOrder[2].score}/100</span>
                </div>
              </div>
              <div className="w-full h-24 bg-gradient-to-t from-orange-950 to-orange-700/30 rounded-t-xl border-t-4 border-orange-600 flex justify-center pt-4 relative shadow-[0_0_15px_rgba(234,88,12,0.2)]">
                <Medal size={28} className="text-orange-500 drop-shadow-md" />
                <span className="absolute top-12 text-3xl font-black text-orange-900/50">3</span>
              </div>
            </div>
          </div>
        )}

        {/* List Section */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
          <div className="px-6 py-4 bg-slate-800/50 border-b border-slate-700/50 flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
            <div className="w-12 text-center">Pos</div>
            <div className="flex-1">Giocatore & Status</div>
            <div className="w-24 text-center hidden sm:block">Fame di Prime</div>
            <div className="w-20 text-right">Score</div>
          </div>
          
          <div className="divide-y divide-slate-800/50">
            {restOfPlayers.map((player, index) => {
              const status = getStatus(player.score);
              const rank = index + 4; // Parte dal 4° posto
              
              return (
                <div key={index} className="flex items-center px-6 py-4 hover:bg-slate-800/30 transition-colors group">
                  <div className="w-12 text-center font-mono text-xl font-bold text-slate-500 group-hover:text-slate-300">
                    {rank}°
                  </div>
                  
                  <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                    <div className="font-bold text-lg">{player.name}</div>
                    <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${status.color} w-max`}>
                      {status.label} {status.icon}
                    </div>
                  </div>

                  <div className="w-24 hidden sm:flex justify-center gap-0.5" title={`Importanza: ${player.importance}/5`}>
                    {renderStars(player.importance)}
                  </div>

                  <div className="w-20 text-right font-mono text-xl font-black">
                    {player.score}
                  </div>
                </div>
              );
            })}
            
            {leaderboard.length === 0 && (
              <div className="p-12 text-center text-slate-500 flex flex-col items-center">
                <AlertTriangle size={48} className="mb-4 opacity-50" />
                <p>Nessun dato presente.</p>
                <p className="text-sm mt-1">Carica il file CSV per visualizzare la classifica.</p>
              </div>
            )}
          </div>
        </div>

        {/* Info text */}
        <div className="mt-8 text-center text-slate-500 text-sm">
          <p>Le posizioni inferiori o uguali a 20 sono considerate <strong className="text-red-400">SPRIME</strong>.</p>
          <p>Le posizioni uguali o superiori a 80 sono considerate <strong className="text-yellow-400">PRIME</strong>.</p>
        </div>

      </div>
    </div>
  );
}
