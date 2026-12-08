import React from 'react';
import { useLanguage } from '../context/LanguageContext';

const CONTENT = {
  ar: { title: 'شروط الاستخدام', updated: 'آخر تحديث وتاريخ السريان: 8 ديسمبر 2026', sections: [
    ['1. القبول', 'باستخدامك لموقع GITM، فإنك توافق على الامتثال لهذه الشروط. إذا كنت لا توافق على أي منها، يُرجى عدم استخدام خدماتنا.'],
    ['2. السلوك', 'يُتوقع من جميع الأعضاء والمستخدمين التصرف باحترام. لا يُسمح بإرسال رسائل آلية (سبام) عبر نماذج التواصل أو إساءة استخدام المنصة بأي شكل.'],
    ['3. الحسابات', 'أنت مسؤول عن الحفاظ على سرية بيانات حسابك. نحتفظ بالحق في تعليق أو إنهاء الحسابات التي تنتهك هذه الشروط.'],
    ['4. الخصوصية والبيانات الشخصية', 'تخضع معالجة بياناتك الشخصية لسياسة الخصوصية الخاصة بنا، المعدّة في إطار مبادئ القانون المغربي رقم 09-08 المتعلق بحماية الأشخاص الذاتيين تجاه معالجة المعطيات ذات الطابع الشخصي ودور اللجنة الوطنية لمراقبة حماية المعطيات ذات الطابع الشخصي (CNDP). لممارسة حقوقك في الإعلام والاطلاع والتصحيح والاعتراض والمحو حيث ينطبق، راسلنا على contact@gitm.ma.'],
    ['5. القانون المطبق والتواصل', 'تخضع هذه الشروط للقانون المغربي. لأي سؤال حول هذه الشروط، تواصل معنا عبر contact@gitm.ma.'],
  ]},
  fr: { title: "Conditions d'utilisation", updated: 'Dernière mise à jour et entrée en vigueur : 8 décembre 2026', sections: [
    ['1. Acceptation', "En utilisant le site GITM, vous acceptez de respecter ces conditions. Si vous n'êtes pas d'accord, veuillez ne pas utiliser nos services."],
    ['2. Comportement', "Tous les membres et utilisateurs doivent se comporter avec respect. L'envoi de messages automatisés (spam) via les formulaires de contact ou tout abus de la plateforme est interdit."],
    ['3. Comptes', "Vous êtes responsable de la confidentialité de vos identifiants. Nous nous réservons le droit de suspendre ou de résilier les comptes qui violent ces conditions."],
    ['4. Confidentialité et données personnelles', "Le traitement de vos données personnelles est régi par notre politique de confidentialité, établie dans le cadre des principes de la loi marocaine n° 09-08 et du rôle de la CNDP. Pour exercer vos droits d'information, d'accès, de rectification, d'opposition et d'effacement lorsque applicable, écrivez à contact@gitm.ma."],
    ['5. Droit applicable et contact', 'Ces conditions sont régies par le droit marocain. Pour toute question, contactez contact@gitm.ma.'],
  ]},
  en: { title: 'Terms of Service', updated: 'Last updated and effective: 8 December 2026', sections: [
    ['1. Acceptance', 'By using the GITM website, you agree to comply with these terms. If you do not agree, please do not use our services.'],
    ['2. Conduct', 'All members and users are expected to behave respectfully. Sending automated messages (spam) via contact forms or abusing the platform in any way is strictly prohibited.'],
    ['3. Accounts', 'You are responsible for maintaining the confidentiality of your account credentials. We reserve the right to suspend or terminate accounts that violate these terms.'],
    ['4. Privacy and personal data', 'Processing of your personal data is governed by our Privacy Policy, prepared in line with the principles of Moroccan Law No. 09-08 on the protection of individuals with regard to the processing of personal data and the role of the CNDP. To exercise your rights to information, access, rectification, opposition and erasure where applicable, email contact@gitm.ma.'],
    ['5. Applicable law and contact', 'These terms are governed by Moroccan law. For any question about these terms, contact contact@gitm.ma.'],
  ]},
};

export default function TermsOfService() {
  const { lang } = useLanguage();
  const c = CONTENT[lang] || CONTENT.en;
  return (
    <div className="max-w-4xl mx-auto my-10 p-6 md:p-12 bg-white dark:bg-[#0F2A4A] border border-[#E2E8F0] dark:border-[#23405F] rounded-2xl shadow-[0_2px_16px_rgba(15,42,74,0.07)]">
      <h1 className="text-3xl md:text-5xl font-bold mb-4 text-[#0F2A4A] dark:text-white">{c.title}</h1>
      <p className="text-sm text-[#5B6B82] dark:text-[#A9BCD4] mb-8">{c.updated}</p>
      <div className="space-y-7 leading-relaxed">
        {c.sections.map(([h, body]) => (
          <section key={h}>
            <h2 className="text-xl font-bold text-[#0F2A4A] dark:text-white mb-2">{h}</h2>
            <p className="text-[#23405F] dark:text-[#C9D9EE]">{body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
