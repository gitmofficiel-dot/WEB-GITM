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
            <CheckCircle className="w-20 h-20 text-[#0F2A4A] mb-4" />
          ) : (
            <AlertTriangle className="w-20 h-20 text-[#1D6FE0] mb-4" />
          )}
          <h2 className="text-3xl font-bold dark:text-[#FFF8EC] text-[#0B1B30]">
            {passed ? t.passed : t.failed}
          </h2>
          <p className="text-xl dark:text-[#A9BCD4] text-[#5B6B82]">
            {t.score}: <span className={`font-bold ${passed ? 'text-[#0F2A4A]' : 'text-[#1D6FE0]'}`}>{score}%</span>
          </p>
          {!passed && (
            <button 
              onClick={handleRetry}
              className="mt-6 flex items-center px-6 py-3 bg-[#0B1B30] text-[#FFF8EC] rounded-lg hover:bg-[#0B1B30] transition-colors btn-primary"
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
        <div className="flex justify-between text-sm font-medium dark:text-[#7C8DA6] text-[#5B6B82] mb-2">
          <span>{t.question} {currentQuestionIndex + 1} {t.of} {questions.length}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-2 bg-[#E2E8F0] dark:bg-[#23405F] rounded-full overflow-hidden quiz-progress">
          <motion.div 
            className="h-full bg-[#0F2A4A] quiz-progress-bar"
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
          className="glass-card p-6 md:p-8 rounded-2xl dark:bg-[#12263F]/50 bg-[#FFFFFF]/50 backdrop-blur-md shadow-xl border border-[#E2E8F0]/50 dark:border-[#23405F]/50"
        >
          <h3 className="text-xl md:text-2xl font-semibold dark:text-[#FFF8EC] text-[#0B1B30] mb-6">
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
                      ? 'border-[#0F2A4A] bg-[#FFFFFF] dark:bg-[#0F2A4A]/10 dark:border-[#0F2A4A]/50' 
                      : 'border-[#E2E8F0] dark:border-[#23405F] hover:border-[#7FB3E8] dark:hover:border-[#0F2A4A]/30 hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/50'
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
                    ${isSelected ? 'border-[#0F2A4A]' : 'border-[#7C8DA6] dark:border-[#5B6B82]'}`}
                  >
                    {isSelected && <motion.div layoutId="radio" className="w-3 h-3 rounded-full bg-[#0F2A4A]" />}
                  </div>
                  <span className="text-lg dark:text-[#E2E8F0] text-[#23405F]">{option}</span>
                </label>
              );
            })}
          </div>

          <div className="flex justify-between mt-8 pt-6 border-t border-[#E2E8F0] dark:border-[#23405F]">
            <button
              onClick={handlePrev}
              disabled={currentQuestionIndex === 0}
              className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors
                ${currentQuestionIndex === 0 
                  ? 'text-[#7C8DA6] dark:text-[#5B6B82] cursor-not-allowed' 
                  : 'text-[#23405F] dark:text-[#A9BCD4] hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A]'}`}
            >
              {isRtl ? <ChevronRight className="w-5 h-5 ml-1" /> : <ChevronLeft className="w-5 h-5 mr-1" />}
              {t.prev}
            </button>

            <button
              onClick={handleNext}
              disabled={selectedAnswers[currentQuestionIndex] === undefined}
              className={`flex items-center px-6 py-2 rounded-lg font-medium transition-all
                ${selectedAnswers[currentQuestionIndex] === undefined
                  ? 'bg-[#A9BCD4] dark:bg-[#23405F] text-[#5B6B82] dark:text-[#7C8DA6] cursor-not-allowed'
                  : 'bg-[#0B1B30] hover:bg-[#0B1B30] text-[#FFF8EC] shadow-lg shadow-[#0F2A4A]/30'}`}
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
