# Halven dApp Integration Notes

This version includes the first live Web3 wiring for the Genesis Farm V2.

## What was added

- PulseChain wallet connection through injected wallets like MetaMask or Rabby
- Automatic PulseChain network switch/add flow
- Live reads from the Genesis Farm V2 contract:
  - `poolInfo(pid)`
  - `userInfo(pid, wallet)`
  - `pendingReward(pid, wallet)`
- Live ERC20/LP reads:
  - `balanceOf(wallet)`
  - `allowance(wallet, GenesisFarm)`
  - `decimals()`
- Live write buttons:
  - Approve LP
  - Stake, calling `deposit(pid, amount)`
  - Withdraw, calling `withdraw(pid, amount)`
  - Claim Rewards, calling `harvest(pid)`
  - Emergency Withdraw, calling `emergencyWithdraw(pid)`

## Important files

- `lib/contracts.ts`
- `abi/erc20Abi.ts`
- `abi/genesisFarmAbi.ts`
- `hooks/use-wallet.tsx`
- `components/wallet-connect-button.tsx`
- `components/staking-pool-card.tsx`
- `app/genesis-farm/page.tsx`

## Install locally

```bash
npm install
npm run dev
```

Open:

```bash
http://localhost:3000
```

## Deploy to Vercel

1. Push this project to GitHub.
2. Import the repository in Vercel.
3. Use the default Next.js settings.
4. Deploy.

## Notes before public launch

- Pool 0 LP address is intentionally set to zero in `lib/contracts.ts`, but the app now reads the actual LP address from `poolInfo(0)` once the page loads.
- Confirm the farm pool ordering on-chain before heavily promoting the site.
- Test all actions with a small wallet first.
- Make sure the Genesis Farm V2 has enough HALV rewards available for harvests.
