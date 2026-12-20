"use client";
import { useMemo, useState } from "react";
import { site } from "@/data/site";
import { track } from "@/lib/tracking";

/**
 * Quote estimator. Every number comes from the MoeGo catalog as recorded in data/site.ts
 * (mobilePricing / salonPricing / travelFee). Nothing here is estimated or made up.
 * Groom-time ranges per breed family are intentionally absent until Vern supplies them.
 */

type Where = "mobile" | "salon";
type Service = "bath" | "deshed" | "haircut" | "fff";
type Coat = "flat" | "double" | "curly" | "drop";
type TierKey = "small" | "medium" | "large" | "xl";

const TIERS: Record<Where, { key: TierKey; label: string; min: number; max: number }[]> = {
  mobile: [
    { key: "small", label: "Small", min: 1, max: 22 },
    { key: "medium", label: "Medium", min: 23, max: 57 },
    { key: "large", label: "Large", min: 58, max: 80 },
    { key: "xl", label: "Extra large", min: 81, max: 120 },
  ],
  salon: [
    { key: "small", label: "Small", min: 1, max: 22 },
    { key: "medium", label: "Medium", min: 23, max: 57 },
    { key: "large", label: "Large", min: 58, max: 99 },
    { key: "xl", label: "X-large", min: 100, max: 150 },
  ],
};

// Rates (from data/site.ts rate cards)
const RATES = {
  mobile: {
    bath: { small: 100, medium: 120, large: 140, xl: 165 } as Record<TierKey, number>,
    deshedHourly: { small: 130, medium: 130, large: 170, xl: null } as Record<TierKey, number | null>,
    haircutHourly: { standard: 130, oodle: 140, double: 170 },
    fffHourly: { standard: 130, oodle: 140 },
    travel: site.travelFee,
  },
  salon: {
    bath: { small: 70, medium: 90, large: 100, xl: 125 } as Record<TierKey, number>,
    deshedHourly: { small: 100, medium: 100, large: 140, xl: 140 } as Record<TierKey, number | null>,
    haircutHourly: { standard: 100, oodle: 120 },
    fffHourly: { standard: 100, oodle: 120 },
    travel: 0,
  },
};

const LADDER = [1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 3];
const money = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);

const SERVICES: { key: Service; t: string; d: string }[] = [
  { key: "bath", t: "Bath & brush", d: "Flat coats. Fixed price." },
  { key: "deshed", t: "De-shed", d: "Double coats. Hourly." },
  { key: "haircut", t: "Haircut", d: "Full groom. Hourly." },
  { key: "fff", t: "Face, feet & fanny", d: "Tidy-up. Hourly." },
];
const COATS: { key: Coat; t: string; d: string }[] = [
  { key: "flat", t: "Flat / short", d: "Pitties, Boxers, Beagles" },
  { key: "double", t: "Double", d: "Huskies, Goldens, Labs" },
  { key: "curly", t: "Curly / doodle", d: "Poodles, Doodles, Bichons" },
  { key: "drop", t: "Drop / wire", d: "Shih Tzus, Yorkies, Schnauzers" },
];

export default function QuoteEstimator({ placement = "pricing", compact = false, lockWhere }: { placement?: string; compact?: boolean; lockWhere?: Where }) {
  const [whereState, setWhere] = useState<Where>(lockWhere ?? "mobile");
  const where: Where = lockWhere ?? whereState;
  const [service, setService] = useState<Service>("haircut");
  const [coat, setCoat] = useState<Coat>("curly");
  const [lbs, setLbs] = useState(32);

  const tiers = TIERS[where];
  const tier = tiers.find((t) => lbs >= t.min && lbs <= t.max) ?? tiers[tiers.length - 1];
  const r = RATES[where];
  const oodle = coat === "curly";

  // Resolve mismatches honestly instead of showing a price for a service we wouldn't do.
  const redirect = useMemo(() => {
    if (service === "bath" && coat === "double") return { to: "deshed" as Service, why: "Bath & brush is for flat coats. Double coats get a de-shed so the undercoat actually comes out." };
    if (service === "bath" && (coat === "curly" || coat === "drop")) return { to: "haircut" as Service, why: "Curly and drop coats need a haircut, not just a bath — a bath alone on these coats leads to matting." };
    if (service === "deshed" && (coat === "curly" || coat === "drop")) return { to: "haircut" as Service, why: "De-shed is for double coats. Curly and drop coats are a haircut." };
    if (service === "deshed" && coat === "flat") return { to: "bath" as Service, why: "Flat coats don't need a de-shed — a bath & brush out pulls the loose hair." };
    return null;
  }, [service, coat]);
  const eff: Service = redirect ? redirect.to : service;

  type Line = { label: string; amt: number; chip?: string };
  const lines: Line[] = [];
  let hourly: number | null = null;
  let headline = "";
  let fixed = false;
  let unavailable: string | null = null;

  if (eff === "bath") {
    const p = r.bath[tier.key];
    lines.push({ label: `Flat-coat bath & brush out — ${tier.label}`, amt: p });
    fixed = true;
  } else if (eff === "deshed") {
    const h = r.deshedHourly[tier.key];
    if (h == null) {
      unavailable = "Mobile de-sheds top out at 80 lb. Dogs over that — and giant de-shed breeds like Bernese, Pyrenees, Newfies and St. Bernards — are groomed in the salon.";
    } else {
      hourly = h;
      lines.push({ label: `Double-coat de-shed — ${tier.key === "large" || tier.key === "xl" ? "Large" : "Small / medium"} · first hour`, amt: h, chip: "1 hr minimum" });
    }
  } else if (eff === "haircut") {
    const hc = r.haircutHourly as { standard: number; oodle: number; double?: number };
    hourly = coat === "double" && hc.double != null ? hc.double : oodle ? hc.oodle : hc.standard;
    lines.push({ label: `${oodle ? "Oodle" : "Full service"} groom · first hour`, amt: hourly, chip: "1 hr minimum" });
  } else {
    hourly = oodle ? r.fffHourly.oodle : r.fffHourly.standard;
    lines.push({ label: `Face, feet & fanny${oodle ? " (oodle)" : ""} · first hour`, amt: hourly, chip: "1 hr minimum" });
  }
  const base = lines.reduce((s, l) => s + l.amt, 0);
  const travel = !unavailable && where === "mobile" ? r.travel : 0;
  headline = unavailable ? "Salon only" : fixed ? money(base) : `from ${money(base)}/hr`;

  const whereLabel = where === "mobile" ? "Mobile" : "Salon";
  const svcLabel = eff === "bath" ? "bath & brush out" : eff === "deshed" ? "de-shed" : eff === "haircut" ? "haircut" : "face, feet & fanny";
  const coatLabel = COATS.find((c) => c.key === coat)!.t;
  const bookHref = site.booking[unavailable ? "salon" : where];

  const seg = (on: boolean) =>
    `text-left rounded-[14px] border-2 px-3.5 py-3 cursor-pointer transition ${on ? "border-pink bg-pink-tint shadow-[0_6px_18px_rgba(229,48,141,.15)]" : "border-navy/10 bg-white hover:border-navy/25"}`;

  return (
    <div className={`grid gap-7 items-start ${compact ? "" : "lg:grid-cols-[1.15fr_.85fr]"}`} id="estimate">
      <div className="card p-6 md:p-7">
        {!lockWhere && (<>
        <p className="font-extrabold text-navy text-[17px] mb-3">Where?</p>
        <div className="grid sm:grid-cols-2 gap-2.5 mb-6">
          <button type="button" className={seg(where === "mobile")} aria-pressed={where === "mobile"} onClick={() => { setWhere("mobile"); track("estimator_change", { field: "where", value: "mobile", placement }); }}>
            <strong className="block font-extrabold text-navy text-[15px]">🚐 Mobile — we come to you</strong>
            <span className="text-[12.5px] text-ink-soft">Van in your driveway. <b className="text-navy">{money(site.travelFee)} travel fee</b> on every visit.</span>
          </button>
          <button type="button" className={seg(where === "salon")} aria-pressed={where === "salon"} onClick={() => { setWhere("salon"); track("estimator_change", { field: "where", value: "salon", placement }); }}>
            <strong className="block font-extrabold text-navy text-[15px]">🏠 Salon — North Kansas City</strong>
            <span className="text-[12.5px] text-ink-soft">2030 Swift St. Lower hourly rates.</span>
          </button>
        </div>
        </>)}
        {lockWhere === "mobile" && <p className="text-[13px] text-ink-soft -mt-1 mb-5">Mobile pricing. <b className="text-navy">{money(site.travelFee)} travel fee</b> on every visit. <a href="/salon-grooming/#estimate" className="underline">Salon rates are lower →</a></p>}
        {lockWhere === "salon" && <p className="text-[13px] text-ink-soft -mt-1 mb-5">Salon pricing at 2030 Swift St. <a href="/mobile-grooming/#estimate" className="underline">Want us to come to you? Mobile rates →</a></p>}

        <p className="font-extrabold text-navy text-[17px] mb-3">What does your dog need?</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-6">
          {SERVICES.map((s) => (
            <button type="button" key={s.key} className={seg(service === s.key)} aria-pressed={service === s.key} onClick={() => { setService(s.key); track("estimator_change", { field: "service", value: s.key, placement }); }}>
              <strong className="block font-extrabold text-navy text-[15px]">{s.t}</strong>
              <span className="text-[12.5px] text-ink-soft">{s.d}</span>
            </button>
          ))}
        </div>

        <p className="font-extrabold text-navy text-[17px] mb-3">What kind of coat?</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-6">
          {COATS.map((c) => (
            <button type="button" key={c.key} className={seg(coat === c.key)} aria-pressed={coat === c.key} onClick={() => { setCoat(c.key); track("estimator_change", { field: "coat", value: c.key, placement }); }}>
              <strong className="block font-extrabold text-navy text-[15px]">{c.t}</strong>
              <span className="text-[12.5px] text-ink-soft">{c.d}</span>
            </button>
          ))}
        </div>

        <label htmlFor={`lbs-${placement}`} className="font-extrabold text-navy text-[17px] mb-2 flex justify-between items-baseline gap-3">
          <span>How much does your dog weigh?</span>
          <output className="text-pink whitespace-nowrap">{lbs < 23 ? "🐕‍🦺" : lbs < 58 ? "🐶" : "🐕"} {lbs} lb · {tier.label}</output>
        </label>
        <input id={`lbs-${placement}`} type="range" min={1} max={tiers[tiers.length - 1].max} value={Math.min(lbs, tiers[tiers.length - 1].max)} onChange={(e) => setLbs(Number(e.target.value))}
          className="w-full accent-pink h-9 cursor-pointer" aria-valuetext={`${lbs} pounds, ${tier.label}`} />
        <div className="grid grid-cols-4 gap-1.5 mb-2" role="group" aria-label="Size">
          {tiers.map((t) => (
            <button type="button" key={t.key} aria-pressed={t.key === tier.key} onClick={() => setLbs(Math.round((t.min + t.max) / 2))}
              className={`rounded-xl px-1 py-2 text-[13px] leading-tight grid border-2 ${t.key === tier.key ? "bg-sun-soft border-sun text-navy font-extrabold" : "border-transparent text-ink-soft hover:bg-cloud"}`}>
              {t.label}<small className="text-[11px]">{t.min}–{t.max} lb</small>
            </button>
          ))}
        </div>
        <p className="text-[12.5px] text-ink-soft leading-relaxed mt-3 mb-0">
          Giant de-shed breeds (Bernese, Pyrenees, Newfies, St. Bernards) are salon-only. Standard and giant doodles are groomed in the van at a summer-cut length or shorter.
        </p>
      </div>

      <div className="bg-navy text-white rounded-[20px] p-6 md:p-7 lg:sticky lg:top-24 shadow-lift" aria-live="polite">
        <p className="kick !text-[#9fb3d9] m-0">Your estimate</p>
        <div className="disp !text-white text-[52px] md:text-[56px] mt-1 mb-1">{headline}</div>
        {!unavailable && (
          <span className={`inline-block font-extrabold text-[13px] rounded-full px-3 py-1 mb-2 ${hourly ? "bg-sun-soft text-navy" : "bg-white/15 text-white"}`}>
            {hourly ? "Hourly pricing" : "Fixed price"}
          </span>
        )}
        <p className="text-[#dfe6f5] text-[15px] m-0 mb-4">{whereLabel} {svcLabel} · {coatLabel} · {tier.label} ({tier.min}–{tier.max} lb)</p>

        {redirect && (
          <p className="text-[13px] bg-sun-soft text-navy rounded-xl px-3 py-2.5 mb-3 leading-snug"><b>Heads up:</b> {redirect.why} Estimate below is for the {svcLabel}.</p>
        )}

        {unavailable ? (
          <p className="text-[14px] text-[#dfe6f5] leading-relaxed">{unavailable}</p>
        ) : (
          <>
            {lines.map((l) => (
              <div key={l.label} className="flex justify-between items-center gap-3 bg-white/10 rounded-[10px] px-3 py-2.5 mb-1.5 text-[14px]">
                <span>{l.label}{l.chip && <span className="ml-2 inline-block bg-sun-soft text-navy font-extrabold text-[11px] rounded-full px-2 py-0.5 align-middle">{l.chip}</span>}</span>
                <strong className="font-extrabold">{money(l.amt)}</strong>
              </div>
            ))}
            <div className="flex justify-between items-center gap-3 bg-pink rounded-[10px] px-3 py-2.5 mt-2 text-[15px]">
              <span>{fixed ? "Fixed price. That's the number." : "Base price you'll see at booking"}</span>
              <strong className="font-extrabold">{money(base)}{!fixed ? "/hr" : ""}</strong>
            </div>
            {travel > 0 && (
              <div className="flex justify-between items-center gap-3 bg-sun-soft text-navy rounded-[10px] px-3 py-2.5 mt-1.5 text-[13.5px] leading-snug">
                <span><b>Plus a {money(travel)} travel fee</b> on every mobile visit. It&rsquo;s not in the number above &mdash; it&rsquo;s added to your invoice.</span>
                <strong className="font-extrabold whitespace-nowrap">+{money(travel)}</strong>
              </div>
            )}

            {hourly && (
              <>
                <p className="text-[12.5px] text-[#9fb3d9] font-semibold mt-4 mb-1.5">If the groom runs long — {money(hourly)}/hr, billed in 15-min steps ({money(hourly / 4)} each):</p>
                <div className="grid grid-cols-4 gap-1.5">
                  {LADDER.map((h) => (
                    <div key={h} className={`bg-white/10 rounded-lg py-2 px-1 text-center text-[12.5px] ${h === 1 ? "outline outline-2 outline-sun" : ""}`}>
                      {h} hr<b className="block text-[14px]">{money(hourly! * h)}</b>
                    </div>
                  ))}
                </div>
                <p className="text-[13px] text-[#c9d4ea] leading-relaxed mt-3.5 mb-0">
                  Matting, coat length, behavior and the cut you want all add time. You book at the base price; your groomer sets the final time and price when the groom is done, and we talk to you first if it&rsquo;s running long.
                </p>
              </>
            )}
            {fixed && (
              <p className="text-[13px] text-[#c9d4ea] leading-relaxed mt-3.5 mb-0">
                <b className="text-white">No surprises on a bath.</b> If the coat turns out to need de-shedding or de-matting, your groomer will talk to you before switching services.
              </p>
            )}
          </>
        )}

        <p className="text-[13px] text-[#c9d4ea] leading-relaxed mt-3 mb-0">
          {where === "mobile" || unavailable
            ? unavailable
              ? "Salon appointments book to a set time."
              : "After you book, our scheduler places you on the best route and reaches out to confirm a window that works."
            : "Salon appointments book to a set time."}
        </p>

        <p className="text-[13px] text-[#c9d4ea] leading-relaxed mt-3 mb-0"><b className="text-white">Every coat is unique.</b> Groomers reserve the right to change the service based on coat type and the service you want.</p>
        <p className="text-[12.5px] text-[#9fb3d9] leading-relaxed mt-3 mb-0">A deposit is required to book. It&rsquo;s non-refundable and is applied to your groom.</p>
        <div className="flex flex-wrap gap-2 mt-5">
          <a href={bookHref} className="btn btn-primary" onClick={() => track("estimator_book", { where: unavailable ? "salon" : where, service: eff, coat, lbs, placement })}>
            Book {unavailable ? "salon" : where}
          </a>
          <a href={`sms:${site.phoneHref.replace("tel:", "")}`} className="btn border-2 border-white/35 text-white hover:bg-white/10" onClick={() => track("estimator_text", { placement })}>
            Text us a photo first
          </a>
        </div>
      </div>
    </div>
  );
}
