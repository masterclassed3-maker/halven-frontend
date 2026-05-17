import { Navigation } from "@/components/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, Wallet, Droplets, Coins, Gift } from "lucide-react"
import Link from "next/link"

const steps = [
  {
    step: 1,
    icon: Wallet,
    title: "Connect Your Wallet",
    description: "Connect a Web3 wallet like MetaMask to the PulseChain network. Make sure you have PLS for gas fees.",
    details: [
      "Install MetaMask or use your preferred wallet",
      "Add PulseChain network (Chain ID: 369)",
      "Ensure you have PLS tokens for transaction fees",
    ],
  },
  {
    step: 2,
    icon: Droplets,
    title: "Add Liquidity on PulseX",
    description: "Provide liquidity to HALV/DAI or HALV/WPLS pools on PulseX DEX to receive LP tokens.",
    details: [
      "Go to PulseX and connect your wallet",
      "Navigate to the Pool section",
      "Add equal value of HALV and DAI (or WPLS)",
      "Confirm the transaction to receive LP tokens",
    ],
  },
  {
    step: 3,
    icon: Coins,
    title: "Stake LP Tokens",
    description: "Approve and stake your LP tokens in the Genesis Farm to start earning HALV rewards.",
    details: [
      "Go to the Genesis Farm page",
      "Click \"Approve LP\" to allow the contract to use your LP tokens",
      "Enter the amount you want to stake",
      "Click \"Stake\" and confirm the transaction",
    ],
  },
  {
    step: 4,
    icon: Gift,
    title: "Claim Your Rewards",
    description: "Watch your HALV rewards grow and claim them anytime. Rewards are calculated per block.",
    details: [
      "Your pending rewards are displayed on the pool card",
      "Click \"Claim Rewards\" to harvest your HALV",
      "Rewards are sent directly to your wallet",
      "You can withdraw your LP tokens at any time",
    ],
  },
]

export default function HowToStakePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container px-4 md:px-6 py-8 md:py-12">
        <div className="space-y-12">
          {/* Header */}
          <div className="max-w-2xl space-y-4">
            <h1 className="text-3xl md:text-4xl font-bold">How to Stake</h1>
            <p className="text-lg text-muted-foreground">
              Follow this step-by-step guide to start earning HALV rewards by staking your LP tokens in the Genesis Farm.
            </p>
          </div>

          {/* Steps */}
          <div className="space-y-8">
            {steps.map((item, index) => (
              <Card key={item.step} className="bg-card/50 border-border/50 overflow-hidden">
                <CardContent className="p-0">
                  <div className="flex flex-col md:flex-row">
                    {/* Step Number */}
                    <div className="md:w-48 p-6 bg-gradient-to-br from-pulse-pink/10 to-pulse-purple/10 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-border/50">
                      <div className="size-16 rounded-2xl bg-gradient-to-br from-pulse-pink to-pulse-purple flex items-center justify-center mb-3">
                        <item.icon className="size-8 text-primary-foreground" />
                      </div>
                      <span className="text-sm font-medium text-muted-foreground">Step {item.step}</span>
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-6 space-y-4">
                      <div>
                        <h2 className="text-xl font-semibold">{item.title}</h2>
                        <p className="text-muted-foreground mt-1">{item.description}</p>
                      </div>

                      <ul className="space-y-2">
                        {item.details.map((detail, i) => (
                          <li key={i} className="flex items-start gap-3 text-sm">
                            <span className="size-5 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-medium shrink-0 mt-0.5">
                              {i + 1}
                            </span>
                            <span className="text-muted-foreground">{detail}</span>
                          </li>
                        ))}
                      </ul>

                      {index < steps.length - 1 && (
                        <div className="flex justify-end pt-2 md:hidden">
                          <ArrowRight className="size-5 text-muted-foreground rotate-90" />
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* FAQ Section */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Frequently Asked Questions</h2>
            
            <div className="grid md:grid-cols-2 gap-4">
              {[
                {
                  q: "What is impermanent loss?",
                  a: "Impermanent loss occurs when the price ratio of your deposited tokens changes. It's \"impermanent\" because the loss only becomes permanent if you withdraw your liquidity.",
                },
                {
                  q: "How often are rewards distributed?",
                  a: "Rewards accumulate every block (roughly every 2 seconds on PulseChain). You can claim them at any time.",
                },
                {
                  q: "Can I withdraw my LP tokens anytime?",
                  a: "Yes, there's no lock-up period. You can withdraw your staked LP tokens and claim rewards at any time.",
                },
                {
                  q: "What is the emergency withdraw function?",
                  a: "Emergency withdraw lets you remove your staked LP tokens immediately, but you forfeit any pending rewards. Use only in emergencies.",
                },
              ].map((faq) => (
                <Card key={faq.q} className="bg-card/50 border-border/50">
                  <CardContent className="p-6">
                    <h3 className="font-semibold mb-2">{faq.q}</h3>
                    <p className="text-sm text-muted-foreground">{faq.a}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* CTA */}
          <Card className="bg-gradient-to-br from-card via-card to-muted/20 border-border/50">
            <CardContent className="p-8 text-center space-y-4">
              <h2 className="text-2xl font-bold">Ready to Start Staking?</h2>
              <p className="text-muted-foreground">
                Head over to the Genesis Farm and stake your LP tokens to earn HALV rewards.
              </p>
              <Button asChild size="lg" className="bg-gradient-to-r from-pulse-pink to-pulse-purple hover:opacity-90 text-primary-foreground">
                <Link href="/genesis-farm">
                  Go to Genesis Farm
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
