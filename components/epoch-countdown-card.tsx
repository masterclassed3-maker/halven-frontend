"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Clock, Info, TimerReset } from "lucide-react"

const START_TIME_SECONDS = 1778729309
const EPOCH_LENGTH_SECONDS = 86400

function formatCountdown(totalSeconds: number) {
  const safeSeconds = Math.max(0, totalSeconds)
  const days = Math.floor(safeSeconds / 86400)
  const hours = Math.floor((safeSeconds % 86400) / 3600)
  const minutes = Math.floor((safeSeconds % 3600) / 60)
  const seconds = safeSeconds % 60

  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m ${seconds}s`
  }

  return `${hours}h ${minutes}m ${seconds}s`
}

function formatDate(timestampMs: number, timeZone?: string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    timeZoneName: "short",
    ...(timeZone ? { timeZone } : {}),
  }).format(new Date(timestampMs))
}

export function EpochCountdownCard() {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(interval)
  }, [])

  const data = useMemo(() => {
    const nowSeconds = Math.floor(now / 1000)
    const secondsSinceStart = Math.max(0, nowSeconds - START_TIME_SECONDS)
    const currentEpoch = Math.floor(secondsSinceStart / EPOCH_LENGTH_SECONDS) + 1
    const nextEpochSeconds = START_TIME_SECONDS + currentEpoch * EPOCH_LENGTH_SECONDS
    const secondsRemaining = nextEpochSeconds - nowSeconds

    return {
      currentEpoch,
      nextEpochMs: nextEpochSeconds * 1000,
      secondsRemaining,
    }
  }, [now])

  return (
    <Card className="bg-gradient-to-br from-primary/10 via-card to-btc-orange/10 border-primary/20">
      <CardContent className="p-6 space-y-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
              <TimerReset className="size-4" />
              Emission Epoch Status
            </div>
            <p className="text-sm text-muted-foreground max-w-2xl">
              HALV rewards are credited when emissions are synced after each epoch. They do not stream second by second.
            </p>
          </div>

          <div className="rounded-xl border border-primary/20 bg-background/60 px-4 py-3 text-right">
            <p className="text-xs text-muted-foreground">Countdown to Next Epoch</p>
            <p className="font-mono text-2xl font-bold text-btc-orange">
              {formatCountdown(data.secondsRemaining)}
            </p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-lg bg-muted/30 p-3">
            <p className="text-xs text-muted-foreground">Current Epoch</p>
            <p className="font-mono text-lg font-semibold">{data.currentEpoch}</p>
          </div>

          <div className="rounded-lg bg-muted/30 p-3">
            <p className="text-xs text-muted-foreground">Next Epoch, Pacific Time</p>
            <p className="font-mono text-sm font-semibold">
              {formatDate(data.nextEpochMs, "America/Los_Angeles")}
            </p>
          </div>

          <div className="rounded-lg bg-muted/30 p-3">
            <p className="text-xs text-muted-foreground">Next Epoch, UTC</p>
            <p className="font-mono text-sm font-semibold">
              {formatDate(data.nextEpochMs, "UTC")}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-lg border border-btc-orange/20 bg-btc-orange/5 p-4">
          <Info className="mt-0.5 size-4 shrink-0 text-btc-orange" />
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Reward timing notice:</span>{" "}
            To receive rewards for an emission period, your LP tokens must be staked when rewards are synced into the farm.
            If you withdraw before rewards are synced, you may not receive rewards for that period.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="size-3.5" />
          After a new epoch begins, anyone can call <span className="font-mono text-foreground">syncRewards()</span> to credit available HALV rewards into the farm.
        </div>
      </CardContent>
    </Card>
  )
}
