import { useState } from 'react';
import { useLang } from '@/context/LanguageContext';

export default function LoginPage() {
  const { t } = useLang();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 2000);
  };

  return (
    <div className="pt-32 min-h-screen max-w-md mx-auto px-6 pb-24">
      <div className="text-center mb-12">
        <h1 className="font-serif text-4xl font-light text-warm-black mb-2">
          {tab === 'login' ? t.loginWelcome : t.createAccountTitle}
        </h1>
        <p className="text-warm-gray text-sm">
          {tab === 'login' ? t.signInToAccount : t.joinCircle}
        </p>
      </div>

      <div className="flex border-b border-beige mb-10">
        {(['login', 'register'] as const).map(tabKey => (
          <button key={tabKey} onClick={() => setTab(tabKey)}
            className="flex-1 py-3 text-xs tracking-widest uppercase transition-colors duration-200"
            style={{ color: tab === tabKey ? '#1C1C1C' : '#6B6560', borderBottom: tab === tabKey ? '2px solid #2C3E35' : 'none' }}>
            {tabKey === 'login' ? t.signIn : t.register}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {tab === 'register' && (
          <div>
            <label className="block text-[9px] tracking-[0.2em] uppercase text-warm-gray mb-2">{t.fullName}</label>
            <input type="text" required className="input-field" placeholder={t.fullName} />
          </div>
        )}
        <div>
          <label className="block text-[9px] tracking-[0.2em] uppercase text-warm-gray mb-2">{t.emailAddress}</label>
          <input type="email" required className="input-field" placeholder="james@sterling.co" dir="ltr" />
        </div>
        <div>
          <label className="block text-[9px] tracking-[0.2em] uppercase text-warm-gray mb-2">{t.password}</label>
          <input type="password" required className="input-field" placeholder="••••••••" />
        </div>
        {tab === 'login' && (
          <div className="text-right">
            <a href="#" className="text-[10px] tracking-widest uppercase text-warm-gray hover:text-warm-black underline underline-offset-2 transition-colors">{t.forgotPassword}</a>
          </div>
        )}
        <button type="submit"
          className="w-full py-4 bg-warm-black text-cream text-xs font-semibold tracking-[0.2em] uppercase hover:bg-dark-green transition-colors duration-300">
          {submitted ? `✓ ${t.done}` : tab === 'login' ? t.signIn : t.createAccount}
        </button>
      </form>

      <p className="text-center text-xs text-warm-gray mt-8">
        {t.agreement} <a href="#" className="underline underline-offset-2">{t.terms}</a> {t.and} <a href="#" className="underline underline-offset-2">{t.privacyPolicy}</a>.
      </p>
    </div>
  );
}
