import React, { useRef, useState } from 'react';
import { Award, Mail, Share2, CheckCircle2, Loader } from 'lucide-react';
import { motion } from 'framer-motion';

export default function CertificateGenerator({ studentName, courseName, issueDate, onDownload }) {
  const certificateRef = useRef(null);
  const [email, setEmail] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSendEmail = (e) => {
    e.preventDefault();
    if (!email) return;
    setIsSending(true);
    // Simulate API call
    setTimeout(() => {
      setIsSending(false);
      setIsSent(true);
      if (onDownload) onDownload();
    }, 1500);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-3xl mx-auto flex flex-col items-center gap-6"
    >
      <div className="flex items-center gap-3 text-[#0F2A4A] mb-2">
        <div className="w-12 h-12 rounded-full bg-[#EAF2FB] dark:bg-[#12263F]/30 flex items-center justify-center animate-bounce">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold">Course Completed Successfully!</h2>
      </div>

      <div 
        ref={certificateRef}
        className="w-full aspect-[1.414/1] relative rounded-lg overflow-hidden shadow-2xl border-8 border-[#23405F] dark:border-[#D9E6F5] bg-[#FFFFFF] dark:bg-[#0B1B30] print:shadow-none print:border-none"
      >
        {/* Certificate Background Pattern */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #0B1B30 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#0F2A4A]/20 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#B4552D]/20 rounded-full blur-3xl -ml-20 -mb-20"></div>
        
        {/* Borders */}
        <div className="absolute inset-4 border-4 border-double border-[#0B1B30]/30 dark:border-[#C99B2F]/30"></div>
        <div className="absolute inset-6 border border-[#0B1B30]/20 dark:border-[#C99B2F]/20"></div>

        {/* Content */}
        <div className="relative z-10 w-full h-full flex flex-col items-center justify-center text-center p-12">
          <div className="w-20 h-20 mb-6 bg-gradient-to-br from-[#1D6FE0] to-[#1D6FE0] rounded-2xl flex items-center justify-center shadow-lg transform rotate-45">
            <Award className="w-10 h-10 text-[#FFF8EC] -rotate-45" />
          </div>

          <h1 className="text-4xl md:text-5xl font-black font-sans font-bold tracking-tight text-[#0F2A4A] dark:text-[#FFF8EC] uppercase tracking-widest mb-2">
            Certificate
          </h1>
          <h2 className="text-xl md:text-2xl text-[#0B1B30] dark:text-[#9C7A1E] tracking-wider mb-8 uppercase font-bold">
            of Completion
          </h2>

          <p className="text-[#5B6B82] dark:text-[#7C8DA6] mb-2 italic">This is to certify that</p>
          <h3 className="text-3xl md:text-4xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-6 border-b-2 border-[#C99B2F] dark:border-[#23405F] pb-2 px-12">
            {studentName}
          </h3>

          <p className="text-[#5B6B82] dark:text-[#7C8DA6] mb-2 italic">has successfully completed the course</p>
          <h4 className="text-2xl font-bold text-[#8F3E1E] dark:text-[#9C7A1E] mb-10 max-w-lg">
            {courseName}
          </h4>

          <div className="flex justify-between w-full max-w-xl px-12 mt-auto">
            <div className="flex flex-col items-center">
              <span className="text-[#0F2A4A] dark:text-[#FFF8EC] font-bold border-b border-[#7C8DA6] pb-1 w-32">{issueDate}</span>
              <span className="text-xs text-[#5B6B82] uppercase tracking-wider mt-2">Issue Date</span>
            </div>
            
            <div className="flex flex-col items-center">
              <span className="text-[#0F2A4A] dark:text-[#FFF8EC] font-bold border-b border-[#7C8DA6] pb-1 w-32 font-signature text-xl">Dr. Youssef</span>
              <span className="text-xs text-[#5B6B82] uppercase tracking-wider mt-2">GITM President</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mt-6 w-full max-w-xl">
        {!isSent ? (
          <form onSubmit={handleSendEmail} className="flex flex-col sm:flex-row gap-4 w-full">
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email to receive the certificate" 
              className="flex-1 px-4 py-3 rounded-xl border border-[#C99B2F] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#12263F] text-[#0B1B30] dark:text-[#FFF8EC] outline-none focus:border-[#0F2A4A]"
            />
            <button type="submit" disabled={isSending} className="btn-primary px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-50">
              {isSending ? <Loader className="animate-spin w-5 h-5" /> : <Mail size={18} />} 
              Send to Email
            </button>
          </form>
        ) : (
          <div className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#EAF2FB] dark:bg-[#12263F]/30 text-[#0B1B30] dark:text-[#1D6FE0] rounded-xl font-bold">
            <CheckCircle2 size={20} /> Certificate successfully sent to your email!
          </div>
        )}
      </div>
      
      <div className="flex gap-4 mt-2">
        <button className="btn-glass px-6 py-3 rounded-xl font-bold flex items-center gap-2 text-[#0F2A4A] dark:text-[#FFF8EC]">
          <Share2 size={18} /> Share to LinkedIn
        </button>
      </div>
    </motion.div>
  );
}
