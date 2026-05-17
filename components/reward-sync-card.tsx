"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { createPublicClient, createWalletClient, custom, formatUnits, http } from "viem"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { AlertCircle, CheckCircle2, RefreshCw, ShieldCheck, TimerReset } from "lucide-react"
import { CONTRACTS, PULSECHAIN } from "@/lib/contracts"

const RPC_URL = "https://rpc.pulsechain.com"

const emissionControllerAbi = [
  {
    type: "function",
    name: "getEmissionState",
    stateMutability: "view",
    inputs: [],
    outputs: [
      { name: "currentEpoch_", type: "uint256" },
      { name: "currentEra_", type: "uint256" },
      { name: "lastEmissionEpoch_", type: "uint256" },
      { name: "pendingEmission_", type: "uint256" },
      { name: "emissionsPaused_", type: "bool" },
    ],
  },
  {
    type: "function",
    name: "getEmissionDestinations",
    stateMutability: "view",
    inputs: [],
    outputs: [
      { name: "token_", type: "address" },
      { name: "genesisFarm_", type: "address" },
      { name: "hShareVault_", type: "address" },
      { name: "farmAllocationBps_", type: "uint256" },
      { name: "hShareAllocationBps_", type: "uint256" },
      { name: "destinationsLocked_", type: "bool" },
      { name: "allocationsLocked_", type: "bool" },
    ],
  },
] as const

const genesisFarmMiniAbi = [
  {
    type: "function",
    name: "syncRewards",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [],
  },
  {
    type: "function",
    name: "getFarmRewardBalance",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "getUnaccountedRewards",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const

type StatusState = {
  currentEpoch: bigint
  lastEmissionEpoch: bigint
  pendingEmission: bigint
  emissionsPaused: boolean
  destinationFarm: string
  farmAllocationBps: bigint
  farmRewardBalance: bigint
  unaccountedRewards: bigint
}

declare global {
  interface Window {
    ethereum?: unknown
  }
}

function shortenAddress(address: string) {
  if (!address || address.length < 12) return address
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

function sameAddress(a?: string, b?: string) {
  return Boolean(a && b && a.toLowerCase() === b.toLowerCase())
}

function formatTokenAmount(value: bigint, decimals = 18, maxDecimals = 4) {
  const raw = formatUnits(value, decimals)
  const [whole, fraction = ""] = raw.split(".")
  const trimmedFraction = fraction.slice(0, maxDecimals).replace(/0+$/, "")
  const formattedWhole = Number(whole).toLocaleString("en-US")

  return trimmedFraction ? `${formattedWhole}.${trimmedFraction}` : formattedWhole
}

export function RewardSyncCard() {
  const [mounted, setMounted] = useState(false)
  const [status, setStatus] = useState<StatusState | null>(null)
  const [account, setAccount] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  const publicClient = useMemo(() => {
    return createPublicClient({
      chain: PULSECHAIN,
      transport: http(RPC_URL),
    })
  }, [])

  const loadStatus = useCallback(async () => {
    setIsLoading(true)
    setError("")

    try {
      const [emissionState, destinations, farmRewardBalance, unaccountedRewards] =
        await Promise.all([
          publicClient.readContract({
            address: CONTRACTS.EMISSION_CONTROLLER as `0x${string}`,
            abi: emissionControllerAbi,
            functionName: "getEmissionState",
          }),
          publicClient.readContract({
            address: CONTRACTS.EMISSION_CONTROLLER as `0x${string}`,
            abi: emissionControllerAbi,
            functionName: "getEmissionDestinations",
          }),
          publicClient.readContract({
            address: CONTRACTS.GENESIS_FARM as `0x${string}`,
            abi: genesisFarmMiniAbi,
            functionName: "getFarmRewardBalance",
          }),
          publicClient.readContract({
            address: CONTRACTS.GENESIS_FARM as `0x${string}`,
            abi: genesisFarmMiniAbi,
            functionName: "getUnaccountedRewards",
          }),
        ])

      setStatus({
        currentEpoch: emissionState[0],
        lastEmissionEpoch: emissionState[2],
        pendingEmission: emissionState[3],
        emissionsPaused: emissionState[4],
        destinationFarm: destinations[1],
        farmAllocationBps: destinations[3],
        farmRewardBalance,
        unaccountedRewards,
      })
    } catch (err) {
      console.error(err)
      setError("Could not load reward sync status. Check your RPC connection and contract addresses.")
    } finally {
      setIsLoading(false)
    }
  }, [publicClient])

  useEffect(() => {
    setMounted(true)
    loadStatus()

    if (window.ethereum) {
      const walletClient = createWalletClient({
        chain: PULSECHAIN,
        transport: custom(window.ethereum),
      })

      walletClient
        .getAddresses()
        .then((addresses) => setAccount(addresses[0] ?? ""))
        .catch(() => setAccount(""))
    }
  }, [loadStatus])

  async function connectWallet() {
    if (!window.ethereum) {
      setError("No wallet detected. Install or unlock MetaMask/Rabby, then try again.")
      return
    }

    try {
      const walletClient = createWalletClient({
        chain: PULSECHAIN,
        transport: custom(window.ethereum),
      })

      const addresses = await walletClient.requestAddresses()
      setAccount(addresses[0] ?? "")
      setError("")
    } catch (err) {
      console.error(err)
      setError("Wallet connection was rejected or failed.")
    }
  }

  async function syncRewards() {
    if (!window.ethereum) {
      setError("No wallet detected. Install or unlock MetaMask/Rabby, then try again.")
      return
    }

    setIsSyncing(true)
    setError("")
    setMessage("")

    try {
      const walletClient = createWalletClient({
        chain: PULSECHAIN,
        transport: custom(window.ethereum),
      })

      const [walletAccount] = await walletClient.requestAddresses()

      const hash = await walletClient.writeContract({
        account: walletAccount,
        chain: PULSECHAIN,
        address: CONTRACTS.GENESIS_FARM as `0x${string}`,
        abi: genesisFarmMiniAbi,
        functionName: "syncRewards",
      })

      setMessage("Transaction submitted. Waiting for confirmation. PulseChain confirmations can take a little while.")

      await publicClient.waitForTransactionReceipt({ hash })

      setMessage("Rewards sync transaction confirmed. Refreshing on-chain data...")
      await loadStatus()
      setMessage("Reward sync complete. Pending rewards should update in the pool cards after refresh.")
    } catch (err) {
      console.error(err)
      const reason = err instanceof Error ? err.message : "Reward sync failed."
      setError(reason.includes("No new epoch") ? "No new epoch is available yet. Try again after the countdown reaches zero." : reason)
    } finally {
      setIsSyncing(false)
    }
  }

  if (!mounted) {
    return (
      <Card className="bg-card/50 border-border/50">
        <CardContent className="p-6">
          <p className="text-sm text-muted-foreground">Loading reward sync status...</p>
        </CardContent>
      </Card>
    )
  }

  const farmMatches = sameAddress(status?.destinationFarm, CONTRACTS.GENESIS_FARM)
  const pendingEmission = status?.pendingEmission ?? 0n
  const hasPendingEmission = pendingEmission > 0n
  const emissionsPaused = status?.emissionsPaused ?? false
  const canSync = Boolean(account) && farmMatches && !emissionsPaused && hasPendingEmission && !isSyncing

  return (
    <Card className="bg-gradient-to-br from-card via-card to-primary/5 border-primary/20">
      <CardContent className="p-6 space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
              <ShieldCheck className="size-4" />
              Reward Sync Center
            </div>
            <p className="text-sm text-muted-foreground max-w-2xl">
              After a new epoch begins, anyone can sync available HALV emissions into Genesis Farm V3.
              Once synced, pending rewards appear in the staking pool cards.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="outline" onClick={loadStatus} disabled={isLoading || isSyncing}>
              <RefreshCw className={`mr-2 size-4 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </Button>

            {account ? (
              <Button onClick={syncRewards} disabled={!canSync}>
                <TimerReset className={`mr-2 size-4 ${isSyncing ? "animate-spin" : ""}`} />
                {isSyncing ? "Syncing..." : hasPendingEmission ? "Sync Epoch Rewards" : "No Rewards Pending"}
              </Button>
            ) : (
              <Button onClick={connectWallet}>Connect to Sync</Button>
            )}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-4">
          <div className="rounded-lg bg-muted/30 p-3">
            <p className="text-xs text-muted-foreground">Current Epoch</p>
            <p className="font-mono text-lg font-semibold">
              {status ? status.currentEpoch.toString() : "--"}
            </p>
          </div>

          <div className="rounded-lg bg-muted/30 p-3">
            <p className="text-xs text-muted-foreground">Last Synced Epoch</p>
            <p className="font-mono text-lg font-semibold">
              {status ? status.lastEmissionEpoch.toString() : "--"}
            </p>
          </div>

          <div className="rounded-lg bg-muted/30 p-3">
            <p className="text-xs text-muted-foreground">Pending Emission</p>
            <p className="font-mono text-lg font-semibold text-btc-orange">
              {formatTokenAmount(pendingEmission)} HALV
            </p>
          </div>

          <div className="rounded-lg bg-muted/30 p-3">
            <p className="text-xs text-muted-foreground">Farm Reward Balance</p>
            <p className="font-mono text-lg font-semibold">
              {formatTokenAmount(status?.farmRewardBalance ?? 0n)} HALV
            </p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-lg border border-border/50 bg-background/40 p-3">
            <p className="text-xs text-muted-foreground">Controller Destination</p>
            <p className={`font-mono text-sm font-semibold ${farmMatches ? "text-green-400" : "text-red-400"}`}>
              {status ? shortenAddress(status.destinationFarm) : "--"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {farmMatches ? "Matches current farm" : "Does not match current farm"}
            </p>
          </div>

          <div className="rounded-lg border border-border/50 bg-background/40 p-3">
            <p className="text-xs text-muted-foreground">Farm Allocation</p>
            <p className="font-mono text-sm font-semibold">
              {status ? `${Number(status.farmAllocationBps) / 100}%` : "--"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Percent of emissions routed to Genesis Farm</p>
          </div>

          <div className="rounded-lg border border-border/50 bg-background/40 p-3">
            <p className="text-xs text-muted-foreground">Unaccounted Rewards</p>
            <p className="font-mono text-sm font-semibold">
              {formatTokenAmount(status?.unaccountedRewards ?? 0n)} HALV
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Should usually be 0 after sync</p>
          </div>
        </div>

        {emissionsPaused && (
          <div className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/5 p-4">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-400" />
            <p className="text-sm text-muted-foreground">
              Emissions are currently paused on the controller. Reward syncs will not mint new HALV until emissions are unpaused.
            </p>
          </div>
        )}

        {!farmMatches && status && (
          <div className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/5 p-4">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-400" />
            <p className="text-sm text-muted-foreground">
              The emission controller destination does not match the current Genesis Farm address.
              Update the controller before syncing rewards.
            </p>
          </div>
        )}

        {message && (
          <div className="flex items-start gap-3 rounded-lg border border-green-500/20 bg-green-500/5 p-4">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-green-400" />
            <p className="text-sm text-muted-foreground">{message}</p>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/5 p-4">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-400" />
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
