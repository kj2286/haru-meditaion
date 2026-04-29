"use client";

import { useEffect, useState } from "react";

export type BrainState = "connecting" | "connected" | "disconnected" | null;

export type ElectrodeContact = "good" | "weak" | "off";
export type HeadFit = "snug" | "loose" | "off";

export type LinkDevice = {
  name: string;
  model: string;
  firmware: string;
  battery: number; // 0-100
  signal: number; // 0-4 bars
  pairedSince: string; // ISO date
  lastSyncMin: number; // minutes since last sync
  // Head ↔ band contact telemetry — only meaningful when state === "connected"
  leftContact: ElectrodeContact;
  rightContact: ElectrodeContact;
  headFit: HeadFit;
  eegQuality: number; // 0-100, smoothed signal-quality index
  wearingMin: number; // minutes the band has been worn this session
};

const DEFAULT_DEVICE: LinkDevice = {
  name: "Haru LINK",
  model: "HL-200",
  firmware: "1.4.2",
  battery: 78,
  signal: 4,
  pairedSince: "2026-04-12",
  lastSyncMin: 2,
  leftContact: "good",
  rightContact: "good",
  headFit: "snug",
  eegQuality: 86,
  wearingMin: 12,
};

let _state: BrainState = null;
let _hr = 72;
let _device: LinkDevice = DEFAULT_DEVICE;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export function getBrainConn() {
  return { state: _state, hr: _hr, device: _device };
}

export function setBrainConn(s: BrainState) {
  _state = s;
  emit();
}

export function setBrainHr(hr: number) {
  _hr = hr;
  emit();
}

export function setLinkDevice(patch: Partial<LinkDevice>) {
  _device = { ..._device, ...patch };
  emit();
}

export function useBrainConn() {
  const [, force] = useState(0);
  useEffect(() => {
    const fn = () => force((v) => v + 1);
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);
  return { state: _state, hr: _hr, device: _device };
}
