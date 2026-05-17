"use client"

import { useEffect, useMemo, useState } from "react"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Wallet, TrendingUp, Coins, Activity, Info, RefreshCw } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { WalletConnectButton } from "@/components/wallet-connect-button"
import { CONTRACTS, POOLS } from "@/lib/contracts"
import { erc20Abi } from "@/abi/erc20Abi"
import { genesisFarmAbi } from "@/abi/genesisFarmAbi"
import { formatTokenAmount, useWallet } from "@/hooks/use-wallet"
import type { Address } from "viem"

type PoolPosition = {
  pool: string
  poolId: number
  staked: bigint
  pending: bigint
  totalStaked: bigint
  active: boolean
  lpToken: Address | undefined
}

const EMPTY_POSITIONS: PoolPosition[] = POOLS.map((pool) => ({
  pool: pool.poolName,
  poolId: pool.poolId,
  staked: 0n,
  pending: 0n,
  totalStaked: 0n,
  active: false,
  lpToken: undefined,
}))

function shortAddress(address?: string) {
  if (!address) return "—"
  return `${address.slice(0, 8)}...${address.slice(-6)}`
}

export default function DashboardPage() {
  const { account, isConnected, isPulseChain, publicClient, connectWallet, switchToPulseChain } = useWallet()
  const [halvBalance, setHalvBalance] = useState<bigint | undefined>()
  const [positions, setPositions] = useState<PoolPosition[]>(EMPTY_POSITIONS)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  async function loadDashboardData() {
    if (!account) {
      setHalvBalance(undefined)
      setPositions(EMPTY_POSITIONS)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const balance = await publicClient.readContract({
        address: CONTRACTS.HALV_TOKEN as Address,
        abi: erc20Abi,
        functionName: "balanceOf",
        args: [account],
      })

      const poolData = await Promise.all(
        POOLS.map(async (pool) => {
          const [poolInfo, userInfo, pending] = await Promise.all([
            publicClient.readContract({
              address: CONTRACTS.GENESIS_FARM as Address,
              abi: genesisFarmAbi,
              functionName: "poolInfo",
              args: [BigInt(pool.poolId)],
            }),
            publicClient.readContract({
              address: CONTRACTS.GENESIS_FARM as Address,
              abi: genesisFarmAbi,
              functionName: "userInfo",
              args: [BigInt(pool.poolId), account],
            }),
            publicClient.readContract({
              address: CONTRACTS.GENESIS_FARM as Address,
              abi: genesisFarmAbi,
              functionName: "pendingReward",
              args: [BigInt(pool.poolId), account],
            }),
          ])

          const [lpToken, , , , totalStaked, active] = poolInfo
          const [amount] = userInfo

          return {
            pool: pool.poolName,
            poolId: pool.poolId,
            staked: amount,
            pending,
            totalStaked,
            active,
            lpToken,
          } satisfies PoolPosition
        }),
      )

      setHalvBalance(balance)
      setPositions(poolData)
      setLastUpdated(new Date())
    } catch (err: any) {
      console.error("Dashboard load failed:", err)
      setError(err?.shortMessage || err?.message || "Could not load dashboard data.")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadDashboardData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account])

  const pendingRewards = useMemo(
    () => positions.reduce((total, position) => total + position.pending, 0n),
    [positions],
  )

  const activePools = useMemo(
    () => positions.filter((position) => position.staked > 0n).length,
    [positions],
  )

  const totalStakedLabel = useMemo(() => {
    const stakedPools = positions.filter((position) => position.staked > 0n)
    if (!isConnected) return "—"
    if (stakedPools.length === 0) return "0 pools"
    return `${stakedPools.length} pool${stakedPools.length === 1 ? "" : "s"}`
  }, [isConnected, positions])

  const showLiveData = isConnected && isPulseChain

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="container px-4 md:px-6 py-8 md:py-12">
        <div className="space-y-8">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">Live overview of your HALV wallet balance and Genesis Farm V3 positions.</p>
          </div>

          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center">
              <div className="size-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <Info className="size-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-primary">
                  {!isConnected
                    ? "Connect Wallet for Live Data"
                    : !isPulseChain
                      ? "Wrong Network"
                      : "Wallet Connected"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {!isConnected
                    ? "Connect your wallet to load HALV balances, staking positions, and pending rewards."
                    : !isPulseChain
                      ? "Switch to PulseChain to load live staking data."
                      : "Live data is loaded from HALV and the Genesis Farm V3 contract."}
                </p>
                {lastUpdated && showLiveData ? (
                  <p className="text-xs text-muted-foreground mt-1">
                    Last updated: {lastUpdated.toLocaleTimeString()}
                  </p>
                ) : null}
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                {isConnected && !isPulseChain ? (
                  <Button onClick={switchToPulseChain}>Switch to PulseChain</Button>
                ) : null}
                {showLiveData ? (
                  <Button variant="outline" onClick={loadDashboardData} disabled={isLoading}>
                    <RefreshCw className={`mr-2 size-4 ${isLoading ? "animate-spin" : ""}`} />
                    Refresh
                  </Button>
                ) : null}
                {!isConnected ? <Button onClick={connectWallet}>Connect Wallet</Button> : <WalletConnectButton />}
              </div>
            </CardContent>
          </Card>

          {error ? (
            <Card className="bg-destructive/10 border-destructive/40">
              <CardContent className="p-4 text-sm text-destructive">{error}</CardContent>
            </Card>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <Card className="bg-card/50 border-border/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Portfolio Status</CardTitle>
                <Wallet className="size-4 text-pulse-pink" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold font-mono">{showLiveData ? totalStakedLabel : "—"}</p>
                <p className="text-xs text-muted-foreground mt-1">Active staking positions</p>
              </CardContent>
            </Card>

            <Card className="bg-card/50 border-border/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">HALV Balance</CardTitle>
                <Coins className="size-4 text-btc-orange" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold font-mono">{showLiveData ? formatTokenAmount(halvBalance, 18, 4) : "—"}</p>
                <p className="text-xs text-muted-foreground mt-1">In wallet</p>
              </CardContent>
            </Card>

            <Card className="bg-card/50 border-border/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Pending Rewards</CardTitle>
                <TrendingUp className="size-4 text-green-400" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold font-mono text-btc-orange">
                  {showLiveData ? formatTokenAmount(pendingRewards, 18, 4) : "—"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">HALV to claim</p>
              </CardContent>
            </Card>

            <Card className="bg-card/50 border-border/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Active Pools</CardTitle>
                <Activity className="size-4 text-pulse-purple" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold font-mono">{showLiveData ? activePools : "—"}</p>
                <p className="text-xs text-muted-foreground mt-1">Pools with staked LP</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-xl font-semibold">Your Staking Positions</h2>

              <div className="space-y-4">
                {positions.map((position) => (
                  <Card key={position.poolId} className="bg-card/50 border-border/50">
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="size-10 rounded-full bg-gradient-to-br from-btc-orange to-pulse-orange flex items-center justify-center text-xs font-bold text-accent-foreground">
                            LP
                          </div>
                          <div>
                            <p className="font-semibold">{position.pool}</p>
                            <p className="text-sm text-muted-foreground">Pool ID: {position.poolId}</p>
                            {position.lpToken ? (
                              <p className="text-xs text-muted-foreground font-mono">LP: {shortAddress(position.lpToken)}</p>
                            ) : null}
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-6 text-right md:text-left">
                          <div>
                            <p className="text-xs text-muted-foreground">Staked</p>
                            <p className="font-semibold font-mono">{showLiveData ? formatTokenAmount(position.staked, 18, 4) : "—"}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Pending</p>
                            <p className="font-semibold font-mono text-btc-orange">
                              {showLiveData ? formatTokenAmount(position.pending, 18, 4) : "—"}
                            </p>
                          </div>
                          <div>
                            <Button asChild variant="outline" size="sm">
                              <Link href="/genesis-farm">Manage</Link>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="bg-muted/20 border-dashed border-border/50">
                <CardContent className="py-8 text-center">
                  <p className="text-muted-foreground text-sm">
                    {showLiveData
                      ? "Rewards are credited after emissions are synced into Genesis Farm V3."
                      : "Connect your wallet to see your staking positions."}
                  </p>
                  <Button asChild variant="link" className="text-primary mt-2">
                    <Link href="/genesis-farm">Go to Genesis Farm V3</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="bg-card/50 border-border/50">
                <CardHeader>
                  <CardTitle className="text-lg">Contract Addresses</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">HALV Token</p>
                      <p className="text-xs font-mono text-foreground/70 break-all">{CONTRACTS.HALV_TOKEN}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Emission Controller</p>
                      <p className="text-xs font-mono text-foreground/70 break-all">{CONTRACTS.EMISSION_CONTROLLER}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Genesis Farm V3</p>
                      <p className="text-xs font-mono text-foreground/70 break-all">{CONTRACTS.GENESIS_FARM}</p>
                    </div>
                  </div>
                  <Button asChild variant="outline" size="sm" className="w-full">
                    <Link href="/contracts">View All Contracts</Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-card/50 border-border/50">
                <CardHeader>
                  <CardTitle className="text-lg">Quick Links</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button asChild variant="ghost" className="w-full justify-start">
                    <Link href="/genesis-farm">Genesis Farm V3</Link>
                  </Button>
                  <Button asChild variant="ghost" className="w-full justify-start">
                    <Link href="/how-to-stake">How to Stake</Link>
                  </Button>
                  <Button asChild variant="ghost" className="w-full justify-start">
                    <Link href="/contracts">Smart Contracts</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
