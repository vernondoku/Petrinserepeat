import type { Metadata } from "next";
import Link from "next/link";
import { Hero, Tiles, Included, Steps, FAQ, FinalCTA, Reviews, MobilePolicies, Gallery } from "@/components/sections";
import { site, cities, pricingRules } from "@/data/site";
import QuoteEstimator from "@/components/QuoteEstimator";

export const metadata: Metadata = {
  title: "Mobile Dog Grooming Kansas City | We Come to You — Pet Rinse Repeat",
  description: "Professional mobile dog grooming that comes to your driveway across the Kansas City metro. Full-service haircuts, baths, and desheds in a climate-controlled van. Book online.",
  alternates: { canonical: "/mobile-grooming/" },
};

export default function Page() {
  return (
    <>
      <Hero kick="Mobile dog grooming in Kansas City" title={<>Their spa.<br /><span className="accent">Your driveway.</span></>}
        blurb="Mobile dog grooming in Kansas City that comes to you — no car ride, no kennel wait, no drop-off."
        service="mobile" cta="Book mobile grooming" call secondary={{ href: "/service-areas/", label: "Check your area" }}
        img="van-side" alt="The Pet Rinse Repeat mobile grooming van on the road in Kansas City" video={{ src: "/media/van-drive.mp4", poster: "/media/van-drive-poster.jpg" }} placement="mobile_hero" />
      <Tiles items={[
        { icon: "home", t: "Convenient & easy", d: "We come to your home or office." },
        { icon: "paw", t: "Stress-less grooming", d: "A familiar, comfortable setting for your dog." },
        { icon: "sparkle", t: "Professional care", d: "Expert groomers with a gentle touch." },
      ]} />
      <Included title={<>A full refresh, <span className="accent">right outside.</span></>}
        items={["Breed-appropriate haircut", "Bath & blow dry", "De-shedding (as needed)", "Ear cleaning", "Sanitary trim", "Nail trim (add-on)"]}
        img="van-doodle-tub-tongue" alt="A chocolate doodle in the van tub, soaking wet and grinning" imgPos="object-[center_40%]" />
      <section className="wrap py-14" id="estimate-section">
        <p className="kick">Mobile pricing</p>
        <h2 className="disp text-[30px] md:text-[40px] mt-2 mb-2">What will it cost in the van?</h2>
        <p className="text-ink-soft text-lg max-w-2xl mb-7">Pick the service, coat and weight. You get the base price you&rsquo;ll see at booking, and how it grows if the groom runs long.</p>
        <QuoteEstimator placement="mobile_page" lockWhere="mobile" />
      </section>
      <Steps title="Booking mobile grooming is simple." steps={[
        { icon: "chat", t: "Tell us about your pet", d: "Share a few details and your location." },
        { icon: "calendar", t: "We route it", d: "Our scheduler places you on the best route and confirms a window that works." },
        { icon: "van", t: "We come to you", d: "Your dog gets a fresh, clean look at home." },
      ]} />
      <section className="wrap pb-14 md:pb-20 grid lg:grid-cols-2 gap-8">
        <div className="card p-6 md:p-8 flex flex-col gap-3">
          <h2 className="disp text-[26px] m-0">How mobile pricing works</h2>
          <p className="text-ink-soft m-0 leading-relaxed">{pricingRules.summary} Haircuts and desheds run <strong className="text-navy">$130–$170/hr</strong>: full-service grooms $130, oodles $140, large desheds $170. Flat-coat bath & brush is a flat rate by weight, from $100. A {"$" + site.travelFee} travel fee applies per visit.</p>
          <Link href="/pricing/" className="btn btn-ghost btn-sm self-start">See full pricing</Link>
        </div>
        <div className="card p-6 md:p-8 flex flex-col gap-3">
          <h2 className="disp text-[26px] m-0">Where we go</h2>
          <p className="text-ink-soft m-0 leading-relaxed">Both sides of the state line: {cities.slice(0, 8).map((c) => c.name).join(", ")}, and more.</p>
          <Link href="/service-areas/" className="btn btn-ghost btn-sm self-start">All service areas</Link>
        </div>
      </section>
      <Gallery kick="Groomed in the driveway" items={[
        { img: "van-shihtzu-longcoat", alt: "A Shih Tzu with a long coat and a bow on the van table" },
        { img: "van-gsd", alt: "A German Shepherd in a bandana in the van" },
        { img: "van-shihtzu-pair", alt: "Two Shih Tzus in bows on the van table" },
        { img: "van-golden", alt: "A Golden Retriever in the van after a groom" },
        { img: "van-sheepadoodle-tub", alt: "A sheepadoodle in the tub with its tongue out" },
        { img: "van-collie", alt: "A Rough Collie on the van table" },
        { img: "van-cockers", alt: "A Cavalier and a Poodle on the van table" },
        { img: "van-tricolor-bandana", alt: "A tricolor dog in a bandana on the van table" },
      ]} />
      <MobilePolicies />
      <Reviews service="mobile" title={<>Driveway grooms, <span className="accent">rave reviews.</span></>} />
      <FAQ items={[
        { q: "Where does the grooming happen?", a: "In the van, parked at your home or office. Your dog never leaves your property." },
        { q: "How long does a mobile groom take?", a: "It depends on size, coat, and condition. You'll see an estimated duration for each service when you book." },
        { q: "How is it priced?", a: pricingRules.summary },
        { q: "What are your mobile hours?", a: `${site.mobileHours}.` },
        { q: "What's your cancellation policy?", a: site.cancellationPolicy },
        { q: "What areas do you serve?", a: `The Kansas City metro on both sides of the state line. Call ${site.phone} if you don't see your city listed.` },
      ]} />
      <FinalCTA service="mobile" placement="mobile_final" title={<>Let the groomer <span className="accent">come to you.</span></>} />
    </>
  );
}
