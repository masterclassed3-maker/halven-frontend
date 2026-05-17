"use client"

import { useState } from "react"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Check, Copy, ExternalLink, FileText, Network, ShieldCheck } from "lucide-react"

const OFFICIAL_CONTRACTS = [
  {
    name: "HALV Token",
    address: "0x38B052A4762Ee7D06f9204FFd1F14f28F1ECc7e4",
    type: "ERC-20 Token",
    status: "Current",
    description:
      "The official HALV token contract used by the current Halven Genesis Farm and emission system.",
  },
  {
    name: "Emission Controller",
    address: "0xf6a40aEf83F791bAfF34F5af97c650a5c2F28ac7",
    type: "Emission Controller",
    status: "Current",
    description:
      "Controls scheduled HALV emissions, epoch timing, and reward destination routing for the active farm.",
  },
  {
    name: "Genesis Farm V3",
    address: "0x7196f12758083eebe70428Bdd0F4c0456eE2237c",
    type: "Staking Farm",
    status: "Current Active Farm",
    description:
      "The official active Genesis Farm contract for staking approved HALV LP tokens and earning HALV rewards.",
  },
  {
    name: "HALV/WPLS LP",
    address: "0xf23698db0db5d17f9096c73a02b885d28d823fd0",
    type: "PulseX LP Token",
    status: "Current",
    description:
      "The HALV/WPLS liquidity pool token supported by the active Genesis Farm.",
  },
]

const SYSTEM_CHECKS = [
  {
    label: "Network",
    value: "PulseChain",
  },
  {
    label: "Current Farm Version",
    value: "Genesis Farm V3",
  },
  {
    label: "Farm Status",
    value: "Active",
  },
  {
    label: "Emission Route",
    value: "Controller → Farm V3",
  },
]

export default function ContractsPage() {
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null)

  const copyToClipboard = async (address: string) => {
    await navigator.clipboard.writeText(address)
    setCopiedAddress(address)
    setTimeout(() => setCopiedAddress(null), 2000)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="container px-4 md:px-6 py-8 md:py-12">
        <div className="space-y-8">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-bold">Official Contracts</h1>
            <p className="text-muted-foreground max-w-3xl">
              These are the current official Halven contract addresses for the live Genesis Farm system on PulseChain.
              Always verify addresses before staking or interacting with any contract.
            </p>
          </div>

          <Card className="bg-amber-500/10 border-amber-500/30">
            <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-start">
              <div className="size-10 rounded-full bg-amber-500/20 flex shrink-0 items-center justify-center">
                <AlertTriangle className="size-5 text-amber-400" />
              </div>
              <div className="space-y-2">
                <p className="font-semibold text-amber-300">Official Contract Notice</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Only the contracts listed on this page are official for the current Halven Genesis Farm.
                  Previous farm deployments were testing or deprecated versions and should not be used for staking.
                  The active farm is <span className="font-mono text-foreground">0x7196...237c</span>.
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SYSTEM_CHECKS.map((item) => (
              <Card key={item.label} className="bg-card/50 border-border/50">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3">
                    <div className="size-9 rounded-full bg-primary/15 flex items-center justify-center">
                      {item.label === "Network" ? (
                        <Network className="size-4 text-primary" />
                      ) : (
                        <ShieldCheck className="size-4 text-primary" />
                      )}
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{item.label}</p>
                      <p className="font-semibold text-sm">{item.value}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="bg-gradient-to-r from-primary/10 to-transparent border-primary/30">
            <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center">
              <div className="size-10 rounded-full bg-primary/20 flex shrink-0 items-center justify-center">
                <FileText className="size-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-primary">Current Live Stack</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  HALV rewards flow from the active Emission Controller into Genesis Farm V3. Users stake approved LP
                  tokens in Genesis Farm V3 to earn epoch-based HALV rewards.
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            {OFFICIAL_CONTRACTS.map((contract) => (
              <Card key={contract.name} className="bg-card/50 border-border/50 hover:border-primary/30 transition-colors">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <CardTitle className="text-lg">{contract.name}</CardTitle>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary" className="text-xs">
                          {contract.type}
                        </Badge>
                        <Badge className="text-xs bg-primary/20 text-primary hover:bg-primary/20">
                          {contract.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground leading-relaxed">{contract.description}</p>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-muted-foreground">Contract Address</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-xs gap-1 shrink-0"
                        onClick={() => copyToClipboard(contract.address)}
                      >
                        {copiedAddress === contract.address ? (
                          <>
                            <Check className="size-3 text-green-500" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="size-3" />
                            Copy
                          </>
                        )}
                      </Button>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30 border border-border/50 overflow-x-auto">
                      <code className="font-mono text-xs sm:text-sm text-foreground break-all select-all">
                        {contract.address}
                      </code>
                    </div>
                  </div>

                  <Button variant="outline" size="sm" className="w-full" asChild>
                    <a
                      href={`https://scan.pulsechain.com/address/${contract.address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="size-3 mr-2" />
                      View on PulseScan
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle>Reward System Notes</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
              <div className="rounded-lg bg-muted/20 p-4">
                <p className="font-semibold">Epoch-Based Rewards</p>
                <p className="text-sm text-muted-foreground mt-2">
                  HALV rewards are credited after emission epochs are synced into the Genesis Farm.
                </p>
              </div>
              <div className="rounded-lg bg-muted/20 p-4">
                <p className="font-semibold">Active Farm Only</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Stake only through the active Genesis Farm V3 address listed above.
                </p>
              </div>
              <div className="rounded-lg bg-muted/20 p-4">
                <p className="font-semibold">Verify Before Use</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Always confirm the contract address shown in your wallet before approving or staking LP tokens.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
