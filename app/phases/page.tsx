import Link from "next/link"
import { Navigation } from "@/components/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Activity,
  ArrowRight,
  Coins,
  Layers,
  ShieldCheck,
  Sparkles,
  Sprout,
  TrendingUp,
} from "lucide-react"

const phases = [
  {
    number: "01",
    status: "Live Now",
    title: "Genesis Farm",
    icon: Sprout,
    accent: "from-pulse-pink to-pulse-purple",
    summary:
      "The Genesis Farm is the first live reward phase of Halven, designed to bootstrap early liquidity and distribute HALV through approved LP staking.",
    bullets: [
      "Stake approved HALV LP tokens",
      "Earn epoch-based HALV emissions",
      "Bootstrap early HALV liquidity",
      "Rewards are credited when emissions are synced",
    ],
    detail:
      "During the Genesis phase, users provide liquidity to approved HALV pairs and stake their LP tokens into the Genesis Farm. This phase rewards early liquidity providers while helping establish deeper markets for HALV.",
  },
  {
    number: "02",
    status: "Planned",
    title: "H Share Phase",
    icon: Layers,
    accent: "from-btc-orange to-pulse-orange",
    summary:
      "The H Share phase is intended to introduce a deeper participation layer for long-term aligned Halven supporters.",
    bullets: [
      "Longer-term participation model",
      "Potential vault or share-based staking",
      "Designed for aligned holders",
      "Final mechanics published before activation",
    ],
    detail:
      "While Genesis rewards LP providers, the H Share phase is expected to expand Halven into a more durable participation system. H Shares may support longer-term staking, vault participation, or future reward streams depending on final contract deployment.",
  },
  {
    number: "03",
    status: "Planned",
    title: "Multi-Pool Expansion",
    icon: Activity,
    accent: "from-pulse-purple to-pulse-pink",
    summary:
      "The Multi-Pool phase may expand Halven beyond the initial Genesis Farm pairs into additional approved pools and ecosystem-aligned assets.",
    bullets: [
      "Additional approved staking pools",
      "Allocation-based reward weighting",
      "Potential partner or ecosystem pools",
      "Broader liquidity support",
    ],
    detail:
      "This phase is intended to broaden participation options while keeping emissions controlled through transparent allocation points. Any new pool should be reviewed through official contract addresses and the Halven interface before participation.",
  },
  {
    number: "04",
    status: "Future",
    title: "Utility & Ecosystem Integrations",
    icon: Sparkles,
    accent: "from-pulse-orange to-btc-orange",
    summary:
      "After the early farming and staking phases, Halven can expand toward broader ecosystem utility, analytics, and protocol-level integrations.",
    bullets: [
      "Protocol dashboards and analytics",
      "Potential vault and treasury integrations",
      "Protocol-owned liquidity strategies",
      "Expanded utility for HALV",
    ],
    detail:
      "The long-term goal is to move HALV beyond a simple emissions asset and into a broader ecosystem with transparent supply mechanics, staking tools, dashboards, and additional protocol utility.",
  },
]

export default function PhasesPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="container px-4 md:px-6 py-8 md:py-12">
        <div className="space-y-10">
          <section className="space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-xs font-medium text-primary">
              <span className="size-1.5 rounded-full bg-green-500 animate-pulse" />
              Currently Live: Phase 1
            </div>

            <div className="max-w-4xl space-y-4">
              <h1 className="text-3xl md:text-5xl font-bold tracking-tight">
                Halven Protocol Phases
              </h1>
              <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
                Halven is designed as a phased emission and staking ecosystem,
                beginning with LP-based Genesis rewards and expanding into H Shares,
                multi-pool staking, and broader protocol utility.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button asChild className="bg-gradient-to-r from-pulse-pink to-pulse-purple">
                <Link href="/genesis-farm">
                  Enter Genesis Farm
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/how-to-stake">How to Stake</Link>
              </Button>
            </div>
          </section>

          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-6 md:p-8">
              <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-start">
                <div className="size-12 rounded-2xl bg-primary/20 flex items-center justify-center">
                  <ShieldCheck className="size-6 text-primary" />
                </div>
                <div className="space-y-3">
                  <h2 className="text-xl md:text-2xl font-semibold">
                    Reward Timing Notice
                  </h2>
                  <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                    Genesis Farm rewards are credited when emissions are synced after
                    each epoch. Rewards do not stream continuously second by second.
                    To receive rewards for an emission period, LP tokens must be
                    staked when rewards are synced into the farm. If you withdraw
                    before a reward sync, you may not receive rewards for that epoch.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <section className="space-y-5">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold">Roadmap Timeline</h2>
              <p className="text-muted-foreground mt-2">
                Each phase builds on the last, moving Halven from liquidity
                bootstrapping toward a larger staking and emissions ecosystem.
              </p>
            </div>

            <div className="grid gap-5">
              {phases.map((phase) => {
                const Icon = phase.icon

                return (
                  <Card
                    key={phase.number}
                    className="relative overflow-hidden bg-card/50 border-border/50"
                  >
                    <div
                      className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${phase.accent}`}
                    />
                    <CardContent className="p-6 md:p-8">
                      <div className="grid gap-6 lg:grid-cols-[220px_1fr] lg:items-start">
                        <div className="space-y-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`size-12 rounded-2xl bg-gradient-to-br ${phase.accent} flex items-center justify-center shadow-lg`}
                            >
                              <Icon className="size-6 text-white" />
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">
                                Phase {phase.number}
                              </p>
                              <p className="text-sm font-semibold text-primary">
                                {phase.status}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-5">
                          <div className="space-y-2">
                            <h3 className="text-2xl font-bold">{phase.title}</h3>
                            <p className="text-muted-foreground leading-relaxed">
                              {phase.summary}
                            </p>
                          </div>

                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {phase.detail}
                          </p>

                          <div className="grid gap-3 sm:grid-cols-2">
                            {phase.bullets.map((bullet) => (
                              <div
                                key={bullet}
                                className="flex items-start gap-2 rounded-lg bg-muted/25 p-3"
                              >
                                <TrendingUp className="size-4 text-primary mt-0.5 shrink-0" />
                                <p className="text-sm text-muted-foreground">
                                  {bullet}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </section>

          <Card className="bg-gradient-to-br from-card via-card to-muted/20 border-border/50">
            <CardContent className="p-6 md:p-8">
              <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-start">
                <div className="size-12 rounded-2xl bg-btc-orange/20 flex items-center justify-center">
                  <Coins className="size-6 text-btc-orange" />
                </div>
                <div className="space-y-3">
                  <h2 className="text-xl md:text-2xl font-semibold">
                    Future Phase Disclaimer
                  </h2>
                  <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                    The Genesis Farm is live first. Later phases, including H Shares,
                    multi-pool staking, and additional protocol utility, may be
                    adjusted before deployment. Always rely on the latest published
                    contract addresses and the official Halven interface before
                    participating.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <section className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-background to-btc-orange/10 p-6 md:p-10 text-center space-y-4">
            <h2 className="text-2xl md:text-3xl font-bold">
              Start With the Genesis Farm
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Phase 1 is where HALV liquidity begins. Stake approved LP tokens,
              watch the epoch countdown, and claim rewards after emissions are synced.
            </p>
            <Button asChild className="bg-gradient-to-r from-pulse-pink to-pulse-purple">
              <Link href="/genesis-farm">
                Go to Genesis Farm
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </section>
        </div>
      </main>
    </div>
  )
}
