import { Navigation } from "@/components/navigation"
import { StakingPoolCard } from "@/components/staking-pool-card"
import { Card, CardContent } from "@/components/ui/card"
import { Info } from "lucide-react"
import { CopyAddressButton } from "@/components/copy-address-button"
import { EpochCountdownCard } from "@/components/epoch-countdown-card"
import { RewardSyncCard } from "@/components/reward-sync-card"
import { CONTRACTS, POOLS } from "@/lib/contracts"

export default function GenesisFarmPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container px-4 md:px-6 py-8 md:py-12">
        <div className="space-y-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-xs font-medium text-primary">
              <span className="size-1.5 rounded-full bg-green-500 animate-pulse" />
              Genesis Farm Live
            </div>
            <h1 className="text-3xl md:text-4xl font-bold">Genesis Farm</h1>
            <p className="text-muted-foreground max-w-2xl">
              Stake your LP tokens to earn HALV rewards. Connect your wallet to view balances and interact with the contracts.
            </p>
          </div>

          <EpochCountdownCard />

          <RewardSyncCard />

          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="flex items-start gap-4 p-6">
              <div className="size-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <Info className="size-5 text-primary" />
              </div>
              <div className="space-y-2 min-w-0">
                <p className="font-semibold text-primary">Live On-Chain Data</p>
                <p className="text-sm text-muted-foreground">
                  Pool data loads from the Genesis Farm contract. Wallet-specific balances and rewards appear after connecting your wallet on PulseChain.
                </p>
                <div className="pt-2">
                  <p className="text-xs text-muted-foreground mb-1">Genesis Farm Contract:</p>
                  <div className="flex items-center gap-2 p-2 rounded bg-muted/30 overflow-x-auto">
                    <code className="font-mono text-xs text-foreground break-all select-all flex-1">
                      {CONTRACTS.GENESIS_FARM}
                    </code>
                    <CopyAddressButton address={CONTRACTS.GENESIS_FARM} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Staking Pools</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {POOLS.map((pool) => (
                <StakingPoolCard
                  key={pool.poolId}
                  poolId={pool.poolId}
                  poolName={pool.poolName}
                  token1={pool.token1}
                  token2={pool.token2}
                  lpTokenAddress={pool.lpTokenAddress}
                />
              ))}
            </div>
          </div>

          <Card className="bg-card/50 border-border/50">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4">Contract Addresses</h3>
              <div className="grid gap-4 md:grid-cols-2">
                {[
                  { label: "HALV Token", address: CONTRACTS.HALV_TOKEN },
                  { label: "Emission Controller", address: CONTRACTS.EMISSION_CONTROLLER },
                  { label: "Genesis Farm", address: CONTRACTS.GENESIS_FARM },
                  { label: "HALV/WPLS LP", address: CONTRACTS.HALV_WPLS_LP },
                ].map((item) => (
                  <div key={item.label} className="p-3 rounded-lg bg-muted/30 space-y-1 min-w-0">
                    <p className="text-xs text-muted-foreground">{item.label}</p>
                    <div className="flex items-center gap-2 overflow-x-auto">
                      <code className="font-mono text-xs sm:text-sm text-foreground break-all select-all flex-1">
                        {item.address}
                      </code>
                      <CopyAddressButton address={item.address} />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-card via-card to-muted/20 border-border/50">
            <CardContent className="p-6 md:p-8">
              <h3 className="text-lg font-semibold mb-4">How Genesis Farming Works</h3>
              <div className="grid md:grid-cols-3 gap-6 text-sm text-muted-foreground">
                <div className="space-y-2">
                  <p className="font-medium text-foreground">1. Add Liquidity</p>
                  <p>Provide liquidity to HALV/DAI or HALV/WPLS pools on PulseX to receive LP tokens.</p>
                </div>
                <div className="space-y-2">
                  <p className="font-medium text-foreground">2. Stake LP Tokens</p>
                  <p>Approve and stake your LP tokens in the Genesis Farm to start earning HALV rewards.</p>
                </div>
                <div className="space-y-2">
                  <p className="font-medium text-foreground">3. Claim Rewards</p>
                  <p>Harvest after rewards are synced. Rewards are credited by epoch, not streamed second by second.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
