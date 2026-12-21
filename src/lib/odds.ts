import { getGame, type Hunt } from "./types";

/**
 * Returns the odds denominator for a hunt, e.g. 4096 means 1/4096 per encounter.
 *
 * Simplified model: Gen 2-5 use a 1/8192 base and Gen 6+ use 1/4096. Each
 * bonus (Masuda, Shiny Charm) adds extra "rolls". For anything more specific
 * (chaining, outbreaks, sandwiches...) use the "custom" method.
 */
export function oddsDenominator(hunt: Hunt): number {
  if (hunt.method === "custom" && hunt.customOdds && hunt.customOdds > 0) {
    return hunt.customOdds;
  }

  const { generation } = getGame(hunt.gameId);
  const base = generation <= 5 ? 8192 : 4096;

  let rolls = 1;
  if (hunt.method === "masuda" && generation >= 4) {
    rolls += generation === 4 ? 4 : 5;
  }
  if (hunt.shinyCharm && generation >= 5) {
    rolls += 2;
  }
  // if (hunt.method === "odd-egg") {
  //   return 1 / 0.14;
  // }
  if (hunt.method === "shiny-parent-breeding") {
    return 64;
  }
  // if (hunt.method === "radar-hunting") {

  // }
  // if (hunt.method === "chain-fishing") {

  // }
  if (hunt.method === "friend-safari") {
    rolls += 4;
  }
  // if (hunt.method === "dexnav-chaining") {

  // }
  // if (hunt.method === "sos-chaining") {

  // }
  // if (hunt.method === "wormhole-hunting") {

  // }
  // if (hunt.method === "catch-combo") {

  // }
  // if (hunt.method === "brilliant-encounters") {

  // }
  if (hunt.method === "dynamax-adventures") {
    if (hunt.shinyCharm){
      return 100;
    } else {
    return 300;
    }
  }
  // if (hunt.method === "mass-outbreaks") {

  // }
  // if (hunt.method === "massive-mass-outbreaks") {

  // }
  // if (hunt.method === "sv-outbreaks") {

  // }
  // if (hunt.method === "hyperspace-distortions") {

  // }

  return Math.round(base / rolls);
}

/** Chance (0-1) of having seen at least one shiny after `encounters` tries. */
export function chanceByNow(encounters: number, denominator: number): number {
  return 1 - Math.pow(1 - 1 / denominator, encounters);
}

export function formatPercent(value: number): string {
  // A shiny is never guaranteed, so never show (or round up to) 100%.
  const capped = Math.min(value, 0.9999);
  const decimals = capped < 0.1 || capped >= 0.999 ? 2 : 1;
  return `${(capped * 100).toFixed(decimals)}%`;
}
