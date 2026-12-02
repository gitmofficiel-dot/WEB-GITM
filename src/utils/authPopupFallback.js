const txt = (lang, en, ar, fr, zh) =>
  lang === 'ar' ? ar : lang === 'fr' ? fr : lang === 'zh' ? zh : en;

export const POPUP_FALLBACK_CODES = [
  'auth/popup-blocked',
  'auth/web-storage-unsupported',
  'auth/operation-not-supported-in-this-environment',
];

export function shouldFallbackToRedirect(err) {
  const code = String(err?.code || err?.message || '');
  return POPUP_FALLBACK_CODES.some((c) => code.includes(c));
}

export function formatAuthError(err, lang = 'en') {
  const code = String(err?.code || err?.message || '');

  if (code.includes('auth/unauthorized-domain')) {
    return txt(
      lang,
      'This domain is not authorized for OAuth operations for your Firebase project. Edit the list of authorized domains from the Firebase console.',
      'هذا النطاق (Domain) غير مصرح له بتسجيل الدخول في مشروع Firebase الخاص بك. يرجى الذهاب إلى لوحة تحكم Firebase > Authentication > Settings > Authorized domains وإضافة النطاق الحالي.',
      "Ce domaine n'est pas autorisé pour les opérations OAuth. Modifiez la liste dans la console Firebase.",
      '此域未获授权进行 OAuth 操作。请从 Firebase 控制台编辑授权域列表。'
    );
  }
  if (code.includes('auth/web-storage-unsupported')) {
    return txt(
      lang,
      'Your browser is blocking storage or cookies needed for sign-in. Open this page in Safari or Chrome, or sign in with email and password.',
      'المتصفح يمنع التخزين أو ملفات تعريف الارتباط اللازمة لتسجيل الدخول. افتح الصفحة في Safari أو Chrome أو سجّل الدخول بالبريد وكلمة المرور.',
      'Votre navigateur bloque le stockage ou les cookies nécessaires à la connexion. Ouvrez cette page dans Safari ou Chrome, ou connectez-vous par e-mail.',
      '您的浏览器阻止了登录所需的存储或 Cookie。请在 Safari 或 Chrome 中打开此页面，或使用邮箱和密码登录。'
    );
  }
  if (
    code.includes('auth/popup-blocked') ||
    code.includes('auth/operation-not-supported-in-this-environment')
  ) {
    return txt(
      lang,
      'Your browser blocked the sign-in window. Open this page in your default browser or sign in with email and password.',
      'المتصفح منع نافذة تسجيل الدخول. افتح الصفحة في المتصفح الافتراضي أو سجّل الدخول بالبريد وكلمة المرور.',
      'Votre navigateur a bloqué la fenêtre de connexion. Ouvrez cette page dans votre navigateur par défaut ou connectez-vous par e-mail.',
      '您的浏览器拦截了登录窗口。请在默认浏览器中打开此页面，或使用邮箱和密码登录。'
    );
  }
  if (
    code.includes('auth/popup-closed-by-user') ||
    code.includes('auth/cancelled-popup-request')
  ) {
    return txt(
      lang,
      'The sign-in window was closed before finishing. Please try again.',
      'تم إغلاق نافذة تسجيل الدخول قبل الإتمام. حاول مرة أخرى.',
      'La fenêtre de connexion a été fermée avant la fin. Réessayez.',
      '登录窗口在完成前被关闭，请重试。'
    );
  }
  if (code.includes('auth/network-request-failed')) {
    return txt(
      lang,
      'Network error. Check your connection and try again.',
      'مشكل في الاتصال بالشبكة. تأكد من الإنترنت وحاول مرة أخرى.',
      'Erreur réseau. Vérifiez votre connexion et réessayez.',
      '网络错误，请检查连接后重试。'
    );
  }
  if (code.includes('auth/account-exists-with-different-credential')) {
    return txt(
      lang,
      'An account already exists with this email using another sign-in method. Use the original method (Google, GitHub or email).',
      'يوجد حساب بنفس البريد بطريقة دخول أخرى. استعمل الطريقة الأصلية (Google أو GitHub أو البريد).',
      "Un compte existe déjà avec cet e-mail via une autre méthode. Utilisez la méthode d'origine.",
      '该邮箱已通过其他方式注册，请使用原登录方式。'
    );
  }
  if (code.includes('auth/invalid-credential')) {
    return txt(
      lang,
      'Invalid email or password.',
      'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
      'Email ou mot de passe invalide.',
      '无效的电子邮件或密码。'
    );
  }
  if (code.includes('auth/email-already-in-use')) {
    return txt(
      lang,
      'Email already in use.',
      'هذا البريد الإلكتروني مستخدم بالفعل.',
      'Cet e-mail est déjà utilisé.',
      '电子邮件已被使用。'
    );
  }
  return (
    err?.message ||
    txt(
      lang,
      'Sign-in failed. Please try again.',
      'فشل تسجيل الدخول. حاول مرة أخرى.',
      'Échec de la connexion. Veuillez réessayer.',
      '登录失败，请重试。'
    )
  );
}

export async function signInWithPopupFallback({
  auth,
  provider,
  signInWithPopup,
  signInWithRedirect,
}) {
  try {
    const result = await signInWithPopup(auth, provider);
    return { method: 'popup', result };
  } catch (popupErr) {
    if (shouldFallbackToRedirect(popupErr)) {
      await signInWithRedirect(auth, provider);
      return { method: 'redirect', result: null };
    }
    throw popupErr;
  }
}
