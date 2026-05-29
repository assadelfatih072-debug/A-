import { useState, useMemo } from 'react';
import { parseQuestions, Question } from './types';
import { rawQuestionsText, rawAnswersText } from './raw-data';
import { CheckCircle2, XCircle, ChevronLeft, ChevronRight, Menu, X, BookOpen, Repeat } from 'lucide-react';

export default function App() {
  const allQuestions = useMemo(() => parseQuestions(rawQuestionsText, rawAnswersText), []);
  
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<number, string>>({});
  const [showExplanation, setShowExplanation] = useState<Record<number, boolean>>({});
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const question = allQuestions[currentIdx];

  const handleSelect = (optionId: string) => {
    if (selectedOptions[question.id]) return; // prevent changing answer
    setSelectedOptions((prev) => ({ ...prev, [question.id]: optionId }));
    setShowExplanation((prev) => ({ ...prev, [question.id]: true }));
  };

  const handleNext = () => {
    if (currentIdx < allQuestions.length - 1) {
      setCurrentIdx((c) => c + 1);
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx((c) => c - 1);
    }
  };

  const resetQuiz = () => {
    setSelectedOptions({});
    setShowExplanation({});
    setCurrentIdx(0);
    setSidebarOpen(false);
  };

  const score = Object.keys(selectedOptions).reduce((acc, qId) => {
    const q = allQuestions.find(q => q.id === parseInt(qId));
    if (q && selectedOptions[q.id] === q.answerId) {
      return acc + 1;
    }
    return acc;
  }, 0);

  const totalAttempted = Object.keys(selectedOptions).length;

  return (
    <div className="flex flex-col h-screen w-full bg-[#E4E3E0] text-[#141414] font-sans overflow-hidden border-[8px] md:border-[12px] border-[#141414]">
      
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Top Header */}
      <header className="border-b border-[#141414] p-4 md:p-6 flex justify-between items-end shrink-0 bg-[#E4E3E0]">
        <div className="flex flex-col">
          <span className="font-mono text-[10px] md:text-[11px] uppercase tracking-widest opacity-60 mb-1">Medical Examination Series / Vol 04</span>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter leading-none">Thorax Anatomy</h1>
        </div>
        <div className="hidden md:block text-right">
          <div className="font-mono text-4xl font-bold">{allQuestions.length}<span className="opacity-30">/MCQ</span></div>
          <div className="text-[11px] uppercase font-bold tracking-widest">Examination Bank</div>
        </div>
        <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-[#141414] hover:bg-[#141414] hover:text-[#E4E3E0] p-2 border border-[#141414] transition-colors">
          <Menu className="w-6 h-6" />
        </button>
      </header>

      <div className="flex-1 flex overflow-hidden">

      {/* Sidebar Navigation */}
      <aside className={`fixed lg:static inset-y-0 left-0 w-80 bg-[#E4E3E0] border-r border-[#141414] flex flex-col z-50 transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-6 border-b border-[#141414] bg-[#141414] text-[#E4E3E0] flex items-center justify-between shrink-0">
          <h2 className="font-serif italic text-lg m-0 flex items-center gap-2"><BookOpen className="w-5 h-5" /> Categories</h2>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-[#E4E3E0] hover:bg-white/10 p-1 rounded-sm transition-colors">
             <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 border-b border-[#141414]">
          <div className="h-2 bg-[#D1D0CC] w-full mb-2 border border-[#141414]">
            <div 
              className="bg-[#141414] h-full transition-all duration-300"
              style={{ width: `${(totalAttempted / allQuestions.length) * 100}%` }}
            />
          </div>
          <span className="font-mono text-[10px] uppercase opacity-60 font-bold tracking-widest">Overall Progress: {((totalAttempted / allQuestions.length) * 100).toFixed(1)}%</span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {Array.from(new Set(allQuestions.map(q => q.section))).map((section) => (
             <div key={section}>
               <h3 className="font-mono text-[12px] opacity-40 italic mb-3 px-1 border-b border-[#141414] pb-1">{section}</h3>
               <div className="grid grid-cols-5 gap-1">
                 {allQuestions.filter(q => q.section === section).map((q) => {
                   const isAttempted = !!selectedOptions[q.id];
                   const isCorrect = selectedOptions[q.id] === q.answerId;
                   const isCurrent = currentIdx === allQuestions.findIndex(x => x.id === q.id);
                   
                   let btnStyle = "bg-white border border-[#141414] text-[#141414] hover:bg-[#141414] hover:text-[#E4E3E0]";
                   if (isAttempted) {
                     btnStyle = isCorrect ? "bg-[#141414] text-[#E4E3E0] border-[#141414]" : "bg-[#D1D0CC] text-[#141414] border border-[#141414]";
                   }
                   if (isCurrent) {
                     btnStyle += " ring-2 ring-[#141414] ring-offset-2 ring-offset-[#E4E3E0] z-10";
                   }

                   return (
                     <button
                       key={q.id}
                       onClick={() => {
                         setCurrentIdx(allQuestions.findIndex(x => x.id === q.id));
                         setSidebarOpen(false);
                       }}
                       className={`w-full aspect-square text-xs font-mono font-bold flex items-center justify-center transition-all ${btnStyle}`}
                     >
                       {q.id}
                     </button>
                   );
                 })}
               </div>
             </div>
          ))}
        </div>

        <div className="p-4 border-t border-[#141414]">
          <button 
            onClick={resetQuiz}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 border border-[#141414] text-[#141414] font-mono font-bold text-[11px] uppercase tracking-widest hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors"
          >
            <Repeat className="w-4 h-4" />
            Reset Progress
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <section className="flex-1 flex flex-col bg-white overflow-hidden relative">
        {question ? (
          <div className="flex-1 overflow-y-auto w-full p-6 md:p-12 flex flex-col max-w-4xl mx-auto">
            <div className="mb-8">
              <div className="mb-8 font-mono text-sm uppercase font-bold text-gray-500">Question {currentIdx + 1} of {allQuestions.length} <span className="opacity-40 tracking-normal normal-case block md:inline md:ml-2">({question.section})</span></div>
              <h3 className="text-2xl md:text-3xl font-serif leading-tight mb-12 text-[#141414]">
                <span className="text-gray-400 mr-3 font-mono">{question.id}.</span>
                {question.text}
              </h3>
            </div>
            
            <div className="space-y-4 mb-8">
              {question.options.map((opt) => {
                const isSelected = selectedOptions[question.id] === opt.id;
                const isCorrect = opt.id === question.answerId;
                const showResults = showExplanation[question.id];
                
                let optionStyle = "border-[#141414] bg-white text-[#141414] hover:bg-[#141414] hover:text-white";
                let borderThickness = "border";
                let numberStyle = "opacity-40 group-hover:opacity-100 text-[#141414] group-hover:text-white";
                let tailElement = null;

                if (showResults) {
                  if (isCorrect) {
                     optionStyle = "bg-[#141414] text-white";
                     numberStyle = "text-white opacity-100";
                     borderThickness = "border-2";
                     tailElement = <span className="ml-auto font-mono text-[10px] uppercase font-bold text-emerald-400">Correct Answer</span>;
                  } else if (isSelected) {
                     optionStyle = "bg-[#D1D0CC] text-[#141414] italic line-through opacity-60";
                     numberStyle = "text-[#141414] opacity-100";
                     borderThickness = "border-2 opacity-60";
                     tailElement = <span className="ml-auto font-mono text-[10px] uppercase font-bold">Incorrect</span>;
                  } else {
                     optionStyle = "bg-white text-[#141414] opacity-40 hover:bg-white hover:text-[#141414]";
                     borderThickness = "border";
                  }
                } else if (isSelected) {
                  optionStyle = "bg-[#E4E3E0] text-[#141414]";
                  borderThickness = "border-2";
                  numberStyle = "text-[#141414]";
                  tailElement = <span className="ml-auto font-mono text-[10px] uppercase">Selected</span>;
                }

                return (
                  <button
                    key={opt.id}
                    onClick={() => handleSelect(opt.id)}
                    disabled={showResults}
                    className={`w-full text-left p-5 ${borderThickness} border-[#141414] transition-colors flex items-center group ${optionStyle}`}
                  >
                    <span className={`font-mono mr-6 font-bold ${numberStyle}`}>
                      {opt.id}.
                    </span>
                    <span className={`text-lg ${isSelected || (showResults && isCorrect) ? 'font-bold' : 'font-medium'}`}>{opt.text}</span>
                    {tailElement}
                  </button>
                );
              })}
            </div>

          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-white font-mono uppercase text-sm text-[#141414]">
            <p>Loading examination data...</p>
          </div>
        )}

        {/* Footer Navigation */}
        <div className="h-16 md:h-20 border-t border-[#141414] flex divide-x divide-[#141414] mt-auto shrink-0 bg-white">
          <button
            onClick={handlePrev}
            disabled={currentIdx === 0}
            className="flex-1 font-mono uppercase font-bold text-xs md:text-sm tracking-widest hover:bg-[#E4E3E0] disabled:opacity-20 disabled:hover:bg-white transition-colors flex items-center justify-center gap-2 text-[#141414]"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Previous</span>
          </button>
          
          <button
            onClick={handleNext}
            disabled={currentIdx === allQuestions.length - 1}
            className="flex-1 font-mono uppercase font-bold text-xs md:text-sm tracking-widest bg-[#141414] text-white hover:bg-black disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
          >
            <span className="hidden sm:inline">Next</span> Question
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Right Sidebar (Desktop only) */}
      <aside className="w-[180px] border-l border-[#141414] p-4 hidden xl:flex flex-col gap-4 shrink-0 bg-[#E4E3E0]">
        <div className="flex flex-col">
          <span className="font-mono text-[10px] uppercase opacity-60 mb-1">Score</span>
          <span className="text-2xl font-mono font-bold tabular-nums text-emerald-600 border-b border-[#141414] pb-2">{score}</span>
        </div>
        <div className="flex flex-col">
          <span className="font-mono text-[10px] uppercase opacity-60 mb-1">Accuracy</span>
          <span className="text-2xl font-mono font-bold tabular-nums">
            {totalAttempted > 0 ? ((score / totalAttempted) * 100).toFixed(1) : "0.0"}%
          </span>
        </div>
        <div className="flex flex-col">
          <span className="font-mono text-[10px] uppercase opacity-60 mb-1">Attempted</span>
          <span className="text-2xl font-mono font-bold tabular-nums">{totalAttempted}</span>
        </div>
      </aside>
      
      </div>
    </div>
  );
}
