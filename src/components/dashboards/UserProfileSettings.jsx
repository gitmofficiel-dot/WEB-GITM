import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { doc, updateDoc, setDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { uploadToCloudinary } from '../../utils/cloudinary';
import {
  User, Settings, Copy, Edit3, Camera, Globe, Mail, Briefcase, GraduationCap, CheckCircle, AlertCircle, Plus, Trash2, Github, Linkedin, Facebook, Instagram, Award, X, Share2, QrCode
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from '../../utils/toast';

const PREDEFINED_SKILLS = ['Python', 'JavaScript', 'React', 'Node.js', 'C++', 'Java', 'Machine Learning', 'Deep Learning', 'Computer Vision', 'NLP', 'Data Science', 'IoT', 'Robotics', 'Cybersecurity', 'Cloud Computing', 'AWS', 'Azure', 'Docker', 'Kubernetes', 'Linux', 'Git', 'Agile', 'UI/UX Design', '3D Modeling', 'AutoCAD', 'SolidWorks', 'Arduino', 'Raspberry Pi'];
const PREDEFINED_INTERESTS = ['Artificial Intelligence', 'Robotics', 'Internet of Things (IoT)', 'Web Development', 'Mobile App Development', 'Game Development', 'Data Analysis', 'Blockchain', 'Quantum Computing', 'Space Tech', 'Green Tech', 'Bioinformatics', 'Entrepreneurship', 'Open Source', 'Hackathons'];

const MONTHS = [
  { value: '01', ar: 'يناير', en: 'Jan' },
  { value: '02', ar: 'فبراير', en: 'Feb' },
  { value: '03', ar: 'مارس', en: 'Mar' },
  { value: '04', ar: 'أبريل', en: 'Apr' },
  { value: '05', ar: 'مايو', en: 'May' },
  { value: '06', ar: 'يونيو', en: 'Jun' },
  { value: '07', ar: 'يوليو', en: 'Jul' },
  { value: '08', ar: 'أغسطس', en: 'Aug' },
  { value: '09', ar: 'سبتمبر', en: 'Sep' },
  { value: '10', ar: 'أكتوبر', en: 'Oct' },
  { value: '11', ar: 'نوفمبر', en: 'Nov' },
  { value: '12', ar: 'ديسمبر', en: 'Dec' },
];

const SearchableMultiSelect = ({ options, selected, onChange, placeholder, lang }) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = options.filter(o => o.toLowerCase().includes(query.toLowerCase()) && !selected.includes(o));

  const handleAdd = (val) => {
    if(val && !selected.includes(val)) {
      onChange([...selected, val]);
    }
    setQuery('');
    setIsOpen(false);
  };

  const handleRemove = (val) => {
    onChange(selected.filter(s => s !== val));
  };

  return (
    <div className="relative" ref={containerRef}>
      <div className="flex flex-wrap gap-2 mb-2">
        <AnimatePresence>
          {selected.map(s => (
            <motion.span key={s} initial={{scale:0.8,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:0.8,opacity:0}} className="px-3 py-1 bg-[#FFFFFF] dark:bg-[#0F2A4A]/30 text-[#1D6FE0] dark:text-[#9C7A1E] text-sm font-bold rounded-lg flex items-center gap-2 border border-[#EEF4FB] dark:border-[#0F2A4A]">
              {s}
              <X size={14} className="cursor-pointer hover:text-[#1D6FE0] transition-colors" onClick={() => handleRemove(s)} />
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
      <div className="relative">
        <input 
          type="text" 
          value={query} 
          onChange={e => { setQuery(e.target.value); setIsOpen(true); }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className="w-full p-3 rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF]/50 dark:bg-[#0B1B30]/50 outline-none focus:ring-2 focus:ring-[#1D6FE0]"
          dir="auto"
        />
        <AnimatePresence>
          {isOpen && (query || filteredOptions.length > 0) && (
            <motion.div initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-10}} className="absolute z-50 w-full mt-2 max-h-60 overflow-y-auto bg-[#FFFFFF] dark:bg-[#12263F] border border-[#E2E8F0] dark:border-[#23405F] rounded-xl shadow-xl">
              {filteredOptions.map(opt => (
                <div key={opt} onClick={() => handleAdd(opt)} className="px-4 py-3 hover:bg-[#EEF4FB] dark:hover:bg-[#23405F] cursor-pointer text-[#0F2A4A] dark:text-[#FFF8EC] border-b border-[#E2E8F0] dark:border-[#23405F] last:border-0">
                  {opt}
                </div>
              ))}
              {query && !options.includes(query) && !selected.includes(query) && (
                <div onClick={() => handleAdd(query)} className="px-4 py-3 hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/20 cursor-pointer text-[#1D6FE0] font-bold flex items-center gap-2 border-t border-[#E2E8F0] dark:border-[#23405F]">
                  <Plus size={16}/> {lang === 'ar' ? `إضافة "${query}" كمهارة جديدة` : `Add "${query}" as new`}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default function UserProfileSettings({ currentUser: propUser }) {
  const { lang } = useLanguage();
  const { currentUser: authUser } = useAuth();
  const currentUser = authUser || propUser || { name: 'Student', role: 'student', email: 'student@gitm.ma', badges: [], membershipId: '' };
  
  const [activeSubTab, setActiveSubTab] = useState('profile');
  const [copyStatus, setCopyStatus] = useState('');
  const [saveStatus, setSaveStatus] = useState('');
  
  const [profileImage, setProfileImage] = useState(currentUser.imageUrl || null);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    nameLatin: currentUser.nameLatin || currentUser.name || '',
    nameAr: currentUser.nameAr || '',
    email: currentUser.email || '',
    bio: currentUser.bio || '',
    github: currentUser.socialLinks?.github || '',
    linkedin: currentUser.socialLinks?.linkedin || '',
    facebook: currentUser.socialLinks?.facebook || '',
    instagram: currentUser.socialLinks?.instagram || '',
  });

  useEffect(() => {
    if (currentUser) {
      setFormData(prev => ({
        ...prev,
        nameLatin: currentUser.nameLatin || currentUser.name || prev.nameLatin,
        nameAr: currentUser.nameAr || prev.nameAr,
        email: currentUser.email || prev.email,
        bio: currentUser.bio || prev.bio,
        github: currentUser.socialLinks?.github || prev.github,
        linkedin: currentUser.socialLinks?.linkedin || prev.linkedin,
        facebook: currentUser.socialLinks?.facebook || prev.facebook,
        instagram: currentUser.socialLinks?.instagram || prev.instagram,
      }));
      if (currentUser.imageUrl) setProfileImage(currentUser.imageUrl);
      if (currentUser.skills) setSkills(currentUser.skills);
      if (currentUser.interests) setInterests(currentUser.interests);
      if (currentUser.academicPaths) setAcademicPaths(currentUser.academicPaths);
    }
  }, [currentUser]);

  const [academicPaths, setAcademicPaths] = useState(currentUser.academicPaths || []);
  const [newPath, setNewPath] = useState({ degree: '', startYear: '', startMonth: '', endYear: '', endMonth: '' });

  const [skills, setSkills] = useState(currentUser.skills || []);
  const [interests, setInterests] = useState(currentUser.interests || []);

  const years = Array.from({length: 30}, (_, i) => new Date().getFullYear() - i);

  const handleCopyCVLink = () => {
    if (!currentUser.membershipId) {
      setCopyStatus('error');
      setTimeout(() => setCopyStatus(''), 3000);
      return;
    }
    const cvLink = `https://gitm.ma/cv/${currentUser.membershipId}`;
    navigator.clipboard.writeText(cvLink).then(() => {
      setCopyStatus('success');
      setTimeout(() => setCopyStatus(''), 3000);
    });
  };

  const handleCopyProfileLink = () => {
    const profileId = currentUser.uid || currentUser.id;
    if (!profileId) return;
    const profileLink = `${window.location.origin}/profile/${profileId}`;
    navigator.clipboard.writeText(profileLink).then(() => {
      toast.success(lang === 'ar' ? 'تم نسخ رابط الملف الشخصي' : 'Profile link copied');
    });
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      const imageUrl = URL.createObjectURL(file);
      setProfileImage(imageUrl);
    }
  };

  const handleAddPath = () => {
    if (!newPath.degree || !newPath.startYear || !newPath.startMonth) return;
    const updatedPaths = [...academicPaths, newPath].sort((a, b) => {
      if (b.startYear !== a.startYear) return b.startYear - a.startYear;
      return parseInt(b.startMonth) - parseInt(a.startMonth);
    });
    setAcademicPaths(updatedPaths);
    setNewPath({ degree: '', startYear: '', startMonth: '', endYear: '', endMonth: '' });
  };

  const handleRemovePath = (index) => {
    setAcademicPaths(academicPaths.filter((_, i) => i !== index));
  };

  const formatPathDate = (year, month) => {
    if (!year) return '';
    if (!month) return year;
    const m = MONTHS.find(x => x.value === month);
    return `${lang === 'ar' ? m.ar : m.en} ${year}`;
  };

  const handleSaveProfile = async () => {
    setSaveStatus('loading');
    try {
      const profileId = currentUser?.uid || currentUser?.id;
      if (profileId) {
        let finalImageUrl = currentUser.imageUrl || '';
        let imageUploadFailed = false;
        
        if (selectedFile) {
          try {
            finalImageUrl = await uploadToCloudinary(selectedFile, 'image');
          } catch (uploadError) {
            console.error('Cloudinary upload error:', uploadError);
            imageUploadFailed = true;
            toast.error(lang === 'ar' 
              ? 'فشل رفع الصورة (تأكد من إعداد Upload Preset في Cloudinary). سيتم حفظ باقي البيانات.' 
              : 'Image upload failed (Check Cloudinary Upload Preset). Other data will be saved.');
          }
        }

        const userRef = doc(db, 'users', profileId);
        const isOfficialRole = ['president', 'supervisor', 'teacher'].includes(currentUser.role);
          
        await setDoc(userRef, {
          imageUrl: finalImageUrl,
          nameLatin: formData.nameLatin,
          nameAr: formData.nameAr,
          name: formData.nameLatin || currentUser.name, // Keep backwards compatible
          email: formData.email,
          bio: formData.bio,
          socialLinks: {
            github: formData.github,
            linkedin: formData.linkedin,
            facebook: formData.facebook,
            instagram: formData.instagram
          },
          academicPaths,
          skills: skills,
          interests: interests,
          isTeamMember: isOfficialRole || currentUser.isTeamMember || false,
          updatedAt: new Date().toISOString()
        }, { merge: true });
        
        setSaveStatus('success');
        if (!imageUploadFailed) {
          toast.success(lang === 'ar' ? 'تم الحفظ بنجاح' : 'Profile saved successfully');
        }
      } else {
        await new Promise(resolve => setTimeout(resolve, 1000));
        setSaveStatus('success');
      }
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (error) {
      console.error('Error saving profile:', error);
      toast.error(error.message || 'Error saving profile');
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  const CVPreview = () => (
    <div className="bg-[#FFFFFF] dark:bg-[#0B1B30]/50 text-[#17233B] dark:text-[#E2E8F0] p-8 rounded-2xl shadow-lg border border-[#E2E8F0] dark:border-[#23405F] mt-6 relative overflow-hidden">
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#B4552D]/10 rounded-full blur-2xl"></div>
      
      <div className="flex flex-col md:flex-row gap-6 items-start border-b border-[#E2E8F0] dark:border-[#23405F] pb-6 relative z-10">
        <div className="w-24 h-24 rounded-2xl bg-[#E2E8F0] dark:bg-[#12263F] text-[#5B6B82] flex items-center justify-center text-4xl font-bold shadow-xl overflow-hidden border-2 border-transparent shrink-0">
          {profileImage ? (
            <img src={profileImage} alt="Profile" className="w-full h-full object-cover" width={800} height={600} loading="lazy" decoding="async" />
          ) : (
            (formData.nameLatin || currentUser.name).charAt(0)
          )}
        </div>
        <div className="flex-1 w-full">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-3xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC]">{formData.nameLatin || currentUser.name}</h2>
              {formData.nameAr && <h3 className="text-xl font-bold text-[#0F2A4A]/80 dark:text-[#FFF8EC]/80 font-cairo mt-1">{formData.nameAr}</h3>}
              <p className="text-[#1D6FE0] dark:text-[#9C7A1E] font-semibold text-lg uppercase tracking-wider mt-1">
                {currentUser.role === 'president' ? (lang === 'ar' ? 'رئيس' : 'President') :
                 currentUser.role === 'teacher' ? (lang === 'ar' ? 'أستاذ' : 'Teacher') :
                 currentUser.role === 'supervisor' ? (lang === 'ar' ? 'مشرف' : 'Supervisor') :
                 (lang === 'ar' ? 'طالب' : 'Student')} @ GITM
              </p>
            </div>
            {currentUser.membershipId ? (
              <div className="bg-[#EEF4FB] dark:bg-[#12263F] px-3 py-1 rounded-lg border border-[#E2E8F0] dark:border-[#23405F] shrink-0">
                <p className="text-[10px] text-[#5B6B82] dark:text-[#7C8DA6] font-bold uppercase">{lang === 'ar' ? 'رقم العضوية' : 'Membership ID'}</p>
                <p className="font-mono text-sm font-bold text-[#0F2A4A] dark:text-[#FFF8EC]">{currentUser.membershipId}</p>
              </div>
            ) : (
              <span className="px-3 py-1 bg-[#FFFFFF] text-[#0F2A4A] text-xs font-bold rounded-lg border border-[#EAD9A8] shrink-0 whitespace-nowrap">
                {lang === 'ar' ? 'طالب - بدون عضوية' : 'Student - No ID'}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-4 mt-3 text-[#5B6B82] dark:text-[#7C8DA6] text-sm">
            <span className="flex items-center gap-1"><Mail size={16}/> {formData.email || currentUser.email}</span>
            <span className="flex items-center gap-1"><Globe size={16}/> Morocco</span>
          </div>

          {(formData.github || formData.linkedin || formData.facebook || formData.instagram) && (
            <div className="flex flex-wrap gap-3 mt-4">
              {formData.github && (
                <a href={formData.github} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 bg-[#FFFFFF] dark:bg-[#0B1B30] hover:bg-[#FFFFFF] dark:bg-[#12263F] text-[#FFF8EC] text-sm font-bold rounded-xl transition-all shadow-md hover:shadow-[#0B1B30]/20">
                  <Github size={16}/> GitHub
                </a>
              )}
              {formData.linkedin && (
                <a href={formData.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 bg-[#0A66C2] hover:bg-[#004182] text-[#FFF8EC] text-sm font-bold rounded-xl transition-all shadow-md hover:shadow-[#0A66C2]/20">
                  <Linkedin size={16}/> LinkedIn
                </a>
              )}
              {formData.facebook && (
                <a href={formData.facebook} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 bg-[#1877F2] hover:bg-[#0F2A4A] text-[#FFF8EC] text-sm font-bold rounded-xl transition-all shadow-md hover:shadow-[#1877F2]/20">
                  <Facebook size={16}/> Facebook
                </a>
              )}
              {formData.instagram && (
                <a href={formData.instagram} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F56040] hover:opacity-90 text-[#FFF8EC] text-sm font-bold rounded-xl transition-all shadow-md">
                  <Instagram size={16}/> Instagram
                </a>
              )}
            </div>
          )}

          {formData.bio && (
            <p className="mt-4 text-sm text-[#5B6B82] dark:text-[#A9BCD4] leading-relaxed border-t border-[#E2E8F0] dark:border-[#23405F] pt-3">
              {formData.bio}
            </p>
          )}
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6 relative z-10">
        <div>
          <h3 className="text-xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-4 flex items-center gap-2"><Award size={20} className="text-[#1D6FE0]"/> {lang === 'ar' ? 'الشارات والأوسمة' : 'Badges'}</h3>
          <div className="flex flex-wrap gap-2 mb-6">
            {(currentUser.badges || []).length > 0 ? currentUser.badges.map(b => (
              <span key={b} className="px-3 py-1 bg-[#FFFFFF] dark:bg-[#12263F]/20 text-[#7E3A1E] dark:text-[#9C7A1E] font-bold rounded-lg text-sm uppercase tracking-wide border border-[#EEF4FB] dark:border-[#5A2E18]">
                {b}
              </span>
            )) : (
              <p className="text-sm text-[#5B6B82] dark:text-[#7C8DA6]">{lang === 'ar' ? 'لا توجد شارات حالياً.' : 'No badges earned yet.'}</p>
            )}
          </div>

          <h3 className="text-xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-4 flex items-center gap-2"><Briefcase size={20} className="text-[#1D6FE0]"/> {lang === 'ar' ? 'المهارات التقنية' : 'Technical Skills'}</h3>
          <div className="flex flex-wrap gap-2 mb-6">
            {skills.length > 0 ? skills.map((s,i) => (
              <span key={i} className="px-3 py-1 bg-[#FFFFFF] dark:bg-[#12263F]/20 text-[#7E3A1E] dark:text-[#9C7A1E] font-bold rounded-lg text-sm border border-[#EEF4FB] dark:border-[#23405F]">
                {s}
              </span>
            )) : <p className="text-sm text-[#5B6B82] dark:text-[#7C8DA6]">{lang === 'ar' ? 'لم تتم الإضافة' : 'None added'}</p>}
          </div>

          <h3 className="text-xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-4 flex items-center gap-2"><Globe size={20} className="text-[#1D6FE0]"/> {lang === 'ar' ? 'الاهتمامات' : 'Interests'}</h3>
          <div className="flex flex-wrap gap-2">
            {interests.length > 0 ? interests.map((s,i) => (
              <span key={i} className="px-3 py-1 bg-[#FFFFFF] dark:bg-[#0F2A4A]/20 text-[#8A3E20] dark:text-[#9C7A1E] font-bold rounded-lg text-sm border border-[#EEF4FB] dark:border-[#0F2A4A]">
                {s}
              </span>
            )) : <p className="text-sm text-[#5B6B82] dark:text-[#7C8DA6]">{lang === 'ar' ? 'لم تتم الإضافة' : 'None added'}</p>}
          </div>
        </div>
        <div>
          <h3 className="text-xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-4 flex items-center gap-2"><GraduationCap size={20} className="text-[#1D6FE0]"/> {lang === 'ar' ? 'المسار الأكاديمي' : 'Academic Path'}</h3>
          <div className="space-y-3">
            {academicPaths.length > 0 ? academicPaths.map((path, i) => (
              <div key={i} className="bg-[#FFFFFF] dark:bg-[#12263F]/50 p-4 rounded-xl border border-[#E2E8F0] dark:border-[#23405F] relative overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#B4552D] rounded-l-xl"></div>
                <p className="font-bold text-[#0F2A4A] dark:text-[#FFF8EC]">{path.degree}</p>
                <p className="text-sm font-semibold text-[#5B6B82] mt-1">
                  {formatPathDate(path.startYear, path.startMonth)} - {formatPathDate(path.endYear, path.endMonth) || (lang === 'ar' ? 'الآن' : 'Present')}
                </p>
              </div>
            )) : (
              <p className="text-sm text-[#5B6B82] dark:text-[#7C8DA6]">{lang === 'ar' ? 'لم تتم إضافة مسارات' : 'No academic paths added'}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex gap-4 border-b border-[#E2E8F0] dark:border-[#23405F] pb-2 overflow-x-auto hide-scrollbar">
        <button 
          onClick={() => setActiveSubTab('profile')}
          className={`flex items-center gap-2 px-4 py-2 font-bold transition-all border-b-2 whitespace-nowrap ${activeSubTab === 'profile' ? 'border-[#1D6FE0] text-[#1D6FE0] dark:text-[#9C7A1E]' : 'border-transparent text-[#5B6B82] hover:text-[#17233B] dark:hover:text-[#5B6B82] dark:text-[#A9BCD4]'}`}
        >
          <User size={18}/> {lang === 'ar' ? 'الملف الشخصي و السيرة الذاتية' : 'Profile & CV'}
        </button>
        <button 
          onClick={() => setActiveSubTab('settings')}
          className={`flex items-center gap-2 px-4 py-2 font-bold transition-all border-b-2 whitespace-nowrap ${activeSubTab === 'settings' ? 'border-[#1D6FE0] text-[#1D6FE0] dark:text-[#9C7A1E]' : 'border-transparent text-[#5B6B82] hover:text-[#17233B] dark:hover:text-[#5B6B82] dark:text-[#A9BCD4]'}`}
        >
          <Settings size={18}/> {lang === 'ar' ? 'الإعدادات' : 'Settings'}
        </button>
        <button 
          onClick={() => setActiveSubTab('membership')}
          className={`flex items-center gap-2 px-4 py-2 font-bold transition-all border-b-2 whitespace-nowrap ${activeSubTab === 'membership' ? 'border-[#1D6FE0] text-[#1D6FE0] dark:text-[#9C7A1E]' : 'border-transparent text-[#5B6B82] hover:text-[#17233B] dark:hover:text-[#5B6B82] dark:text-[#A9BCD4]'}`}
        >
          <QrCode size={18}/> {lang === 'ar' ? 'البطاقة الرقمية' : 'Digital ID Card'}
        </button>
      </div>

      {activeSubTab === 'profile' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-3xl p-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <div>
              <h3 className="text-xl font-bold flex items-center gap-2 text-[#0F2A4A] dark:text-[#FFF8EC] mb-2">
                <User className="text-[#1D6FE0]" size={24}/> {lang === 'ar' ? 'معاينة السيرة الذاتية (CV)' : 'CV Preview'}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button onClick={handleCopyProfileLink} className="bg-[#B4552D] hover:bg-[#8F3E1E] text-[#FFF8EC] px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors shadow-md">
                <Share2 size={16}/> {lang === 'ar' ? 'مشاركة الملف الشخصي' : 'Share Profile'}
              </button>
              <button onClick={handleCopyCVLink} className="bg-[#FFFFFF] dark:bg-[#12263F] text-[#0F2A4A] dark:text-[#FFF8EC] border border-[#E2E8F0] dark:border-[#23405F] px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-[#EEF4FB] dark:hover:bg-[#23405F] transition-colors shadow-sm">
                <Copy size={16}/> {lang === 'ar' ? 'نسخ رابط CV' : 'Copy CV Link'}
              </button>
            </div>
          </div>
          <CVPreview />
        </motion.div>
      )}

      {activeSubTab === 'membership' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-center p-4">
          {currentUser.membershipId ? (
            <div className="w-full max-w-sm bg-gradient-to-br from-[#0F2A4A] to-[#0B1B30] rounded-3xl overflow-hidden shadow-2xl border border-[#23405F] relative text-[#FFF8EC]">
              {/* Card Header */}
              <div className="bg-[#B4552D]/20 px-6 py-4 flex justify-between items-center border-b border-[#FFFFFF]/10">
                <h3 className="font-sans font-bold tracking-tight font-black text-xl text-[#9C7A1E] tracking-wider">GITM</h3>
                <span className="text-xs uppercase tracking-widest font-bold text-[#A9BCD4]">Member ID</span>
              </div>
              
              {/* Card Body */}
              <div className="p-6">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-2xl font-bold mb-1">{formData.nameLatin || currentUser.name}</h2>
                    <p className="text-[#9C7A1E] text-sm font-semibold uppercase tracking-wider">{currentUser.role}</p>
                  </div>
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#0F2A4A] border-2 border-[#5B6B82] flex-shrink-0">
                    {profileImage ? (
                      <img src={profileImage} alt="Profile" className="w-full h-full object-cover" width={800} height={600} loading="lazy" decoding="async" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-[#7C8DA6]">
                        {(formData.nameLatin || currentUser.name).charAt(0)}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-6 mt-8 border-t border-[#FFFFFF]/10 pt-6">
                  <div className="bg-[#FFFFFF] p-2 rounded-xl">
                    <QRCodeSVG value={`https://gitm.ma/profile/${currentUser.uid || currentUser.id || currentUser.membershipId}`} size={70} fgColor="#0F2A4A" />
                  </div>
                  <div>
                    <p className="text-[10px] text-[#7C8DA6] uppercase tracking-widest mb-1">ID Number</p>
                    <p className="font-mono text-lg font-bold tracking-widest">{currentUser.membershipId}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-card rounded-3xl p-4 md:p-8 text-center max-w-lg w-full">
              <Award className="w-16 h-16 text-[#7C8DA6] mx-auto mb-4" />
              <h3 className="text-xl font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-2">
                {lang === 'ar' ? 'لا توجد عضوية نشطة' : 'No Active Membership'}
              </h3>
              <p className="text-[#5B6B82] dark:text-[#7C8DA6] mb-6">
                {lang === 'ar' 
                  ? 'لم يتم إصدار بطاقة عضوية رقمية لحسابك بعد. يرجى إكمال ملفك الشخصي والتواصل مع الإدارة.' 
                  : 'A digital membership card has not been issued for your account yet. Please complete your profile and contact administration.'}
              </p>
            </div>
          )}
        </motion.div>
      )}

      {activeSubTab === 'settings' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="glass-card rounded-3xl p-6">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-[#0F2A4A] dark:text-[#FFF8EC]">
              <Edit3 className="text-[#1D6FE0]" size={24}/> {lang === 'ar' ? 'تعديل البيانات الأساسية' : 'Edit Personal Info'}
            </h3>
            
            <div className="space-y-8">
              {/* Functional Image Upload */}
              <div className="flex items-center gap-4 border-b border-[#E2E8F0] dark:border-[#23405F] pb-6">
                <div 
                  onClick={() => fileInputRef.current.click()}
                  className="w-24 h-24 rounded-2xl bg-[#E2E8F0] dark:bg-[#12263F] flex items-center justify-center relative group overflow-hidden cursor-pointer border-2 border-dashed border-[#7C8DA6] hover:border-[#1D6FE0] transition-colors shadow-lg"
                >
                  {profileImage ? (
                    <img src={profileImage} alt="Profile" className="w-full h-full object-cover" width={800} height={600} loading="lazy" decoding="async" />
                  ) : (
                    <span className="text-3xl font-bold text-[#5B6B82] dark:text-[#7C8DA6]">{(formData.nameLatin || currentUser.name).charAt(0)}</span>
                  )}
                  <div className="absolute inset-0 bg-[#0B1B30]/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="text-[#FFF8EC]" size={24} />
                  </div>
                </div>
                <div>
                  <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
                  <button onClick={() => fileInputRef.current.click()} className="px-6 py-2.5 bg-[#EEF4FB] hover:bg-[#E2E8F0] dark:bg-[#12263F] dark:hover:bg-[#23405F] rounded-xl text-sm font-bold transition-colors text-[#17233B] dark:text-[#FFF8EC]">
                    {lang === 'ar' ? 'تغيير الصورة الشخصية' : 'Change Profile Photo'}
                  </button>
                </div>
              </div>

              {/* Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-bold text-[#5B6B82] mb-2 block">{lang === 'ar' ? 'الاسم الكامل (لاتيني)' : 'Full Name (Latin)'}</label>
                  <input type="text" value={formData.nameLatin} onChange={e => setFormData({...formData, nameLatin: e.target.value})} className="w-full p-3 rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF]/50 dark:bg-[#0B1B30]/50 outline-none focus:ring-2 focus:ring-[#1D6FE0]" />
                </div>
                <div>
                  <label className="text-sm font-bold text-[#5B6B82] mb-2 block">{lang === 'ar' ? 'الاسم الكامل (عربي)' : 'Full Name (Arabic)'}</label>
                  <input type="text" value={formData.nameAr} onChange={e => setFormData({...formData, nameAr: e.target.value})} className="w-full p-3 rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF]/50 dark:bg-[#0B1B30]/50 outline-none focus:ring-2 focus:ring-[#1D6FE0] font-cairo" dir="rtl" />
                </div>
                <div>
                  <label className="text-sm font-bold text-[#5B6B82] mb-2 block">{lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}</label>
                  <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full p-3 rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF]/50 dark:bg-[#0B1B30]/50 outline-none focus:ring-2 focus:ring-[#1D6FE0]" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-bold text-[#5B6B82] mb-2 block">{lang === 'ar' ? 'نبذة تعريفية (Bio)' : 'Bio'}</label>
                  <textarea rows="3" value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} className="w-full p-3 rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF]/50 dark:bg-[#0B1B30]/50 outline-none focus:ring-2 focus:ring-[#1D6FE0]"></textarea>
                </div>
              </div>

              {/* Academic Path */}
              <div className="border-t border-[#E2E8F0] dark:border-[#23405F] pt-8">
                <h4 className="font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-4 flex items-center gap-2"><GraduationCap size={18} className="text-[#1D6FE0]"/> {lang === 'ar' ? 'مهارات المسار الأكاديمي' : 'Academic Path'}</h4>
                
                <div className="space-y-4 mb-6">
                  <AnimatePresence>
                    {academicPaths.map((path, idx) => (
                      <motion.div key={idx} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,height:0}} className="flex items-center justify-between bg-[#FFFFFF] dark:bg-[#12263F] p-4 rounded-xl border border-[#E2E8F0] dark:border-[#23405F]">
                        <div>
                          <p className="font-bold text-[#0F2A4A] dark:text-[#FFF8EC]">{path.degree}</p>
                          <p className="text-sm text-[#5B6B82]">
                            {formatPathDate(path.startYear, path.startMonth)} - {formatPathDate(path.endYear, path.endMonth) || (lang === 'ar' ? 'الآن' : 'Present')}
                          </p>
                        </div>
                        <button onClick={() => handleRemovePath(idx)} className="p-2 text-[#1D6FE0] hover:bg-[#FFFFFF] dark:hover:bg-[#0F2A4A]/20 rounded-lg transition-colors">
                          <Trash2 size={18} />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                <div className="bg-[#FFFFFF] dark:bg-[#0B1B30]/30 p-5 rounded-xl border border-[#E2E8F0] dark:border-[#23405F] space-y-4">
                  <div>
                    <label className="text-xs font-bold text-[#5B6B82] mb-1 block">{lang === 'ar' ? 'التخصص أو الشهادة' : 'Degree or Major'}</label>
                    <input type="text" value={newPath.degree} onChange={e => setNewPath({...newPath, degree: e.target.value})} className="w-full p-2.5 rounded-lg border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#0B1B30] outline-none focus:ring-2 focus:ring-[#1D6FE0]" />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="text-xs font-bold text-[#5B6B82] mb-1 block">{lang === 'ar' ? 'شهر البداية' : 'Start Month'}</label>
                        <select value={newPath.startMonth} onChange={e => setNewPath({...newPath, startMonth: e.target.value})} className="w-full p-2.5 rounded-lg border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#0B1B30] outline-none">
                          <option value="">{lang === 'ar' ? 'الشهر' : 'Month'}</option>
                          {MONTHS.map(m => <option key={m.value} value={m.value}>{lang === 'ar' ? m.ar : m.en}</option>)}
                        </select>
                      </div>
                      <div className="flex-1">
                        <label className="text-xs font-bold text-[#5B6B82] mb-1 block">{lang === 'ar' ? 'سنة البداية' : 'Start Year'}</label>
                        <select value={newPath.startYear} onChange={e => setNewPath({...newPath, startYear: e.target.value})} className="w-full p-2.5 rounded-lg border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#0B1B30] outline-none">
                          <option value="">{lang === 'ar' ? 'السنة' : 'Year'}</option>
                          {years.map(y => <option key={`s-${y}`} value={y}>{y}</option>)}
                        </select>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="text-xs font-bold text-[#5B6B82] mb-1 block">{lang === 'ar' ? 'شهر النهاية' : 'End Month'}</label>
                        <select value={newPath.endMonth} onChange={e => setNewPath({...newPath, endMonth: e.target.value})} className="w-full p-2.5 rounded-lg border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#0B1B30] outline-none">
                          <option value="">{lang === 'ar' ? 'الآن' : 'Present'}</option>
                          {MONTHS.map(m => <option key={m.value} value={m.value}>{lang === 'ar' ? m.ar : m.en}</option>)}
                        </select>
                      </div>
                      <div className="flex-1">
                        <label className="text-xs font-bold text-[#5B6B82] mb-1 block">{lang === 'ar' ? 'سنة النهاية' : 'End Year'}</label>
                        <select value={newPath.endYear} onChange={e => setNewPath({...newPath, endYear: e.target.value})} className="w-full p-2.5 rounded-lg border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#0B1B30] outline-none">
                          <option value="">{lang === 'ar' ? 'الآن' : 'Present'}</option>
                          {years.map(y => <option key={`e-${y}`} value={y}>{y}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button onClick={handleAddPath} className="w-full px-6 py-3 bg-[#B4552D] hover:bg-[#8A3E20] text-[#FFF8EC] font-bold rounded-lg transition-colors flex items-center justify-center gap-2">
                      <Plus size={18} /> {lang === 'ar' ? 'إضافة مسار أكاديمي' : 'Add Academic Path'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Advanced Portfolio Data (Skills & Interests) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-[#E2E8F0] dark:border-[#23405F] pt-8">
                <div>
                  <h4 className="font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-2 flex items-center gap-2"><Briefcase size={18} className="text-[#1D6FE0]"/> {lang === 'ar' ? 'المهارات التقنية' : 'Technical Skills'}</h4>
                  <p className="text-xs text-[#5B6B82] mb-4">{lang === 'ar' ? 'ابحث عن المهارة أو قم بكتابتها وإضافتها' : 'Search for a skill or type to add a new one'}</p>
                  <SearchableMultiSelect 
                    options={PREDEFINED_SKILLS} 
                    selected={skills} 
                    onChange={setSkills} 
                    placeholder={lang === 'ar' ? 'ابحث عن مهارة...' : 'Search skills...'} 
                    lang={lang}
                  />
                </div>
                <div>
                  <h4 className="font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-2 flex items-center gap-2"><Globe size={18} className="text-[#1D6FE0]"/> {lang === 'ar' ? 'الاهتمامات ومجالات البحث' : 'Interests & Research Fields'}</h4>
                  <p className="text-xs text-[#5B6B82] mb-4">{lang === 'ar' ? 'ابحث عن الاهتمامات أو قم بكتابتها وإضافتها' : 'Search for interests or type to add'}</p>
                  <SearchableMultiSelect 
                    options={PREDEFINED_INTERESTS} 
                    selected={interests} 
                    onChange={setInterests} 
                    placeholder={lang === 'ar' ? 'ابحث عن مجال بحث أو اهتمام...' : 'Search interests...'} 
                    lang={lang}
                  />
                </div>
              </div>

              {/* Social Links */}
              <div className="border-t border-[#E2E8F0] dark:border-[#23405F] pt-8">
                <h4 className="font-bold text-[#0F2A4A] dark:text-[#FFF8EC] mb-4 flex items-center gap-2"><Globe size={18} className="text-[#1D6FE0]"/> {lang === 'ar' ? 'الروابط وحسابات التواصل' : 'Social & Portfolio Links'}</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <Github className="text-[#23405F] dark:text-[#A9BCD4]" size={20} />
                    <input type="url" placeholder="GitHub URL" value={formData.github} onChange={e => setFormData({...formData, github: e.target.value})} className="flex-1 p-3 rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF]/50 dark:bg-[#0B1B30]/50 outline-none focus:ring-2 focus:ring-[#1D6FE0]" dir="ltr"/>
                  </div>
                  <div className="flex items-center gap-3">
                    <Linkedin className="text-[#1D6FE0]" size={20} />
                    <input type="url" placeholder="LinkedIn URL" value={formData.linkedin} onChange={e => setFormData({...formData, linkedin: e.target.value})} className="flex-1 p-3 rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF]/50 dark:bg-[#0B1B30]/50 outline-none focus:ring-2 focus:ring-[#1D6FE0]" dir="ltr" />
                  </div>
                  <div className="flex items-center gap-3">
                    <Facebook className="text-[#1D6FE0]" size={20} />
                    <input type="url" placeholder="Facebook URL" value={formData.facebook} onChange={e => setFormData({...formData, facebook: e.target.value})} className="flex-1 p-3 rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF]/50 dark:bg-[#0B1B30]/50 outline-none focus:ring-2 focus:ring-[#1D6FE0]" dir="ltr" />
                  </div>
                  <div className="flex items-center gap-3">
                    <Instagram className="text-[#1D6FE0]" size={20} />
                    <input type="url" placeholder="Instagram URL" value={formData.instagram} onChange={e => setFormData({...formData, instagram: e.target.value})} className="flex-1 p-3 rounded-xl border border-[#E2E8F0] dark:border-[#23405F] bg-[#FFFFFF]/50 dark:bg-[#0B1B30]/50 outline-none focus:ring-2 focus:ring-[#1D6FE0]" dir="ltr" />
                  </div>
                </div>
              </div>

              <div className="pt-8 flex justify-end items-center gap-4">
                <AnimatePresence>
                  {saveStatus === 'success' && (
                    <motion.span initial={{opacity:0, x:10}} animate={{opacity:1, x:0}} exit={{opacity:0, x:10}} className="text-[#0F2A4A] font-bold flex items-center gap-2">
                      <CheckCircle size={20}/> {lang === 'ar' ? 'تم الحفظ بنجاح!' : 'Saved successfully!'}
                    </motion.span>
                  )}
                  {saveStatus === 'error' && (
                    <motion.span initial={{opacity:0, x:10}} animate={{opacity:1, x:0}} exit={{opacity:0, x:10}} className="text-[#1D6FE0] font-bold flex items-center gap-2">
                      <AlertCircle size={20}/> {lang === 'ar' ? 'حدث خطأ!' : 'Error saving!'}
                    </motion.span>
                  )}
                </AnimatePresence>
                
                <button 
                  onClick={handleSaveProfile}
                  disabled={saveStatus === 'loading'}
                  className={`bg-gradient-to-r from-[#0F2A4A] to-[#1D6FE0] text-[#FFF8EC] px-8 py-3 rounded-xl font-bold shadow-lg transition-all ${saveStatus === 'loading' ? 'opacity-70 cursor-not-allowed' : 'hover:shadow-[#1D6FE0]/30 hover:scale-105'}`}
                >
                  {saveStatus === 'loading' 
                    ? (lang === 'ar' ? 'جاري الحفظ...' : 'Saving...') 
                    : (lang === 'ar' ? 'حفظ ونشر التغييرات' : 'Save & Publish Profile')}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
