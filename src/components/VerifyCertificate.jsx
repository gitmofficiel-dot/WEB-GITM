import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, ShieldCheck, Search } from 'lucide-react';

export default function VerifyCertificate() {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [certId, setCertId] = useState('');
  const [status, setStatus] = useState('idle'); // idle, loading, valid, invalid
  const [certData, setCertData] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const idFromUrl = params.get('id');
    if (idFromUrl) {
      setCertId(idFromUrl);
      verifyId(idFromUrl);
    }
  }, [location.search]);

  const verifyId = async (idToVerify) => {
    setStatus('loading');

    try {
      const { db } = await import('../config/firebase');
      const { collection, doc, getDoc, getDocs, query, where } = await import('firebase/firestore');

      const upperId = idToVerify.trim().toUpperCase().replace(/\s+/g, '');
      const docRef = doc(db, 'certificates', upperId);
      const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) {
   const qSnap = await getDocs(query(collection(db, 'certificates'), where('certificateId', '==', upperId)));
   if (!qSnap.empty) { setCertData({ ...qSnap.docs[0].data(), id: upperId }); setStatus('valid'); return; }
  }

      if (docSnap.exists()) {
        setCertData({
          ...docSnap.data(),
          id: upperId
        });
        setStatus('valid');
      } else {
        setStatus('invalid');
      }
    } catch (error) {
      console.error('Error verifying certificate:', error);
      setStatus('invalid');
    }
  };

  const handleVerify = (e) => {
    e.preventDefault();
    if (!certId.trim()) return;
    verifyId(certId);
  };

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="min-h-screen pt-20 md:pt-24 pb-24 md:pb-12 bg-[#FFFFFF] dark:bg-[#0B1B30] flex flex-col items-center justify-center px-4 overflow-x-hidden"
    >
      <div className="max-w-3xl mx-auto w-full mb-6 md:mb-8">
        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label={lang === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}
          className="min-h-[44px] px-2 -ms-2 inline-flex items-center gap-2 text-[#23405F] dark:text-[#A9BCD4] hover:text-[#7E3A1E] dark:hover:text-[#9C7A1E] font-semibold text-sm sm:text-base transition-colors"
        >
          <ArrowLeft className="w-5 h-5 shrink-0 rtl:rotate-180" aria-hidden="true" />
          <span>{lang === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}</span>
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-xl w-full bg-[#FFFFFF] dark:bg-[#12263F] rounded-3xl shadow-xl border border-[#C99B2F] dark:border-[#23405F] p-5 sm:p-8 text-center relative overflow-hidden"
      >
        <div
          className="absolute top-0 end-0 w-32 h-32 bg-[#B4552D]/10 rounded-full blur-3xl -me-10 -mt-10 pointer-events-none"
          aria-hidden="true"
        ></div>

        <ShieldCheck className="w-14 h-14 sm:w-16 sm:h-16 text-[#8F3E1E] dark:text-[#9C7A1E] mx-auto mb-4" aria-hidden="true" />
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-2">
          {lang === 'ar' ? 'التحقق من الشهادة' : 'Certificate Verification'}
        </h1>
        <p className="text-sm sm:text-base text-[#23405F] dark:text-[#A9BCD4] mb-6 sm:mb-8 leading-relaxed">
          {lang === 'ar'
            ? 'أدخل الرمز التعريفي للشهادة للتحقق من صحتها عبر قاعدة بياناتنا الرسمية.'
            : 'Enter the certificate ID to verify its authenticity against our official database.'}
        </p>

        <form onSubmit={handleVerify} className="mb-6 sm:mb-8">
          <label htmlFor="certificate-id-input" className="sr-only">
            {lang === 'ar' ? 'الرمز التعريفي للشهادة' : 'Certificate ID'}
          </label>
          <div className="relative max-w-md mx-auto">
            <input
              id="certificate-id-input"
              type="text"
              dir="ltr"
              value={certId}
              onChange={(e) => setCertId(e.target.value)}
              placeholder="e.g. GITM-CERT-2026-001"
              className="w-full min-h-[48px] ps-4 pe-14 py-3 text-base bg-[#FFFFFF] dark:bg-[#0B1B30] border border-[#C99B2F] dark:border-[#23405F] rounded-xl focus:ring-2 focus:ring-[#1D6FE0] outline-none text-[#0F2A4A] dark:text-[#FFF8EC] placeholder:text-[#5B6B82] dark:placeholder:text-[#7C8DA6] uppercase font-mono tracking-wider"
            />
            <button
              type="submit"
              aria-label={lang === 'ar' ? 'تحقق من الشهادة' : 'Verify certificate'}
              className="absolute end-1 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center bg-[#8F3E1E] text-[#FFF8EC] rounded-lg hover:bg-[#7E3A1E] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D6FE0]"
            >
              <Search className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </form>

        <div role="status" aria-live="polite">
          {status === 'loading' && (
            <div className="flex flex-col items-center text-[#23405F] dark:text-[#A9BCD4] py-4">
              <div className="w-8 h-8 border-4 border-[#8F3E1E] border-t-transparent rounded-full animate-spin mb-3" aria-hidden="true"></div>
              <p className="text-sm font-semibold">{lang === 'ar' ? 'جاري التحقق...' : 'Verifying...'}</p>
            </div>
          )}

          {status === 'valid' && certData && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-[#FFFFFF] dark:bg-[#12263F]/20 border border-[#7FB3E8] dark:border-[#081426]/50 rounded-2xl p-4 sm:p-6 text-start"
            >
              <div className="flex items-center gap-3 text-[#0B1B30] dark:text-[#1D6FE0] mb-4 border-b border-[#C9D9EE] dark:border-[#081426] pb-3">
                <CheckCircle2 className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" aria-hidden="true" />
                <h2 className="font-bold text-base sm:text-lg">
                  {lang === 'ar' ? 'شهادة صالحة وموثقة' : 'Valid & Verified Certificate'}
                </h2>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4">
                  <span className="text-[#5B6B82] dark:text-[#A9BCD4]">{lang === 'ar' ? 'اسم الطالب:' : 'Student Name:'}</span>
                  <strong className="text-[#0F2A4A] dark:text-[#FFF8EC] break-words">{certData.name}</strong>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4">
                  <span className="text-[#5B6B82] dark:text-[#A9BCD4]">{lang === 'ar' ? 'المسار التدريبي:' : 'Course Track:'}</span>
                  <strong className="text-[#0F2A4A] dark:text-[#FFF8EC] break-words">{certData.course}</strong>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4">
                  <span className="text-[#5B6B82] dark:text-[#A9BCD4]">{lang === 'ar' ? 'تاريخ الإصدار:' : 'Issue Date:'}</span>
                  <strong className="text-[#0F2A4A] dark:text-[#FFF8EC]">{certData.date}</strong>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4">
                  <span className="text-[#5B6B82] dark:text-[#A9BCD4]">{lang === 'ar' ? 'رمز التوثيق:' : 'Verification ID:'}</span>
                  <strong dir="ltr" className="font-mono text-[#7E3A1E] dark:text-[#9C7A1E] break-all">{certData.id}</strong>
                </div>
              </div>
            </motion.div>
          )}

          {status === 'invalid' && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-[#FFFFFF] dark:bg-[#0F2A4A]/20 border border-[#A9BCD4] dark:border-[#0F2A4A]/50 rounded-2xl p-5 sm:p-6 text-center text-[#8A3E20] dark:text-[#9C7A1E]"
            >
              <h2 className="font-bold text-base sm:text-lg mb-2">
                {lang === 'ar' ? 'شهادة غير صالحة' : 'Invalid Certificate'}
              </h2>
              <p className="text-sm leading-relaxed">
                {lang === 'ar'
                  ? 'لم نتمكن من العثور على هذا الرمز في سجلاتنا الرسمية. يرجى التأكد من الرمز المدخل.'
                  : 'We could not find this ID in our official records. Please verify the entered ID.'}
              </p>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
