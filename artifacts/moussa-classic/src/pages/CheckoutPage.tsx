import { useState } from 'react';
import { Link } from 'wouter';
import { useCart } from '@/context/CartContext';
import { formatPrice, placeOrder, IS_STATIC_STORE } from '@/lib/api';
import { buildOrderMessage, telegramOrderUrl, whatsappOrderUrl } from '@/lib/manualOrder';
import { useLang } from '@/context/LanguageContext';
import { useCatalogSettings } from '@/context/CatalogSettingsContext';

const WILAYAS = [
  'أدرار', 'الشلف', 'الأغواط', 'أم البواقي', 'باتنة', 'بجاية', 'بسكرة', 'بشار',
  'البليدة', 'البويرة', 'تمنراست', 'تبسة', 'تلمسان', 'تيارت', 'تيزي وزو',
  'الجزائر', 'الجلفة', 'جيجل', 'سطيف', 'سعيدة', 'سكيكدة', 'سيدي بلعباس',
  'عنابة', 'قالمة', 'قسنطينة', 'المدية', 'مستغانم', 'المسيلة', 'معسكر',
  'ورقلة', 'وهران', 'البيض', 'إليزي', 'برج بوعريريج', 'بومرداس', 'الطارف',
  'تندوف', 'تيسمسيلت', 'الوادي', 'خنشلة', 'سوق أهراس', 'تيبازة', 'ميلة',
  'عين الدفلى', 'النعامة', 'عين تموشنت', 'غرداية', 'غليزان', 'تيميمون',
  'برج باجي مختار', 'أولاد جلال', 'بني عباس', 'إن صالح', 'إن قزام',
  'توقرت', 'جانت', 'المغير', 'المنيعة',
];

export default function CheckoutPage() {
  const { t, lang } = useLang();
  const { settings } = useCatalogSettings();
  const { items, total, clearCart } = useCart();
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [notificationSent, setNotificationSent] = useState(true);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [orderMessage, setOrderMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', address: '', wilaya: '', commune: '' });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSubmitError('');
    const orderItems = items.map(({ product, size, color, qty }) => ({
      product_id: product.id,
      name: product.name,
      price: product.price,
      size,
      ...(color ? { color } : {}),
      qty,
    }));
    try {
      const result = await placeOrder({
        first_name: form.firstName,
        last_name: form.lastName,
        phone: form.phone,
        address: form.address,
        wilaya: form.wilaya,
        commune: form.commune,
        items: orderItems,
        total,
      });
      if (IS_STATIC_STORE) {
        setOrderMessage(buildOrderMessage({
          orderNumber: result.orderNumber,
          firstName: form.firstName,
          lastName: form.lastName,
          phone: form.phone,
          address: form.address,
          commune: form.commune,
          wilaya: form.wilaya,
          items: items.map(({ product, size, color, qty }) => {
            const colorOption = settings?.colors.find(option => option.id === color);
            return {
              name: product.name,
              price: product.price,
              size,
              color: colorOption ? (lang === 'ar' ? colorOption.labelAr : colorOption.labelFr) : color,
              qty,
            };
          }),
          total,
        }, {
          header: t.orderMessageHeader,
          orderNumber: t.orderNumber,
          customer: t.orderMessageCustomer,
          phone: t.phone,
          address: t.fullAddress,
          items: t.orderMessageItems,
          size: t.orderSize,
          total: t.total,
          currency: t.priceCurrency,
        }));
      }
      if (!IS_STATIC_STORE) clearCart();
      setNotificationSent(result.notificationSent !== false);
      setOrderNumber(result.orderNumber);
    } catch (cause) {
      setSubmitError(cause instanceof Error ? cause.message : t.orderError);
    } finally {
      setLoading(false);
    }
  };

  const copyOrder = async () => {
    try {
      await navigator.clipboard.writeText(orderMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (orderNumber && IS_STATIC_STORE && orderMessage) {
    return (
      <div className="pt-32 min-h-screen flex flex-col items-center justify-center px-6 pb-24 text-center">
        <h1 className="font-serif text-4xl font-light text-warm-black mb-4">{t.sendOrderTitle}</h1>
        <p className="text-warm-gray text-sm mb-2 max-w-md">{t.sendOrderHint}</p>
        <p className="text-xs text-warm-gray mb-8 tracking-widest uppercase">{t.orderNumber} <span dir="ltr">{orderNumber}</span></p>
        <pre dir="auto" className="w-full max-w-md whitespace-pre-wrap text-start text-xs leading-relaxed border border-beige p-5 mb-8 text-warm-gray" style={{ background: 'rgba(199,163,107,0.06)', fontFamily: 'inherit' }}>{orderMessage}</pre>
        <div className="flex w-full max-w-md flex-col gap-3">
          <a href={whatsappOrderUrl(orderMessage)} target="_blank" rel="noopener noreferrer" className="btn-primary inline-block">{t.sendViaWhatsApp}</a>
          <a href={telegramOrderUrl(orderMessage)} target="_blank" rel="noopener noreferrer" className="inline-block border border-beige py-4 text-xs font-semibold tracking-[0.2em] text-warm-black hover:border-[#c7a36b] transition-colors">{t.sendViaTelegram}</a>
          <button type="button" onClick={copyOrder} className="py-3 text-xs tracking-[0.2em] text-warm-gray underline underline-offset-4">{copied ? t.orderCopied : t.copyOrder}</button>
          <Link href="/shop" onClick={() => clearCart()} className="py-3 text-xs tracking-[0.2em] text-warm-gray uppercase">{t.finishOrder}</Link>
        </div>
        <Link href="/shop" className="mt-8 text-xs tracking-[0.2em] text-warm-gray uppercase">{t.continueShopping}</Link>
      </div>
    );
  }

  if (orderNumber) {
    return (
      <div className="pt-32 min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <div className="w-16 h-16 rounded-full flex items-center justify-center mb-8" style={{ background: 'rgba(199,163,107,0.12)' }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#c7a36b" strokeWidth="1.5" strokeLinecap="square">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <h1 className="font-serif text-4xl font-light text-warm-black mb-4">{t.orderConfirmed}</h1>
        <p className="text-warm-gray text-sm mb-2 max-w-sm">{t.orderThanks}</p>
        <p className="text-xs text-warm-gray mb-10 tracking-widest uppercase">{t.orderNumber} <span dir="ltr">{orderNumber}</span></p>
        {!notificationSent && <p role="alert" className="mb-8 max-w-md text-sm text-red-700">{t.orderNotificationFailed}</p>}
        <Link href="/shop" className="btn-primary inline-block">{t.continueShopping}</Link>
      </div>
    );
  }

  return (
    <div className="pt-32 min-h-screen max-w-5xl mx-auto px-6 pb-24">
      <h1 className="font-serif text-5xl font-light mb-16">{t.orderTitle}</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        <form onSubmit={handleSubmit} className="space-y-10">
          <div>
            <h2 className="font-serif text-2xl font-light mb-6">{t.buyerInfo}</h2>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-[9px] tracking-[0.2em] text-warm-gray mb-2">{t.firstName}</label>
                  <input required name="firstName" value={form.firstName} onChange={handleChange} type="text" className="input-field" placeholder={t.firstName} />
                </div>
                <div>
                  <label className="block text-[9px] tracking-[0.2em] text-warm-gray mb-2">{t.lastName}</label>
                  <input required name="lastName" value={form.lastName} onChange={handleChange} type="text" className="input-field" placeholder={t.lastName} />
                </div>
              </div>
              <div>
                <label className="block text-[9px] tracking-[0.2em] text-warm-gray mb-2">{t.phone}</label>
                <input required name="phone" value={form.phone} onChange={handleChange} type="tel" className="input-field" placeholder="05 XX XX XX XX" dir="ltr" />
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-light mb-6">{t.deliveryAddress}</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-[9px] tracking-[0.2em] text-warm-gray mb-2">{t.fullAddress}</label>
                <input required name="address" value={form.address} onChange={handleChange} type="text" className="input-field" placeholder="رقم، شارع، حي..." />
              </div>
              <div>
                <label className="block text-[9px] tracking-[0.2em] text-warm-gray mb-2">{t.wilaya}</label>
                <select required name="wilaya" value={form.wilaya} onChange={handleChange} className="input-field bg-white">
                  <option value="" disabled>{t.selectWilaya}</option>
                  {WILAYAS.map((w, i) => <option key={i} value={w}>{String(i + 1).padStart(2, '0')} - {w}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[9px] tracking-[0.2em] text-warm-gray mb-2">{t.municipality}</label>
                <input required name="commune" value={form.commune} onChange={handleChange} type="text" className="input-field" placeholder={t.municipality} />
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-light mb-6">{t.paymentMethod}</h2>
            <div className="p-6 border border-beige flex items-center gap-4" style={{ background: 'rgba(199,163,107,0.08)' }}>
              <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(199,163,107,0.12)' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#c7a36b" strokeWidth="1.5">
                  <rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-warm-black">{t.payOnDelivery}</p>
                <p className="text-xs text-warm-gray mt-0.5">{t.cashOnDelivery}</p>
              </div>
              <div className="mr-auto">
                <div className="w-4 h-4 rounded-full border-2 flex items-center justify-center" style={{ borderColor: '#c7a36b', background: '#c7a36b' }}>
                  <div className="w-1.5 h-1.5 rounded-full bg-[#100e0b]" />
                </div>
              </div>
            </div>
          </div>

          {submitError && <p role="alert" className="text-red-600 text-sm text-center">{submitError}</p>}

          <button type="submit" disabled={loading || items.length === 0}
            className="w-full py-4 bg-warm-black text-cream text-xs font-semibold tracking-[0.2em] hover:bg-dark-green transition-colors duration-300 disabled:opacity-50">
            {loading ? t.confirmingOrder : <>{t.confirmOrder} — <span dir="ltr">{formatPrice(total)} {t.priceCurrency}</span></>}
          </button>
        </form>

          <div className="bg-cream border border-beige p-8 h-fit">
          <h2 className="font-serif text-2xl font-light mb-8">{t.orderSummary}</h2>
          {items.length === 0 ? (
            <p className="text-sm text-warm-gray">{t.emptyCart}. <Link href="/shop" className="underline">{t.shopNow}</Link></p>
          ) : (
            <div className="space-y-6">
              {items.map(({ key, product, size, color, qty }) => {
                const colorOption = settings?.colors.find(option => option.id === color);
                return (
                <div key={key} className="flex justify-between items-start text-sm">
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-warm-gray text-xs mt-1">{t.orderSize} {size} × {qty}</p>
                    {colorOption && <p className="mt-1 flex items-center gap-2 text-xs text-warm-gray"><span aria-hidden="true" className="inline-block h-3 w-3 border border-black/15" style={{ backgroundColor: colorOption.hex }} />{lang === 'ar' ? colorOption.labelAr : colorOption.labelFr}</p>}
                  </div>
                  <span dir="ltr">{formatPrice(parseFloat(product.price) * qty)} {t.priceCurrency}</span>
                </div>
              );})}
              <div className="border-t border-beige pt-4 flex justify-between font-semibold">
                <span>{t.total}</span>
                <span dir="ltr">{formatPrice(total)} {t.priceCurrency}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
