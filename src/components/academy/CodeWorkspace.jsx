import React, { useState } from 'react';
import { Play, Upload, Code2, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '../../context/LanguageContext';

export default function CodeWorkspace({ axis, onComplete }) {
  const { lang } = useLanguage();
  const isRtl = lang === 'ar';
  
  const [code, setCode] = useState(axis.initialCode || '');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [result, setResult] = useState(null);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => setCode(event.target.result);
      reader.readAsText(file);
    }
  };

  const evaluateCode = () => {
    setIsEvaluating(true);
    // Simulate AI / Backend Code Evaluation
    setTimeout(() => {
      setIsEvaluating(false);
      setResult({
        status: 'success',
        message: lang === 'ar' ? 'تم اجتياز جميع الاختبارات بنجاح!' : 'All test cases passed successfully!',
        output: '> Executing...\n> Test 1: PASS\n> Test 2: PASS\n> Build finished.'
      });
    }, 2000);
  };

  return (
    <div className="w-full bg-[#0B1B30] text-[#E2E8F0] rounded-xl overflow-hidden border border-[#23405F]/50 shadow-2xl flex flex-col font-mono">
      <div className="bg-[#12263F] px-4 py-3 border-b border-[#23405F]/50 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Code2 className="text-[#9C7A1E]" size={20} />
          <span className="font-semibold">{lang === 'ar' ? 'بيئة التطوير (HackerRank Style)' : 'Code Environment'}</span>
        </div>
        <div className="flex gap-2">
          <label className="cursor-pointer px-3 py-1.5 bg-[#0F2A4A] hover:bg-[#23405F] rounded-md text-sm transition-colors flex items-center gap-2">
            <Upload size={14} /> {lang === 'ar' ? 'رفع ملف' : 'Upload File'}
            <input type="file" className="hidden" accept=".js,.py,.cpp,.java,.txt" onChange={handleFileUpload} />
          </label>
        </div>
      </div>
      
      <div className="flex flex-col md:flex-row h-[500px]">
        {/* Editor Area */}
        <div className="flex-1 border-r border-[#23405F]/50 relative">
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full h-full bg-transparent text-[#E2E8F0] p-4 font-mono text-sm resize-none focus:outline-none focus:ring-1 focus:ring-[#1D6FE0]/50"
            spellCheck="false"
            placeholder={lang === 'ar' ? 'اكتب كودك هنا أو قم برفع ملف...' : 'Write your code here or upload a file...'}
          />
        </div>
        
        {/* Output & Instructions Area */}
        <div className="w-full md:w-1/3 bg-[#0B1B30] flex flex-col">
          <div className="p-4 border-b border-[#23405F]/50 flex-1 overflow-y-auto">
            <h3 className="font-bold mb-2 text-[#FFF8EC]">{lang === 'ar' ? 'المطلوب' : 'Instructions'}</h3>
            <p className="text-sm text-[#7C8DA6] mb-4">{axis.instructions || (lang === 'ar' ? 'قم بكتابة دالة لحل المشكلة المذكورة في المحور.' : 'Write a function to solve the problem described.')}</p>
            
            {result && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`p-3 rounded-lg ${result.status === 'success' ? 'bg-[#0F2A4A]/20 border border-[#0F2A4A]/30 text-[#1D6FE0]' : 'bg-[#0F2A4A]/20 border border-[#1D6FE0]/30 text-[#9C7A1E]'}`}>
                <div className="flex items-center gap-2 mb-2 font-bold">
                  {result.status === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                  {result.message}
                </div>
                <pre className="text-xs text-[#A9BCD4] bg-[#0B1B30]/30 p-2 rounded">{result.output}</pre>
              </motion.div>
            )}
          </div>
          
          <div className="p-4 bg-[#12263F]">
            <button 
              onClick={evaluateCode}
              disabled={isEvaluating || !code.trim()}
              className="w-full py-2.5 bg-[#8F3E1E] hover:bg-[#B4552D] disabled:bg-[#23405F] disabled:text-[#5B6B82] text-[#FFF8EC] rounded-lg font-bold flex justify-center items-center gap-2 transition-colors"
            >
              {isEvaluating ? <Loader2 className="animate-spin" size={18} /> : <Play size={18} fill="currentColor" />}
              {lang === 'ar' ? 'تشغيل الكود' : 'Run Code'}
            </button>
            {result?.status === 'success' && (
              <button 
                onClick={onComplete}
                className="w-full mt-3 py-2.5 bg-[#0B1B30] hover:bg-[#0F2A4A] text-[#FFF8EC] rounded-lg font-bold flex justify-center items-center gap-2 transition-colors"
              >
                <CheckCircle2 size={18} />
                {lang === 'ar' ? 'المتابعة' : 'Continue'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
