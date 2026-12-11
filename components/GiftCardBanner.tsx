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

/** Full-width promo block for page bodies (home, pricing, service pages). */
export function GiftCardSection({ placement, tint = true }: { placement: string; tint?: boolean }) {
  return (
    <section className={`wrap ${tint ? "py-14" : "pb-14"}`}>
      <div className="relative overflow-hidden rounded-[28px] bg-pink-tint border-2 border-dashed border-pink/50 p-8 md:p-10 flex flex-col md:flex-row md:items-center gap-6">
        <div className="text-5xl md:text-6xl shrink-0" aria-hidden>🎁</div>
        <div className="flex-1 flex flex-col gap-1">
          <p className="kick m-0">Holiday gift cards</p>
          <h2 className="disp text-[26px] md:text-[34px] m-0">Give the gift of <span className="accent">a clean dog.</span></h2>
          <p className="text-ink-soft m-0 text-lg">Good toward any mobile groom, salon visit, bath or de-shed. Buy online in about 30 seconds and it lands in their inbox.</p>
        </div>
        <a href={GIFT_CARD_URL} target="_blank" rel="noopener" className="btn btn-primary whitespace-nowrap"
           onClick={() => track("giftcard_click", { placement })}>Buy a gift card</a>
      </div>
    </section>
  );
}

/** Small inline link for CTAs and lists. */
export function GiftCardLink({ placement, className = "" }: { placement: string; className?: string }) {
  return (
    <a href={GIFT_CARD_URL} target="_blank" rel="noopener" className={className}
       onClick={() => track("giftcard_click", { placement })}>🎁 Buy a gift card</a>
  );
}
