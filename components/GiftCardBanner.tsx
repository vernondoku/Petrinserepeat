"use client";
import { useEffect, useState } from "react";
import { track } from "@/lib/tracking";

// Holiday gift card banner. Square gift card checkout. Remove or date-gate after the season.
export const GIFT_CARD_URL = "https://app.squareup.com/gift/9EE54BTFSR4ZC/order";
const KEY = "prr-giftcard-banner-dismissed";

export default function GiftCardBanner() {
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    try { setHidden(sessionStorage.getItem(KEY) === "1"); } catch { setHidden(false); }
  }, []);
  if (hidden) return null;
  const dismiss = () => { try { sessionStorage.setItem(KEY, "1"); } catch {} setHidden(true); };
  return (
    <div className="bg-pink text-white text-[14px] md:text-[15px]" role="region" aria-label="Holiday gift cards">
      <div className="wrap flex items-center justify-center gap-3 py-2 pr-10 relative text-center">
        <span aria-hidden>🎁</span>
        <p className="m-0 font-semibold">
          Holiday gift cards are here — give a groom, a bath or a de-shed.{" "}
          <a href={GIFT_CARD_URL} target="_blank" rel="noopener" onClick={() => track("giftcard_banner_click")}
             className="underline underline-offset-2 decoration-2 hover:text-pink-soft whitespace-nowrap">
            Buy a gift card →
          </a>
        </p>
        <button type="button" onClick={dismiss} aria-label="Dismiss"
          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full hover:bg-white/15 text-white text-lg leading-none">×</button>
      </div>
    </div>
  );
}
