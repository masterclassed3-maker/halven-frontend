"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { createPublicClient, createWalletClient, custom, formatUnits, http, maxUint256, parseUnits } from "viem"
import type { Address } from "viem"
import { erc20Abi } from "@/abi/erc20Abi"
import { genesisFarmAbi } from "@/abi/genesisFarmAbi"
import { CONTRACTS, PULSECHAIN } from "@/lib/contracts"

declare global {
  interface Window {
    ethereum?: any
  }
}

export const pulsechain = {
  id: PULSECHAIN.id,
  name: PULSECHAIN.name,
  nativeCurrency: PULSECHAIN.nativeCurrency,
  rpcUrls: PULSECHAIN.rpcUrls,
  blockExplorers: PULSECHAIN.blockExplorers,
} as const

const publicClient = createPublicClient({
  chain: pulsechain,
  transport: http(PULSECHAIN.rpcUrls.default.http[0]),
})

type WalletContextValue = {
  account?: Address
  chainId?: number
  isConnected: boolean
  isPulseChain: boolean
  isConnecting: boolean
  connectWallet: () => Promise<void>
  switchToPulseChain: () => Promise<void>
  publicClient: typeof publicClient
  getWalletClient: () => Promise<ReturnType<typeof createWalletClient>>
}

const WalletContext = createContext<WalletContextValue | undefined>(undefined)

function normalizeChainId(chainId: string | number | undefined) {
  if (typeof chainId === "number") return chainId
  if (!chainId) return undefined
  return Number.parseInt(chainId, 16)
}

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [account, setAccount] = useState<Address | undefined>()
  const [chainId, setChainId] = useState<number | undefined>()
  const [isConnecting, setIsConnecting] = useState(false)

  const refreshWalletState = useCallback(async () => {
    if (!window.ethereum) return
    const [accounts, rawChainId] = await Promise.all([
      window.ethereum.request({ method: "eth_accounts" }),
      window.ethereum.request({ method: "eth_chainId" }),
    ])
    setAccount(accounts?.[0] as Address | undefined)
    setChainId(normalizeChainId(rawChainId))
  }, [])

  useEffect(() => {
    refreshWalletState()
    if (!window.ethereum) return

    const handleAccountsChanged = (accounts: string[]) => {
      setAccount(accounts?.[0] as Address | undefined)
    }
    const handleChainChanged = (id: string) => {
      setChainId(normalizeChainId(id))
    }

    window.ethereum.on?.("accountsChanged", handleAccountsChanged)
    window.ethereum.on?.("chainChanged", handleChainChanged)

    return () => {
      window.ethereum.removeListener?.("accountsChanged", handleAccountsChanged)
      window.ethereum.removeListener?.("chainChanged", handleChainChanged)
    }
  }, [refreshWalletState])

  const switchToPulseChain = useCallback(async () => {
    if (!window.ethereum) throw new Error("No wallet found. Install MetaMask or Rabby.")

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0x171" }],
      })
    } catch (error: any) {
      if (error?.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: "0x171",
              chainName: "PulseChain",
              nativeCurrency: PULSECHAIN.nativeCurrency,
              rpcUrls: PULSECHAIN.rpcUrls.default.http,
              blockExplorerUrls: [PULSECHAIN.blockExplorers.default.url],
            },
          ],
        })
      } else {
        throw error
      }
    }
    await refreshWalletState()
  }, [refreshWalletState])

  const connectWallet = useCallback(async () => {
    if (!window.ethereum) throw new Error("No wallet found. Install MetaMask or Rabby.")
    setIsConnecting(true)
    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" })
      setAccount(accounts?.[0] as Address | undefined)
      const rawChainId = await window.ethereum.request({ method: "eth_chainId" })
      setChainId(normalizeChainId(rawChainId))
      if (normalizeChainId(rawChainId) !== PULSECHAIN.id) {
        await switchToPulseChain()
      }
    } finally {
      setIsConnecting(false)
    }
  }, [switchToPulseChain])

  const getWalletClient = useCallback(async () => {
    if (!window.ethereum) throw new Error("No wallet found. Install MetaMask or Rabby.")
    const [address] = await window.ethereum.request({ method: "eth_requestAccounts" })
    return createWalletClient({
      account: address as Address,
      chain: pulsechain,
      transport: custom(window.ethereum),
    })
  }, [])

  const value = useMemo(
    () => ({
      account,
      chainId,
      isConnected: Boolean(account),
      isPulseChain: chainId === PULSECHAIN.id,
      isConnecting,
      connectWallet,
      switchToPulseChain,
      publicClient,
      getWalletClient,
    }),
    [account, chainId, isConnecting, connectWallet, switchToPulseChain, getWalletClient],
  )

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
}

export function useWallet() {
  const context = useContext(WalletContext)
  if (!context) throw new Error("useWallet must be used inside WalletProvider")
  return context
}

export function formatTokenAmount(value?: bigint, decimals = 18, precision = 4) {
  if (value === undefined) return "—"
  const formatted = formatUnits(value, decimals)
  const [whole, fraction = ""] = formatted.split(".")
  const trimmedFraction = fraction.slice(0, precision).replace(/0+$/, "")
  return trimmedFraction ? `${whole}.${trimmedFraction}` : whole
}

export function parseTokenAmount(value: string, decimals = 18) {
  if (!value || value === "MAX") return 0n
  try {
    return parseUnits(value, decimals)
  } catch {
    return 0n
  }
}

export { erc20Abi, genesisFarmAbi, CONTRACTS, maxUint256 }
