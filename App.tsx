
import React, { useState } from 'react';
import { generateFloorPlanData, generateHouseVisual } from './services/geminiService';
import { HousePlan, AppState } from './types';
import BlueprintView from './components/BlueprintView';
import LoadingSkeleton from './components/LoadingSkeleton';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [viewMode, setViewMode] = useState<'blueprint' | 'visual'>('blueprint');
  const [state, setState] = useState<AppState>({
    plan: null,
    renderedImageUrl: null,
    loading: false,
    loadingImage: false,
    error: null,
  });
  const [activeFloor, setActiveFloor] = useState(1);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setState(prev => ({ ...prev, loading: true, error: null, plan: null, renderedImageUrl: null }));
    
    try {
      // Step 1: Generate technical layout data
      const plan = await generateFloorPlanData(prompt);
      setState(prev => ({ ...prev, plan, loading: false, loadingImage: true }));
      setActiveFloor(plan.floors[0]?.level || 1);
      
      // Step 2: Generate aesthetic render in background
      const imageUrl = await generateHouseVisual(prompt, plan.style);
      setState(prev => ({ ...prev, renderedImageUrl: imageUrl, loadingImage: false }));
      setViewMode('visual'); // Automatically switch to the "wow" view
    } catch (err: any) {
      setState(prev => ({ ...prev, loading: false, loadingImage: false, error: err.message || 'Generation failed' }));
    }
  };

  const downloadImage = () => {
    if (state.renderedImageUrl) {
      const link = document.createElement("a");
      link.href = state.renderedImageUrl;
      link.download = `${state.plan?.projectName || 'render'}.png`;
      link.click();
    }
  };

  return (
    <div className="min-h-screen bg-[#fafbfc] text-slate-900 font-sans selection:bg-blue-100">
      {/* Premium Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-black text-white p-2 rounded-xl shadow-xl">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M3 21h18M3 7v1a3 3 0 003 3h12a3 3 0 003-3V7m-18 0a3 3 0 013-3h12a3 3 0 013 3M9 11v10m6-10v10" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter uppercase italic">ArchAI Pro</h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Generative Architectural Intelligence</p>
            </div>
          </div>
          {state.plan && (
            <div className="flex gap-2">
              <button 
                onClick={() => setViewMode('blueprint')}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all ${viewMode === 'blueprint' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100'}`}
              >
                Blueprint
              </button>
              <button 
                onClick={() => setViewMode('visual')}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all ${viewMode === 'visual' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100'}`}
              >
                3D Visual
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="container mx-auto px-6 py-12 max-w-7xl">
        {/* Search / Input Box */}
        {!state.plan && !state.loading && (
          <div className="max-w-2xl mx-auto space-y-8 mt-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="text-center space-y-4">
              <h2 className="text-5xl font-black tracking-tight text-slate-900">From text to <span className="text-blue-600">terrain.</span></h2>
              <p className="text-slate-500 text-lg">Describe your dream residence and watch as our ArchAI professional blueprints and photorealistic 3D visualizations in seconds.</p>
            </div>
            <form onSubmit={handleGenerate} className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe a luxury beach villa with 3 floors, open-concept living, and an infinity pool deck..."
                className="w-full h-48 p-8 text-lg bg-white border-2 border-slate-100 rounded-3xl shadow-2xl shadow-slate-200/50 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none resize-none placeholder:text-slate-300"
              />
              <button
                type="submit"
                disabled={state.loading || !prompt.trim()}
                className="absolute bottom-6 right-6 px-10 py-4 bg-slate-900 text-white rounded-2xl font-bold shadow-2xl hover:bg-blue-600 hover:scale-105 active:scale-95 transition-all disabled:bg-slate-200"
              >
                Generate Vision
              </button>
            </form>
          </div>
        )}

        {state.loading && <LoadingSkeleton />}

        {state.plan && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-in fade-in zoom-in-95 duration-500">
            {/* Main Visual Display */}
            <div className="lg:col-span-8 space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-3xl font-black italic uppercase tracking-tighter">{state.plan.projectName}</h3>
                <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200">
                  {state.plan.floors.map(f => (
                    <button
                      key={f.level}
                      onClick={() => setActiveFloor(f.level)}
                      className={`px-5 py-2 rounded-lg text-xs font-black uppercase transition-all ${activeFloor === f.level ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                      Lvl {f.level}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative group">
                {viewMode === 'blueprint' ? (
                  <BlueprintView plan={state.plan} activeFloorLevel={activeFloor} />
                ) : (
                  <div className="w-full aspect-[16/9] bg-slate-200 rounded-3xl overflow-hidden shadow-2xl border-4 border-white relative">
                    {state.loadingImage ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100 gap-4">
                        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-xs font-black uppercase tracking-widest text-slate-400">Rendering 3D Visualization...</span>
                      </div>
                    ) : state.renderedImageUrl ? (
                      <img src={state.renderedImageUrl} className="w-full h-full object-cover" alt="Architectural Render" />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-slate-400">Rendering failed</div>
                    )}
                  </div>
                )}
                
                <div className="absolute bottom-6 right-6 flex gap-2">
                   <button 
                    onClick={downloadImage}
                    disabled={!state.renderedImageUrl}
                    className="p-4 bg-white/90 backdrop-blur rounded-2xl shadow-xl hover:bg-white transition-all text-slate-900"
                   >
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                   </button>
                </div>
              </div>
            </div>

            {/* Side Details Pane */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white p-8 rounded-[2rem] border-2 border-slate-100 shadow-sm space-y-6">
                <div>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 mb-2">Specifications</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 rounded-2xl">
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Total Area</p>
                      <p className="text-xl font-black">{state.plan.totalWidth * state.plan.totalHeight}m²</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl">
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Style</p>
                      <p className="text-xl font-black">{state.plan.style}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 mb-4">Floor {activeFloor} Inventory</h4>
                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {state.plan.floors.find(f => f.level === activeFloor)?.rooms.map(room => (
                      <div key={room.id} className="p-4 rounded-2xl border border-slate-100 hover:border-blue-100 hover:bg-blue-50/30 transition-all group">
                        <div className="flex justify-between items-center">
                          <span className="font-black text-sm uppercase">{room.name}</span>
                          <span className="text-[10px] font-mono text-slate-400">{room.width}x{room.height}</span>
                        </div>
                        {room.features.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {room.features.slice(0, 3).map((f, i) => (
                              <span key={i} className="text-[8px] font-bold uppercase tracking-wider bg-white px-2 py-0.5 rounded border border-slate-100 text-slate-500">
                                {f}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={() => { setState(prev => ({ ...prev, plan: null, renderedImageUrl: null })); setPrompt(''); }}
                  className="w-full py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest transition-all"
                >
                  New Project
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      
      {state.error && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-red-600 text-white px-8 py-4 rounded-2xl shadow-2xl font-bold flex items-center gap-3 animate-bounce">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          {state.error}
        </div>
      )}
    </div>
  );
};

export default App;
