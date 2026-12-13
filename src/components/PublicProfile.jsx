import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { 
  Briefcase, GraduationCap, Github, Linkedin, Twitter, ExternalLink, 
  MapPin, Mail, Calendar, Code, Zap, Award, BookOpen, Heart, Activity,
  ChevronLeft, Share2, Check, Loader2, User
} from 'lucide-react';
import { motion } from 'framer-motion';
import { teamData } from '../data/teamData';

export default function PublicProfile() {
  const { id } = useParams();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [firebaseMember, setFirebaseMember] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMember = async () => {
      setLoading(true);
      // First check local static data
      const localMember = teamData.find(m => m.id.toString() === id);
      if (localMember) {
        setFirebaseMember({ isLocal: true, ...localMember });
        setLoading(false);
        return;
      }
      
      // If not local, check Firebase
      try {
        const userRef = doc(db, 'users', id);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setFirebaseMember({ id: userSnap.id, isLocal: false, ...userSnap.data() });
        }
      } catch (err) {
        console.error('Error fetching profile from Firebase:', err);
      }
      setLoading(false);
    };
    fetchMember();
  }, [id]);

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#FFFFFF] dark:bg-[#0B1B30]">
        <Loader2 className="animate-spin text-[#1D6FE0]" size={40} />
      </div>
    );
  }

  if (!firebaseMember) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-[#FFFFFF] dark:bg-[#0B1B30]">
        <h2 className="text-2xl font-bold text-[#1D6FE0] mb-4">{lang === 'ar' ? 'الملف الشخصي غير موجود' : 'Profile not found'}</h2>
        <button onClick={() => navigate(-1)} className="btn-primary px-6 py-2 rounded-full flex items-center gap-2">
          <ChevronLeft className={lang === 'ar' ? 'rotate-180' : ''} /> {lang === 'ar' ? 'العودة' : 'Go Back'}
        </button>
      </div>
    );
  }

  const profile = firebaseMember.isLocal ? {
    name: lang === 'ar' ? firebaseMember.nameAr : firebaseMember.nameEn,
    title: lang === 'ar' ? firebaseMember.roleAr : firebaseMember.roleEn,
    email: firebaseMember.email || 'contact@gitm.ma',
    location: lang === 'ar' ? 'المغرب' : 'Morocco',
    bio: lang === 'ar' ? firebaseMember.bioAr : firebaseMember.bioEn,
    avatar: firebaseMember.image,
    badges: ['leadership', 'ai_visionary'],
    stats: {
      projects: Math.floor(Math.random() * 20) + 5,
      certifications: Math.floor(Math.random() * 10) + 2,
      innovationHours: Math.floor(Math.random() * 200) + 50
    },
    social: firebaseMember.socials || {},
    skills: ['Python', 'TensorFlow', 'React', 'Robotics', 'Embedded Systems', 'Leadership', 'System Architecture'],
    interests: ['AI Ethics', 'Quantum Computing', 'Green Tech', 'Space Exploration'],
    academicPath: [
      { year: '2023 - Present', title: lang === 'ar' ? 'دراسات عليا' : 'Postgraduate Studies', institution: 'University' },
      { year: '2019 - 2023', title: lang === 'ar' ? 'إجازة' : 'Bachelor Degree', institution: 'University' }
    ],
    projects: [
      { name: 'Smart System', role: 'Lead', type: 'IoT & AI' },
      { name: 'Platform', role: 'Developer', type: 'Web App' }
    ]
  } : {
    name: firebaseMember.nameLatin || firebaseMember.name || 'GITM Member',
    title: firebaseMember.role === 'president' ? (lang === 'ar' ? 'رئيس' : 'President') : firebaseMember.role === 'teacher' ? (lang === 'ar' ? 'أستاذ' : 'Teacher') : (lang === 'ar' ? 'طالب / عضو' : 'Student / Member'),
    email: firebaseMember.email || '',
    location: lang === 'ar' ? 'المغرب' : 'Morocco',
    bio: firebaseMember.bio || '',
    avatar: firebaseMember.imageUrl || firebaseMember.photoURL || null,
    badges: firebaseMember.badges || [],
    stats: {
      projects: 0,
      certifications: 0,
      innovationHours: 0
    },
    social: firebaseMember.socialLinks || {},
    skills: firebaseMember.skills || [],
    interests: firebaseMember.interests || [],
    academicPath: firebaseMember.academicPaths || [],
    projects: []
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="container-custom py-24 min-h-screen relative">
      <div className="absolute top-20 right-10 w-96 h-96 bg-[#B4552D]/10 rounded-full blur-[100px] pointer-events-none -z-10"></div>
      
      <motion.div variants={containerVariants} initial="hidden" animate="show" className="max-w-5xl mx-auto space-y-8">
        
        {/* Back Button */}
        <button onClick={() => navigate(-1)} className="mb-2 flex items-center text-[#5B6B82] hover:text-[#0F2A4A] dark:hover:text-[#9C7A1E] font-medium transition-colors w-fit">
          <ChevronLeft size={20} className={lang === 'ar' ? 'rotate-180' : ''} />
          {lang === 'ar' ? 'العودة' : 'Back'}
        </button>

        {/* Header Section */}
        <motion.div variants={itemVariants} className="glass-card rounded-3xl p-8 relative overflow-hidden border-t-4 border-[#1D6FE0]">
          <div className="flex flex-col md:flex-row gap-8 items-start md:items-center">
            
            <div className="relative">
              <div className="w-32 h-32 rounded-3xl overflow-hidden bg-gradient-to-tr from-[#C99B2F] to-[#1D6FE0] p-1 shadow-2xl flex items-center justify-center bg-[#0F2A4A] text-[#FFF8EC] font-bold text-4xl">
                {profile.avatar ? (
                  <img src={profile.avatar} alt={profile.name} className="w-full h-full object-cover rounded-2xl bg-[#FFFFFF] dark:bg-[#0B1B30]" width={800} height={600} loading="lazy" decoding="async" />
                ) : (
                  profile.name.charAt(0)
                )}
              </div>
              <div className="absolute -bottom-3 -right-3 rtl:left-[-12px] rtl:right-auto bg-[#0F2A4A] text-[#FFF8EC] p-2 rounded-full border-4 border-[#FFFFFF] dark:border-[#0B1B30] shadow-lg">
                <Award size={20} />
              </div>
            </div>

            <div className="flex-1">
              <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-2">{profile.name}</h1>
                  <h2 className="text-xl text-[#0F2A4A] dark:text-[#9C7A1E] font-semibold mb-4">{profile.title}</h2>
                  
                  <div className="flex flex-wrap gap-4 text-sm text-[#5B6B82] dark:text-[#7C8DA6] mb-6">
                    <span className="flex items-center gap-1"><MapPin size={16}/> {profile.location}</span>
                    <span className="flex items-center gap-1"><Mail size={16}/> {profile.email}</span>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2 items-center">
                  {profile.social.github && profile.social.github !== '#' && <a href={profile.social.github} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-xl bg-[#EEF4FB] dark:bg-[#12263F] flex items-center justify-center text-[#5B6B82] dark:text-[#A9BCD4] hover:bg-[#E2E8F0] dark:hover:bg-[#23405F] transition-colors"><Github size={20}/></a>}
                  {profile.social.linkedin && profile.social.linkedin !== '#' && <a href={profile.social.linkedin} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-xl bg-[#FFFFFF] dark:bg-[#0F2A4A]/30 flex items-center justify-center text-[#1D6FE0] dark:text-[#9C7A1E] hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A]/50 transition-colors"><Linkedin size={20}/></a>}
                  {profile.social.twitter && profile.social.twitter !== '#' && <a href={profile.social.twitter} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-xl bg-[#FFFFFF] dark:bg-[#12263F]/30 flex items-center justify-center text-[#0F2A4A] dark:text-[#9C7A1E] hover:bg-[#EEF4FB] dark:hover:bg-[#0F2A4A]/50 transition-colors"><Twitter size={20}/></a>}
                  
                  <button 
                    onClick={handleShare}
                    className="flex items-center gap-2 px-4 py-2 ml-auto rtl:ml-0 rtl:mr-auto bg-[#B4552D] hover:bg-[#8F3E1E] text-[#FFF8EC] rounded-xl text-sm font-bold transition-all shadow-md hover:shadow-[#1D6FE0]/30"
                  >
                    {copied ? <Check size={18} /> : <Share2 size={18} />}
                    {copied ? (lang === 'ar' ? 'تم النسخ!' : 'Copied!') : (lang === 'ar' ? 'مشاركة الملف' : 'Share Profile')}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {profile.badges.map(b => (
                  <span key={b} className={`badge badge-${b} px-3 py-1 text-xs uppercase tracking-wider font-bold`}>{b}</span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Row */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card rounded-2xl p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#EEF4FB] dark:bg-[#0F2A4A]/30 flex items-center justify-center text-[#1D6FE0] dark:text-[#9C7A1E]"><Code size={24}/></div>
            <div>
              <p className="text-3xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC]">{profile.stats.projects}</p>
              <p className="text-sm font-semibold text-[#5B6B82] uppercase">{lang === 'ar' ? 'مشاريع مكتملة' : 'Projects Done'}</p>
            </div>
          </div>
          <div className="glass-card rounded-2xl p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#EAF2FB] dark:bg-[#12263F]/30 flex items-center justify-center text-[#0B1B30] dark:text-[#1D6FE0]"><Award size={24}/></div>
            <div>
              <p className="text-3xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC]">{profile.stats.certifications}</p>
              <p className="text-sm font-semibold text-[#5B6B82] uppercase">{lang === 'ar' ? 'شهادات معتمدة' : 'Certifications'}</p>
            </div>
          </div>
          <div className="glass-card rounded-2xl p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#EEF4FB] dark:bg-[#0F2A4A]/30 flex items-center justify-center text-[#1D6FE0] dark:text-[#9C7A1E]"><Heart size={24}/></div>
            <div>
              <p className="text-3xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC]">{profile.stats.innovationHours || 120}</p>
              <p className="text-sm font-semibold text-[#5B6B82] uppercase">{lang === 'ar' ? 'ساعات الابتكار' : 'Innovation Hours'}</p>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-8">
            <motion.div variants={itemVariants} className="glass-card rounded-3xl p-8">
              <h3 className="text-xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-4 flex items-center gap-2"><BookOpen className="text-[#1D6FE0]"/> {lang === 'ar' ? 'نبذة تعريفية' : 'About Me'}</h3>
              <p className="text-[#5B6B82] dark:text-[#A9BCD4] leading-relaxed">{profile.bio}</p>
            </motion.div>

            <motion.div variants={itemVariants} className="glass-card rounded-3xl p-8">
              <h3 className="text-xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-6 flex items-center gap-2"><GraduationCap className="text-[#1D6FE0]"/> {lang === 'ar' ? 'المسار الأكاديمي' : 'Academic Path'}</h3>
              <div className="relative border-l-2 border-[#1D6FE0] ml-4 rtl:ml-0 rtl:mr-4 rtl:border-r-2 rtl:border-l-0 pl-6 rtl:pl-0 rtl:pr-6 space-y-8">
                {profile.academicPath.length > 0 ? profile.academicPath.map((path, idx) => (
                  <div key={idx} className="relative">
                    <div className="absolute -left-8 rtl:-left-auto rtl:-right-8 top-1 w-4 h-4 rounded-full bg-[#B4552D] border-4 border-[#FFFFFF] dark:border-[#0B1B30]"></div>
                    <h4 className="text-lg font-bold text-[#0F2A4A] dark:text-[#FFF8EC]">{path.title || path.degree}</h4>
                    <p className="text-sm text-[#0F2A4A] dark:text-[#9C7A1E] font-semibold mb-2">{path.institution || 'University'}</p>
                    <p className="text-xs font-bold text-[#7C8DA6] bg-[#EEF4FB] dark:bg-[#12263F] w-fit px-2 py-1 rounded-md">{path.year || `${path.startYear} - ${path.endYear || 'Present'}`}</p>
                  </div>
                )) : (
                  <p className="text-[#5B6B82]">{lang === 'ar' ? 'لم يتم إضافة مسار أكاديمي بعد' : 'No academic paths added yet'}</p>
                )}
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="glass-card rounded-3xl p-8">
              <h3 className="text-xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-6 flex items-center gap-2"><Briefcase className="text-[#1D6FE0]"/> {lang === 'ar' ? 'المشاريع البارزة' : 'Featured Projects'}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {profile.projects.map((proj, idx) => (
                  <div key={idx} className="border border-[#E2E8F0] dark:border-[#23405F] rounded-2xl p-5 hover:bg-[#FFFFFF] dark:hover:bg-[#FFFFFF]/ dark:bg-[#12263F]/ transition-colors">
                    <h4 className="font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-1">{proj.name}</h4>
                    <p className="text-sm text-[#5B6B82] mb-3">{proj.role}</p>
                    <span className="px-2 py-1 bg-[#FFFFFF] dark:bg-[#0F2A4A]/30 text-[#1D6FE0] dark:text-[#9C7A1E] text-xs font-bold rounded-lg uppercase">{proj.type}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <motion.div variants={itemVariants} className="glass-card rounded-3xl p-6">
              <h3 className="text-xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-6 flex items-center gap-2"><Zap className="text-[#1D6FE0]"/> {lang === 'ar' ? 'المهارات التقنية' : 'Technical Skills'}</h3>
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill, idx) => (
                  <span key={idx} className="px-3 py-1.5 bg-[#EEF4FB] dark:bg-[#12263F] text-[#23405F] dark:text-[#A9BCD4] rounded-lg text-sm font-semibold border border-[#E2E8F0] dark:border-[#23405F]">
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="glass-card rounded-3xl p-6">
              <h3 className="text-xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-6 flex items-center gap-2"><Activity className="text-[#1D6FE0]"/> {lang === 'ar' ? 'الاهتمامات' : 'Interests'}</h3>
              <div className="flex flex-wrap gap-2">
                {profile.interests.map((interest, idx) => (
                  <span key={idx} className="px-3 py-1.5 bg-[#FFFFFF] dark:bg-[#0F2A4A]/20 text-[#1D6FE0] dark:text-[#9C7A1E] rounded-lg text-sm font-semibold border border-[#EEF4FB] dark:border-[#0F2A4A]/50">
                    {interest}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>

        </div>
      </motion.div>
    </div>
  );
}
