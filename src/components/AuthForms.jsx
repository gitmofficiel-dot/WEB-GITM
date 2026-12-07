import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { Mail, Lock, User, LogIn, UserPlus, ArrowRight, Github, Link as LinkIcon, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { auth, googleProvider, githubProvider } from '../config/firebaseAuth';
import { onAuthStateChanged, signInWithPopup, signInWithRedirect } from 'firebase/auth';
import { clearRedirectReturnMarker, getRedirectResultOnce, hasPendingRedirectReturn, markRedirectReturn } from '../config/firebase';
import { useAuth } from '../context/AuthContext';

const txt = (lang, en, ar, fr, zh) => lang === 'ar' ? ar : lang === 'fr' ? fr : lang === 'zh' ? zh : en;

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.65z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.88-3c-1.07.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.11-6.7-4.95H1.29v3.1A12 12 0 0 0 12 24z" />
    <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.29a12 12 0 0 0 0 10.8l4.01-3.1z" />
    <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.6l4.01 3.1c.94-2.84 3.58-4.95 6.7-4.95z" />
  </svg>
);

export default function AuthForms({ initialMode = 'login' }) {
  const { lang } = useLanguage();
  const { login, signup, currentUser } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState(initialMode); // 'login' or 'register'
  // Keep the URL (/login vs /register) as the source of truth when the route changes,
  // and keep mode + URL in sync when the user switches from the card itself.
  React.useEffect(() => { setMode(initialMode); }, [initialMode]);
  const switchMode = (next) => { setMode(next); navigate(next === 'register' ? '/register' : '/login'); };

  React.useEffect(() => {
    if (currentUser) {
      const secureHash = Math.random().toString(36).substring(2, 10);
      navigate(`/dashboard/${secureHash}`);
    }
  }, [currentUser, navigate]);

  // Complete a redirect sign-in (mobile flow). A redirect that comes
  // back with no signed-in user and no error used to fail silently and
  // leave the user on /login forever; report it instead of looping.
  React.useEffect(() => {
    // Consume the shared redirect result started at app start (main.jsx).
    // If it is empty but a redirect return is pending, the sign-in may
    // still be restoring: wait on onAuthStateChanged for up to 20 seconds,
    // retrying the listener once after ~5 seconds. Do NOT clear the marker
    // and do NOT show a final error until that 20s wait ends.
    let cancelled = false;
    let unsub = null;
    let retryTimer = null;
    let longTimer = null;
    getRedirectResultOnce()
      .then((result) => {
        if (cancelled) return;
        if (result && result.user) {
          clearRedirectReturnMarker();
          return;
        }
        if (!hasPendingRedirectReturn()) return;
        const waitForAuth = () => {
          unsub = onAuthStateChanged(auth, (u) => {
            if (u) {
              clearRedirectReturnMarker();
              if (unsub) unsub();
            }
          });
        };
        waitForAuth();
        retryTimer = setTimeout(() => {
          if (cancelled) return;
          if (auth.currentUser) {
            clearRedirectReturnMarker();
            return;
          }
          if (unsub) unsub();
          waitForAuth();
        }, 5000);
        longTimer = setTimeout(() => {
          if (unsub) unsub();
          if (!cancelled && !auth.currentUser && hasPendingRedirectReturn()) {
            clearRedirectReturnMarker();
            setError(txt(lang, 'Google sign-in did not complete after returning from Google: no sign-in confirmation arrived within 20 seconds. Please tap the Google button again to retry.', 'تعذّر إكمال تسجيل الدخول عبر Google بعد العودة من Google: لم يصل تأكيد الدخول خلال 20 ثانية. يُرجى الضغط على زر Google مرة أخرى لإعادة المحاولة.', 'Échec de la connexion Google après le retour de Google : aucune confirmation reçue en 20 secondes. Veuillez appuyer de nouveau sur le bouton Google pour réessayer.'));
          }
        }, 20000);
      })
      .catch((err) => {
        console.error('Google redirect sign-in failed:', err);
        // Do not clear the redirect marker here: auth state may still be
        // restoring and onAuthStateChanged can still complete the sign-in.
        setError(formatAuthError(err));
      });
    return () => {
      cancelled = true;
      if (unsub) unsub();
      if (retryTimer) clearTimeout(retryTimer);
      if (longTimer) clearTimeout(longTimer);
    };
  }, []);


  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const formatAuthError = (err) => {
    const code = err.code || err.message;
    if (code.includes('auth/unauthorized-domain')) {
      return txt(
        lang,
        'This domain is not authorized for OAuth operations for your Firebase project. Edit the list of authorized domains from the Firebase console.',
        'هذا النطاق (Domain) غير مصرح له بتسجيل الدخول في مشروع Firebase الخاص بك. يرجى الذهاب إلى لوحة تحكم Firebase > Authentication > Settings > Authorized domains وإضافة النطاق الحالي.',
        "Ce domaine n'est pas autorisé pour les opérations OAuth. Modifiez la liste dans la console Firebase.",
        '此域未获授权进行 OAuth 操作。请从 Firebase 控制台编辑授权域列表。'
      );
    }
    if (code.includes('auth/invalid-credential')) {
      return txt(lang, 'Invalid email or password.', 'البريد الإلكتروني أو كلمة المرور غير صحيحة.', 'Email ou mot de passe invalide.', '无效的电子邮件或密码。');
    }
    if (code.includes('auth/email-already-in-use')) {
      return txt(lang, 'Email already in use.', 'هذا البريد الإلكتروني مستخدم بالفعل.', 'Cet e-mail est déjà utilisé.', '电子邮件已被使用。');
    }
    return err.message;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(email, password);
        import('../utils/toast').then(({ toast }) => {
          toast.success(lang === 'ar' ? 'تم تسجيل الدخول بنجاح!' : 'Successfully logged in!');
        });
      } else {
        await signup(email, password, name);
        import('../utils/toast').then(({ toast }) => {
          toast.success(lang === 'ar' ? 'تم إنشاء الحساب بنجاح!' : 'Account successfully created!');
        });
      }
    } catch (err) {
      if (err && (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request')) {
    setError(txt(lang, 'Google sign-in was closed before finishing. If you already completed verification with Google, your sign-in may still complete in a moment.', 'أُغلقت نافذة تسجيل الدخول عبر Google قبل إتمامه. إذا أكملت التحقق مع Google، فقد يكتمل تسجيل دخولك بعد لحظات.', "La fenêtre de connexion Google a été fermée avant la fin. Si vous avez déjà terminé la vérification avec Google, votre connexion peut encore aboutir dans un instant."));
    return;
  }
  const errorMsg = formatAuthError(err);
      setError(errorMsg);
      import('../utils/toast').then(({ toast }) => {
        toast.error(errorMsg);
      });
    } finally {
      setLoading(false);
    }
  };

  // Pop-up sign-in does not complete reliably on mobile browsers: the
  // pop-up opens in a separate tab and the result often never reaches
  // the app, so the user picks an account and nothing happens.
  // On touch/mobile devices use the full-page redirect flow instead,
  // and fall back to it whenever the pop-up itself fails.
// Mobile detection: userAgentData.mobile + touch + UA. pointer:coarse alone
  // fails in Chrome for Android Desktop-site mode, which then took the popup
  // path; on Android Chrome a popup opens as a separate tab and never returns.
  const isMobileAuth = () => {
    if (typeof window === 'undefined') return false;
    const nav = typeof navigator !== 'undefined' ? navigator : {};
    const ua = nav.userAgent || '';
    const uaDataMobile = nav.userAgentData?.mobile === true;
    const coarsePointer = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    const touchPoints = (nav.maxTouchPoints || 0) > 0;
    const touchEvent = 'ontouchstart' in window;
    const mobileUA = /Android|iPhone|iPad|iPod|Mobile|IEMobile|BlackBerry|webOS|Opera Mini/i.test(ua);
    return Boolean(uaDataMobile || coarsePointer || touchPoints || touchEvent || mobileUA);
  };

  // Redirect sign-in only works when the auth session can survive the
  // full-page trip to the provider: force local persistence first and
  // remember that a redirect is in flight, so a return with no user
  // can be reported instead of silently looping back to /login.
// Phones use redirect ONLY: the old storage probe threw before any redirect
  // when storage was briefly unavailable, and a popup must never be the fallback.
  const signInWithRedirectSafe = async (provider) => {
    // NOTE: do NOT call setPersistence(auth, browserLocalPersistence) here: firebase.js already uses the SDK default and calling it again before signInWithRedirect may reset persistence and wipe the pending redirect state.
    markRedirectReturn();
    await signInWithRedirect(auth, provider);
  };

  const handleProviderSignIn = async (provider) => {
    setError('');
    try {
      if (isMobileAuth()) {
        await signInWithRedirectSafe(provider);
        return;
      }
      if (isMobileAuth()) { await signInWithRedirectSafe(provider); return; }
    await signInWithPopup(auth, provider);
      import('../utils/toast').then(({ toast }) => {
        toast.success(lang === 'ar' ? 'تم تسجيل الدخول بنجاح!' : 'Successfully logged in!');
      });
    } catch (err) {
      // Redirect fallback ONLY for errors that happen before any interaction
    // with Google. popup-closed-by-user / cancelled-popup-request happen
    // AFTER the user already interacted with Google (e.g. phone
    // verification), so starting a redirect here would invalidate that
    // first flow: show a neutral message and rely on onAuthStateChanged.
    if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) {
        try {
          await signInWithRedirectSafe(provider);
          return;
        } catch (redirectErr) {
          err = redirectErr;
        }
      }
      const errorMsg = formatAuthError(err);
      setError(errorMsg);
      import('../utils/toast').then(({ toast }) => {
        toast.error(errorMsg);
      });
    }
  };

  return (
    <div
      className="min-h-[calc(100vh-64px)] flex items-center justify-center pt-24 pb-16 px-4 sm:px-6 lg:px-8"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-[#FFFFFF]/95 dark:bg-[#0B1B30]/95 backdrop-blur-md rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-2xl border border-[#E2E8F0] dark:border-[#23405F] relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#B4552D]/15 dark:bg-[#B4552D]/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#B4552D]/15 dark:bg-[#B4552D]/10 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none" />

        <div className="relative z-10">
          <div className="text-center mb-6 sm:mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#B4552D] mb-3 sm:mb-4 shadow-lg">
              {mode === 'login' ? <LogIn className="text-[#FFF8EC] w-7 h-7 sm:w-8 sm:h-8" /> : <UserPlus className="text-[#FFF8EC] w-7 h-7 sm:w-8 sm:h-8" />}
            </div>
          {/* Mode switcher: /login and /register share this card, so the active mode must be unmistakable. */}
          <div role="tablist" aria-label={txt(lang, 'Choose sign in or create account', 'اختر تسجيل الدخول أو إنشاء حساب', 'Choisir connexion ou création de compte')} className="mb-4 flex rounded-full bg-[#EEF4FB] dark:bg-[#12263F] p-1 text-sm font-semibold">
            <button type="button" role="tab" aria-selected={mode === 'login'} onClick={() => switchMode('login')} className={mode === 'login' ? 'flex-1 rounded-full bg-[#FFFFFF] dark:bg-[#0B1B30] py-2 text-[#0B1B30] dark:text-[#FFF8EC] shadow' : 'flex-1 rounded-full py-2 text-[#5B6B82] dark:text-[#7C8DA6] hover:text-[#23405F] dark:hover:text-[#E2E8F0]'}>{txt(lang, 'Sign in', 'تسجيل الدخول', 'Connexion')}</button>
            <button type="button" role="tab" aria-selected={mode === 'register'} onClick={() => switchMode('register')} className={mode === 'register' ? 'flex-1 rounded-full bg-[#FFFFFF] dark:bg-[#0B1B30] py-2 text-[#0B1B30] dark:text-[#FFF8EC] shadow' : 'flex-1 rounded-full py-2 text-[#5B6B82] dark:text-[#7C8DA6] hover:text-[#23405F] dark:hover:text-[#E2E8F0]'}>{txt(lang, 'Create account', 'إنشاء حساب', 'Créer un compte')}</button>
          </div>
            <h1 className="text-2xl sm:text-3xl font-sans font-bold tracking-tight text-[#0F2A4A] dark:text-[#FFF8EC] mb-1.5">
              {mode === 'login'
                ? txt(lang, 'Welcome Back', 'مرحباً بعودتك', 'Bon retour', '欢迎回来')
                : txt(lang, 'Create Account', 'إنشاء حساب جديد', 'Créer un compte', '创建账户')}
            </h1>
            <p className="text-sm text-[#5B6B82] dark:text-[#A9BCD4]">
              {mode === 'login'
                ? txt(lang, 'Sign in to access your dashboard', 'سجل دخولك للوصول إلى لوحة التحكم', 'Connectez-vous pour accéder à votre tableau de bord', '登录以访问您的仪表板')
                : txt(lang, 'Join GITM to explore courses and projects', 'انضم إلى GITM لاستكشاف الدورات والمشاريع', 'Rejoignez le GITM pour explorer les cours et projets', '加入 GITM 以探索课程和项目')}
            </p>
          </div>
          {mode === 'register' && (
            <div className="mb-5 rounded-xl border border-[#D9E6F5] bg-[#FFFFFF] dark:border-[#23405F] dark:bg-[#0B1B30]/40 px-4 py-3 text-sm text-[#23405F] dark:text-[#E2E8F0]">
              <p className="font-semibold text-[#0B1B30] dark:text-[#FFF8EC]">{txt(lang, 'New here? Creating an account lets you:', 'جديد هنا؟ إنشاء حساب يتيح لك:', 'Nouveau ici ? Créer un compte vous permet de :')}</p>
              <ul className="mt-1 list-disc ps-5 space-y-0.5">
                <li>{txt(lang, 'Save and follow projects', 'حفظ المشاريع ومتابعتها', 'Enregistrer et suivre des projets')}</li>
                <li>{txt(lang, 'Submit your own project', 'تقديم مشروعك الخاص', 'Soumettre votre propre projet')}</li>
                <li>{txt(lang, 'Join the GITM community', 'الانضمام إلى مجتمع GITM', 'Rejoindre la communauté GITM')}</li>
              </ul>
            </div>
          )}
          {mode === 'login' && (
            <p className="mb-5 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] dark:border-[#23405F] dark:bg-[#12263F]/60 px-4 py-3 text-sm text-[#5B6B82] dark:text-[#A9BCD4]">{txt(lang, 'Returning? Sign in with the account you created — or use Google below if that is how you joined.', 'هل عدت مجددًا؟ سجّل دخولك بالحساب الذي أنشأته — أو استخدم Google أدناه إذا كان ذلك ما استخدمته للانضمام.', 'De retour ? Connectez-vous avec le compte que vous avez créé — ou utilisez Google ci-dessous si c’est ainsi que vous vous êtes inscrit.')}</p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
            {error && (
              <div className="bg-[#B4552D]/10 border border-[#1D6FE0]/25 text-[#1D6FE0] dark:text-[#9C7A1E] text-xs sm:text-sm font-medium p-3 rounded-xl text-center">
                {error}
              </div>
            )}
            {error && isMobileAuth() && (
              <button type="button" className="google-btn" style={{ marginTop: '10px', width: '100%' }} onClick={() => { setError(''); handleGoogle(); }} disabled={loading}>
                {txt(lang, 'Try Google sign-in again', 'إعادة المحاولة عبر Google', 'Réessayer avec Google')}
              </button>
            )}

            {mode === 'register' && (
              <div>
                <label className="block text-sm font-bold text-[#0F2A4A] dark:text-[#E2E8F0] mb-1.5">
                  {txt(lang, 'Full Name', 'الاسم الكامل', 'Nom complet', '全名')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 start-0 flex items-center ps-3.5 pointer-events-none">
                    <User className="h-5 w-5 text-[#5B6B82] dark:text-[#7C8DA6]" />
                  </div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full min-h-[48px] ps-11 pe-4 py-3 text-base border border-[#A9BCD4] dark:border-[#23405F] rounded-xl bg-[#FFFFFF] dark:bg-[#12263F]/70 text-[#0B1B30] dark:text-[#FFF8EC] placeholder:text-[#5B6B82] dark:placeholder:text-[#7C8DA6] focus:ring-2 focus:ring-[#1D6FE0] focus:border-transparent transition-colors"
                    placeholder={txt(lang, 'Enter your full name', 'أدخل اسمك الكامل', 'Entrez votre nom complet', '输入您的全名')}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-[#0F2A4A] dark:text-[#E2E8F0] mb-1.5">
                {txt(lang, 'Email Address', 'البريد الإلكتروني', 'Adresse e-mail', '电子邮件地址')}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 start-0 flex items-center ps-3.5 pointer-events-none">
                  <Mail className="h-5 w-5 text-[#5B6B82] dark:text-[#7C8DA6]" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full min-h-[48px] ps-11 pe-4 py-3 text-base border border-[#A9BCD4] dark:border-[#23405F] rounded-xl bg-[#FFFFFF] dark:bg-[#12263F]/70 text-[#0B1B30] dark:text-[#FFF8EC] placeholder:text-[#5B6B82] dark:placeholder:text-[#7C8DA6] focus:ring-2 focus:ring-[#1D6FE0] focus:border-transparent transition-colors"
                  placeholder={txt(lang, 'you@example.com', 'name@example.com', 'vous@exemple.com', 'you@example.com')}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className="block text-sm font-bold text-[#0F2A4A] dark:text-[#E2E8F0]">
                  {txt(lang, 'Password', 'كلمة المرور', 'Mot de passe', '密码')}
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => navigate('/forgot-password')}
                    className="min-h-[44px] sm:min-h-0 px-1 text-[#7E3A1E] dark:text-[#9C7A1E] hover:underline text-xs font-bold inline-flex items-center"
                  >
                    {txt(lang, 'Forgot Password?', 'نسيت كلمة المرور؟', 'Mot de passe oublié ?', '忘记密码？')}
                  </button>
                )}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 start-0 flex items-center ps-3.5 pointer-events-none">
                  <Lock className="h-5 w-5 text-[#5B6B82] dark:text-[#7C8DA6]" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full min-h-[48px] ps-11 pe-4 py-3 text-base border border-[#A9BCD4] dark:border-[#23405F] rounded-xl bg-[#FFFFFF] dark:bg-[#12263F]/70 text-[#0B1B30] dark:text-[#FFF8EC] placeholder:text-[#5B6B82] dark:placeholder:text-[#7C8DA6] focus:ring-2 focus:ring-[#1D6FE0] focus:border-transparent transition-colors"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent rounded-xl shadow-md text-sm sm:text-base font-bold text-[#FFF8EC] bg-gradient-to-r from-[#8F3E1E] to-[#1D6FE0] hover:from-[#7E3A1E] hover:to-[#8A3E20] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#1D6FE0] transition-all duration-300 active:scale-[0.98] disabled:opacity-50"
            >
              <span>
                {loading
                  ? '...'
                  : mode === 'login'
                    ? txt(lang, 'Sign In', 'تسجيل الدخول', 'Se connecter', '登录')
                    : txt(lang, 'Sign Up', 'تسجيل حساب', "S'inscrire", '注册')}
              </span>
              {!loading && <ArrowRight className="w-4 h-4 rtl:rotate-180 shrink-0" />}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-[#5B6B82] dark:text-[#A9BCD4]">
            {mode === 'login' ? (
              <p className="flex flex-wrap items-center justify-center gap-1">
                <span>{txt(lang, "Don't have an account?", 'ليس لديك حساب؟', "Vous n'avez pas de compte ?", '没有账户？')}</span>
                <button
                  onClick={() => switchMode('register')}
                  type="button"
                  className="min-h-[44px] sm:min-h-0 px-1.5 font-bold text-[#7E3A1E] dark:text-[#9C7A1E] hover:underline transition-colors inline-flex items-center"
                >
                  {txt(lang, 'Sign up now', 'سجل الآن', 'Inscrivez-vous maintenant', '现在注册')}
                </button>
              </p>
            ) : (
              <p className="flex flex-wrap items-center justify-center gap-1">
                <span>{txt(lang, 'Already have an account?', 'لديك حساب بالفعل؟', 'Vous avez déjà un compte ?', '已有账户？')}</span>
                <button
                  onClick={() => switchMode('login')}
                  type="button"
                  className="min-h-[44px] sm:min-h-0 px-1.5 font-bold text-[#7E3A1E] dark:text-[#9C7A1E] hover:underline transition-colors inline-flex items-center"
                >
                  {txt(lang, 'Sign in here', 'سجل دخولك هنا', 'Connectez-vous ici', '在此登录')}
                </button>
              </p>
            )}

            <div className="mt-5 pt-5 border-t border-[#E2E8F0] dark:border-[#23405F] space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleProviderSignIn(googleProvider)}
                  className="min-h-[48px] flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[#A9BCD4] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#12263F] hover:bg-[#FFFFFF] dark:hover:bg-[#23405F] text-[#0B1B30] dark:text-[#FFF8EC] transition active:scale-[0.98]"
                >
                  <GoogleIcon />
                  <span className="text-sm font-bold">{mode === 'register' ? txt(lang, 'Sign up with Google', 'التسجيل عبر Google', 'Inscription avec Google') : txt(lang, 'Continue with Google', 'المتابعة عبر Google', 'Continuer avec Google')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleProviderSignIn(githubProvider)}
                  className="min-h-[48px] flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[#A9BCD4] dark:border-[#23405F] bg-[#FFFFFF] dark:bg-[#12263F] hover:bg-[#FFFFFF] dark:hover:bg-[#23405F] text-[#0B1B30] dark:text-[#FFF8EC] transition active:scale-[0.98]"
                >
                  <Github className="w-5 h-5 shrink-0" />
                  <span className="text-sm font-bold">{mode === 'register' ? txt(lang, 'Sign up with GitHub', 'التسجيل عبر GitHub', 'Inscription avec GitHub') : txt(lang, 'Continue with GitHub', 'المتابعة عبر GitHub', 'Continuer avec GitHub')}</span>
                </button>
              </div>


            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
