import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowRight, Coins, Shield, TrendingUp, Zap } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          {/* Background effects */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--pulse-pink)_0%,_transparent_50%)] opacity-10" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--btc-orange)_0%,_transparent_50%)] opacity-10" />
          
          <div className="container relative px-4 md:px-6 py-24 md:py-32 lg:py-40">
            <div className="max-w-3xl mx-auto text-center space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border/50 bg-muted/30 text-sm">
                <span className="size-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-muted-foreground">Live on PulseChain</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-balance">
                <span className="bg-gradient-to-r from-pulse-pink via-pulse-purple to-btc-orange bg-clip-text text-transparent">
                  Halven Protocol
                </span>
                <br />
                <span className="text-foreground">The Future of DeFi Staking</span>
              </h1>
              
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
                Stake your LP tokens in the Genesis Farm and earn epoch-based HALV rewards after emissions are synced. Built on PulseChain with Bitcoin-inspired tokenomics.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button asChild size="lg" className="bg-gradient-to-r from-pulse-pink to-pulse-purple hover:opacity-90 text-primary-foreground px-8">
                  <Link href="/genesis-farm">
                    Start Farming
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="border-border">
                  <Link href="/how-to-stake">
                    Learn More
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="container px-4 md:px-6 py-24">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl md:text-4xl font-bold">Why Choose Halven?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Built with transparent smart contracts and sustainability in mind, inspired by Bitcoin&apos;s proven tokenomics.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Shield,
                title: "Secure Smart Contracts",
                description: "Transparent smart contracts designed for staking and emission tracking.",
                color: "from-pulse-pink to-pulse-purple",
              },
              {
                icon: Coins,
                title: "Bitcoin Tokenomics",
                description: "Halving schedule inspired by Bitcoin for sustainable long-term value.",
                color: "from-btc-orange to-pulse-orange",
              },
              {
                icon: TrendingUp,
                title: "Earn HALV Rewards",
                description: "Stake your LP tokens in the Genesis Farm to earn HALV after epoch emissions are synced.",
                color: "from-pulse-purple to-pulse-pink",
              },
              {
                icon: Zap,
                title: "PulseChain Native",
                description: "Low fees and fast transactions on the PulseChain network.",
                color: "from-pulse-orange to-btc-orange",
              },
            ].map((feature) => (
              <Card key={feature.title} className="bg-card/50 border-border/50 hover:border-primary/30 transition-colors">
                <CardContent className="pt-6 space-y-4">
                  <div className={`size-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center`}>
                    <feature.icon className="size-6 text-primary-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="container px-4 md:px-6 py-24">
          <Card className="relative overflow-hidden border-border/50 bg-gradient-to-br from-card via-card to-card/80">
            <div className="absolute inset-0 bg-gradient-to-r from-pulse-pink/10 via-transparent to-btc-orange/10" />
            <CardContent className="relative py-12 md:py-16 text-center space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold">Ready to Start Earning?</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Connect your wallet and stake LP tokens to participate in synced, epoch-based HALV rewards.
              </p>
              <Button asChild size="lg" className="bg-gradient-to-r from-pulse-pink to-pulse-purple hover:opacity-90 text-primary-foreground px-8">
                <Link href="/genesis-farm">
                  Enter Genesis Farm
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </section>

        {/* Footer */}
        <footer className="border-t border-border/50 bg-muted/20">
          <div className="container px-4 md:px-6 py-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="size-6 rounded-md bg-gradient-to-br from-pulse-pink to-pulse-purple flex items-center justify-center">
                  <span className="font-bold text-primary-foreground text-xs">H</span>
                </div>
                <span className="font-semibold">Halven Protocol</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Built on PulseChain
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  )
}
