import type { Lang } from "@/context/LanguageContext";

export const adminProductCopy: Record<Lang, {
  back: string;
  newTitle: string;
  editTitle: string;
  name: string;
  price: string;
  category: string;
  description: string;
  sizes: string;
  incompatibleSizes: string;
  removeSize: string;
  colors: string;
  images: string;
  main: string;
  new: string;
  upload: string;
  addImages: string;
  create: string;
  creating: string;
  save: string;
  saving: string;
  cancel: string;
}> = {
  ar: {
    back: "العودة إلى لوحة الإدارة",
    newTitle: "إضافة منتج جديد",
    editTitle: "تعديل المنتج",
    name: "اسم المنتج",
    price: "السعر (دج)",
    category: "الفئة",
    description: "الوصف",
    sizes: "المقاسات المتاحة",
    incompatibleSizes: "هذه المقاسات لا تناسب الفئة الحالية. أزلها قبل الحفظ:",
    removeSize: "إزالة المقاس",
    colors: "الألوان المتاحة",
    images: "صور المنتج",
    main: "الصورة الرئيسية",
    new: "جديد",
    upload: "اضغط لرفع الصور",
    addImages: "إضافة صور أخرى",
    create: "إنشاء المنتج",
    creating: "جارٍ رفع الصور وإنشاء المنتج…",
    save: "حفظ التغييرات",
    saving: "جارٍ الحفظ…",
    cancel: "إلغاء",
  },
  fr: {
    back: "Retour au tableau de bord",
    newTitle: "Ajouter un produit",
    editTitle: "Modifier le produit",
    name: "Nom du produit",
    price: "Prix (DA)",
    category: "Catégorie",
    description: "Description",
    sizes: "Tailles disponibles",
    incompatibleSizes: "Ces tailles ne correspondent pas à la catégorie. Supprimez-les avant d’enregistrer :",
    removeSize: "Supprimer la taille",
    colors: "Couleurs disponibles",
    images: "Images du produit",
    main: "Principale",
    new: "Nouvelle",
    upload: "Choisir des images",
    addImages: "Ajouter des images",
    create: "Créer le produit",
    creating: "Téléversement et création…",
    save: "Enregistrer les modifications",
    saving: "Enregistrement…",
    cancel: "Annuler",
  },
};
