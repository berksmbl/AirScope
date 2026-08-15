import type { RegRegion, RegVerdict, RegZone } from "./types";

/**
 * Not all spectrum is equally usable, and a congestion score alone hides
 * that: two equally quiet channels can differ by a 10-minute radar
 * hold-off, by 6 dB of allowed EIRP, or by not being allocated at all.
 *
 * These tables are a *planning aid*, not a compliance statement — national
 * licences (especially 5.7–5.9 GHz fixed links) vary. They exist so an
 * operator on a superchannel radio, which happily tunes anywhere, can see
 * what a frequency actually costs before moving a sector onto it.
 *
 * Ranges are contiguous within each region so every candidate frequency
 * resolves to a zone rather than falling into a silent gap.
 */

const ETSI: RegZone[] = [
  {
    from: 5000,
    to: 5150,
    label: "Aeronautical",
    allowed: false,
    dfs: false,
    cacSec: 0,
    maxEirpDbm: null,
    indoorOnly: false,
    note: "MLS / GNSS — 5030–5091 is aircraft landing systems",
  },
  {
    from: 5150,
    to: 5250,
    label: "U-NII-1",
    allowed: true,
    dfs: false,
    cacSec: 0,
    maxEirpDbm: 23,
    indoorOnly: true,
  },
  {
    from: 5250,
    to: 5350,
    label: "U-NII-2A",
    allowed: true,
    dfs: true,
    cacSec: 60,
    maxEirpDbm: 23,
    indoorOnly: true,
    note: "DFS + TPC required",
  },
  {
    from: 5350,
    to: 5470,
    label: "Radiolocation",
    allowed: false,
    dfs: false,
    cacSec: 0,
    maxEirpDbm: null,
    indoorOnly: false,
    note: "no RLAN allocation — radar and satellite sensing",
  },
  {
    from: 5470,
    to: 5600,
    label: "U-NII-2C",
    allowed: true,
    dfs: true,
    cacSec: 60,
    maxEirpDbm: 30,
    indoorOnly: false,
    note: "DFS + TPC required",
  },
  {
    from: 5600,
    to: 5650,
    label: "Weather radar",
    allowed: true,
    dfs: true,
    cacSec: 600,
    maxEirpDbm: 30,
    indoorOnly: false,
    note: "10-minute CAC before first transmit",
  },
  {
    from: 5650,
    to: 5725,
    label: "U-NII-2C",
    allowed: true,
    dfs: true,
    cacSec: 60,
    maxEirpDbm: 30,
    indoorOnly: false,
    note: "DFS + TPC required",
  },
  {
    from: 5725,
    to: 5875,
    label: "BFWA",
    allowed: true,
    dfs: true,
    cacSec: 60,
    maxEirpDbm: 36,
    indoorOnly: false,
    note: "fixed wireless access — national licence, rules vary",
  },
  {
    from: 5875,
    to: 5925,
    label: "ITS / V2X",
    allowed: false,
    dfs: false,
    cacSec: 0,
    maxEirpDbm: null,
    indoorOnly: false,
    note: "road transport safety",
  },
  {
    from: 5925,
    to: 6425,
    label: "U-NII-5 (LPI)",
    allowed: true,
    dfs: false,
    cacSec: 0,
    maxEirpDbm: 23,
    indoorOnly: true,
    note: "low-power indoor only",
  },
  {
    from: 6425,
    to: 7125,
    label: "Not allocated",
    allowed: false,
    dfs: false,
    cacSec: 0,
    maxEirpDbm: null,
    indoorOnly: false,
  },
  {
    from: 2400,
    to: 2483.5,
    label: "2.4 GHz ISM",
    allowed: true,
    dfs: false,
    cacSec: 0,
    maxEirpDbm: 20,
    indoorOnly: false,
  },
];

const FCC: RegZone[] = [
  {
    from: 5000,
    to: 5150,
    label: "Aeronautical",
    allowed: false,
    dfs: false,
    cacSec: 0,
    maxEirpDbm: null,
    indoorOnly: false,
    note: "MLS / GNSS",
  },
  {
    from: 5150,
    to: 5250,
    label: "U-NII-1",
    allowed: true,
    dfs: false,
    cacSec: 0,
    maxEirpDbm: 30,
    indoorOnly: false,
  },
  {
    from: 5250,
    to: 5350,
    label: "U-NII-2A",
    allowed: true,
    dfs: true,
    cacSec: 60,
    maxEirpDbm: 30,
    indoorOnly: false,
  },
  {
    from: 5350,
    to: 5470,
    label: "Not allocated",
    allowed: false,
    dfs: false,
    cacSec: 0,
    maxEirpDbm: null,
    indoorOnly: false,
  },
  {
    from: 5470,
    to: 5600,
    label: "U-NII-2C",
    allowed: true,
    dfs: true,
    cacSec: 60,
    maxEirpDbm: 30,
    indoorOnly: false,
  },
  {
    from: 5600,
    to: 5650,
    label: "TDWR",
    allowed: true,
    dfs: true,
    cacSec: 600,
    maxEirpDbm: 30,
    indoorOnly: false,
    note: "terminal doppler weather radar — 10-minute CAC",
  },
  {
    from: 5650,
    to: 5725,
    label: "U-NII-2C",
    allowed: true,
    dfs: true,
    cacSec: 60,
    maxEirpDbm: 30,
    indoorOnly: false,
  },
  {
    from: 5725,
    to: 5850,
    label: "U-NII-3",
    allowed: true,
    dfs: false,
    cacSec: 0,
    maxEirpDbm: 36,
    indoorOnly: false,
    note: "higher EIRP allowed for fixed point-to-point",
  },
  {
    from: 5850,
    to: 5925,
    label: "ITS / V2X",
    allowed: false,
    dfs: false,
    cacSec: 0,
    maxEirpDbm: null,
    indoorOnly: false,
  },
  {
    from: 5925,
    to: 7125,
    label: "6 GHz U-NII-5…8",
    allowed: true,
    dfs: false,
    cacSec: 0,
    maxEirpDbm: 30,
    indoorOnly: true,
    note: "standard power needs AFC; low-power is indoor only",
  },
  {
    from: 2400,
    to: 2473,
    label: "2.4 GHz ISM",
    allowed: true,
    dfs: false,
    cacSec: 0,
    maxEirpDbm: 30,
    indoorOnly: false,
  },
];

const TABLES: Record<Exclude<RegRegion, "off">, RegZone[]> = { etsi: ETSI, fcc: FCC };

export const REGION_LABEL: Record<RegRegion, string> = {
  etsi: "ETSI",
  fcc: "FCC",
  off: "Off",
};

/** "200 mW" / "1 W" / "4 W" — operators think in watts, radios report dBm */
export function eirpLabel(dbm: number | null): string {
  if (dbm === null) return "—";
  const mw = Math.pow(10, dbm / 10);
  return mw >= 1000 ? `${Math.round(mw / 100) / 10} W` : `${Math.round(mw / 5) * 5} mW`;
}

export const cacLabel = (sec: number): string =>
  sec >= 600 ? `${Math.round(sec / 60)} min` : `${sec} s`;

/** zones overlapping a range, clipped to it — drives the regulatory ribbon */
export function zonesIn(
  from: number,
  to: number,
  region: RegRegion
): RegZone[] {
  if (region === "off") return [];
  return TABLES[region]
    .filter((z) => z.to > from && z.from < to)
    .map((z) => ({ ...z, from: Math.max(z.from, from), to: Math.min(z.to, to) }))
    .sort((a, b) => a.from - b.from);
}

/**
 * Worst-case rules across a channel's whole occupied bandwidth. A 40 MHz
 * channel that clips the weather-radar band inherits its 10-minute CAC,
 * and one that touches an unallocated slice is simply not usable — the
 * strictest zone always wins.
 */
export function regulatoryFor(
  from: number,
  to: number,
  region: RegRegion
): RegVerdict | null {
  if (region === "off") return null;
  const zones = zonesIn(from, to, region);

  if (zones.length === 0) {
    return {
      allowed: false,
      dfs: false,
      cacSec: 0,
      maxEirpDbm: null,
      indoorOnly: false,
      zones: [],
      label: "Outside the regulated plan",
    };
  }

  const allowed = zones.every((z) => z.allowed);
  const dfs = zones.some((z) => z.dfs);
  const cacSec = Math.max(...zones.map((z) => z.cacSec));
  const indoorOnly = zones.some((z) => z.indoorOnly);
  const eirps = zones.map((z) => z.maxEirpDbm).filter((v): v is number => v !== null);
  const maxEirpDbm = allowed && eirps.length ? Math.min(...eirps) : null;

  const names = [...new Set(zones.map((z) => z.label))].join(" + ");
  const label = !allowed
    ? `${names} · not allocated`
    : [
        names,
        eirpLabel(maxEirpDbm),
        dfs ? `DFS ${cacLabel(cacSec)}` : "no DFS",
        indoorOnly ? "indoor" : null,
      ]
        .filter(Boolean)
        .join(" · ");

  return { allowed, dfs, cacSec, maxEirpDbm, indoorOnly, zones, label };
}
