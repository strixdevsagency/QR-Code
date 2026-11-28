'use client';

import React, { useState, useEffect } from 'react';
import { Header } from './layout/Header';
import { HeroSection } from './marketing/HeroSection';
import { QRGenerator } from './generator/QRGenerator';
import { BulkGenerator } from './generator/BulkGenerator';
import { QRPreview } from './preview/QRPreview';
import { QRScanner } from './scanner/QRScanner';
import { UseCasesSection } from './marketing/UseCasesSection';
import { ComparisonSection } from './marketing/ComparisonSection';
import { FAQSection } from './marketing/FAQSection';
import { ContactSection } from './marketing/ContactSection';
import { Footer } from './layout/Footer';
import { AdBanner } from './monetization/AdBanner';
import { UnifiedDashboard } from './dashboard/UnifiedDashboard';
import { AuthModal } from './AuthModal';
import { PricingModal } from './pricing/PricingModal';
import { QRResolverView } from './resolver/QRResolverView';
import { useAuth } from '../context/AuthContext';
import type {
  QRType,
  QRDesignOptions,
  WifiData,
  VCardData,
  WhatsappData,
  CryptoData,
  SavedQRCode,
  ExpiryMode,
  SmartRouteConfig,
} from '../types';
import type { FAQItem } from '../constants/faqs';
import { generatePayload } from '../utils/qrPayload';
import { generatePresetLogoSvg } from '../utils/presetBadges';

export interface HomeStudioProps {
  initialView?: 'generator' | 'bulk' | 'scanner';
  initialPayloadType?: QRType;
  customHero?: {
    badge?: string;
    title?: string;
    subtitle?: string;
  };
  pageContent?: {
    useCases?: { title?: string; subtitle?: string; keys?: string[] };
    faqs?: FAQItem[];
    faqSubtitle?: string;
  };
}

export const HomeStudio: React.FC<HomeStudioProps> = ({
  initialView = 'generator',
  initialPayloadType = 'url',
  customHero,
  pageContent,
}) => {
  const { updateUserTier } = useAuth();
  const [activeView, setActiveView] = useState<'generator' | 'bulk' | 'scanner' | 'dashboard' | 'admin'>(initialView);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'key' | 'forgot' | 'reset'>('login');
  const [isPricingModalOpen, setIsPricingModalOpen] = useState<boolean>(false);
  const [resolverCodeId, setResolverCodeId] = useState<string | null>(null);

  const handleOpenAuth = (mode: 'login' | 'register' | 'key' | 'forgot' | 'reset' = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const hash = window.location.hash || '';
      if (urlParams.get('reset') === 'true' || hash.includes('type=recovery')) {
        handleOpenAuth('reset');
      }
    }
  }, []);

  const [payloadType, setPayloadType] = useState<QRType>(initialPayloadType);
  const [urlValue, setUrlValue] = useState<string>('https://strixdevs.com');
  const [wifiData, setWifiData] = useState<WifiData>({
    ssid: '',
    password: '',
    encryption: 'WPA',
    hidden: false,
  });
  const [vcardData, setVcardData] = useState<VCardData>({
    firstName: '',
    lastName: '',
    company: '',
    title: '',
    phone: '',
    email: '',
    website: '',
    street: '',
    city: '',
    country: '',
  });
  const [whatsappData, setWhatsappData] = useState<WhatsappData>({ phone: '', message: '' });
  const [textValue, setTextValue] = useState<string>('Strix QR — Production-Grade Vector QR Engine');
  const [smsData, setSmsData] = useState<{ phone: string; message: string }>({ phone: '', message: '' });
  const [emailData, setEmailData] = useState({ email: '', subject: '', body: '' });
  const [cryptoData, setCryptoData] = useState<CryptoData>({ currency: 'BTC', address: '', amount: '' });

  const [expiryMode, setExpiryMode] = useState<ExpiryMode>('lifetime');
  const [timeLimitPreset, setTimeLimitPreset] = useState<string>('24h');
  const [pinProtected, setPinProtected] = useState<boolean>(false);
  const [pinCode, setPinCode] = useState<string>('');
  const [smartRouting, setSmartRouting] = useState<SmartRouteConfig>({ enabled: false });

  const [design, setDesign] = useState<QRDesignOptions>({
    dotsType: 'rounded',
    dotsColor: '#0f172a',
    dotsColorEnd: '#4f46e5',
    isGradient: false,
    gradientType: 'linear',
    cornerSquareType: 'extra-rounded',
    cornerSquareColor: '#0f172a',
    cornerDotType: 'dot',
    cornerDotColor: '#0f172a',
    backgroundColor: '#ffffff',
    margin: 8,
    logoUrl: undefined,
    logoSize: 0.26,
    validityTerm: 'lifetime',
  });

  const payload = generatePayload(payloadType, {
    url: urlValue,
    text: textValue,
    wifi: wifiData,
    vcard: vcardData,
    whatsapp: whatsappData,
    sms: smsData,
    email: emailData,
    crypto: cryptoData,
  });

  useEffect(() => {
    if (design.presetLogoId) {
      const updatedSvg = generatePresetLogoSvg(
        design.presetLogoId,
        design.dotsColor,
        design.backgroundColor,
        design.isGradient,
        design.dotsColorEnd,
        design.badgeColor
      );
      if (design.logoUrl !== updatedSvg) {
        setDesign((prev) => ({ ...prev, logoUrl: updatedSvg }));
      }
    }
  }, [
    design.presetLogoId,
    design.dotsColor,
    design.backgroundColor,
    design.isGradient,
    design.dotsColorEnd,
    design.badgeColor,
    design.logoUrl,
  ]);

  const handleAutoFixContrast = () => {
    setDesign((prev) => {
      const fixedSvg = prev.presetLogoId
        ? generatePresetLogoSvg(prev.presetLogoId, '#0f172a', '#ffffff', false)
        : prev.logoUrl;

      let targetCornerSquare = prev.cornerSquareType;
      const targetCornerDot = prev.cornerDotType;
      if (targetCornerSquare === 'square' && targetCornerDot === 'dot') {
        targetCornerSquare = 'extra-rounded';
      }

      return {
        ...prev,
        dotsColor: '#0f172a',
        cornerSquareColor: '#0f172a',
        cornerDotColor: '#0f172a',
        backgroundColor: '#ffffff',
        isGradient: false,
        badgeColor: undefined,
        customEyeColors: false,
        cornerSquareType: targetCornerSquare,
        cornerDotType: targetCornerDot,
        dotsType: prev.dotsType === 'dots' || prev.dotsType === 'classy' ? 'rounded' : prev.dotsType,
        margin: Math.max(prev.margin, 12),
        logoSize: prev.logoUrl ? 0.2 : 0.26,
        logoUrl: fixedSvg,
      };
    });
  };

  const handleLoadQRToGenerator = (savedQR: SavedQRCode) => {
    setPayloadType(savedQR.qrType);
    if (savedQR.qrType === 'url') setUrlValue(savedQR.payload);
    else setTextValue(savedQR.payload);
    setDesign(savedQR.design);
    setActiveView('generator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadScannedToGenerator = (rawPayload: string, type: QRType = 'url') => {
    setPayloadType(type);
    if (type === 'url') setUrlValue(rawPayload);
    else setTextValue(rawPayload);
    setActiveView('generator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (id: string) => {
    if (activeView !== 'generator') {
      setActiveView('generator');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div
      className={`bg-[#09090b] text-zinc-100 flex flex-col font-sans selection:bg-[#38bdf8]/20 selection:text-white ${
        activeView === 'dashboard' || activeView === 'admin' ? 'h-screen w-full overflow-hidden' : 'min-h-screen'
      }`}
    >
      {activeView !== 'dashboard' && activeView !== 'admin' && (
        <Header
          activeView={activeView}
          setActiveView={setActiveView}
          onOpenAuth={() => handleOpenAuth('login')}
          onOpenPricing={() => setIsPricingModalOpen(true)}
          onNavigateToSection={scrollToSection}
        />
      )}

      <main
        className={`flex-1 w-full mx-auto ${
          activeView === 'dashboard' || activeView === 'admin'
            ? 'h-full w-full overflow-hidden p-0 max-w-full m-0'
            : 'max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 pb-16'
        }`}
      >
        {activeView === 'generator' && (
          <>
            <HeroSection
              badge={customHero?.badge}
              title={customHero?.title}
              subtitle={customHero?.subtitle}
            />

            <AdBanner
              slotType="leaderboard"
              onOpenPricing={() => setIsPricingModalOpen(true)}
              className="w-full my-4"
            />

            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7">
                <QRGenerator
                  payloadType={payloadType}
                  setPayloadType={setPayloadType}
                  urlValue={urlValue}
                  setUrlValue={setUrlValue}
                  wifiData={wifiData}
                  setWifiData={setWifiData}
                  vcardData={vcardData}
                  setVcardData={setVcardData}
                  whatsappData={whatsappData}
                  setWhatsappData={setWhatsappData}
                  textValue={textValue}
                  setTextValue={setTextValue}
                  smsData={smsData}
                  setSmsData={setSmsData}
                  emailData={emailData}
                  setEmailData={setEmailData}
                  cryptoData={cryptoData}
                  setCryptoData={setCryptoData}
                  design={design}
                  setDesign={setDesign}
                  expiryMode={expiryMode}
                  setExpiryMode={setExpiryMode}
                  timeLimitPreset={timeLimitPreset}
                  setTimeLimitPreset={setTimeLimitPreset}
                  pinProtected={pinProtected}
                  setPinProtected={setPinProtected}
                  pinCode={pinCode}
                  setPinCode={setPinCode}
                  smartRouting={smartRouting}
                  setSmartRouting={setSmartRouting}
                  onOpenPricing={() => setIsPricingModalOpen(true)}
                  onOpenAuth={() => handleOpenAuth('login')}
                />
              </div>

              <div className="lg:col-span-5 flex flex-col items-center gap-6 lg:sticky lg:top-24">
                <QRPreview
                  payload={payload}
                  payloadType={payloadType}
                  design={design}
                  expiryMode={expiryMode}
                  timeLimitPreset={timeLimitPreset}
                  pinProtected={pinProtected}
                  pinCode={pinCode}
                  smartRouting={smartRouting}
                  onAutoFixContrast={handleAutoFixContrast}
                  onOpenAuth={() => handleOpenAuth('login')}
                  onOpenPricing={() => setIsPricingModalOpen(true)}
                  onTriggerDynamicResolver={(codeId) => setResolverCodeId(codeId)}
                />
                <AdBanner
                  slotType="rectangle"
                  onOpenPricing={() => setIsPricingModalOpen(true)}
                  className="w-full"
                />
              </div>
            </div>

            <UseCasesSection
              title={pageContent?.useCases?.title}
              subtitle={pageContent?.useCases?.subtitle}
              keys={pageContent?.useCases?.keys}
            />
            <ComparisonSection />

            <AdBanner
              slotType="in-feed"
              onOpenPricing={() => setIsPricingModalOpen(true)}
              className="w-full my-8"
            />

            <FAQSection faqs={pageContent?.faqs} subtitle={pageContent?.faqSubtitle} />
            <ContactSection />
          </>
        )}

        {activeView === 'bulk' && (
          <div className="mt-8">
            <BulkGenerator
              design={design}
              onOpenPricing={() => setIsPricingModalOpen(true)}
              onOpenAuth={handleOpenAuth}
              onOpenRedeemKey={() => handleOpenAuth('key')}
            />
          </div>
        )}

        {activeView === 'scanner' && (
          <div className="mt-8">
            <QRScanner onLoadToGenerator={handleLoadScannedToGenerator} />
          </div>
        )}

        {(activeView === 'dashboard' || activeView === 'admin') && (
          <UnifiedDashboard
            onLoadQRToGenerator={handleLoadQRToGenerator}
            onNavigateToGenerator={() => setActiveView('generator')}
            onOpenTestScan={(codeId) => setResolverCodeId(codeId)}
            onOpenPricing={() => setIsPricingModalOpen(true)}
            onLogout={() => setActiveView('generator')}
          />
        )}
      </main>

      {activeView !== 'dashboard' && activeView !== 'admin' && <Footer />}

      <AuthModal
        isOpen={isAuthModalOpen}
        defaultMode={authModalMode}
        onClose={() => setIsAuthModalOpen(false)}
      />

      <PricingModal
        isOpen={isPricingModalOpen}
        onClose={() => setIsPricingModalOpen(false)}
        onPlanSelected={(tier) => updateUserTier(tier)}
        onOpenAuth={() => handleOpenAuth('login')}
      />

      {resolverCodeId && (
        <QRResolverView
          codeId={resolverCodeId}
          onClose={() => setResolverCodeId(null)}
        />
      )}
    </div>
  );
};
