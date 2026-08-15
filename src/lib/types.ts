export type Band = "2g" | "5g" | "6g";
/** "scan" = network discovery, "usage" = per-frequency airtime monitoring */
export type ScanMode = "scan" | "usage";
export type ConnState = "disconnected" | "connecting" | "connected" | "error";

export interface DeviceProfile {
  id: string;
  name: string;
  host: string;
  user: string;
  port: number;
}

export interface WirelessIface {
  name: string;
  /** e.g. "5ghz-a/n/ac" */
  band?: string;
  /** configured frequency, MHz */
  frequency?: number;
  /** e.g. "ap-bridge", "station" */
  mode?: string;
  ssid?: string;
  /** the range(s) scan & frequency-monitor actually sweep, e.g. "5000-6000" */
  scanList?: string;
}

/** device scan-list state as tracked by the server */
export interface ScanListInfo {
  current: string;
  /** pre-change value the server remembers, null if we haven't touched it */
  original: string | null;
}

export interface DeviceInfo {
  identity: string;
  board: string;
  version: string;
  /** wireless interfaces discovered on the device */
  interfaces: WirelessIface[];
  /** which RouterOS package exposes them */
  wifiKind: "wireless" | "wifi" | "none";
}

/** one subscriber CPE registered on our sector (registration-table row) */
export interface SectorClient {
  mac: string;
  radioName?: string;
  /** dBm, as heard by the AP */
  signal: number;
  /** signal-to-noise, dB */
  snr?: number;
  /** rx-ccq link quality, % */
  ccq?: number;
  txRate?: string;
  rxRate?: string;
  /** cumulative bytes since registration */
  txBytes: number;
  rxBytes: number;
  uptime?: string;
  /** TDMA distance units */
  distance?: number;
  /** TDMA retransmissions */
  retx?: number;
  version?: string;
}

/**
 * Live health of our own radio + subscribers — read without taking the
 * radio off its service channel (monitor once + registration-table).
 */
export interface SectorStatus {
  /** e.g. "running-ap" */
  status?: string;
  /** the channel we are serving on right now */
  channel?: { freq: number; width: number };
  /** real noise floor measured ON the active channel, dBm */
  noiseFloor?: number;
  /** e.g. "nv2", "802.11" */
  protocol?: string;
  clients: SectorClient[];
}

/* ── Spectrum regulation ──────────────────────────────────────────── */

/** which rule set the frequency plan is judged against */
export type RegRegion = "etsi" | "fcc" | "off";

/** one contiguous slice of spectrum with a single set of rules */
export interface RegZone {
  from: number;
  to: number;
  /** e.g. "U-NII-2C", "Weather radar" */
  label: string;
  /** false = no WAS/RLAN allocation here (aeronautical, radiolocation, ITS …) */
  allowed: boolean;
  /** radar detection (DFS) mandatory before and during use */
  dfs: boolean;
  /** channel availability check before first transmit, seconds (0 / 60 / 600) */
  cacSec: number;
  /** max EIRP, dBm — null when the band is not usable at all */
  maxEirpDbm: number | null;
  indoorOnly: boolean;
  note?: string;
}

/** worst-case rules across a channel's whole occupied bandwidth */
export interface RegVerdict {
  allowed: boolean;
  dfs: boolean;
  /** longest CAC any touched zone demands */
  cacSec: number;
  /** lowest EIRP ceiling any touched zone imposes */
  maxEirpDbm: number | null;
  indoorOnly: boolean;
  /** every zone the channel overlaps — more than one means it straddles a boundary */
  zones: RegZone[];
  /** short human summary, e.g. "U-NII-2C · 1 W · DFS 60 s" */
  label: string;
}

export interface DetectedNetwork {
  id: string; // bssid
  ssid: string;
  bssid: string;
  /** center frequency, MHz */
  frequency: number;
  /** dBm */
  signal: number;
  /** dBm */
  noise: number;
  /** channel width, MHz */
  width: number;
  security: string;
  band: Band;
  /** radio-name reported by RouterOS neighbors */
  radioName?: string;
  /** when the scanner last heard this BSSID (epoch ms) */
  lastSeen?: number;
}

export interface SpectrumPoint {
  freq: number;
  /** measured/estimated power at this frequency, dBm */
  power: number;
  /** noise floor, dBm */
  noise: number;
}

export type Confidence = "low" | "medium" | "high";

/**
 * Congestion of one channel window (any center frequency + width).
 * Superchannel radios tune anywhere, so centers are not restricted to
 * the standard 20 MHz grid.
 */
export interface ChannelStat {
  /** standard channel number when the center lands on the grid, else null */
  channel: number | null;
  /** center frequency, MHz */
  freq: number;
  /** window width this was scored for, MHz */
  width: number;
  /** combined congestion score 0 (clean) .. 100 (saturated) */
  score: number;
  /** interference potential from detected networks (in-band + adjacent) */
  wifiScore: number;
  /** measured occupancy contribution (airtime percentiles + noise + burst) */
  rfScore: number;
  /** typical airtime across the window, % (mean of per-bin medians) */
  p50: number;
  /** near-worst airtime, % (max of per-bin 95th percentiles) */
  p95: number;
  /** burstiness = p95 - p50; TDMA suffers more from variance than from load */
  burst: number;
  /** mean measured noise floor inside the window, dBm */
  noiseFloor: number | null;
  /** significant RF energy not explained by any detected network */
  nonWifi: boolean;
  /** number of networks overlapping this window */
  networks: number;
  /** strongest overlapping signal, dBm */
  strongest: number | null;
  /** readings behind the least-measured bin in this window */
  samples: number;
  confidence: Confidence;
  /** spectrum rules for this window; null when no region is selected */
  reg: RegVerdict | null;
}

/** contiguous spectrum region with energy not attributable to Wi-Fi */
export interface InterferenceRegion {
  from: number;
  to: number;
  /** peak power (dBm) or peak usage (%) depending on unit */
  peak: number;
  unit: "dbm" | "pct";
}

/** number of 5%-wide histogram buckets per usage bin (0..100%) */
export const USAGE_HIST_BUCKETS = 21;

/** one bin of real per-frequency airtime usage (Winbox "Freq. Usage") */
export interface FreqUsagePoint {
  freq: number;
  /** latest sweep's airtime usage, 0..100 % */
  usage: number;
  /**
   * max-hold: highest usage seen on this bin since monitoring began.
   * Catches TDD/bursty transmitters whose duty happens to be idle
   * during a single sweep's dwell. Optional for legacy stored scans.
   */
  peak?: number;
  /** measured noise floor, dBm */
  noise: number;
  /**
   * occurrence histogram across sweeps: hist[i] counts readings in
   * [i*5, (i+1)*5) % usage. Drives the Mimosa-style persistence (CDF)
   * view — how OFTEN each level occurs, not just the worst case.
   */
  hist?: number[];
  /** total readings accumulated into hist */
  samples?: number;
}

export interface Recommendation {
  freq: number;
  /** standard channel number, null when the center sits off the grid (superchannel) */
  channel: number | null;
  /** the channel width this recommendation was scored for */
  width: number;
  score: number;
  /** e.g. "Low interference" */
  label: string;
  reason: string;
  /** how much measurement backs this pick */
  confidence: Confidence;
  /** full scoring detail of the winning window */
  stat: ChannelStat;
  /** runner-up alternatives, at least one channel width apart */
  alternates: { freq: number; channel: number | null; score: number }[];
  /**
   * cleanest contiguous wider blocks (40/80 MHz) — scored by their WORST
   * member channel, since one busy channel ruins the whole bond
   */
  blocks: {
    width: number;
    freq: number;
    from: number;
    to: number;
    score: number;
    reg: RegVerdict | null;
  }[];
}

export interface ScanSnapshot {
  id: string;
  timestamp: number;
  band: Band;
  mode: ScanMode;
  rangeMin: number;
  rangeMax: number;
  /** channel width the congestion profile was scored for */
  width: number;
  networks: DetectedNetwork[];
  spectrum: SpectrumPoint[];
  /** congestion vs centre frequency, at measurement resolution */
  channels: ChannelStat[];
  interference: InterferenceRegion[];
  /** per-frequency airtime usage measured by the device's frequency monitor */
  usage: FreqUsagePoint[];
  /** true when usage is streaming right now (usage mode); false when held from an earlier sweep */
  usageLive: boolean;
  /** when the usage data was last refreshed (epoch ms) */
  usageAt: number | null;
  noiseFloor: number;
  deviceName?: string;
}

/** compact stored version for scan history (localStorage) */
export interface StoredScan {
  id: string;
  timestamp: number;
  band: Band;
  mode: ScanMode;
  rangeMin: number;
  rangeMax: number;
  networks: DetectedNetwork[];
  /** measured airtime at save time, if a sweep had run */
  usage?: FreqUsagePoint[];
  noiseFloor: number;
  deviceName?: string;
}
