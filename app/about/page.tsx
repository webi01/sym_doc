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
    <div className="flex-1 overflow-hidden bg-dots py-32 border-b-2 border-foreground">
      <main className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="mb-20 border-b-4 border-foreground pb-12">
          <div className="mb-8">
            <span className="font-mono font-bold uppercase tracking-widest text-xs border-2 border-foreground bg-accent text-black px-4 py-2">
              SYS_INFO // ABOUT
            </span>
          </div>
          <h1 className="text-6xl md:text-8xl font-sans font-black uppercase tracking-tighter text-foreground mb-8 leading-none">
            About The <br />
            <span className="text-stroke">Protocol Library</span>
          </h1>
          <p className="text-xl font-mono text-foreground/80 mb-10 max-w-3xl leading-relaxed border-l-4 border-accent pl-6 bg-background/80 backdrop-blur p-6 border-y-2 border-r-2 border-foreground brutal-shadow-sm">
            Our objective is to arm engineers with high-performance, production-ready system message templates that ensure AI behavior is constrained, secure, and precise.
          </p>
          <div className="flex gap-4">
            <Link href="/discover">
              <Button className="bg-foreground text-background border-2 border-foreground rounded-none hover:bg-accent hover:text-black font-sans font-black text-xl h-16 px-10 brutal-shadow-hover transition-all tracking-wider uppercase">
                <span>Access Database</span>
                <ArrowRight className="w-6 h-6 ml-3" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mb-24">
          {features.map((feature) => (
            <Card
              key={feature.name}
              className="bg-background border-4 border-foreground p-0 rounded-none hover:bg-accent group transition-all cursor-pointer flex flex-col brutal-shadow-hover"
            >
              <div className="p-8 flex-1 flex flex-col">
                <div className="w-16 h-16 border-4 border-foreground flex items-center justify-center bg-background mb-8 group-hover:rotate-12 group-hover:border-black transition-all">
                  <feature.icon className="w-8 h-8 text-foreground group-hover:text-black" />
                </div>
                <h3 className="font-black font-sans text-foreground text-2xl uppercase tracking-tighter mb-4 group-hover:text-black">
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
        <div className="border-4 border-foreground bg-foreground text-background p-8 md:p-16 brutal-shadow mb-24 relative overflow-hidden">
          <div className="absolute -right-20 -top-20 opacity-5 pointer-events-none">
            <Zap className="w-96 h-96 text-background" />
          </div>
          
          <h2 className="text-4xl md:text-6xl font-black font-sans uppercase tracking-tighter mb-12 text-background relative z-10">
            Operational Flow
          </h2>
          <div className="grid md:grid-cols-3 gap-8 relative z-10">
            <div className="p-6 border-2 border-background/20 bg-background/5 hover:bg-accent hover:text-black hover:border-black transition-colors group">
              <p className="font-mono text-base font-bold">
                <span className="text-background group-hover:text-black text-2xl block mb-4 border-b-2 border-current pb-2 font-black">01. BROWSE</span>
                Access the registry in Discover or initialize the Chat Studio.
              </p>
            </div>
            <div className="p-6 border-2 border-background/20 bg-background/5 hover:bg-accent hover:text-black hover:border-black transition-colors group">
              <p className="font-mono text-base font-bold">
                <span className="text-background group-hover:text-black text-2xl block mb-4 border-b-2 border-current pb-2 font-black">02. REFINE</span>
                Analyze details or mutate instructions directly in Chat.
              </p>
            </div>
            <div className="p-6 border-2 border-background/20 bg-background/5 hover:bg-accent hover:text-black hover:border-black transition-colors group">
              <p className="font-mono text-base font-bold">
                <span className="text-background group-hover:text-black text-2xl block mb-4 border-b-2 border-current pb-2 font-black">03. DEPLOY</span>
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
