"use client"

import { useState } from "react"
import { Wallet, Loader2, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useWallet } from "@/hooks/use-wallet"

function shorten(address?: string) {
  if (!address) return "Connect Wallet"
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

export function WalletConnectButton({ className = "" }: { className?: string }) {
  const { account, isConnected, isPulseChain, isConnecting, connectWallet, switchToPulseChain } = useWallet()
  const [error, setError] = useState("")

  const handleClick = async () => {
    setError("")
    try {
      if (!isConnected) {
        await connectWallet()
      } else if (!isPulseChain) {
        await switchToPulseChain()
      }
    } catch (err: any) {
      setError(err?.shortMessage || err?.message || "Wallet connection failed")
      setTimeout(() => setError(""), 5000)
    }
  }

  return (
    <div className="relative">
      <Button
        onClick={handleClick}
        className={`bg-gradient-to-r from-pulse-pink to-pulse-purple hover:opacity-90 text-primary-foreground ${className}`}
      >
        {isConnecting ? (
          <Loader2 className="size-4 mr-2 animate-spin" />
        ) : !isPulseChain && isConnected ? (
          <AlertTriangle className="size-4 mr-2" />
        ) : (
          <Wallet className="size-4 mr-2" />
        )}
        {!isConnected ? "Connect Wallet" : !isPulseChain ? "Switch to PulseChain" : shorten(account)}
      </Button>
      {error && (
        <div className="absolute right-0 top-full mt-2 w-72 rounded-lg border border-destructive/40 bg-card p-3 text-xs text-destructive shadow-lg z-50">
          {error}
        </div>
      )}
    </div>
  )
}
