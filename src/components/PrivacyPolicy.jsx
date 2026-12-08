import React from 'react';
import { useLanguage } from '../context/LanguageContext';

const CONTENT = {
  ar: {
    title: 'سياسة الخصوصية',
    updated: 'آخر تحديث وتاريخ السريان: 8 ديسمبر 2026',
    intro: 'توضح هذه السياسة كيفية تعامل GITM مع البيانات ذات الطابع الشخصي عند استعمال هذا الموقع، وذلك في إطار مبادئ القانون المغربي رقم 09-08 المتعلق بحماية الأشخاص الذاتيين تجاه معالجة المعطيات ذات الطابع الشخصي، ودور اللجنة الوطنية لمراقبة حماية المعطيات ذات الطابع الشخصي (CNDP).',
    sections: [
      ['1. المسؤول عن المعالجة والتواصل', 'المسؤول عن معالجة البيانات هو GITM. لأي سؤال أو طلب يتعلق ببياناتك، راسلنا على contact@gitm.ma. لا تتضمن هذه السياسة أي رقم ترخيص أو تصريح لدى CNDP، ولا عنواناً بريدياً أو اسم مسؤول حماية بيانات، لأن هذه التفاصيل غير معلنة هنا.'],
      ['2. البيانات التي نجمعها', 'قد نجمع: بيانات الحساب والملف الشخصي مثل الاسم والبريد الإلكتروني والصورة والدور والنبذة والمهارات؛ معرّفات تسجيل الدخول عبر Google عند اختيارك هذه الطريقة؛ المحتوى الذي ترسله مثل المشاريع والمنشورات والتعليقات والرسائل ونماذج التواصل أو طلبات الانضمام والنشرة البريدية؛ وبيانات تقنية وبيانات استعمال مثل عنوان IP ونوع الجهاز والمتصفح وسجلات الأمان وملفات تعريف الارتباط والتخزين المحلي المرتبط بالجلسة واللغة والمظهر.'],
      ['3. الأغراض وأساس المعالجة', 'نستعمل البيانات لإنشاء الحساب وتشغيله، وإدارة العضوية والمشاريع والفعاليات والأكاديمية، والتواصل معك، وحماية المنصة من الإساءة، وتحسين الخدمة. نعالج البيانات عند الاقتضاء بناءً على موافقتك، أو لتنفيذ خدمة طلبتها، أو لمصلحة مشروعة متوازنة مع حقوقك، أو للامتثال لالتزام قانوني. يمكنك سحب موافقتك في أي وقت دون أن يؤثر ذلك على مشروعية المعالجة السابقة.'],
      ['4. المستلمون والمعالجون', 'لا نبيع بياناتك الشخصية. قد تُعالج البيانات بواسطة مزودين نستعملهم فعلياً لتشغيل الموقع، ومنهم Firebase/Google لخدمات المصادقة وقاعدة البيانات والتخزين، وCloudflare Pages للاستضافة والأمان، وذلك في حدود ما يلزم لتقديم الخدمة ووفق شروطهم. قد تتم بعض المعالجات خارج المغرب لدى هؤلاء المزودين.'],
      ['5. ملفات تعريف الارتباط والتخزين المحلي', 'يستعمل الموقع ملفات تعريف ارتباط وتخزيناً محلياً ضرورياً للجلسة وتسجيل الدخول وحفظ اللغة والمظهر وتفضيلات أساسية. يمكنك التحكم فيها من إعدادات متصفحك، لكن تعطيل الضروري منها قد يؤثر على تسجيل الدخول وعمل بعض الخصائص.'],
      ['6. مدة الاحتفاظ', 'نحتفظ بالبيانات ما دامت لازمة للحساب أو للغرض الذي جُمعت من أجله، ثم نحذفها أو نجعلها مجهولة الهوية ما لم يلزم الاحتفاظ بها لسبب قانوني أو أمني. يمكنك طلب حذف حسابك أو بياناتك عبر contact@gitm.ma.'],
      ['7. الأمان', 'نطبق تدابير تقنية وتنظيمية معقولة، منها التحكم في الوصول والمصادقة والاتصال المشفر HTTPS وتقييد الصلاحيات، لحماية البيانات من الوصول أو التغيير أو الإفشاء غير المصرح به. لا توجد وسيلة نقل أو تخزين مضمونة بشكل مطلق.'],
      ['8. حقوقك وكيفية ممارستها', 'وفق القانون المغربي، لك حقوق الإعلام والاطلاع على بياناتك، وتصحيحها، والاعتراض على معالجتها، وطلب محوها حيث ينطبق ذلك، وسحب موافقتك. لممارسة هذه الحقوق راسل contact@gitm.ma، وقد نطلب تحققاً متناسباً من الهوية لحماية حسابك. إذا رأيت أن حقوقك لم تُحترم، يمكنك أيضاً تقديم شكاية إلى اللجنة الوطنية لمراقبة حماية المعطيات ذات الطابع الشخصي (CNDP).'],
      ['9. تحديثات هذه السياسة', 'قد نحدّث هذه السياسة عند تغير الخدمة أو المتطلبات القانونية. ننشر النسخة الجديدة في هذه الصفحة مع تاريخ سريانها، ويُعد استمرار استعمالك للموقع بعد ذلك علماً بالتحديث.'],
    ],
  },
  fr: {
    title: 'Politique de confidentialité',
    updated: 'Dernière mise à jour et entrée en vigueur : 8 décembre 2026',
    intro: "Cette politique explique comment GITM traite les données à caractère personnel sur ce site, dans le cadre des principes de la loi marocaine n° 09-08 relative à la protection des personnes physiques à l'égard du traitement des données à caractère personnel, et du rôle de la Commission Nationale de contrôle de la protection des Données à caractère Personnel (CNDP).",
    sections: [
      ['1. Responsable du traitement et contact', "Le responsable du traitement est GITM. Pour toute question ou demande concernant vos données, écrivez à contact@gitm.ma. Cette politique ne mentionne aucun numéro d'autorisation ou de déclaration CNDP, ni adresse postale ou délégué à la protection des données, ces détails n'étant pas publiés ici."],
      ['2. Données collectées', "Nous pouvons collecter : les données de compte et de profil (nom, e-mail, photo, rôle, bio, compétences) ; les identifiants de connexion Google si vous choisissez cette méthode ; le contenu que vous envoyez (projets, publications, commentaires, messages, formulaires, demandes d'adhésion, newsletter) ; et des données techniques et d'usage (adresse IP, appareil, navigateur, journaux de sécurité, cookies et stockage local liés à la session, à la langue et au thème)."],
      ['3. Finalités et bases du traitement', "Nous utilisons les données pour créer et gérer le compte, l'adhésion, les projets, les événements et l'académie, communiquer avec vous, protéger la plateforme et améliorer le service. Le traitement repose, selon le cas, sur votre consentement, l'exécution d'un service demandé, un intérêt légitime équilibré avec vos droits, ou une obligation légale. Vous pouvez retirer votre consentement à tout moment, sans effet sur la licéité du traitement antérieur."],
      ['4. Destinataires et sous-traitants', "Nous ne vendons pas vos données personnelles. Elles peuvent être traitées par les prestataires effectivement utilisés pour faire fonctionner le site, notamment Firebase/Google pour l'authentification, la base de données et le stockage, et Cloudflare Pages pour l'hébergement et la sécurité, dans la limite nécessaire au service et selon leurs conditions. Certains traitements peuvent avoir lieu hors du Maroc chez ces prestataires."],
      ['5. Cookies et stockage local', "Le site utilise des cookies et un stockage local nécessaires à la session, à la connexion, à la langue, au thème et aux préférences essentielles. Vous pouvez les contrôler dans votre navigateur, mais désactiver ceux qui sont nécessaires peut affecter la connexion et certaines fonctions."],
      ['6. Durée de conservation', "Nous conservons les données aussi longtemps que nécessaire au compte ou à la finalité de collecte, puis nous les supprimons ou les anonymisons, sauf obligation légale ou raison de sécurité. Vous pouvez demander la suppression de votre compte ou de vos données via contact@gitm.ma."],
      ['7. Sécurité', "Nous appliquons des mesures techniques et organisationnelles raisonnables, notamment le contrôle d'accès, l'authentification, HTTPS et la limitation des autorisations, pour protéger les données contre tout accès, modification ou divulgation non autorisés. Aucun moyen de transmission ou de stockage n'est absolument garanti."],
      ['8. Vos droits et leur exercice', "Conformément au droit marocain, vous disposez de droits d'information et d'accès, de rectification, d'opposition, d'effacement lorsque applicable, et de retrait du consentement. Écrivez à contact@gitm.ma pour les exercer ; une vérification d'identité proportionnée peut être demandée. Si vous estimez que vos droits n'ont pas été respectés, vous pouvez aussi saisir la CNDP."],
      ['9. Mises à jour', "Nous pouvons mettre à jour cette politique lorsque le service ou les exigences légales changent. La nouvelle version est publiée sur cette page avec sa date d'entrée en vigueur."],
    ],
  },
  en: {
    title: 'Privacy Policy',
    updated: 'Last updated and effective: 8 December 2026',
    intro: 'This policy explains how GITM handles personal data on this website, in line with the principles of Moroccan Law No. 09-08 on the protection of individuals with regard to the processing of personal data, and the role of the National Commission for the Control of Personal Data Protection (CNDP).',
    sections: [
      ['1. Data controller and contact', 'The data controller is GITM. For any question or request about your data, contact contact@gitm.ma. This policy does not state any CNDP authorization or declaration number, postal address, or named data protection officer, as those details are not published here.'],
      ['2. Data we collect', 'We may collect: account and profile data such as name, email, photo, role, bio and skills; Google sign-in identifiers if you choose that method; content you submit such as projects, posts, comments, messages, contact or membership forms and newsletter sign-ups; and technical and usage data such as IP address, device and browser type, security logs, and cookies/local storage for session, language and theme.'],
      ['3. Purposes and basis for processing', 'We use data to create and operate accounts, manage membership, projects, events and the academy, communicate with you, protect the platform from abuse, and improve the service. Processing is based, as applicable, on your consent, performing a service you requested, a legitimate interest balanced with your rights, or a legal obligation. You may withdraw consent at any time without affecting prior lawful processing.'],
      ['4. Recipients and processors', 'We do not sell your personal data. Data may be processed by providers actually used to run the site, including Firebase/Google for authentication, database and storage, and Cloudflare Pages for hosting and security, only as needed to provide the service and under their terms. Some processing by these providers may take place outside Morocco.'],
      ['5. Cookies and local storage', 'The site uses cookies and local storage necessary for session and sign-in, language, theme and essential preferences. You can control them in your browser settings, but disabling necessary ones may affect sign-in and some features.'],
      ['6. Retention', 'We keep data for as long as needed for the account or the purpose it was collected for, then delete or anonymize it unless retention is required for legal or security reasons. You may request deletion of your account or data via contact@gitm.ma.'],
      ['7. Security', 'We apply reasonable technical and organizational measures, including access control, authentication, HTTPS encryption and limited permissions, to protect data against unauthorized access, alteration or disclosure. No transmission or storage method is absolutely guaranteed.'],
      ['8. Your rights and how to exercise them', 'Under Moroccan law, you have rights to information and access, rectification, opposition, erasure where applicable, and withdrawal of consent. To exercise them, email contact@gitm.ma; proportionate identity verification may be requested to protect your account. If you believe your rights have not been respected, you may also complain to the CNDP.'],
      ['9. Updates to this policy', 'We may update this policy when the service or legal requirements change. The new version will be published on this page with its effective date.'],
    ],
  },
};

export default function PrivacyPolicy() {
  const { lang } = useLanguage();
  const c = CONTENT[lang] || CONTENT.en;
  return (
    <div className="max-w-4xl mx-auto my-10 p-6 md:p-12 bg-white dark:bg-[#0F2A4A] border border-[#E2E8F0] dark:border-[#23405F] rounded-2xl shadow-[0_2px_16px_rgba(15,42,74,0.07)]">
      <h1 className="text-3xl md:text-5xl font-bold mb-4 text-[#0F2A4A] dark:text-white">{c.title}</h1>
      <p className="text-sm text-[#5B6B82] dark:text-[#A9BCD4] mb-6">{c.updated}</p>
      <p className="text-[#23405F] dark:text-[#C9D9EE] leading-relaxed mb-8">{c.intro}</p>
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
