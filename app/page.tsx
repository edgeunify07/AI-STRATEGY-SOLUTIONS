import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import WorkflowSection from "@/components/WorkflowSection";
import About from "@/components/About";
import Work from "@/components/Work";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="relative">
      <Nav />
      <Hero />
      <Services />
      <WorkflowSection />
      <About />
      <Work />
      <Contact />
      <Footer />
    </main>
  );
}
