import { Link } from "wouter";
import { MapPin, Phone, Truck } from "lucide-react";
import {
  SiFacebook,
  SiInstagram,
  SiTelegram,
  SiTiktok,
  SiViber,
  SiWhatsapp,
} from "react-icons/si";
import { useLang } from "@/context/LanguageContext";

const orderChannels = [
  { label: "Viber", href: "viber://chat?number=%2B213770542107", icon: SiViber },
  { label: "WhatsApp", href: "https://wa.me/213770542107", icon: SiWhatsapp },
  { label: "Telegram", href: "https://t.me/+213770542107", icon: SiTelegram },
];

const socialLinks = [
  { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61554821681231", icon: SiFacebook },
  { label: "Instagram", href: "https://www.instagram.com/moussa.classic/", icon: SiInstagram },
  { label: "TikTok", href: "https://www.tiktok.com/@moussa.classic", icon: SiTiktok },
];

export default function MoussaFooter() {
  const { t } = useLang();

  return (
    <footer className="mc-footer-redesign" id="contact">
      <div className="mc-footer-redesign__masthead">
        <span className="mc-footer-redesign__overline">
          <span className="mc-footer-redesign__seal" aria-hidden="true" />
          Moussa Classic
        </span>
        <span className="mc-footer-redesign__masthead-note">{t.footerMasthead}</span>
      </div>

      <div className="mc-footer-redesign__main">
        <section className="mc-footer-redesign__brand" aria-label="Moussa Classic">
          <Link className="mc-footer-redesign__logo-link" href="/" aria-label={t.brandHome}>
            <img src={`${import.meta.env.BASE_URL}brand/moussa-classic-logo.png`} alt="Moussa Classic" />
          </Link>
          <p className="mc-footer-redesign__brand-copy">{t.consideredPieces}<br />{t.lastingImpression}</p>
          <nav className="mc-footer-redesign__nav" aria-label={t.navLabel}>
            <Link href="/#about">{t.navAbout}</Link>
            <Link href="/#collections">{t.navCollections}</Link>
            <Link href="/#lookbook">{t.navLookbook}</Link>
            <Link href="/#contact">{t.navContact}</Link>
          </nav>
        </section>

        <section className="mc-footer-redesign__orders" aria-labelledby="mc-footer-orders-title">
          <p className="mc-footer-redesign__eyebrow">{t.personalService}</p>
          <h2 id="mc-footer-orders-title">{t.orderAssistance}</h2>
          <a className="mc-footer-redesign__phone" href="tel:+213770542107">
            <span className="mc-footer-redesign__phone-icon"><Phone size={17} strokeWidth={1.5} aria-hidden="true" /></span>
            <span>0770 542 107</span>
          </a>
          <div className="mc-footer-redesign__channels" aria-label={t.orderChannels}>
            {orderChannels.map(({ label, href, icon: Icon }) => (
              <a
                className="mc-footer-redesign__channel"
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.contactOn.replace('{channel}', label)}
                key={label}
              >
                <Icon aria-hidden="true" />
                <span>{label}</span>
              </a>
            ))}
          </div>
        </section>

        <section className="mc-footer-redesign__details" aria-label={t.deliveryAndLocation}>
          <div className="mc-footer-redesign__detail">
            <span className="mc-footer-redesign__detail-icon"><Truck size={19} strokeWidth={1.4} aria-hidden="true" /></span>
            <div>
              <p className="mc-footer-redesign__eyebrow">{t.acrossAlgeria}</p>
              <p className="mc-footer-redesign__delivery">{t.deliveryAllWilayas}</p>
            </div>
          </div>
          <div className="mc-footer-redesign__detail mc-footer-redesign__address">
            <span className="mc-footer-redesign__detail-icon"><MapPin size={19} strokeWidth={1.4} aria-hidden="true" /></span>
            <div>
              <p className="mc-footer-redesign__eyebrow">{t.visitAddress}</p>
              <address>Boulevard Zaatcha,<br />Biskra 07000</address>
            </div>
          </div>
        </section>
      </div>

      <div className="mc-footer-redesign__bottom">
        <span className="mc-footer-redesign__copyright">© 2026 Moussa Classic. {t.copyright}</span>
        <em className="mc-footer-redesign__motto">{t.timelessForever}</em>
        <nav className="mc-footer-redesign__socials" aria-label={t.socialMedia}>
          {socialLinks.map(({ label, href, icon: Icon }) => (
            <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} key={label}>
              <Icon aria-hidden="true" />
            </a>
          ))}
        </nav>
        <span className="mc-footer-redesign__legal">{t.privacyPolicy} <i aria-hidden="true">/</i> {t.termsOfService}</span>
      </div>
    </footer>
  );
}
