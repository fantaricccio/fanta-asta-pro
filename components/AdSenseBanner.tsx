"use client";

import { useEffect, useRef } from "react";

interface AdSenseBannerProps {
  adSlot?: string;
  className?: string;
}

export default function AdSenseBanner({
  adSlot = "",
  className = "",
}: AdSenseBannerProps) {
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!adSlot || pushedRef.current) return;
    try {
      pushedRef.current = true;
      ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
    } catch {
      // Ignora errori se AdBlock è attivo o se l'annuncio è in caricamento
    }
  }, [adSlot]);

  if (!adSlot) return null;

  return (
    <div className={`w-full overflow-hidden rounded-xl border border-slate-800/70 bg-slate-900/40 p-2 text-center ${className}`}>
      <div className="text-[9px] uppercase tracking-widest text-slate-500 mb-1">
        Pubblicità
      </div>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client="ca-pub-4558346421479409"
        data-ad-slot={adSlot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}