import { useState } from 'react';
import { useLocation } from 'wouter';
import { sendPasswordResetEmail, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useLang } from '@/context/LanguageContext';

export default function AdminLoginPage() {
  const [, navigate] = useLocation();
  const { lang, toggleLang, isRTL } = useLang();
  const copy = lang === 'ar' ? {
    panel: 'لوحة الإدارة', email: 'البريد الإلكتروني', password: 'كلمة المرور',
    forgot: 'نسيت كلمة المرور؟', sending: 'جارٍ إرسال الرابط…', signIn: 'تسجيل الدخول',
    signingIn: 'جارٍ تسجيل الدخول…', resetSent: 'إذا كان البريد مسجلًا، فستصلك رسالة لإعادة تعيين كلمة المرور.',
    needEmail: 'أدخل البريد الإلكتروني أولًا لإرسال رابط إعادة التعيين.',
    config: 'إعداد Firebase Auth غير مكتمل. أضف إعدادات VITE_FIREBASE_* إلى Replit Secrets.',
    invalid: 'البريد أو كلمة المرور غير صحيحين.',
    disabled: 'هذا الحساب معطّل. فعّله من إعدادات Firebase Auth.',
    tooMany: 'محاولات كثيرة. انتظر قليلًا ثم أعد المحاولة.',
    network: 'تعذر الاتصال بخدمة تسجيل الدخول. تحقق من الاتصال وحاول مجددًا.',
    generic: 'تعذر تسجيل الدخول. تحقق من بيانات الحساب وإعدادات Firebase Auth.',
    resetError: 'تعذر إرسال رابط إعادة التعيين. تحقق من الحساب وحاول مجددًا.',
    french: 'Français',
  } : {
    panel: 'Administration', email: 'Adresse e-mail', password: 'Mot de passe',
    forgot: 'Mot de passe oublié ?', sending: 'Envoi du lien…', signIn: 'Se connecter',
    signingIn: 'Connexion…', resetSent: 'Si cette adresse est enregistrée, un lien de réinitialisation sera envoyé.',
    needEmail: 'Saisissez votre adresse e-mail pour recevoir le lien de réinitialisation.',
    config: 'La configuration Firebase Auth est incomplète. Ajoutez les paramètres VITE_FIREBASE_* dans les Secrets Replit.',
    invalid: 'Adresse e-mail ou mot de passe incorrect.',
    disabled: 'Ce compte est désactivé. Réactivez-le dans Firebase Auth.',
    tooMany: 'Trop de tentatives. Réessayez dans quelques minutes.',
    network: 'Connexion au service d’authentification impossible. Vérifiez votre réseau.',
    generic: 'Connexion impossible. Vérifiez votre compte et la configuration Firebase Auth.',
    resetError: 'Impossible d’envoyer le lien. Vérifiez votre compte puis réessayez.',
    french: 'العربية',
  };
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState('');
  const [resetMessage, setResetMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResetMessage('');
    if (!auth) {
      setError(copy.config);
      setLoading(false);
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, form.email.trim(), form.password);
      navigate('/admin/dashboard');
    } catch (loginError) {
      const code = (loginError as { code?: string }).code;
      console.error('Admin sign-in failed (Firebase code only):', code ?? 'unknown');
      if (['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-email', 'auth/operation-not-allowed'].includes(code ?? '')) setError(copy.invalid);
      else if (code === 'auth/user-disabled') setError(copy.disabled);
      else if (code === 'auth/too-many-requests') setError(copy.tooMany);
      else if (code === 'auth/network-request-failed') setError(copy.network);
      else if (['auth/unauthorized-domain', 'auth/app-not-authorized', 'auth/invalid-api-key'].includes(code ?? '')) setError(copy.config);
      else setError(copy.generic);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    setError('');
    setResetMessage('');
    if (!form.email.trim()) {
      setError(copy.needEmail);
      return;
    }
    if (!auth) {
      setError(copy.config);
      return;
    }

    setResetting(true);
    try {
      await sendPasswordResetEmail(auth, form.email.trim());
      setResetMessage(copy.resetSent);
    } catch (resetError) {
      const code = (resetError as { code?: string }).code;
      if (code === 'auth/operation-not-allowed') {
        setError(copy.config);
      } else if (code === 'auth/network-request-failed') {
        setError(copy.network);
      } else {
        setError(copy.resetError);
      }
    } finally {
      setResetting(false);
    }
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="admin-shell min-h-[100dvh] flex flex-col items-center justify-center px-5 py-10">
      <div className="admin-login-card admin-reveal w-full max-w-[430px] p-6 sm:p-10">
        <div className="text-center mb-12">
          <img src={`${import.meta.env.BASE_URL}brand/moussa-classic-logo.png`} alt="Moussa Classic" className="mx-auto mb-6 w-44" />
          <p className="text-[9px] font-semibold tracking-[0.25em] uppercase text-warm-gray">{copy.panel}</p>
          <div className="mx-auto mt-5 h-px w-12 bg-[#a8864d]" />
        </div>
        <button type="button" onClick={toggleLang} className="mb-5 block ms-auto text-xs text-warm-gray underline underline-offset-4">{copy.french}</button>
        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label htmlFor="admin-email" className="block text-[9px] font-semibold tracking-[0.16em] uppercase text-warm-gray mb-2">{copy.email}</label>
            <input
              id="admin-email"
              type="email" required autoComplete="email"
              value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              className="admin-input" placeholder="admin@example.com"
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="block text-[9px] font-semibold tracking-[0.16em] uppercase text-warm-gray mb-2">{copy.password}</label>
            <input
              id="admin-password"
              type="password" required autoComplete="current-password"
              value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              className="admin-input" placeholder="••••••••"
            />
          </div>
          <div className="-mt-5 text-end">
            <button
              type="button"
              onClick={handlePasswordReset}
              disabled={resetting}
              className="text-xs text-warm-gray hover:text-[#c7a36b] underline underline-offset-4 disabled:opacity-60"
            >
              {resetting ? copy.sending : copy.forgot}
            </button>
          </div>
          {error && <p role="alert" className="border border-[#ead5cd] bg-[#f9efeb] px-3 py-2.5 text-sm text-red-600">{error}</p>}
          {resetMessage && <p role="status" className="border border-[#d4dfd5] bg-[#eef3ed] px-3 py-2.5 text-sm text-[#42634d]">{resetMessage}</p>}
          <button
            type="submit" disabled={loading}
            className="w-full py-3 bg-[#c7a36b] text-[#100e0b] text-xs font-semibold tracking-[0.2em] uppercase hover:bg-[#ddbd89] transition-colors disabled:opacity-60"
          >
            {loading ? copy.signingIn : copy.signIn}
          </button>
        </form>
      </div>
    </div>
  );
}
