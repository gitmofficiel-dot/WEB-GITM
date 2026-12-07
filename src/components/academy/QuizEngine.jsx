import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertTriangle, ChevronRight, ChevronLeft, RefreshCw } from 'lucide-react';

const QuizEngine = ({ questions = [], onComplete, onFail, lang = 'en' }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isFinished, setIsFinished] = useState(false);
  const [score, setScore] = useState(0);

  const isRtl = lang === 'ar';
  const t = {
    next: isRtl ? 'التالي' : 'Next',
    prev: isRtl ? 'السابق' : 'Previous',
    submit: isRtl ? 'إرسال' : 'Submit',
    question: isRtl ? 'سؤال' : 'Question',
    of: isRtl ? 'من' : 'of',
    passed: isRtl ? 'نجاح!' : 'Passed!',
    failed: isRtl ? 'فشل' : 'Failed',
    score: isRtl ? 'النتيجة' : 'Score',
    retry: isRtl ? 'إعادة المحاولة' : 'Retry',
    continue: isRtl ? 'متابعة' : 'Continue'
  };

  const handleSelect = (optionIndex) => {
    setSelectedAnswers({ ...selectedAnswers, [currentQuestionIndex]: optionIndex });
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      calculateScore();
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((q, index) => {
      if (selectedAnswers[index] === q.correctAnswerIndex) {
        correct++;
      }
    });
    const finalScore = Math.round((correct / questions.length) * 100);
    setScore(finalScore);
    setIsFinished(true);
    
    if (finalScore >= 70) {
      if (onComplete) onComplete(finalScore);
    } else {
      if (onFail) onFail();
    }
  };

  const handleRetry = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setIsFinished(false);
    setScore(0);
  };

  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  if (isFinished) {
    const passed = score >= 70;
    return (
      <div className={`p-8 rounded-2xl glass-card text-center max-w-lg mx-auto ${isRtl ? 'rtl' : 'ltr'}`} dir={isRtl ? 'rtl' : 'ltr'}>
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }} 
          animate={{ scale: 1, opacity: 1 }}
          className="flex flex-col items-center justify-center space-y-4"
        >
          {passed ? (
            <CheckCircle className="w-20 h-20 text-[#1E4D3B] mb-4" />
          ) : (
            <AlertTriangle className="w-20 h-20 text-[#B4552D] mb-4" />
          )}
          <h2 className="text-3xl font-bold dark:text-[#FFF8EC] text-[#17110C]">
            {passed ? t.passed : t.failed}
          </h2>
          <p className="text-xl dark:text-[#D9B98A] text-[#4A3F33]">
            {t.score}: <span className={`font-bold ${passed ? 'text-[#1E4D3B]' : 'text-[#B4552D]'}`}>{score}%</span>
          </p>
          {!passed && (
            <button 
              onClick={handleRetry}
              className="mt-6 flex items-center px-6 py-3 bg-[#173B2C] text-[#FFF8EC] rounded-lg hover:bg-[#122E22] transition-colors btn-primary"
            >
              <RefreshCw className={`w-5 h-5 ${isRtl ? 'ml-2' : 'mr-2'}`} />
              {t.retry}
            </button>
          )}
        </motion.div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className={`w-full max-w-3xl mx-auto ${isRtl ? 'rtl' : 'ltr'}`} dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-sm font-medium dark:text-[#A08B6D] text-[#6B5D4F] mb-2">
          <span>{t.question} {currentQuestionIndex + 1} {t.of} {questions.length}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-2 bg-[#E7DCC6] dark:bg-[#3A2F22] rounded-full overflow-hidden quiz-progress">
          <motion.div 
            className="h-full bg-[#1E4D3B] quiz-progress-bar"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestionIndex}
          initial={{ opacity: 0, x: isRtl ? -20 : 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: isRtl ? 20 : -20 }}
          transition={{ duration: 0.2 }}
          className="glass-card p-6 md:p-8 rounded-2xl dark:bg-[#221B14]/50 bg-[#FFFDF7]/50 backdrop-blur-md shadow-xl border border-[#E7DCC6]/50 dark:border-[#3A2F22]/50"
        >
          <h3 className="text-xl md:text-2xl font-semibold dark:text-[#FFF8EC] text-[#17110C] mb-6">
            {currentQuestion?.question}
          </h3>

          <div className="space-y-4">
            {currentQuestion?.options?.map((option, index) => {
              const isSelected = selectedAnswers[currentQuestionIndex] === index;
              return (
                <label 
                  key={index}
                  className={`flex items-center p-4 rounded-xl cursor-pointer transition-all duration-200 border
                    ${isSelected 
                      ? 'border-[#1E4D3B] bg-[#F6EFE3] dark:bg-[#1E4D3B]/10 dark:border-[#1E4D3B]/50' 
                      : 'border-[#E7DCC6] dark:border-[#3A2F22] hover:border-[#7A9B7E] dark:hover:border-[#1E4D3B]/30 hover:bg-[#F6EFE3] dark:hover:bg-[#2B2118]/50'
                    }`}
                >
                  <input
                    type="radio"
                    name={`question-${currentQuestionIndex}`}
                    value={index}
                    checked={isSelected}
                    onChange={() => handleSelect(index)}
                    className="hidden"
                  />
                  <div className={`relative flex items-center justify-center w-6 h-6 rounded-full border-2 ${isRtl ? 'ml-4' : 'mr-4'}
                    ${isSelected ? 'border-[#1E4D3B]' : 'border-[#A08B6D] dark:border-[#6B5D4F]'}`}
                  >
                    {isSelected && <motion.div layoutId="radio" className="w-3 h-3 rounded-full bg-[#1E4D3B]" />}
                  </div>
                  <span className="text-lg dark:text-[#E7DCC6] text-[#3A2F22]">{option}</span>
                </label>
              );
            })}
          </div>

          <div className="flex justify-between mt-8 pt-6 border-t border-[#E7DCC6] dark:border-[#3A2F22]">
            <button
              onClick={handlePrev}
              disabled={currentQuestionIndex === 0}
              className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors
                ${currentQuestionIndex === 0 
                  ? 'text-[#A08B6D] dark:text-[#4A3F33] cursor-not-allowed' 
                  : 'text-[#3A2F22] dark:text-[#D9B98A] hover:bg-[#EFE6D2] dark:hover:bg-[#2B2118]'}`}
            >
              {isRtl ? <ChevronRight className="w-5 h-5 ml-1" /> : <ChevronLeft className="w-5 h-5 mr-1" />}
              {t.prev}
            </button>

            <button
              onClick={handleNext}
              disabled={selectedAnswers[currentQuestionIndex] === undefined}
              className={`flex items-center px-6 py-2 rounded-lg font-medium transition-all
                ${selectedAnswers[currentQuestionIndex] === undefined
                  ? 'bg-[#D9B98A] dark:bg-[#3A2F22] text-[#6B5D4F] dark:text-[#A08B6D] cursor-not-allowed'
                  : 'bg-[#173B2C] hover:bg-[#122E22] text-[#FFF8EC] shadow-lg shadow-[#1E4D3B]/30'}`}
            >
              {currentQuestionIndex === questions.length - 1 ? t.submit : t.next}
              {isRtl ? <ChevronLeft className="w-5 h-5 mr-1" /> : <ChevronRight className="w-5 h-5 ml-1" />}
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default QuizEngine;
