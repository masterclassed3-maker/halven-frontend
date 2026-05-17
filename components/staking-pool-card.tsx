"use client"

import { useEffect, useMemo, useState, type ReactNode } from "react"
import { Address, formatUnits, getAddress } from "viem"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Coins, TrendingUp, Wallet, AlertTriangle, Loader2, Copy, Check, RefreshCw } from "lucide-react"
import { cn } from "@/lib/utils"
import { CONTRACTS, erc20Abi, formatTokenAmount, genesisFarmAbi, maxUint256, parseTokenAmount, useWallet } from "@/hooks/use-wallet"

interface StakingPoolCardProps {
  poolId: number
  poolName: string
  token1: string
  token2: string
  lpTokenAddress: Address
  className?: string
}

type PoolState = {
  lpToken: Address
  allocPoint?: bigint
  totalStaked?: bigint
  active: boolean
  walletBalance?: bigint
  stakedAmount?: bigint
  pendingRewards?: bigint
  allowance?: bigint
  lpDecimals: number
}

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000" as Address

function normalizePoolInfo(result: any) {
  return {
    lpToken: result?.lpToken ?? result?.[0],
    allocPoint: result?.allocPoint ?? result?.[1],
    totalStaked: result?.totalStaked ?? result?.[4],
    active: Boolean(result?.active ?? result?.[5]),
  }
}

function normalizeUserInfo(result: any) {
  return {
    amount: result?.amount ?? result?.[0],
    pendingSaved: result?.pendingSaved ?? result?.[2],
  }
}

export function StakingPoolCard({ poolId, poolName, token1, token2, lpTokenAddress, className }: StakingPoolCardProps) {
  const { account, isConnected, isPulseChain, connectWallet, switchToPulseChain, publicClient, getWalletClient } = useWallet()
  const [stakeAmount, setStakeAmount] = useState("")
  const [withdrawAmount, setWithdrawAmount] = useState("")
  const [showEmergencyModal, setShowEmergencyModal] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")
  const [copiedAddress, setCopiedAddress] = useState(false)
  const [pool, setPool] = useState<PoolState>({
    lpToken: lpTokenAddress,
    active: true,
    lpDecimals: 18,
  })

  const displayedLpAddress = pool.lpToken && pool.lpToken !== ZERO_ADDRESS ? pool.lpToken : lpTokenAddress
  const stakeParsed = useMemo(() => parseTokenAmount(stakeAmount, pool.lpDecimals), [stakeAmount, pool.lpDecimals])
  const withdrawParsed = useMemo(() => parseTokenAmount(withdrawAmount, pool.lpDecimals), [withdrawAmount, pool.lpDecimals])
  const needsApproval = isConnected && stakeParsed > 0n && (pool.allowance ?? 0n) < stakeParsed

  const refreshPool = async () => {
    setIsRefreshing(true)
    setError("")
    try {
      const poolInfo = normalizePoolInfo(
        await publicClient.readContract({
          address: CONTRACTS.GENESIS_FARM as Address,
          abi: genesisFarmAbi,
          functionName: "poolInfo",
          args: [BigInt(poolId)],
        }),
      )

      const lpToken = getAddress(poolInfo.lpToken) as Address
      let lpDecimals = 18
      try {
        lpDecimals = Number(
          await publicClient.readContract({
            address: lpToken,
            abi: erc20Abi,
            functionName: "decimals",
          }),
        )
      } catch {
        lpDecimals = 18
      }

      let walletBalance: bigint | undefined
      let stakedAmount: bigint | undefined
      let pendingRewards: bigint | undefined
      let allowance: bigint | undefined

      if (account) {
        const [balance, userInfo, pending, currentAllowance] = await Promise.all([
          publicClient.readContract({ address: lpToken, abi: erc20Abi, functionName: "balanceOf", args: [account] }),
          publicClient.readContract({ address: CONTRACTS.GENESIS_FARM as Address, abi: genesisFarmAbi, functionName: "userInfo", args: [BigInt(poolId), account] }),
          publicClient.readContract({ address: CONTRACTS.GENESIS_FARM as Address, abi: genesisFarmAbi, functionName: "pendingReward", args: [BigInt(poolId), account] }),
          publicClient.readContract({ address: lpToken, abi: erc20Abi, functionName: "allowance", args: [account, CONTRACTS.GENESIS_FARM as Address] }),
        ])
        walletBalance = balance as bigint
        stakedAmount = normalizeUserInfo(userInfo).amount as bigint
        pendingRewards = pending as bigint
        allowance = currentAllowance as bigint
      }

      setPool({
        lpToken,
        allocPoint: poolInfo.allocPoint,
        totalStaked: poolInfo.totalStaked,
        active: poolInfo.active,
        walletBalance,
        stakedAmount,
        pendingRewards,
        allowance,
        lpDecimals,
      })
    } catch (err: any) {
      setError(err?.shortMessage || err?.message || "Could not load pool data")
    } finally {
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    refreshPool()
    const id = window.setInterval(refreshPool, 25000)
    return () => window.clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account, poolId])

  const copyLpAddress = () => {
    navigator.clipboard.writeText(displayedLpAddress)
    setCopiedAddress(true)
    setTimeout(() => setCopiedAddress(false), 2000)
  }

  const requireWallet = async () => {
    if (!isConnected) {
      await connectWallet()
      return false
    }
    if (!isPulseChain) {
      await switchToPulseChain()
      return false
    }
    return true
  }

  const waitForTx = async (hash: Address) => {
    setStatus("Transaction submitted. Waiting for confirmation...")
    await publicClient.waitForTransactionReceipt({ hash })
    setStatus("Transaction confirmed.")
    await refreshPool()
  }

  const handleApprove = async () => {
    setError("")
    setStatus("")
    if (!(await requireWallet())) return
    setIsLoading(true)
    try {
      const walletClient = await getWalletClient()
      const hash = await walletClient.writeContract({
        address: displayedLpAddress,
        abi: erc20Abi,
        functionName: "approve",
        args: [CONTRACTS.GENESIS_FARM as Address, maxUint256],
        account: account!,
      })
      await waitForTx(hash)
    } catch (err: any) {
      setError(err?.shortMessage || err?.message || "Approval failed")
    } finally {
      setIsLoading(false)
    }
  }

  const handleStake = async () => {
    setError("")
    setStatus("")
    if (!(await requireWallet()) || stakeParsed <= 0n) return
    if (needsApproval) {
      setError("Approve this LP token before staking.")
      return
    }
    setIsLoading(true)
    try {
      const walletClient = await getWalletClient()
      const hash = await walletClient.writeContract({
        address: CONTRACTS.GENESIS_FARM as Address,
        abi: genesisFarmAbi,
        functionName: "deposit",
        args: [BigInt(poolId), stakeParsed],
        account: account!,
      })
      await waitForTx(hash)
      setStakeAmount("")
    } catch (err: any) {
      setError(err?.shortMessage || err?.message || "Stake failed")
    } finally {
      setIsLoading(false)
    }
  }

  const handleWithdraw = async () => {
    setError("")
    setStatus("")
    if (!(await requireWallet()) || withdrawParsed <= 0n) return
    setIsLoading(true)
    try {
      const walletClient = await getWalletClient()
      const hash = await walletClient.writeContract({
        address: CONTRACTS.GENESIS_FARM as Address,
        abi: genesisFarmAbi,
        functionName: "withdraw",
        args: [BigInt(poolId), withdrawParsed],
        account: account!,
      })
      await waitForTx(hash)
      setWithdrawAmount("")
    } catch (err: any) {
      setError(err?.shortMessage || err?.message || "Withdraw failed")
    } finally {
      setIsLoading(false)
    }
  }

  const handleClaimRewards = async () => {
    setError("")
    setStatus("")
    if (!(await requireWallet())) return
    setIsLoading(true)
    try {
      const walletClient = await getWalletClient()
      const hash = await walletClient.writeContract({
        address: CONTRACTS.GENESIS_FARM as Address,
        abi: genesisFarmAbi,
        functionName: "harvest",
        args: [BigInt(poolId)],
        account: account!,
      })
      await waitForTx(hash)
    } catch (err: any) {
      setError(err?.shortMessage || err?.message || "Claim failed")
    } finally {
      setIsLoading(false)
    }
  }

  const handleEmergencyWithdraw = async () => {
    setError("")
    setStatus("")
    if (!(await requireWallet())) return
    setIsLoading(true)
    try {
      const walletClient = await getWalletClient()
      const hash = await walletClient.writeContract({
        address: CONTRACTS.GENESIS_FARM as Address,
        abi: genesisFarmAbi,
        functionName: "emergencyWithdraw",
        args: [BigInt(poolId)],
        account: account!,
      })
      await waitForTx(hash)
      setShowEmergencyModal(false)
    } catch (err: any) {
      setError(err?.shortMessage || err?.message || "Emergency withdraw failed")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Card className={cn("relative overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm transition-all duration-300 hover:border-primary/50", pool.active && "glow-border-pink", className)}>
        <div className="absolute inset-0 bg-gradient-to-br from-pulse-pink/5 via-transparent to-pulse-orange/5 pointer-events-none" />
        <CardHeader className="relative pb-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="size-10 rounded-full bg-gradient-to-br from-btc-orange to-pulse-orange flex items-center justify-center text-xs font-bold text-accent-foreground">
                  {token1.slice(0, 2)}
                </div>
                <div className="absolute -right-2 -bottom-1 size-7 rounded-full bg-gradient-to-br from-pulse-pink to-pulse-purple flex items-center justify-center text-[10px] font-bold text-primary-foreground border-2 border-card">
                  {token2.slice(0, 2)}
                </div>
              </div>
              <div>
                <CardTitle className="text-lg font-bold">{poolName}</CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">Pool ID: {poolId}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="size-8" onClick={refreshPool} disabled={isRefreshing}>
                <RefreshCw className={cn("size-4", isRefreshing && "animate-spin")} />
              </Button>
              <Badge variant={pool.active ? "default" : "secondary"} className={cn("font-medium", pool.active ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-muted text-muted-foreground")}>{pool.active ? "Active" : "Inactive"}</Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="relative space-y-5 pb-6">
          {!isConnected && (
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30">
              <Wallet className="size-4 text-amber-500 shrink-0" />
              <span className="text-xs text-amber-200">Connect wallet to approve, stake, withdraw, and claim.</span>
            </div>
          )}
          {isConnected && !isPulseChain && (
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-destructive/10 border border-destructive/30">
              <AlertTriangle className="size-4 text-destructive shrink-0" />
              <span className="text-xs text-destructive">Switch to PulseChain before using this farm.</span>
            </div>
          )}
          {status && <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-xs text-green-300">{status}</div>}
          {error && <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive break-words">{error}</div>}

          <div className="grid grid-cols-2 gap-4">
            <Stat icon={<Wallet className="size-3" />} label="Wallet LP Balance" value={formatTokenAmount(pool.walletBalance, pool.lpDecimals)} />
            <Stat icon={<Coins className="size-3" />} label="Staked Amount" value={formatTokenAmount(pool.stakedAmount, pool.lpDecimals)} valueClass="text-pulse-pink" />
            <Stat icon={<TrendingUp className="size-3" />} label="Pending HALV" value={formatTokenAmount(pool.pendingRewards, 18)} valueClass="text-btc-orange" />
            <Stat icon={<Coins className="size-3" />} label="Total Pool Staked" value={formatTokenAmount(pool.totalStaked, pool.lpDecimals)} />
          </div>

          <div className="flex items-center justify-between py-3 px-4 rounded-lg bg-muted/30">
            <span className="text-sm text-muted-foreground">Allocation Points</span>
            <span className="text-sm font-bold text-pulse-pink">{pool.allocPoint?.toString() ?? "—"}</span>
          </div>

          <Separator className="bg-border/50" />

          <AmountInput label="Stake LP Amount" value={stakeAmount} setValue={setStakeAmount} maxValue={pool.walletBalance} decimals={pool.lpDecimals} disabled={!isConnected || !isPulseChain || !pool.active} />
          <AmountInput label="Withdraw LP Amount" value={withdrawAmount} setValue={setWithdrawAmount} maxValue={pool.stakedAmount} decimals={pool.lpDecimals} disabled={!isConnected || !isPulseChain} />

          <Separator className="bg-border/50" />

          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" className={cn("border-primary/50 transition-all", isConnected ? "text-primary hover:bg-primary/10 hover:text-primary" : "opacity-50 cursor-not-allowed")} onClick={handleApprove} disabled={!isConnected || !isPulseChain || isLoading || displayedLpAddress === ZERO_ADDRESS}>
              {isLoading ? <Loader2 className="size-4 animate-spin" /> : needsApproval ? "Approve LP" : "Approved"}
            </Button>
            <Button className={cn("bg-gradient-to-r from-pulse-pink to-pulse-purple text-primary-foreground transition-all", isConnected ? "hover:opacity-90" : "opacity-50 cursor-not-allowed")} onClick={handleStake} disabled={!isConnected || !isPulseChain || isLoading || !stakeAmount || stakeParsed <= 0n || needsApproval || !pool.active}>
              {isLoading ? <Loader2 className="size-4 animate-spin" /> : "Stake"}
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" className={cn("border-border transition-all", isConnected ? "text-foreground hover:bg-muted/50" : "opacity-50 cursor-not-allowed")} onClick={handleWithdraw} disabled={!isConnected || !isPulseChain || isLoading || !withdrawAmount || withdrawParsed <= 0n}>
              {isLoading ? <Loader2 className="size-4 animate-spin" /> : "Withdraw"}
            </Button>
            <Button className={cn("bg-gradient-to-r from-btc-orange to-pulse-orange text-accent-foreground transition-all", isConnected ? "hover:opacity-90" : "opacity-50 cursor-not-allowed")} onClick={handleClaimRewards} disabled={!isConnected || !isPulseChain || isLoading}>
              {isLoading ? <Loader2 className="size-4 animate-spin" /> : "Claim Rewards"}
            </Button>
          </div>

          <div className="pt-2">
            <Button variant="ghost" className={cn("w-full gap-2 transition-all", isConnected ? "text-destructive hover:text-destructive hover:bg-destructive/10" : "text-muted-foreground opacity-50 cursor-not-allowed")} onClick={() => isConnected && setShowEmergencyModal(true)} disabled={!isConnected || !isPulseChain || isLoading}>
              <AlertTriangle className="size-4" />
              Emergency Withdraw
            </Button>
          </div>

          <div className="pt-3 border-t border-border/30">
            <p className="text-xs text-muted-foreground mb-2">LP Token Address</p>
            <div className="flex items-center gap-2 p-2 rounded-lg bg-muted/30 overflow-x-auto">
              <code className="font-mono text-xs text-foreground/80 break-all select-all flex-1">{displayedLpAddress}</code>
              <Button variant="ghost" size="icon" className="size-7 shrink-0" onClick={copyLpAddress}>{copiedAddress ? <Check className="size-3.5 text-green-500" /> : <Copy className="size-3.5" />}</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showEmergencyModal} onOpenChange={setShowEmergencyModal}>
        <DialogContent className="bg-card border-destructive/50 max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive"><AlertTriangle className="size-5" />Emergency Withdraw Warning</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/30 space-y-3">
              <p className="text-sm text-foreground leading-relaxed">Emergency withdraw immediately removes your LP tokens from the farm. You may forfeit pending rewards that have not been harvested. Use only if you need to exit quickly.</p>
            </div>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p><strong className="text-foreground">Pool:</strong> {poolName}</p>
              <p><strong className="text-foreground">Staked Amount:</strong> {formatTokenAmount(pool.stakedAmount, pool.lpDecimals)}</p>
              <p><strong className="text-foreground">Pending Rewards:</strong> <span className="text-destructive">{formatTokenAmount(pool.pendingRewards, 18)} HALV may be forfeited</span></p>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setShowEmergencyModal(false)} disabled={isLoading} className="flex-1 sm:flex-none">Cancel</Button>
            <Button variant="destructive" onClick={handleEmergencyWithdraw} disabled={isLoading} className="gap-2 flex-1 sm:flex-none">
              {isLoading ? <Loader2 className="size-4 animate-spin" /> : <AlertTriangle className="size-4" />} Confirm Emergency Withdraw
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

function Stat({ icon, label, value, valueClass = "" }: { icon: ReactNode; label: string; value: string; valueClass?: string }) {
  return (
    <div className="space-y-1 p-3 rounded-lg bg-muted/20">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">{icon}{label}</div>
      <p className={cn("text-lg font-semibold font-mono", valueClass)}>{value}</p>
    </div>
  )
}

function AmountInput({ label, value, setValue, maxValue, decimals, disabled }: { label: string; value: string; setValue: (value: string) => void; maxValue?: bigint; decimals: number; disabled: boolean }) {
  return (
    <div className="space-y-2">
      <label className="text-xs text-muted-foreground">{label}</label>
      <div className="flex gap-2">
        <Input type="number" min="0" step="any" placeholder="0.00" value={value} onChange={(e) => setValue(e.target.value)} className="font-mono bg-muted/30 border-border/50" disabled={disabled} />
        <Button variant="outline" size="sm" className="shrink-0 text-xs" onClick={() => setValue(maxValue !== undefined ? formatUnits(maxValue, decimals) : "0")} disabled={disabled || maxValue === undefined}>MAX</Button>
      </div>
    </div>
  )
}
