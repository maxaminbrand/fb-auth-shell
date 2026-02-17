import LandingHeader from "@/components/landing/LandingHeader";
import Hero from "@/components/landing/Hero";
import Services from "@/components/landing/Services";
import Features from "@/components/landing/Features";
import CTA from "@/components/landing/CTA";
import Footer from "@/components/landing/Footer";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <main className="min-h-dvh">
      <LandingHeader />
      <Hero />
      <Services />
      <Features />
      <CTA />
      <Footer />
    </main>
  );
}