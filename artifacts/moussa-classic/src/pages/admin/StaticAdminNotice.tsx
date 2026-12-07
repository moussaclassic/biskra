import { Link } from "wouter";
import { useLang } from "@/context/LanguageContext";

export default function StaticAdminNotice() {
  const { t, isRTL } = useLang();
  return (
    <main dir={isRTL ? "rtl" : "ltr"} className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-[#100e0b]">
      <h1 className="font-serif text-3xl font-light text-cream mb-4">{t.staticAdminTitle}</h1>
      <p className="text-warm-gray text-sm max-w-md mb-10">{t.staticAdminBody}</p>
      <Link href="/" className="btn-primary inline-block">{t.backToStore}</Link>
    </main>
  );
}
