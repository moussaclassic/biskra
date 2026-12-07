import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Link, useLocation } from 'wouter';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import {
  ArrowDownLeft, ArrowUpRight, Box, Check, ChevronDown, Clock3, ExternalLink,
  Image as ImageIcon, LayoutDashboard, LogOut, PackageCheck, Plus, Search,
  ShoppingBag, SlidersHorizontal, Trash2, Truck, X,
  Tags,
} from 'lucide-react';
import { auth } from '@/lib/firebase';
import { useLang } from '@/context/LanguageContext';
import SiteImagesPanel from '@/pages/admin/SiteImagesPanel';
import CatalogOptionsPanel from '@/pages/admin/CatalogOptionsPanel';
import { useCatalogSettings } from '@/context/CatalogSettingsContext';
import {
  getProducts, getOrders, getAdminOverview, adminDeleteProduct, adminUpdateOrderStatus,
  getImageUrl, formatPrice, type Product, type Order, type AdminOverview, type CatalogColor,
} from '@/lib/api';

type Section = 'overview' | 'products' | 'orders' | 'images' | 'catalog';
type Locale = {
  dashboard: string; overview: string; products: string; orders: string; images: string;
  store: string; logout: string; newProduct: string; welcome: string; welcomeSub: string;
  catalog: string; ordersLabel: string; deliveredSales: string; activeValue: string;
  pending: string; confirmed: string; shipped: string; delivered: string; cancelled: string;
  recentOrders: string; seeOrders: string; latestCatalog: string; noRecent: string;
  search: string; category: string; all: string; noProducts: string; noProductsSub: string;
  noOrders: string; noOrdersSub: string; retry: string; edit: string; remove: string;
  deleteTitle: string; deleteBody: string; cancel: string; deleteConfirm: string;
  customer: string; delivery: string; items: string; status: string; total: string;
  phone: string; address: string; quantity: string; size: string; noImage: string;
  loading: string; updated: string; updateFailed: string; deleteFailed: string;
  logoutFailed: string; order: string; updatedAt: string; clearSearch: string;
  catalogOptions: string;
};
const COPY: Record<'ar' | 'fr', Locale> = {
  fr: {
    dashboard: 'Tableau de bord', overview: 'Vue générale', products: 'Produits', orders: 'Commandes', images: 'Images du site',
    store: 'Voir la boutique', logout: 'Déconnexion', newProduct: 'Nouveau produit', welcome: 'Bonjour, Moussa.',
    welcomeSub: 'Voici le rythme de votre maison aujourd’hui.', catalog: 'Produits au catalogue', ordersLabel: 'Commandes reçues',
    deliveredSales: 'Ventes livrées', activeValue: 'Valeur en cours', pending: 'En attente', confirmed: 'Confirmées',
    shipped: 'Expédiées', delivered: 'Livrées', cancelled: 'Annulées', recentOrders: 'Commandes récentes',
    seeOrders: 'Toutes les commandes', latestCatalog: 'Dans le catalogue', noRecent: 'Aucune commande récente.',
    search: 'Rechercher un produit', category: 'Catégorie', all: 'Toutes les catégories',
    noProducts: 'Aucun produit pour le moment',
    noProductsSub: 'Ajoutez une première pièce pour commencer votre catalogue.', noOrders: 'Aucune commande pour le moment',
    noOrdersSub: 'Les nouvelles commandes apparaîtront ici.', retry: 'Réessayer', edit: 'Modifier', remove: 'Supprimer',
    deleteTitle: 'Supprimer ce produit ?', deleteBody: 'Cette action est définitive et retirera le produit de la boutique.',
    cancel: 'Annuler', deleteConfirm: 'Supprimer', customer: 'Client', delivery: 'Livraison', items: 'Articles',
    status: 'Statut', total: 'Total', phone: 'Téléphone', address: 'Adresse', quantity: 'Qté', size: 'Taille',
    noImage: 'Image non disponible', loading: 'Chargement des données', updated: 'Statut enregistré.',
    updateFailed: 'Impossible d’enregistrer le statut.', deleteFailed: 'Impossible de supprimer ce produit.',
    logoutFailed: 'La déconnexion a échoué.', order: 'Commande', updatedAt: 'Reçue le', clearSearch: 'Effacer', catalogOptions: 'Options catalogue',
  },
  ar: {
    dashboard: 'لوحة الإدارة', overview: 'نظرة عامة', products: 'المنتجات', orders: 'الطلبات', images: 'صور الموقع',
    store: 'عرض المتجر', logout: 'تسجيل الخروج', newProduct: 'منتج جديد', welcome: 'مرحبًا بك، موسى.',
    welcomeSub: 'إليك نبض دارك اليوم.', catalog: 'منتجات الكتالوج', ordersLabel: 'الطلبات الواردة',
    deliveredSales: 'المبيعات المسلّمة', activeValue: 'قيمة الطلبات النشطة', pending: 'قيد الانتظار', confirmed: 'مؤكدة',
    shipped: 'تم الشحن', delivered: 'تم التسليم', cancelled: 'ملغاة', recentOrders: 'أحدث الطلبات',
    seeOrders: 'كل الطلبات', latestCatalog: 'من الكتالوج', noRecent: 'لا توجد طلبات حديثة.',
    search: 'ابحث عن منتج', category: 'الفئة', all: 'كل الفئات',
    noProducts: 'لا توجد منتجات بعد',
    noProductsSub: 'أضف أول قطعة لبدء الكتالوج.', noOrders: 'لا توجد طلبات بعد',
    noOrdersSub: 'ستظهر الطلبات الجديدة هنا.', retry: 'إعادة المحاولة', edit: 'تعديل', remove: 'حذف',
    deleteTitle: 'حذف هذا المنتج؟', deleteBody: 'لا يمكن التراجع عن هذا الإجراء وسيُحذف المنتج من المتجر.',
    cancel: 'إلغاء', deleteConfirm: 'حذف', customer: 'العميل', delivery: 'التوصيل', items: 'المنتجات',
    status: 'الحالة', total: 'الإجمالي', phone: 'الهاتف', address: 'العنوان', quantity: 'الكمية', size: 'المقاس',
    noImage: 'الصورة غير متاحة', loading: 'جارٍ تحميل البيانات', updated: 'تم حفظ الحالة.',
    updateFailed: 'تعذر حفظ الحالة.', deleteFailed: 'تعذر حذف المنتج.', logoutFailed: 'تعذر تسجيل الخروج.', catalogOptions: 'خيارات الكتالوج',
    order: 'طلب', updatedAt: 'تاريخ الطلب', clearSearch: 'مسح',
  },
};

const statusOrder = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const;
const statusIcon = { pending: Clock3, confirmed: Check, shipped: Truck, delivered: PackageCheck, cancelled: X };

function parseItems(items: unknown): Array<{ name?: string; size?: string; color?: string; qty?: number; quantity?: number }> {
  if (typeof items === 'string') {
    try { return parseItems(JSON.parse(items)); } catch { return []; }
  }
  return Array.isArray(items) ? items.filter((item): item is { name?: string; size?: string; color?: string; qty?: number; quantity?: number } => !!item && typeof item === 'object') : [];
}

function money(value: number | string) {
  return `${formatPrice(value)} DA`;
}

export default function AdminDashboardPage() {
  const { t, lang, isRTL, toggleLang } = useLang();
  const c = COPY[lang];
  const { settings: catalogSettings } = useCatalogSettings();
  const [, navigate] = useLocation();
  const [section, setSection] = useState<Section>('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loaded, setLoaded] = useState<Record<Section, boolean>>({ overview: false, products: false, orders: false, images: true, catalog: true });
  const loadedRef = useRef(loaded);
  const [loading, setLoading] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [deleting, setDeleting] = useState<string | null>(null);
  const [busyOrders, setBusyOrders] = useState<string[]>([]);
  const [notice, setNotice] = useState('');

  const loadSection = useCallback(async (target: Section, force = false) => {
    if (target === 'images' || (loadedRef.current[target] && !force)) return;
    setLoading(true);
    setError('');
    try {
      if (target === 'overview') setOverview(await getAdminOverview());
      if (target === 'products') setProducts(await getProducts(category));
      if (target === 'orders') setOrders(await getOrders());
      loadedRef.current = { ...loadedRef.current, [target]: true };
      setLoaded(loadedRef.current);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Request failed.');
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    if (!auth) {
      setAuthChecked(true);
      navigate('/admin/login');
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, user => {
      setAuthChecked(true);
      if (!user) navigate('/admin/login');
      else void loadSection('overview');
    });
    return () => unsubscribe();
  }, [loadSection, navigate]);

  useEffect(() => {
    if (authChecked) void loadSection(section, section === 'products' && loadedRef.current.products);
  }, [section, authChecked, loadSection]);

  const categories = catalogSettings?.categories ?? [];
  const filteredProducts = useMemo(() => products.filter(product => {
    const matchesCategory = category === 'all' || product.category === category;
    const term = search.trim().toLocaleLowerCase();
    return matchesCategory && (!term || product.name.toLocaleLowerCase().includes(term) || product.category.toLocaleLowerCase().includes(term));
  }), [products, category, search]);

  const deleteProduct = async (id: string) => {
    try {
      await adminDeleteProduct(id);
      setProducts(previous => previous.filter(product => product.id !== id));
      setOverview(previous => previous ? { ...previous, productCount: Math.max(0, previous.productCount - 1) } : previous);
      loadedRef.current = { ...loadedRef.current, overview: false };
      setLoaded(previous => ({ ...previous, overview: false }));
      setDeleting(null);
      setNotice(lang === 'ar' ? 'تم حذف المنتج.' : 'Produit supprimé.');
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : c.deleteFailed);
    }
  };

  const changeOrderStatus = async (order: Order, status: string) => {
    const previousStatus = order.status;
    if (status === previousStatus || busyOrders.includes(order.id)) return;
    setBusyOrders(previous => [...previous, order.id]);
    setNotice('');
    try {
      const updated = await adminUpdateOrderStatus(order.id, status);
      setOrders(previous => previous.map(item => item.id === order.id ? updated : item));
      loadedRef.current = { ...loadedRef.current, overview: false };
      setLoaded(previous => ({ ...previous, overview: false }));
      setNotice(c.updated);
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : c.updateFailed);
    } finally {
      setBusyOrders(previous => previous.filter(id => id !== order.id));
    }
  };

  const logout = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      navigate('/admin/login');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : c.logoutFailed);
    }
  };

  if (!authChecked) return <div className="min-h-[100dvh] bg-[#f5f2eb]" aria-busy="true" />;

  const navItems: Array<{ id: Section; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: c.overview, icon: LayoutDashboard },
    { id: 'products', label: c.products, icon: Box },
    { id: 'orders', label: c.orders, icon: ShoppingBag },
    { id: 'images', label: t.siteImagesTab || c.images, icon: ImageIcon },
    { id: 'catalog', label: c.catalogOptions, icon: Tags },
  ];
  const statusLabels: Record<string, string> = {
    pending: c.pending, confirmed: c.confirmed, shipped: c.shipped, delivered: c.delivered, cancelled: c.cancelled,
  };
  const statusClass: Record<string, string> = {
    pending: 'bg-[#f3ead7] text-[#88672c]', confirmed: 'bg-[#e6eee8] text-[#315849]',
    shipped: 'bg-[#e4e9e6] text-[#39584c]', delivered: 'bg-[#dce9e0] text-[#2e5b40]', cancelled: 'bg-[#f1e2df] text-[#925347]',
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="admin-app min-h-[100dvh] bg-[#f5f2eb] text-[#242a26]">
      <div className="flex min-h-[100dvh]">
        <aside className="hidden w-[248px] shrink-0 flex-col border-e border-[#dcd8cd] bg-[#eae8df] px-5 py-7 md:flex">
          <Link href="/admin/dashboard" className="mb-12 block px-2 no-underline">
            <span className="block font-serif text-[19px] tracking-[.13em] text-[#293f34]">MOUSSA CLASSIC</span>
            <span className="mt-2 block text-[9px] font-semibold uppercase tracking-[.24em] text-[#8a806d]">Maison de Biskra · Admin</span>
          </Link>
          <div className="mb-3 px-3 text-[9px] font-bold uppercase tracking-[.2em] text-[#9a907d]">{c.dashboard}</div>
          <nav className="space-y-1" aria-label={c.dashboard}>
            {navItems.map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" onClick={() => { setSection(id); setError(''); setNotice(''); }}
                className={`flex w-full items-center gap-3 border-s-2 px-3 py-3 text-start text-[13px] transition-colors duration-200 ${section === id ? 'border-[#a48652] bg-[#deddd3] font-semibold text-[#283d32]' : 'border-transparent text-[#77786f] hover:bg-[#e3e1d8] hover:text-[#293f34]'}`}>
                <Icon size={16} strokeWidth={1.7} />{label}
                {id === 'orders' && overview?.statusCounts.pending ? <span className="ms-auto rounded-full bg-[#a48652] px-2 py-0.5 text-[10px] text-[#fffdf7]">{overview.statusCounts.pending}</span> : null}
              </button>
            ))}
          </nav>
          <div className="mt-auto border-t border-[#d4d0c5] pt-5">
            <Link href="/" className="flex items-center gap-3 px-3 py-2.5 text-xs text-[#6e716b] no-underline hover:text-[#263d32]"><ExternalLink size={15} />{c.store}</Link>
            <button type="button" onClick={() => void logout()} className="flex w-full items-center gap-3 px-3 py-2.5 text-start text-xs text-[#6e716b] hover:text-[#8b5147]"><LogOut size={15} />{c.logout}</button>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex min-h-[66px] items-center justify-between border-b border-[#e1ddd3] bg-[#f5f2eb]/95 px-4 backdrop-blur-sm sm:px-7 lg:px-10">
            <div className="flex items-center gap-3 md:hidden">
              <span className="font-serif text-sm tracking-[.1em] text-[#293f34]">MOUSSA CLASSIC</span>
            </div>
            <div className="hidden items-center gap-2 text-[11px] text-[#979184] md:flex"><span>{c.dashboard}</span><span>/</span><span className="font-medium text-[#4d574e]">{navItems.find(item => item.id === section)?.label}</span></div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={toggleLang} className="border border-[#d9d5ca] px-3 py-2.5 text-[10px] font-semibold text-[#72766e] hover:border-[#bdb7a9] hover:text-[#293f34]" aria-label={lang === 'ar' ? 'Passer en français' : 'التبديل إلى العربية'}>
                {lang === 'ar' ? 'FR' : 'AR'}
              </button>
              <Link href="/" aria-label={c.store} className="inline-flex items-center gap-2 px-2 py-2 text-[11px] text-[#666c63] no-underline hover:text-[#283d32] md:hidden"><ExternalLink size={14} /><span className="store-label">{c.store}</span></Link>
              {section === 'products' && <Link href="/admin/products/new" aria-label={c.newProduct} className="inline-flex min-h-[44px] items-center gap-2 bg-[#2d493b] px-3 py-2.5 text-[11px] font-semibold text-[#f7f3e9] no-underline transition-colors hover:bg-[#20392e] sm:px-4"><Plus size={15} /><span>{c.newProduct}</span></Link>}
              <button type="button" onClick={() => void logout()} className="inline-flex items-center gap-2 border border-[#d9d5ca] px-3 py-2.5 text-[11px] text-[#72766e] hover:border-[#bdb7a9] hover:text-[#293f34] md:hidden" aria-label={c.logout}><LogOut size={15} /></button>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] px-4 pb-16 pt-7 sm:px-7 sm:pt-9 lg:px-10">
            <div className="mb-6 flex gap-1 overflow-x-auto border-b border-[#dedacf] md:hidden" role="tablist" aria-label={c.dashboard}>
              {navItems.map(item => <button key={item.id} type="button" role="tab" aria-selected={section === item.id} onClick={() => { setSection(item.id); setError(''); }}
                className={`shrink-0 border-b-2 px-3 pb-3 text-xs ${section === item.id ? 'border-[#9a7d4d] font-semibold text-[#293f34]' : 'border-transparent text-[#858277]'}`}>{item.label}</button>)}
            </div>

            {section === 'overview' && <>
              <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div><p className="mb-2 text-[10px] font-semibold uppercase tracking-[.22em] text-[#9a8154]">{lang === 'ar' ? 'موسم جديد · بسكرة' : 'Moussa Classic · Biskra'}</p>
                  <h1 className="font-serif text-[30px] font-normal leading-tight text-[#273c31] sm:text-[38px]">{c.welcome}</h1>
                  <p className="mt-2 text-sm text-[#858277]">{c.welcomeSub}</p>
                </div>
                <Link href="/admin/products/new" className="hidden items-center gap-2 bg-[#2d493b] px-5 py-3 text-xs font-semibold text-[#f7f3e9] no-underline transition-colors hover:bg-[#20392e] md:inline-flex"><Plus size={15} />{c.newProduct}</Link>
              </div>
              {error ? <ErrorNotice error={error} retry={() => void loadSection('overview', true)} retryLabel={c.retry} /> : loading && !overview ? <MetricSkeleton /> : overview ? <>
                <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                  <Metric label={c.catalog} value={overview.productCount} icon={Box} hint={c.latestCatalog} />
                  <Metric label={c.ordersLabel} value={overview.orderCount} icon={ShoppingBag} hint={`${overview.statusCounts.pending} ${c.pending.toLocaleLowerCase()}`} />
                  <Metric label={c.deliveredSales} value={money(overview.deliveredSales)} icon={ArrowUpRight} accent />
                  <Metric label={c.activeValue} value={money(overview.activeOrderValue)} icon={ArrowDownLeft} />
                </div>
                <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(290px,.8fr)]">
                  <section className="border border-[#e0dcd1] bg-[#fbfaf6]">
                    <div className="flex items-center justify-between border-b border-[#e9e5dc] px-5 py-4 sm:px-6">
                      <div><h2 className="font-serif text-xl text-[#2d4337]">{c.recentOrders}</h2><p className="mt-1 text-[11px] text-[#959083]">{c.ordersLabel}</p></div>
                      <button type="button" onClick={() => setSection('orders')} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#81704c] hover:text-[#2e4839]">{c.seeOrders}<ArrowUpRight size={13} /></button>
                    </div>
                    {overview.recentOrders.length ? <div className="divide-y divide-[#eeebe3]">
                      {overview.recentOrders.slice(0, 6).map(order => <RecentOrder key={order.id} order={order} statusLabels={statusLabels} statusClass={statusClass} c={c} />)}
                    </div> : <div className="px-6 py-12 text-center text-sm text-[#8c897f]">{c.noRecent}</div>}
                  </section>
                  <section className="border border-[#e0dcd1] bg-[#fbfaf6]">
                    <div className="border-b border-[#e9e5dc] px-5 py-4"><h2 className="font-serif text-xl text-[#2d4337]">{c.ordersLabel}</h2><p className="mt-1 text-[11px] text-[#959083]">{lang === 'ar' ? 'حسب حالة الطلب' : 'Répartition par statut'}</p></div>
                    <div className="px-5 py-2">
                      {statusOrder.map(key => {
                        const Icon = statusIcon[key];
                        const count = overview.statusCounts[key];
                        return <div key={key} className="flex items-center gap-3 border-b border-[#eeebe3] py-3.5 last:border-0">
                          <span className={`grid h-8 w-8 place-items-center rounded-full ${statusClass[key]}`}><Icon size={14} /></span>
                          <span className="flex-1 text-xs text-[#64685f]">{statusLabels[key]}</span><span className="font-mono text-sm text-[#354438]">{count}</span>
                        </div>;
                      })}
                    </div>
                  </section>
                </div>
              </> : null}
            </>}

            {section === 'products' && <>
              <PageHeading eyebrow={c.latestCatalog} title={c.products} description={lang === 'ar' ? 'إدارة القطع المعروضة في المتجر.' : 'Gérez les pièces disponibles dans la boutique.'}>
                <Link href="/admin/products/new" className="inline-flex items-center gap-2 bg-[#2d493b] px-4 py-3 text-xs font-semibold text-[#f7f3e9] no-underline hover:bg-[#20392e]"><Plus size={15} />{c.newProduct}</Link>
              </PageHeading>
              {error && <ErrorNotice error={error} retry={() => void loadSection('products', true)} retryLabel={c.retry} />}
              <div className="mb-5 flex flex-col gap-3 border border-[#e0dcd1] bg-[#fbfaf6] p-3 sm:flex-row sm:items-center">
                <div className="relative min-w-0 flex-1"><Search size={15} className="pointer-events-none absolute top-1/2 start-3 -translate-y-1/2 text-[#9a9589]" />
                  <input value={search} onChange={event => setSearch(event.target.value)} placeholder={c.search} aria-label={c.search} className="w-full border-0 bg-transparent py-2.5 ps-9 pe-3 text-sm text-[#39453c] outline-none placeholder:text-[#aaa598]" />
                  {search && <button type="button" onClick={() => setSearch('')} className="absolute top-1/2 end-3 -translate-y-1/2 text-[#948f82]" aria-label={c.clearSearch}><X size={15} /></button>}
                </div>
                <div className="flex items-center gap-2 border-t border-[#ebe7de] pt-3 sm:border-0 sm:pt-0">
                  <SlidersHorizontal size={14} className="text-[#898575]" />
                  <label htmlFor="category-filter" className="text-[10px] font-semibold uppercase tracking-[.12em] text-[#918b7e]">{c.category}</label>
                  <div className="relative ms-auto">
                    <select id="category-filter" value={category} onChange={event => setCategory(event.target.value)} className="max-w-[190px] appearance-none border border-[#e3dfd5] bg-[#f7f5ef] py-2 ps-3 pe-8 text-xs text-[#4e574f] outline-none focus:border-[#9c8559]">
                      <option value="all">{c.all}</option>{categories.map(value => <option key={value.id} value={value.id}>{lang === 'ar' ? value.labelAr : value.labelFr}</option>)}
                    </select><ChevronDown size={13} className="pointer-events-none absolute top-1/2 end-2 -translate-y-1/2 text-[#8b877b]" />
                  </div>
                </div>
              </div>
              {loading && !loaded.products ? <ProductSkeleton /> : !error && products.length === 0 ? <EmptyPanel icon={Box} title={c.noProducts} detail={c.noProductsSub} action={<Link href="/admin/products/new" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#806a43] no-underline"><Plus size={14} />{c.newProduct}</Link>} /> : !error && filteredProducts.length === 0 ? <EmptyPanel icon={Search} title={c.noProducts} detail={lang === 'ar' ? 'جرّب تغيير البحث أو الفئة.' : 'Essayez un autre terme ou une autre catégorie.'} /> : !error && <div className="product-list grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
                  {filteredProducts.map(product => {
                  const image = getImageUrl(product.image_url || product.images?.[0]);
                   return <article key={product.id} className="product-grid-card group overflow-hidden border border-[#e0dcd1] bg-[#fbfaf6] transition-transform duration-200 hover:-translate-y-0.5">
                    <Link href={`/admin/products/${product.id}/edit`} className="relative block aspect-[4/5] overflow-hidden bg-[#e9e5db] no-underline">
                      {image ? <img src={image} alt={product.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]" /> : <div className="grid h-full place-items-center text-[10px] uppercase tracking-widest text-[#8e897e]">{c.noImage}</div>}
                      <span className="absolute start-2 top-2 max-w-[80%] truncate bg-[#f5f2eb]/90 px-2 py-1 text-[9px] tracking-[.12em] text-[#5f655d]">{categories.find(item => item.id === product.category)?.[lang === 'ar' ? 'labelAr' : 'labelFr'] ?? product.category}</span>
                    </Link>
                    <div className="p-3 sm:p-4">
                      <h3 className="truncate font-serif text-[15px] text-[#303d33]">{product.name}</h3>
                      <p className="mt-1 font-mono text-xs text-[#82734f]">{money(product.price)}</p>
                      <div className="product-actions mt-3 flex gap-2 border-t border-[#eeeae1] pt-3">
                        <Link href={`/admin/products/${product.id}/edit`} className="flex min-h-[40px] flex-1 items-center justify-center border border-[#d7d4c9] py-2 text-center text-[10px] font-semibold text-[#4b5b4d] no-underline transition-colors hover:border-[#627664] hover:bg-[#eef0e9]">{c.edit}</Link>
                        <button type="button" onClick={() => setDeleting(product.id)} aria-label={`${c.remove}: ${product.name}`} className="grid w-9 place-items-center border border-[#e4d9d3] text-[#9b6359] transition-colors hover:bg-[#f2e7e3]"><Trash2 size={14} /></button>
                      </div>
                    </div>
                  </article>;
                })}
              </div>}
            </>}

            {section === 'orders' && <>
              <PageHeading eyebrow={c.ordersLabel} title={c.orders} description={lang === 'ar' ? 'تابع تفاصيل العملاء والتوصيل وحالة كل طلب.' : 'Suivez les informations client, livraison et le statut de chaque commande.'} />
              {notice && <div role="status" className="mb-4 border border-[#d6e2d7] bg-[#edf3ed] px-4 py-3 text-xs text-[#3d6549]">{notice}</div>}
              {error && <ErrorNotice error={error} retry={() => void loadSection('orders', true)} retryLabel={c.retry} />}
              {loading && !loaded.orders ? <OrderSkeleton /> : !error && orders.length === 0 ? <EmptyPanel icon={ShoppingBag} title={c.noOrders} detail={c.noOrdersSub} /> : !error && <div className="space-y-3">
                {orders.map(order => <OrderCard key={order.id} order={order} lang={lang} c={c} colors={catalogSettings?.colors ?? []} statusLabels={statusLabels} statusClass={statusClass} busy={busyOrders.includes(order.id)} onStatus={value => void changeOrderStatus(order, value)} />)}
              </div>}
            </>}

            {section === 'images' && <SiteImagesPanel />}
            {section === 'catalog' && <CatalogOptionsPanel />}
          </div>
        </main>
      </div>
      {notice && section !== 'orders' && <div role="status" className="fixed bottom-5 start-1/2 z-30 -translate-x-1/2 border border-[#d6e2d7] bg-[#edf3ed] px-5 py-3 text-xs text-[#3d6549] shadow-lg">{notice}</div>}
      {deleting && <div className="fixed inset-0 z-50 grid place-items-center bg-[#18231d]/45 p-4" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setDeleting(null); }}>
        <div role="dialog" aria-modal="true" aria-labelledby="delete-heading" className="w-full max-w-[420px] border border-[#ddd8cd] bg-[#f8f6f0] p-6 shadow-2xl sm:p-8">
          <div className="mb-5 grid h-10 w-10 place-items-center rounded-full bg-[#f1e5df] text-[#985c50]"><Trash2 size={17} /></div>
          <h2 id="delete-heading" className="font-serif text-2xl text-[#2b3d32]">{c.deleteTitle}</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#77766c]">{c.deleteBody}</p>
          {error && <p role="alert" className="mt-3 text-xs text-[#9a5147]">{error}</p>}
          <div className="mt-7 flex justify-end gap-2">
            <button type="button" onClick={() => { setDeleting(null); setError(''); }} className="border border-[#d9d5ca] px-4 py-2.5 text-xs text-[#656a61]">{c.cancel}</button>
            <button type="button" onClick={() => void deleteProduct(deleting)} className="bg-[#914f45] px-4 py-2.5 text-xs font-semibold text-[#fffaf3] hover:bg-[#793f37]">{c.deleteConfirm}</button>
          </div>
        </div>
      </div>}
    </div>
  );
}

function PageHeading({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children?: React.ReactNode }) {
  return <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="mb-2 text-[10px] font-semibold uppercase tracking-[.2em] text-[#9a8154]">{eyebrow}</p><h1 className="font-serif text-[30px] font-normal text-[#273c31] sm:text-[36px]">{title}</h1><p className="mt-2 text-sm text-[#858277]">{description}</p></div>{children}</div>;
}

function Metric({ label, value, icon: Icon, hint, accent = false }: { label: string; value: string | number; icon: typeof Box; hint?: string; accent?: boolean }) {
  return <article className={`relative min-h-[132px] overflow-hidden border p-4 sm:p-5 ${accent ? 'border-[#314a3c] bg-[#314a3c] text-[#f1eee4]' : 'border-[#e0dcd1] bg-[#fbfaf6] text-[#2c3e33]'}`}>
    <div className="flex items-start justify-between"><span className={`text-[10px] font-semibold uppercase tracking-[.13em] ${accent ? 'text-[#c7c2ad]' : 'text-[#858277]'}`}>{label}</span><Icon size={17} strokeWidth={1.6} className={accent ? 'text-[#d1c7aa]' : 'text-[#a0895e]'} /></div>
    <div className={`mt-5 break-words font-serif text-[22px] leading-tight sm:text-[32px] sm:leading-none ${accent ? 'text-[#fffaf0]' : 'text-[#2e4337]'}`}>{value}</div>
    {hint && <div className={`mt-3 text-[10px] ${accent ? 'text-[#c8c7b9]' : 'text-[#999487]'}`}>{hint}</div>}
    {accent && <div className="absolute -bottom-7 -end-4 h-24 w-24 rounded-full border border-[#ffffff20]" />}
  </article>;
}

function RecentOrder({ order, statusLabels, statusClass, c }: { order: Order; statusLabels: Record<string, string>; statusClass: Record<string, string>; c: Locale }) {
  const name = `${order.first_name} ${order.last_name}`.trim();
  return <div className="flex items-center gap-3 px-5 py-3.5 sm:px-6">
    <div className="grid h-9 w-9 shrink-0 place-items-center border border-[#e2ded4] bg-[#f2f0e8] font-serif text-sm text-[#657064]">{(order.first_name || 'M').slice(0, 1)}</div>
    <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><span className="truncate text-xs font-semibold text-[#435046]">{name || c.customer}</span><span className="hidden font-mono text-[10px] text-[#aaa495] sm:inline">#{order.order_number || order.id.slice(0, 7)}</span></div><div className="mt-1 truncate text-[10px] text-[#979286]">{order.wilaya}{order.commune ? ` · ${order.commune}` : ''}</div></div>
    <div className="text-end"><span className={`inline-block px-2 py-1 text-[9px] ${statusClass[order.status] || 'bg-[#ece9e1] text-[#77766e]'}`}>{statusLabels[order.status] || order.status}</span><div className="mt-1 font-mono text-[10px] text-[#646a60]">{money(order.total)}</div></div>
  </div>;
}

function OrderCard({ order, lang, c, colors, statusLabels, statusClass, busy, onStatus }: { order: Order; lang: 'ar' | 'fr'; c: Locale; colors: CatalogColor[]; statusLabels: Record<string, string>; statusClass: Record<string, string>; busy: boolean; onStatus: (value: string) => void }) {
  const entries = parseItems(order.items);
  const date = order.created_at ? new Intl.DateTimeFormat(lang === 'ar' ? 'ar-DZ' : 'fr-DZ', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(order.created_at)) : '—';
  return <article className="border border-[#e0dcd1] bg-[#fbfaf6]">
    <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-start">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="font-serif text-lg text-[#2c4034]">{c.order} #{order.order_number || order.id.slice(0, 8)}</h2>
          <span className={`px-2 py-1 text-[9px] ${statusClass[order.status] || 'bg-[#ece9e1] text-[#77766e]'}`}>{statusLabels[order.status] || order.status}</span>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div><p className="mb-1.5 text-[9px] font-bold uppercase tracking-[.16em] text-[#a09785]">{c.customer}</p><p className="text-xs font-semibold text-[#555e54]">{order.first_name} {order.last_name}</p><a dir="ltr" href={`tel:${order.phone}`} className="mt-1 inline-block text-xs text-[#86754e] no-underline hover:underline">{order.phone || '—'}</a></div>
          <div><p className="mb-1.5 text-[9px] font-bold uppercase tracking-[.16em] text-[#a09785]">{c.delivery}</p><p className="text-xs leading-relaxed text-[#62675e]">{order.address || '—'}{order.commune ? `, ${order.commune}` : ''}{order.wilaya ? `, ${order.wilaya}` : ''}</p></div>
          <div><p className="mb-1.5 text-[9px] font-bold uppercase tracking-[.16em] text-[#a09785]">{c.updatedAt}</p><p className="text-xs text-[#62675e]">{date}</p></div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-[#eeeae1] pt-3 lg:min-w-[230px] lg:flex-col lg:items-end lg:border-0 lg:pt-0">
        <div className="text-start lg:text-end"><p className="text-[9px] font-bold uppercase tracking-[.16em] text-[#a09785]">{c.total}</p><p className="mt-1 font-mono text-lg text-[#435644]">{money(order.total)}</p></div>
        <div className="relative">
          <select value={order.status} disabled={busy} onChange={event => onStatus(event.target.value)} aria-label={`${c.status}: ${order.order_number || order.id}`} className="min-w-[150px] appearance-none border border-[#dcd8cd] bg-[#f6f4ed] py-2.5 ps-3 pe-8 text-[11px] text-[#4c5b4e] outline-none transition-colors hover:border-[#aa9b7d] focus:border-[#9c8559] disabled:opacity-60">
            {statusOrder.map(value => <option key={value} value={value}>{statusLabels[value]}</option>)}
          </select><ChevronDown size={13} className="pointer-events-none absolute top-1/2 end-2.5 -translate-y-1/2 text-[#858276]" />
        </div>
      </div>
    </div>
    <div className="border-t border-[#e9e5dc] bg-[#f7f5ef] px-4 py-3 sm:px-5">
      <div className="mb-2 text-[9px] font-bold uppercase tracking-[.16em] text-[#a09785]">{c.items} · {entries.length}</div>
      {entries.length ? <div className="flex flex-wrap gap-2">{entries.map((item, index) => {
        const color = colors.find(option => option.id === item.color);
        const colorLabel = color ? (lang === 'ar' ? color.labelAr : color.labelFr) : item.color;
        return <span key={`${item.name}-${index}`} className="order-item-chip inline-flex max-w-full items-center gap-1.5 border border-[#e4e0d6] bg-[#fbfaf6] px-2.5 py-1.5 text-[10px] text-[#666b62]">{item.name || '—'}{item.size ? ` · ${c.size} ${item.size}` : ''}{colorLabel ? <> · <span aria-hidden="true" className="inline-block h-2.5 w-2.5 border border-black/15" style={{ backgroundColor: color?.hex ?? 'transparent' }} />{colorLabel}</> : ''} · {c.quantity} {item.qty ?? item.quantity ?? 1}</span>;
      })}</div> : <p className="text-[10px] text-[#969184]">—</p>}
    </div>
  </article>;
}

function EmptyPanel({ icon: Icon, title, detail, action }: { icon: typeof Box; title: string; detail: string; action?: React.ReactNode }) {
  return <div className="grid min-h-[280px] place-items-center border border-dashed border-[#d8d3c7] bg-[#f8f6f0] px-6 py-10 text-center"><div><span className="mx-auto grid h-12 w-12 place-items-center border border-[#ded9cd] bg-[#eeece4] text-[#97835a]"><Icon size={19} strokeWidth={1.5} /></span><h2 className="mt-4 font-serif text-xl text-[#465449]">{title}</h2><p className="mt-2 max-w-sm text-xs leading-relaxed text-[#8d897d]">{detail}</p>{action}</div></div>;
}

function ErrorNotice({ error, retry, retryLabel }: { error: string; retry: () => void; retryLabel: string }) {
  return <div role="alert" className="mb-5 flex flex-col justify-between gap-3 border border-[#e6cdc4] bg-[#f8eeea] px-4 py-3 sm:flex-row sm:items-center"><p className="text-xs text-[#8c4e43]">{error}</p><button type="button" onClick={retry} className="self-start border border-[#d8b8ae] px-3 py-2 text-[10px] font-semibold text-[#874d43] hover:bg-[#f3e3dd] sm:self-auto">{retryLabel}</button></div>;
}

function MetricSkeleton() {
  return <div aria-label="Loading" className="animate-pulse"><div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{[1, 2, 3, 4].map(key => <div key={key} className="h-[132px] border border-[#e0dcd1] bg-[#ebe8df]" />)}</div><div className="mt-8 grid gap-6 xl:grid-cols-[1.6fr_.8fr]"><div className="h-[330px] bg-[#ebe8df]" /><div className="h-[330px] bg-[#ebe8df]" /></div></div>;
}

function ProductSkeleton() {
  return <div aria-label="Loading" className="grid grid-cols-2 gap-3 animate-pulse sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">{[1, 2, 3, 4, 5].map(key => <div key={key} className="overflow-hidden border border-[#e0dcd1] bg-[#fbfaf6]"><div className="aspect-[4/5] bg-[#e8e5dc]" /><div className="space-y-3 p-4"><div className="h-3 w-3/4 bg-[#e8e5dc]" /><div className="h-3 w-1/3 bg-[#e8e5dc]" /><div className="h-8 bg-[#e8e5dc]" /></div></div>)}</div>;
}

function OrderSkeleton() {
  return <div aria-label="Loading" className="space-y-3 animate-pulse">{[1, 2, 3].map(key => <div key={key} className="h-[210px] border border-[#e0dcd1] bg-[#ebe8df]" />)}</div>;
}
