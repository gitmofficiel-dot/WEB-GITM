import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Circle, Award, Clock, Activity, FileText, PlayCircle } from 'lucide-react';
import CertificateGenerator from './CertificateGenerator';

const t = {
    en: { progress: 'Your Progress', completed: 'Completed', remaining: 'Remaining', certificate: 'Certificate of Completion', downloadCert: 'Download Certificate', lessons: 'Lessons', score: 'Avg. Score' },
    ar: { progress: 'تقدمك', completed: 'مكتمل', remaining: 'متبقي', certificate: 'شهادة إتمام', downloadCert: 'تحميل الشهادة', lessons: 'الدروس', score: 'متوسط الدرجات' },
    fr: { progress: 'Votre Progression', completed: 'Terminé', remaining: 'Restant', certificate: 'Certificat de Réussite', downloadCert: 'Télécharger le Certificat', lessons: 'Leçons', score: 'Score Moyen' },
    zh: { progress: '你的进度', completed: '已完成', remaining: '剩余', certificate: '结业证书', downloadCert: '下载证书', lessons: '课程', score: '平均分' }
};

const getLoc = (obj, field, lang) => {
    if (!obj) return '';
    return obj[`${field}_${lang}`] || obj[`${field}_en`] || obj[field] || '';
};

export default function CourseProgress({ course, lessons = [], completedLessonIds = [], quizScores = {}, lang = 'en', onLessonSelect, studentName = 'Student Name' }) {
    const texts = t[lang] || t['en'];
    
    const totalLessons = lessons.length;
    const completedCount = completedLessonIds.length;
    const percentage = totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100);
    
    const scores = Object.values(quizScores).map(s => s.percentage);
    const avgScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

    return (
        <div className="bg-[#F6EFE3] dark:bg-[#221B14] rounded-3xl shadow-sm border border-[#C9A86A] dark:border-[#3A2F22] p-6 md:p-8 sticky top-24">
            <h3 className="text-xl font-bold text-[#1E4D3B] dark:text-[#FFF8EC] mb-6 flex items-center">
                <Activity className="w-6 h-6 mr-3 rtl:ml-3 text-[#1E4D3B]" />
                {texts.progress}
            </h3>

            <div className="mb-8">
                <div className="flex justify-between items-end mb-3">
                    <span className="text-4xl font-extrabold text-[#1E4D3B] dark:text-[#FFF8EC] tracking-tight">{percentage}%</span>
                    <span className="text-sm font-medium text-[#6B5D4F] dark:text-[#A08B6D] bg-[#EFE3CB] dark:bg-[#3A2F22] px-3 py-1 rounded-full">{completedCount} / {totalLessons} {texts.completed}</span>
                </div>
                <div className="w-full h-3 bg-[#EFE3CB] dark:bg-[#3A2F22] rounded-full overflow-hidden shadow-inner">
                    <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-full bg-gradient-to-r from-[#2E6B4F] to-[#B4552D]"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-[#F6EFE3] dark:bg-[#221B14]/50 p-4 rounded-2xl border border-[#E4D5B0] dark:border-[#3A2F22]">
                    <div className="text-[#6B5D4F] dark:text-[#A08B6D] text-xs font-bold uppercase tracking-wider mb-1 flex items-center">
                        <Award className="w-3.5 h-3.5 mr-1.5 rtl:ml-1.5" /> {texts.score}
                    </div>
                    <div className="text-2xl font-bold text-[#1E4D3B] dark:text-[#FFF8EC]">{avgScore}%</div>
                </div>
                <div className="bg-[#F6EFE3] dark:bg-[#221B14]/50 p-4 rounded-2xl border border-[#E4D5B0] dark:border-[#3A2F22]">
                    <div className="text-[#6B5D4F] dark:text-[#A08B6D] text-xs font-bold uppercase tracking-wider mb-1 flex items-center">
                        <Clock className="w-3.5 h-3.5 mr-1.5 rtl:ml-1.5" /> Est. Time
                    </div>
                    <div className="text-2xl font-bold text-[#1E4D3B] dark:text-[#FFF8EC]">{totalLessons * 45}m</div>
                </div>
            </div>

            <div className="space-y-3 mb-8">
                <h4 className="font-bold text-[#1E4D3B] dark:text-[#FFF8EC] text-sm uppercase tracking-wider mb-4 border-b border-[#E4D5B0] dark:border-[#3A2F22] pb-2">{texts.lessons}</h4>
                {lessons.map((lesson, idx) => {
                    const isCompleted = completedLessonIds.includes(lesson.id);
                    const score = quizScores[lesson.id];
                    return (
                        <div 
                            key={lesson.id} 
                            onClick={() => onLessonSelect(lesson.id)}
                            className={`flex items-center justify-between p-3.5 rounded-xl cursor-pointer transition-all duration-200 ${isCompleted ? 'bg-[#F6EFE3] dark:bg-[#221B14]/10 border border-[#EDE3C8] dark:border-[#0E241B]/30' : 'hover:bg-[#F6EFE3] dark:hover:bg-[#3A2F22]/50 border border-transparent'}`}
                        >
                            <div className="flex items-center space-x-3 rtl:space-x-reverse overflow-hidden">
                                {isCompleted ? (
                                    <CheckCircle className="w-5 h-5 text-[#1E4D3B] flex-shrink-0" />
                                ) : (
                                    <Circle className="w-5 h-5 text-[#4A3F33] dark:text-[#D9B98A] dark:text-[#4A3F33] flex-shrink-0" />
                                )}
                                <span className={`font-medium text-sm md:text-base truncate ${isCompleted ? 'text-[#1E4D3B] dark:text-[#E7DCC6]' : 'text-[#4A3F33] dark:text-[#A08B6D]'}`}>
                                    {idx + 1}. {getLoc(lesson, 'title', lang)}
                                </span>
                            </div>
                            {score && (
                                <span className="text-xs font-bold px-2 py-1 bg-[#F6EFE3] dark:bg-[#221B14] rounded-md shadow-sm border border-[#C9A86A] dark:border-[#4A3F33] text-[#173B2C] dark:text-[#2E6B4F] flex-shrink-0 ml-2 rtl:mr-2">
                                    {score.percentage}%
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>

            {percentage === 100 && (
                <div className="mt-8">
                    <CertificateGenerator 
                        studentName={studentName} 
                        courseName={course?.title || course?.title_en || "Course"} 
                        issueDate={new Date().toLocaleDateString(lang === 'ar' ? 'ar-MA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })} 
                    />
                </div>
            )}
        </div>
    );
}
