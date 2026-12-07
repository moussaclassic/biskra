import { useEffect, useMemo, useState } from "react";
import { Check, Plus, RefreshCw, Save, X } from "lucide-react";
import { useCatalogSettings } from "@/context/CatalogSettingsContext";
import { useLang } from "@/context/LanguageContext";
import type { CatalogCategory, CatalogColor } from "@/lib/api";

const copy = {
  fr: {
    eyebrow: "Référentiel de la maison", title: "Options du catalogue",
    description: "Les catégories, tailles et couleurs utilisées dans toute la boutique.",
    categories: "Catégories", colors: "Couleurs", addCategory: "Nouvelle catégorie",
    addColor: "Nouvelle couleur", arabic: "Nom en arabe", french: "Nom en français",
    slug: "Identifiant stable", sizes: "Tailles disponibles", addSize: "Ajouter une taille",
    fixedSizes: "Les tailles des catégories standard sont définies pour assurer la cohérence.",
    removeSize: "Retirer", hex: "Code hexadécimal", save: "Enregistrer les options",
    saving: "Enregistrement…", saved: "Options enregistrées.", loadError: "Impossible de charger les options.",
    retry: "Réessayer", saveError: "L’enregistrement a échoué.", required: "Complétez les deux noms et ajoutez au moins une taille.",
    invalidColor: "Saisissez un code couleur hexadécimal valide.", exists: "Cet identifiant existe déjà.",
    categoryName: "Nom de la catégorie", colorName: "Nom de la couleur", none: "Aucune catégorie disponible.",
  },
  ar: {
    eyebrow: "مرجع الدار", title: "خيارات الكتالوج",
    description: "الفئات والمقاسات والألوان المستخدمة في المتجر.",
    categories: "الفئات", colors: "الألوان", addCategory: "فئة جديدة",
    addColor: "لون جديد", arabic: "الاسم بالعربية", french: "الاسم بالفرنسية",
    slug: "المعرّف الثابت", sizes: "المقاسات المتاحة", addSize: "إضافة مقاس",
    fixedSizes: "مقاسات الفئات الأساسية ثابتة لضمان اتساق الخيارات.",
    removeSize: "إزالة", hex: "رمز اللون", save: "حفظ الخيارات",
    saving: "جارٍ الحفظ…", saved: "تم حفظ الخيارات.", loadError: "تعذر تحميل الخيارات.",
    retry: "إعادة المحاولة", saveError: "تعذر حفظ الخيارات.", required: "أكمل الاسمين وأضف مقاسًا واحدًا على الأقل.",
    invalidColor: "أدخل رمز لون سداسيًا صحيحًا.", exists: "هذا المعرّف مستخدم بالفعل.",
    categoryName: "اسم الفئة", colorName: "اسم اللون", none: "لا توجد فئات.",
  },
} as const;

const fieldClass = "mt-1.5 w-full border border-[#d9d5ca] bg-[#fbfaf6] px-3 py-2.5 text-sm text-[#39453c] outline-none focus:border-[#9c8559]";
const slugify = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const STANDARD_CATEGORY_IDS = new Set(["suits", "outerwear", "shirts", "accessories"]);

export default function CatalogOptionsPanel() {
  const { settings, loading, error, refresh, save } = useCatalogSettings();
  const { lang, isRTL } = useLang();
  const c = copy[lang];
  const [categories, setCategories] = useState<CatalogCategory[]>([]);
  const [colors, setColors] = useState<CatalogColor[]>([]);
  const [activeCategory, setActiveCategory] = useState("");
  const [categoryAr, setCategoryAr] = useState("");
  const [categoryFr, setCategoryFr] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [categorySizes, setCategorySizes] = useState("");
  const [colorAr, setColorAr] = useState("");
  const [colorFr, setColorFr] = useState("");
  const [colorHex, setColorHex] = useState("#");
  const [notice, setNotice] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const sourceCategories = useMemo(() => categories.length || !settings ? categories : settings.categories, [categories, settings]);
  const sourceColors = useMemo(() => colors.length || !settings ? colors : settings.colors, [colors, settings]);
  const selected = sourceCategories.find(item => item.id === activeCategory) ?? sourceCategories[0];
  const hasFixedSizes = selected ? STANDARD_CATEGORY_IDS.has(selected.id) : false;

  const syncFromSettings = (value = settings) => {
    if (!value) return;
    setCategories(value.categories.map(item => ({ ...item, sizes: [...item.sizes] })));
    setColors(value.colors.map(item => ({ ...item })));
    setActiveCategory(current => value.categories.some(item => item.id === current) ? current : value.categories[0]?.id ?? "");
  };

  useEffect(() => {
    if (settings && categories.length === 0 && settings.categories.length) syncFromSettings(settings);
  }, [settings]);

  const addCategory = () => {
    const id = slugify(categorySlug || categoryFr);
    const sizes = Array.from(new Set(categorySizes.split(",").map(value => value.trim()).filter(Boolean)));
    if (!categoryAr.trim() || !categoryFr.trim() || !id || sizes.length === 0) { setFormError(c.required); return; }
    if (sourceCategories.some(item => item.id === id)) { setFormError(c.exists); return; }
    const next = [...sourceCategories, { id, labelAr: categoryAr.trim(), labelFr: categoryFr.trim(), sizes }];
    setCategories(next);
    setActiveCategory(id);
    setCategoryAr(""); setCategoryFr(""); setCategorySlug(""); setCategorySizes(""); setFormError(""); setNotice("");
  };

  const addColor = () => {
    const id = slugify(colorFr);
    if (!colorAr.trim() || !colorFr.trim()) { setFormError(c.required); return; }
    if (!/^#[0-9a-fA-F]{6}$/.test(colorHex)) { setFormError(c.invalidColor); return; }
    if (sourceColors.some(item => item.id === id)) { setFormError(c.exists); return; }
    setColors([...sourceColors, { id, labelAr: colorAr.trim(), labelFr: colorFr.trim(), hex: colorHex.toUpperCase() }]);
    setColorAr(""); setColorFr(""); setColorHex("#"); setFormError(""); setNotice("");
  };

  const saveSettings = async () => {
    if (!settings) return;
    setSaving(true); setFormError(""); setNotice("");
    try {
      const result = await save({ categories: sourceCategories, colors: sourceColors });
      setCategories(result.categories.map(item => ({ ...item, sizes: [...item.sizes] })));
      setColors(result.colors.map(item => ({ ...item })));
      setNotice(c.saved);
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : c.saveError);
    } finally { setSaving(false); }
  };

  const updateSizes = (sizes: string[]) => {
    if (!selected) return;
    if (STANDARD_CATEGORY_IDS.has(selected.id)) return;
    if (sizes.length === 0) { setFormError(c.required); return; }
    setCategories(sourceCategories.map(item => item.id === selected.id ? { ...item, sizes } : item));
    setNotice(""); setFormError("");
  };

  return <section dir={isRTL ? "rtl" : "ltr"}>
    <header className="mb-7">
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-[.2em] text-[#9a8154]">{c.eyebrow}</p>
      <h1 className="font-serif text-[30px] text-[#273c31] sm:text-[36px]">{c.title}</h1>
      <p className="mt-2 text-sm text-[#858277]">{c.description}</p>
    </header>
    {loading && !settings ? <div aria-busy="true" className="space-y-3 border border-[#e0dcd1] bg-[#fbfaf6] p-5"><div className="h-5 w-1/3 animate-pulse bg-[#e9e5db]" /><div className="h-24 animate-pulse bg-[#e9e5db]" /></div>
      : error && !settings ? <div className="border border-[#e3d5cf] bg-[#fbf5f1] p-5 text-sm text-[#8d5146]"><p>{c.loadError} {error}</p><button type="button" onClick={() => void refresh().then(syncFromSettings).catch(() => undefined)} className="mt-4 inline-flex items-center gap-2 border border-[#d7c5bc] px-3 py-2 text-xs"><RefreshCw size={13} />{c.retry}</button></div>
      : settings && <>
        <div className="grid gap-5 xl:grid-cols-2">
          <article className="border border-[#e0dcd1] bg-[#fbfaf6]">
            <div className="border-b border-[#e9e5dc] px-5 py-4"><h2 className="font-serif text-xl text-[#2d4337]">{c.categories}</h2></div>
            <div className="p-5">
              {sourceCategories.length ? <div className="mb-5 flex flex-wrap gap-2">
                {sourceCategories.map(item => <button key={item.id} type="button" onClick={() => setActiveCategory(item.id)} className={`min-h-11 max-w-full border px-3 py-2 text-xs transition-colors ${selected?.id === item.id ? "border-[#a48652] bg-[#eee8dc] text-[#324638]" : "border-[#dedacf] text-[#77766c]"}`}>{lang === "ar" ? item.labelAr : item.labelFr}<span className="ms-2 font-mono text-[10px] opacity-60">{item.sizes.length}</span></button>)}
              </div> : <p className="mb-5 text-sm text-[#8b877b]">{c.none}</p>}
              {selected && <div className="mb-6 border-t border-[#eeeae1] pt-4">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.14em] text-[#918b7e]">{c.sizes} · {lang === "ar" ? selected.labelAr : selected.labelFr}</p>
                <div className="flex flex-wrap gap-2">{selected.sizes.map(size => <span key={size} className="inline-flex min-h-10 items-center gap-2 border border-[#dedacf] bg-[#f5f2eb] px-2.5 py-1.5 text-xs text-[#4e574f]">{size}{!hasFixedSizes && <button type="button" aria-label={`${c.removeSize} ${size}`} onClick={() => updateSizes(selected.sizes.filter(value => value !== size))} className="grid h-8 w-8 place-items-center text-[#9a6156]"><X size={14} /></button>}</span>)}</div>
                {hasFixedSizes
                  ? <p className="mt-3 text-xs text-[#858277]">{c.fixedSizes}</p>
                  : <form className="mt-3 flex gap-2" onSubmit={event => { event.preventDefault(); const input = event.currentTarget.elements.namedItem("size") as HTMLInputElement; const value = input.value.trim(); if (value && !selected.sizes.includes(value)) updateSizes([...selected.sizes, value]); input.value = ""; }}>
                    <input name="size" className={fieldClass + " mt-0"} aria-label={c.addSize} placeholder={c.addSize} />
                    <button className="grid h-12 w-12 shrink-0 place-items-center bg-[#314a3c] text-[#f7f3e9]" aria-label={c.addSize}><Plus size={16} /></button>
                  </form>}
              </div>}
              <div className="border-t border-[#eeeae1] pt-5">
                <h3 className="mb-3 text-xs font-semibold text-[#4d574e]">{c.addCategory}</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-[10px] text-[#858277]">{c.arabic}<input value={categoryAr} onChange={e => setCategoryAr(e.target.value)} className={fieldClass} dir="rtl" /></label>
                  <label className="text-[10px] text-[#858277]">{c.french}<input value={categoryFr} onChange={e => { setCategoryFr(e.target.value); setCategorySlug(slugify(e.target.value)); }} className={fieldClass} /></label>
                  <label className="text-[10px] text-[#858277]">{c.slug}<input value={categorySlug} onChange={e => setCategorySlug(slugify(e.target.value))} className={fieldClass} /></label>
                  <label className="text-[10px] text-[#858277]">{c.sizes}<input value={categorySizes} onChange={e => setCategorySizes(e.target.value)} className={fieldClass} /></label>
                </div>
                <button type="button" onClick={addCategory} className="mt-3 inline-flex min-h-11 items-center gap-2 border border-[#cfc8b8] px-3 py-2 text-xs font-semibold text-[#485647] hover:bg-[#f1eee6]"><Plus size={14} />{c.addCategory}</button>
              </div>
            </div>
          </article>

          <article className="border border-[#e0dcd1] bg-[#fbfaf6]">
            <div className="border-b border-[#e9e5dc] px-5 py-4"><h2 className="font-serif text-xl text-[#2d4337]">{c.colors}</h2></div>
            <div className="p-5">
              <div className="catalog-color-grid grid grid-cols-2 gap-2 sm:grid-cols-3">{sourceColors.map(color => <div key={color.id} className="flex min-w-0 items-center gap-2 border border-[#eeeae1] px-2.5 py-2"><span className="h-5 w-5 shrink-0 border border-black/10" style={{ backgroundColor: color.hex }} /><span className="truncate text-xs text-[#4e574f]">{lang === "ar" ? color.labelAr : color.labelFr}</span><span className="ms-auto shrink-0 font-mono text-[9px] text-[#999487]">{color.hex}</span></div>)}</div>
              <div className="mt-6 border-t border-[#eeeae1] pt-5">
                <h3 className="mb-3 text-xs font-semibold text-[#4d574e]">{c.addColor}</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-[10px] text-[#858277]">{c.arabic}<input value={colorAr} onChange={e => setColorAr(e.target.value)} className={fieldClass} dir="rtl" /></label>
                  <label className="text-[10px] text-[#858277]">{c.french}<input value={colorFr} onChange={e => setColorFr(e.target.value)} className={fieldClass} /></label>
                  <label className="text-[10px] text-[#858277]">{c.hex}<span className="flex gap-2"><input value={colorHex} onChange={e => setColorHex(e.target.value)} className={fieldClass} pattern="^#[0-9a-fA-F]{6}$" /><input type="color" value={/^#[0-9a-fA-F]{6}$/.test(colorHex) ? colorHex : "#6b705c"} onChange={e => setColorHex(e.target.value.toUpperCase())} aria-label={c.hex} className="mt-1.5 h-[42px] w-12 border border-[#d9d5ca] bg-[#fbfaf6] p-1" /></span></label>
                </div>
                <button type="button" onClick={addColor} className="mt-3 inline-flex min-h-11 items-center gap-2 border border-[#cfc8b8] px-3 py-2 text-xs font-semibold text-[#485647] hover:bg-[#f1eee6]"><Plus size={14} />{c.addColor}</button>
              </div>
            </div>
          </article>
        </div>
        {(formError || notice) && <div role={formError ? "alert" : "status"} className={`mt-4 border px-4 py-3 text-xs ${formError ? "border-[#e3d5cf] bg-[#fbf5f1] text-[#8d5146]" : "border-[#d6e2d7] bg-[#edf3ed] text-[#3d6549]"}`}>{formError || notice}</div>}
        <div className="mt-5 flex justify-end"><button type="button" onClick={() => void saveSettings()} disabled={saving} className="inline-flex min-h-12 items-center justify-center gap-2 bg-[#2d493b] px-5 py-3 text-xs font-semibold text-[#f7f3e9] disabled:opacity-60"><Save size={14} />{saving ? c.saving : c.save}<Check size={14} /></button></div>
      </>}
  </section>;
}
