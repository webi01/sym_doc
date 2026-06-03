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
    <div className="flex-1 overflow-hidden bg-dots py-10 sm:py-16 md:py-24 border-b border-border">
      <main className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="mb-10 sm:mb-16 md:mb-20 border-b border-border pb-8 sm:pb-12">
          <div className="mb-5 sm:mb-8">
            <span className="font-sans font-bold text-[10px] sm:text-xs bg-accent/10 text-accent px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full brutal-shadow-sm">
              SYS_INFO // ABOUT
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-sans font-extrabold tracking-tight text-foreground mb-5 sm:mb-8 leading-none wrap-break-word">
            About The <br />
            <span>Protocol Library</span>
          </h1>
          <p className="text-base sm:text-lg font-sans text-muted-foreground mb-6 sm:mb-10 max-w-3xl leading-relaxed border-l-4 border-accent pl-4 sm:pl-6 bg-card/85 backdrop-blur p-5 border border-border rounded-2xl brutal-shadow-sm">
            Our objective is to arm engineers with high-performance, production-ready system message templates that ensure AI behavior is constrained, secure, and precise.
          </p>
          <div className="flex flex-wrap gap-3 sm:gap-4">
            <Link href="/discover">
              <Button className="bg-primary text-primary-foreground border border-border rounded-xl hover:bg-accent hover:text-accent-foreground font-sans font-bold text-base h-12 sm:h-14 px-6 sm:px-8 brutal-shadow-hover transition-all">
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
              className="bg-card border border-border p-0 rounded-2xl group transition-all cursor-pointer flex flex-col brutal-shadow-hover"
            >
              <div className="p-5 sm:p-8 flex-1 flex flex-col">
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl border border-border flex items-center justify-center bg-background mb-5 sm:mb-8 group-hover:rotate-12 group-hover:text-accent group-hover:border-accent/35 brutal-shadow-sm transition-all">
                  <feature.icon className="w-6 h-6 sm:w-8 sm:h-8 text-foreground" />
                </div>
                <h3 className="font-bold font-sans text-foreground text-lg sm:text-xl tracking-tight mb-2 group-hover:text-accent">
                  {feature.name}
                </h3>
                <p className="text-sm font-sans text-muted-foreground leading-relaxed font-medium">
                  {feature.description}
                </p>
              </div>
            </Card>
          ))}
        </div>

        {/* Quick Info / How It Works */}
        <div className="rounded-2xl border border-border bg-primary text-primary-foreground p-6 sm:p-8 md:p-16 brutal-shadow mb-12 sm:mb-16 md:mb-24 relative overflow-hidden">
          <div className="absolute -right-20 -top-20 opacity-5 pointer-events-none">
            <Zap className="w-96 h-96 text-background" />
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-sans tracking-tight mb-8 text-primary-foreground relative z-10">
            Operational Flow
          </h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8 relative z-10">
            <div className="p-4 sm:p-6 border border-primary-foreground/15 rounded-xl bg-primary-foreground/5 hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors group">
              <p className="font-sans text-sm sm:text-base font-medium">
                <span className="text-primary-foreground group-hover:text-accent-foreground text-lg sm:text-xl block mb-3 sm:mb-4 border-b border-current pb-2 font-bold">01. BROWSE</span>
                Access the registry in Discover or initialize the Chat Studio.
              </p>
            </div>
            <div className="p-4 sm:p-6 border border-primary-foreground/15 rounded-xl bg-primary-foreground/5 hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors group">
              <p className="font-sans text-sm sm:text-base font-medium">
                <span className="text-primary-foreground group-hover:text-accent-foreground text-lg sm:text-xl block mb-3 sm:mb-4 border-b border-current pb-2 font-bold">02. REFINE</span>
                Analyze details or mutate instructions directly in Chat.
              </p>
            </div>
            <div className="p-4 sm:p-6 border border-primary-foreground/15 rounded-xl bg-primary-foreground/5 hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors group">
              <p className="font-sans text-sm sm:text-base font-medium">
                <span className="text-primary-foreground group-hover:text-accent-foreground text-lg sm:text-xl block mb-3 sm:mb-4 border-b border-current pb-2 font-bold">03. DEPLOY</span>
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
