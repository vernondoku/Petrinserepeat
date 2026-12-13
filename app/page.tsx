import { GiftCardSection } from "@/components/GiftCardBanner";
import QuoteEstimator from "@/components/QuoteEstimator";
import { Hero, Tiles, ServiceCards, Included, Steps, TrustStrip, Reviews, FAQ, FinalCTA, Gallery } from "@/components/sections";

export default function Page() {
  return (
    <>
      <Hero kick="Kansas City pet grooming" title={<>Great grooming.<br /><span className="accent">Zero hassle.</span></>}
        blurb="Mobile dog grooming that comes to your driveway, a full-service salon in North Kansas City, and cat-only mobile grooming. Pick the one that fits your pet and book online."
        service="mobile" cta="Book mobile grooming" secondary={{ href: "/salon-grooming/", label: "Visit the salon" }}
        img="van-side" alt="The Pet Rinse Repeat mobile grooming van" placement="home_hero" />
      <Tiles items={[
        { icon: "home", t: "Convenient & easy", d: "We come to your home or office." },
        { icon: "paw", t: "Stress-less grooming", d: "A calm, familiar setting for your dog." },
        { icon: "sparkle", t: "Professional care", d: "Expert groomers with a gentle touch." },
      ]} />
      <TrustStrip />
      <ServiceCards placement="home_services" />
      <section className="wrap py-14" id="estimate-home">
        <p className="kick">Quote estimator</p>
        <h2 className="disp text-[30px] md:text-[40px] mt-2 mb-2">What will my dog&rsquo;s groom cost?</h2>
        <p className="text-ink-soft text-lg max-w-2xl mb-7">Pick where, what and who. You get the base price you&rsquo;ll see at booking, and how it grows if the groom runs long.</p>
        <QuoteEstimator placement="home" />
      </section>
      <Included title={<>A full refresh, <span className="accent">right outside.</span></>}
        intro="Every full-service groom covers the basics, so your dog comes out clean, comfortable, and smelling great."
        items={["Breed-appropriate haircut", "Bath & blow dry", "De-shedding (as needed)", "Ear cleaning", "Sanitary trim", "Nail trim (add-on)"]}
        img="dog-doodle-salon" alt="A cream doodle on the salon table, mid-groom" imgPos="object-[center_30%]" />
      <Gallery />
      <Steps title="Booking is simple." steps={[
        { icon: "chat", t: "Tell us about your pet", d: "Pick a service and share a few details about your dog or cat." },
        { icon: "calendar", t: "Choose a time", d: "See real availability and grab the slot that works for you." },
        { icon: "van", t: "We take it from there", d: "Your groomer comes to you, or you drop by the salon. Fresh, clean, happy." },
      ]} />
      <Reviews />
      <GiftCardSection placement="home" />
      <FAQ />
      <FinalCTA service="mobile" placement="home_final" />
    </>
  );
}
