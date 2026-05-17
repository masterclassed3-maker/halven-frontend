import { Navigation } from "@/components/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, Wallet, Droplets, Coins, Gift, Clock, AlertTriangle } from "lucide-react"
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
    description: "Approve and stake your LP tokens in the Genesis Farm to participate in epoch-based HALV reward distributions.",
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
    description: "HALV rewards are credited after each emission epoch is synced into the Genesis Farm. Once rewards are synced, your pending HALV appears on the pool card and can be claimed.",
    details: [
      "Your pending rewards are displayed on the pool card after rewards are synced",
      "Click \"Claim Rewards\" to harvest your HALV",
      "Rewards are sent directly to your wallet",
      "You can withdraw your LP tokens at any time, but withdrawing before a sync may mean you do not receive rewards for that epoch",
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

          {/* Reward Timing Notice */}
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-start gap-4">
                <div className="size-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                  <Clock className="size-5 text-primary" />
                </div>
                <div className="space-y-2">
                  <h2 className="font-semibold text-primary">Reward Timing Notice</h2>
                  <p className="text-sm text-muted-foreground">
                    HALV rewards are epoch-based, not block-by-block. After a new epoch begins, anyone can sync available HALV emissions into the Genesis Farm.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    To receive rewards for an epoch, your LP tokens must be staked when rewards are synced. If you withdraw before a reward sync, you may not receive rewards for that epoch.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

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
                  a: "Impermanent loss can happen when the price ratio of HALV and the paired token changes after you provide liquidity. Your LP position may be worth less than simply holding both tokens separately. Farming rewards are designed to help offset that risk, but they do not eliminate it.",
                },
                {
                  q: "How often are rewards distributed?",
                  a: "Rewards are epoch-based, not block-by-block. After a new epoch begins, anyone can sync available HALV emissions into the Genesis Farm. To receive rewards for an epoch, your LP tokens must be staked when rewards are synced.",
                },
                {
                  q: "Can I withdraw my LP tokens anytime?",
                  a: "Yes, there is no lock-up period. You can withdraw your staked LP tokens at any time. However, if you withdraw before epoch rewards are synced, you may not receive rewards for that epoch.",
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

          {/* Disclaimer */}
          <Card className="bg-muted/20 border-dashed border-border/50">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="size-5 text-btc-orange shrink-0 mt-0.5" />
                <p className="text-sm text-muted-foreground">
                  Use only the official Genesis Farm contract listed on the Contracts page. Previous farm deployments were testing or deprecated versions and should not be used for staking.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* CTA */}
          <Card className="bg-gradient-to-br from-card via-card to-muted/20 border-border/50">
            <CardContent className="p-8 text-center space-y-4">
              <h2 className="text-2xl font-bold">Ready to Start Staking?</h2>
              <p className="text-muted-foreground">
                Head over to the Genesis Farm and stake your LP tokens to participate in HALV's epoch-based reward system.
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
