import Hero from "@/components/Hero";
import InstallSection from "@/components/InstallSection";
import FlowDiagram from "@/components/FlowDiagram";
import WhySection from "@/components/WhySection";
import IntegrationSection from "@/components/IntegrationSection";
import CliSection from "@/components/CliSection";
import ModeTable from "@/components/ModeTable";
import VerdictTable from "@/components/VerdictTable";
import EvalsSection from "@/components/EvalsSection";
import BenchmarkSection from "@/components/BenchmarkSection";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-[#e8e8e8]">
      <Hero />
      <InstallSection />
      <FlowDiagram />
      <WhySection />
      <IntegrationSection />
      <CliSection />
      <ModeTable />
      <VerdictTable />
      <EvalsSection />
      <BenchmarkSection />
      <Footer />
    </main>
  );
}
