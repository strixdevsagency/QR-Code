'use client';

import React, { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export const AdSenseAutoManager: React.FC = () => {
  const { user } = useAuth();
  const isPro = user?.tier === 'pro' || user?.tier === 'enterprise';

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (isPro) {
      // 1. Pro Tier Active: Suppress all AdSense Auto Ads & Requests
      try {
        // @ts-ignore
        window.adsbygoogle = window.adsbygoogle || [];
        // @ts-ignore
        window.adsbygoogle.pauseAdRequests = 1;
      } catch {
        // ignore
      }

      // Remove the global AdSense script from DOM so it cannot run Auto Ads
      const script = document.querySelector('script[src*="pagead2.googlesyndication.com"]');
      if (script) {
        script.remove();
      }

      // Mark body with pro tier class to prevent any lingering injected ad elements
      document.body.classList.add('strix-pro-tier');
    } else {
      // 2. Free / Guest Mode: Ensure AdSense script is active for Auto Ads & Slots
      document.body.classList.remove('strix-pro-tier');

      try {
        // @ts-ignore
        if (window.adsbygoogle && window.adsbygoogle.pauseAdRequests) {
          // @ts-ignore
          delete window.adsbygoogle.pauseAdRequests;
        }
      } catch {
        // ignore
      }

      const existingScript = document.querySelector('script[src*="pagead2.googlesyndication.com"]');
      if (!existingScript) {
        const pubId = process.env.NEXT_PUBLIC_ADSENSE_PUB_ID || 'ca-pub-9387112526186086';
        const script = document.createElement('script');
        script.async = true;
        script.crossOrigin = 'anonymous';
        script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${pubId}`;
        document.head.appendChild(script);
      }
    }
  }, [isPro]);

  return null;
};
