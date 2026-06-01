import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Users, Zap, Shield } from "lucide-react";
import { AboutSupportSection } from "@/components/about/AboutSupportSection";

export default function About() {
  const features = [
    {
      name: "Security First",
      description:
        "All templates follow strict safety and adversarial defenses for reliable AI outputs.",
      icon: Shield,
    },
    {
      name: "Productivity Boost",
      description:
        "Pre-built, ready-to-use system messages to speed up your AI integration.",
      icon: Zap,
    },
    {
      name: "Community Driven",
      description:
        "Contributions from expert engineers and reviewers improve the library continuously.",
      icon: Users,
    },
  ];

  return (
    <div className="flex-1 overflow-hidden bg-dots py-10 sm:py-16 md:py-24 border-b-2 border-foreground">
      <main className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="mb-10 sm:mb-16 md:mb-20 border-b-4 border-foreground pb-8 sm:pb-12">
          <div className="mb-5 sm:mb-8">
            <span className="font-mono font-bold uppercase tracking-widest text-[10px] sm:text-xs border-2 border-foreground bg-accent text-black px-3 sm:px-4 py-1.5 sm:py-2">
              SYS_INFO // ABOUT
            </span>
          </div>
          <h1 className="text-4xl sm:text-6xl md:text-8xl font-sans font-black uppercase tracking-tighter text-foreground mb-5 sm:mb-8 leading-none wrap-break-word">
            About The <br />
            <span className="text-stroke">Protocol Library</span>
          </h1>
          <p className="text-base sm:text-xl font-mono text-foreground/80 mb-6 sm:mb-10 max-w-3xl leading-relaxed border-l-4 border-accent pl-4 sm:pl-6 bg-background/80 backdrop-blur p-4 sm:p-6 border-y-2 border-r-2 border-foreground brutal-shadow-sm">
            Our objective is to arm engineers with high-performance, production-ready system message templates that ensure AI behavior is constrained, secure, and precise.
          </p>
          <div className="flex flex-wrap gap-3 sm:gap-4">
            <Link href="/discover">
              <Button className="bg-foreground text-background border-2 border-foreground rounded-none hover:bg-accent hover:text-black font-sans font-black text-base sm:text-xl h-12 sm:h-16 px-6 sm:px-10 brutal-shadow-hover transition-all tracking-wider uppercase">
                <span>Access Database</span>
                <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 ml-2 sm:ml-3" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8 mb-12 sm:mb-16 md:mb-24">
          {features.map((feature) => (
            <Card
              key={feature.name}
              className="bg-background border-4 border-foreground p-0 rounded-none hover:bg-accent group transition-all cursor-pointer flex flex-col brutal-shadow-hover"
            >
              <div className="p-5 sm:p-8 flex-1 flex flex-col">
                <div className="w-12 h-12 sm:w-16 sm:h-16 border-4 border-foreground flex items-center justify-center bg-background mb-5 sm:mb-8 group-hover:rotate-12 group-hover:border-black transition-all">
                  <feature.icon className="w-6 h-6 sm:w-8 sm:h-8 text-foreground group-hover:text-black" />
                </div>
                <h3 className="font-black font-sans text-foreground text-xl sm:text-2xl uppercase tracking-tighter mb-3 sm:mb-4 group-hover:text-black">
                  {feature.name}
                </h3>
                <p className="text-sm font-mono text-foreground/80 leading-relaxed group-hover:text-black/80 font-bold">
                  {feature.description}
                </p>
              </div>
            </Card>
          ))}
        </div>

        {/* Quick Info / How It Works */}
        <div className="border-4 border-foreground bg-foreground text-background p-6 sm:p-8 md:p-16 brutal-shadow mb-12 sm:mb-16 md:mb-24 relative overflow-hidden">
          <div className="absolute -right-20 -top-20 opacity-5 pointer-events-none">
            <Zap className="w-96 h-96 text-background" />
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-6xl font-black font-sans uppercase tracking-tighter mb-8 sm:mb-12 text-background relative z-10">
            Operational Flow
          </h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8 relative z-10">
            <div className="p-4 sm:p-6 border-2 border-background/20 bg-background/5 hover:bg-accent hover:text-black hover:border-black transition-colors group">
              <p className="font-mono text-sm sm:text-base font-bold">
                <span className="text-background group-hover:text-black text-xl sm:text-2xl block mb-3 sm:mb-4 border-b-2 border-current pb-2 font-black">01. BROWSE</span>
                Access the registry in Discover or initialize the Chat Studio.
              </p>
            </div>
            <div className="p-4 sm:p-6 border-2 border-background/20 bg-background/5 hover:bg-accent hover:text-black hover:border-black transition-colors group">
              <p className="font-mono text-sm sm:text-base font-bold">
                <span className="text-background group-hover:text-black text-xl sm:text-2xl block mb-3 sm:mb-4 border-b-2 border-current pb-2 font-black">02. REFINE</span>
                Analyze details or mutate instructions directly in Chat.
              </p>
            </div>
            <div className="p-4 sm:p-6 border-2 border-background/20 bg-background/5 hover:bg-accent hover:text-black hover:border-black transition-colors group">
              <p className="font-mono text-sm sm:text-base font-bold">
                <span className="text-background group-hover:text-black text-xl sm:text-2xl block mb-3 sm:mb-4 border-b-2 border-current pb-2 font-black">03. DEPLOY</span>
                Export the final payload and compile into your architecture.
              </p>
            </div>
          </div>
        </div>

        <AboutSupportSection />
      </main>
    </div>
  );
}
