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
    <div className="flex-1 overflow-hidden bg-background py-32 max-w-7xl mx-auto">
      <main className="sm:max-w-5/6 mx-auto sm:p-12 p-8">
        {/* Header */}
        <div className="mb-16">
          <div className="mb-6">
            <code className="text-sm bg-accent/10 text-accent border border-accent px-3 py-1 rounded-none font-mono">
              /about
            </code>
          </div>
          <h1 className="text-5xl font-bold font-mono text-foreground mb-4 leading-tight">
            About the <span className="text-accent">System Message Library</span>
          </h1>
          <p className="text-lg text-muted-foreground font-mono mb-8 max-w-2xl leading-relaxed">
            Our mission is to provide AI developers with high-quality, production-ready system message templates that are safe, reliable, and easy to integrate.
          </p>
          <div className="flex gap-3">
            <Link href="/discover">
              <Button className="bg-accent text-accent-foreground rounded-none hover:bg-accent/80 font-mono">
                <span>Browse Prompts</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {features.map((feature) => (
            <Card
              key={feature.name}
              className="bg-card border-border p-6 rounded-none hover:border-accent transition-all hover:shadow-lg cursor-pointer flex flex-col"
            >
              <feature.icon className="w-6 h-6 text-accent mb-3" />
              <h3 className="font-bold font-mono text-accent mb-2 text-lg">
                {feature.name}
              </h3>
              <p className="text-sm text-muted-foreground font-mono flex-1">
                {feature.description}
              </p>
            </Card>
          ))}
        </div>

        {/* Quick Info / How It Works */}
        <div className="border-t border-border pt-8">
          <h2 className="text-2xl font-bold font-mono text-accent mb-6">
            How it works
          </h2>
          <div className="space-y-4">
            <Card className="p-4 rounded-none border border-border">
              <p className="font-mono text-sm">
                <span className="text-accent"># 1.</span> Browse prompts in Discover or open the Chat Studio.
              </p>
            </Card>
            <Card className="p-4 rounded-none border border-border">
              <p className="font-mono text-sm">
                <span className="text-accent"># 2.</span> Click a prompt to view details, or refine it in Chat.
              </p>
            </Card>
            <Card className="p-4 rounded-none border border-border">
              <p className="font-mono text-sm">
                <span className="text-accent"># 3.</span> Copy and integrate the system message into your AI project.
              </p>
            </Card>
          </div>
        </div>

        <AboutSupportSection />
      </main>
    </div>
  );
}
