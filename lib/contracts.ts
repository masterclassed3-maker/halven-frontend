export const PULSECHAIN = {
  id: 369,
  name: "PulseChain",
  nativeCurrency: {
    name: "Pulse",
    symbol: "PLS",
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: ["https://rpc.pulsechain.com"],
    },
  },
  blockExplorers: {
    default: {
      name: "PulseScan",
      url: "https://scan.pulsechain.com",
    },
  },
} as const

export const CONTRACTS = {
  HALV_TOKEN: "0x38B052A4762Ee7D06f9204FFd1F14f28F1ECc7e4",
  EMISSION_CONTROLLER: "0xf6a40aEf83F791bAfF34F5af97c650a5c2F28ac7",
  HALV_WPLS_LP: "0xf23698db0db5d17f9096c73a02b885d28d823fd0",
  GENESIS_FARM: "0x7196f12758083eebe70428Bdd0F4c0456eE2237c",
} as const

export type Address = `0x${string}`

export const POOLS = [
  {
    poolId: 0,
    poolName: "HALV/DAI LP",
    token1: "HALV",
    token2: "DAI",
    // This will be replaced automatically with poolInfo(0).lpToken after wallet/RPC reads load.
    lpTokenAddress: "0x0000000000000000000000000000000000000000" as Address,
  },
  {
    poolId: 1,
    poolName: "HALV/WPLS LP",
    token1: "HALV",
    token2: "WPLS",
    lpTokenAddress: CONTRACTS.HALV_WPLS_LP as Address,
  },
] as const
