import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { Code, CheckCircle2, ChevronRight, ChevronLeft } from 'lucide-react';

const questions = [
  {
    id: 1,
    type: 'selection',
    title: 'React Fundamentals',
    prompt: 'Which React hook is used to perform side effects, such as data fetching or directly manipulating the DOM, after a component render?',
    options: ['useState', 'useContext', 'useEffect', 'useReducer'],
    correct: 'useEffect'
  },
  {
    id: 2,
    type: 'coding',
    title: 'Frontend Logic',
    prompt: 'Write a JavaScript function named `capitalizeWords` that takes a sentence string and returns the sentence with the first letter of each word capitalized.',
    defaultCode: 'function capitalizeWords(sentence) {\n  // Write your code here\n  \n}\n'
  }
];

const AssessmentInterface = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const question = questions[currentQuestion];

  const handleSelection = (option) => {
    setAnswers(prev => ({ ...prev, [question.id]: option }));
  };

  const handleCodeChange = (value) => {
    setAnswers(prev => ({ ...prev, [question.id]: value }));
  };

  const submitAssessment = () => {
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="glass p-10 rounded-2xl flex flex-col items-center justify-center text-center gap-4 animate-fade-in min-h-[500px]">
        <CheckCircle2 size={64} className="text-emerald-400 mb-4" />
        <h2 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">Assessment Complete</h2>
        <p className="text-slate-300 max-w-md">
          Thank you for completing the evaluation. Your responses and environment integrity report have been saved.
        </p>
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl p-8 min-h-[500px] flex flex-col">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <span className="bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-sm font-semibold border border-blue-500/30">
            Question {currentQuestion + 1} of {questions.length}
          </span>
          <h2 className="text-xl font-semibold text-white">{question.title}</h2>
        </div>
        <span className="text-slate-400 text-sm font-mono text-right flex items-center gap-2">
          <Code size={16} /> Frontend Dev Evaluation
        </span>
      </div>

      <div className="flex-1 overflow-y-auto mb-6 pr-2">
        <p className="text-lg text-slate-200 leading-relaxed mb-6 font-medium">
          {question.prompt}
        </p>

        {question.type === 'selection' && (
          <div className="space-y-3">
            {question.options.map(option => (
              <button
                key={option}
                onClick={() => handleSelection(option)}
                className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${
                  answers[question.id] === option 
                    ? 'bg-indigo-500/20 border-indigo-500 text-indigo-100 shadow-[0_0_15px_rgba(99,102,241,0.2)]' 
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        )}

        {question.type === 'coding' && (
          <div className="h-[300px] rounded-xl overflow-hidden border border-white/10 shadow-inner">
            <Editor
              height="100%"
              defaultLanguage="javascript"
              theme="vs-dark"
              value={answers[question.id] || question.defaultCode}
              onChange={handleCodeChange}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                padding: { top: 16, bottom: 16 },
                roundedSelection: false,
                scrollBeyondLastLine: false,
                contextmenu: false, // Prevent cheating via right click formatting
              }}
            />
          </div>
        )}
      </div>

      <div className="pt-6 border-t border-white/10 flex justify-between items-center mt-auto">
        <button
          onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
          disabled={currentQuestion === 0}
          className="px-5 py-2.5 rounded-xl border border-white/10 text-slate-300 font-medium transition-colors hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent flex items-center gap-2"
        >
          <ChevronLeft size={18} /> Previous
        </button>

        {currentQuestion < questions.length - 1 ? (
          <button
            onClick={() => setCurrentQuestion(prev => Math.min(questions.length - 1, prev + 1))}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-[0_0_20px_rgba(79,70,229,0.3)] transition-all font-medium flex items-center gap-2"
          >
            Next <ChevronRight size={18} />
          </button>
        ) : (
          <button
            onClick={submitAssessment}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-[0_0_20px_rgba(5,150,105,0.3)] transition-all font-medium"
          >
            Submit Assessment
          </button>
        )}
      </div>
    </div>
  );
};

export default AssessmentInterface;
