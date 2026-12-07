import { Switch, Route, Redirect, Router as WouterRouter, useLocation } from "wouter";
import Navbar from "@/components/Navbar";
import MoussaFooter from "@/components/MoussaFooter";
import HomePage from "@/pages/HomePage";
import ShopPage from "@/pages/ShopPage";
import ProductPage from "@/pages/ProductPage";
import CartPage from "@/pages/CartPage";
import CheckoutPage from "@/pages/CheckoutPage";
import LoginPage from "@/pages/LoginPage";
import AdminLoginPage from "@/pages/admin/AdminLoginPage";
import AdminDashboardPage from "@/pages/admin/AdminDashboardPage";
import NewProductPage from "@/pages/admin/NewProductPage";
import EditProductPage from "@/pages/admin/EditProductPage";
import StaticAdminNotice from "@/pages/admin/StaticAdminNotice";
import { IS_STATIC_STORE } from "@/lib/api";
import { CartProvider } from "@/context/CartContext";
import { CatalogSettingsProvider } from "@/context/CatalogSettingsContext";
import { LanguageProvider, useLang } from "@/context/LanguageContext";
import { SiteImagesProvider, useSiteImages } from "@/context/SiteImagesContext";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import FirstEntryLoader from "@/components/FirstEntryLoader";
import BrandIntro from "@/components/BrandIntro";

function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const { isRTL } = useLang();
  return (
    <div className="site-shell" dir={isRTL ? "rtl" : "ltr"}>
      <Navbar />
      {children}
      <MoussaFooter />
    </div>
  );
}

function AppRoutes() {
  return (
    <Switch>
      <Route path="/" component={() => <StorefrontLayout><HomePage /></StorefrontLayout>} />
      <Route path="/shop" component={() => <StorefrontLayout><ShopPage /></StorefrontLayout>} />
      <Route path="/product/:id" component={() => <StorefrontLayout><ProductPage /></StorefrontLayout>} />
      <Route path="/cart" component={CartPage} />
      <Route path="/checkout" component={() => <StorefrontLayout><CheckoutPage /></StorefrontLayout>} />
      <Route path="/login" component={() => <StorefrontLayout><LoginPage /></StorefrontLayout>} />
      {IS_STATIC_STORE && <Route path="/admin" nest component={StaticAdminNotice} />}
      {IS_STATIC_STORE && <Route path="/login/admin" component={StaticAdminNotice} />}
      <Route path="/login/admin" component={() => <Redirect to="/admin/login" replace />} />
      <Route path="/admin" component={() => <Redirect to="/admin/dashboard" replace />} />
      <Route path="/admin/login" component={AdminLoginPage} />
      <Route path="/admin/dashboard" component={AdminDashboardPage} />
      <Route path="/admin/products/new" component={NewProductPage} />
      <Route path="/admin/products/:id/edit" component={EditProductPage} />
    </Switch>
  );
}

type EntryExperienceProps = {
  introActive: boolean;
  introInteractive: boolean;
  introFailed: boolean;
  onIntroReady: () => void;
  onIntroError: () => void;
};

function AppContent(entryProps: EntryExperienceProps) {
  return (
    <LanguageProvider>
      <CatalogSettingsProvider>
        <CartProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <EntryExperience {...entryProps} />
          </WouterRouter>
        </CartProvider>
      </CatalogSettingsProvider>
    </LanguageProvider>
  );
}

function EntryExperience({
  introActive,
  introInteractive,
  introFailed,
  onIntroReady,
  onIntroError,
}: EntryExperienceProps) {
  const [location] = useLocation();
  const previousLocation = useRef(location);
  const isAdminRoute = location === "/admin" || location.startsWith("/admin/") || location === "/login/admin";
  const [introComplete, setIntroComplete] = useState(() =>
    isAdminRoute || window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [isRevealing, setIsRevealing] = useState(false);
  const previousScrollY = useRef(0);
  const previousFocus = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    if (previousLocation.current === location) return;
    previousLocation.current = location;
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [location]);

  useEffect(() => {
    if (isAdminRoute) setIntroComplete(true);
  }, [isAdminRoute]);

  useEffect(() => {
    if (introComplete || isAdminRoute) return;
    previousScrollY.current = window.scrollY;
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [introComplete, isAdminRoute]);

  const completeIntro = useCallback(() => {
    setIsRevealing(true);
    setIntroComplete(true);
    window.setTimeout(() => setIsRevealing(false), 2600);
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: previousScrollY.current, behavior: "auto" });
      if (previousFocus.current?.isConnected && previousFocus.current !== document.body) {
        previousFocus.current.focus({ preventScroll: true });
      }
    });
  }, []);

  useEffect(() => {
    if (introFailed && introInteractive && !introComplete) completeIntro();
  }, [introFailed, introInteractive, introComplete, completeIntro]);

  const routesVisible = introComplete || (introFailed && introInteractive);
  const revealSite = isRevealing || (introFailed && introInteractive);
  return (
    <>
      {routesVisible && (
        <div className={`mc-site-entry${revealSite ? " is-revealing" : ""}`}>
          <AppRoutes />
        </div>
      )}
      {!introComplete && !introFailed && !isAdminRoute && (
        <BrandIntro
          active={introActive}
          interactive={introInteractive}
          onReady={onIntroReady}
          onError={onIntroError}
          onComplete={completeIntro}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <SiteImagesProvider>
      <AppExperience />
    </SiteImagesProvider>
  );
}

function AppExperience() {
  const { images, isLoading: siteImagesLoading } = useSiteImages();
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
  const pathname = window.location.pathname;
  const routePath = basePath && pathname.startsWith(basePath)
    ? pathname.slice(basePath.length) || "/"
    : pathname;
  const isAdminRoute = routePath === "/admin" || routePath.startsWith("/admin/") || routePath === "/login/admin";
  const heroImageUrls = useMemo(
    () => [images.hero1, images.hero2, images.hero3],
    [images.hero1, images.hero2, images.hero3],
  );
  const [loaderComplete, setLoaderComplete] = useState(isAdminRoute);
  const [introReady, setIntroReady] = useState(false);
  const [introActive, setIntroActive] = useState(false);
  const [introFailed, setIntroFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const needsIntro = !isAdminRoute && !reducedMotion;

  const completeEntry = useCallback(() => {
    setLoaderComplete(true);
    if (!needsIntro || introFailed) return;
    if (introReady) setIntroActive(true);
    else setIntroFailed(true);
  }, [introFailed, introReady, needsIntro]);
  const markIntroReady = useCallback(() => setIntroReady(true), []);
  const markIntroError = useCallback(() => {
    setIntroFailed(true);
    setIntroReady(true);
  }, []);
  const waitForIntro = useCallback(() => {}, []);
  return (
    <>
      <AppContent
        introActive={introActive}
        introInteractive={loaderComplete}
        introFailed={introFailed}
        onIntroReady={markIntroReady}
        onIntroError={markIntroError}
      />
      {!loaderComplete && (
        <FirstEntryLoader
          introReady={!needsIntro || introReady || introFailed}
          heroImageUrls={heroImageUrls}
          siteImagesReady={isAdminRoute || !siteImagesLoading}
          onIntroStart={waitForIntro}
          onComplete={completeEntry}
        />
      )}
    </>
  );
}
