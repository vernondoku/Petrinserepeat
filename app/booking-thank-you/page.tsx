import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/data/site";

// MoeGo sends customers here after they submit a booking (set per booking page in
// MoeGo > Online booking > Settings > Integration > Google Analytics).
export const metadata: Metadata = {
  title: "Booking received",
  description: "Thanks for booking with Pet Rinse Repeat.",
  alternates: { canonical: "/booking-thank-you/" },
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <section className="band min-h-[60vh]">
      <div className="wrap py-14 md:py-20 flex flex-col gap-4 items-start max-w-[760px]">
        <p className="kick m-0">Booking received</p>
        <h1 className="disp text-[36px] md:text-[48px] m-0">Thanks, <span className="accent">you're on the list.</span></h1>
        <p className="text-ink-soft text-lg m-0">
          We've got your request. We'll confirm your appointment with you shortly.
        </p>
        <p className="text-ink-soft m-0">
          Need to change something? Call <a href={site.phoneHref} className="text-pink font-semibold">{site.phone}</a> or email{" "}
          <a href={`mailto:${site.email}`} className="text-pink font-semibold">{site.email}</a>.
        </p>
        <div className="flex flex-wrap gap-3 mt-2">
          <Link href="/" className="btn btn-primary">Back to home</Link>
          <Link href="/pricing/" className="btn btn-ghost">See pricing</Link>
        </div>
      </div>
    </section>
  );
}
