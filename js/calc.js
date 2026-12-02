// Norbert's Gambit: buy DLR in CAD, journal the shares to DLR.U, sell them in USD.
// Pure math, no DOM. Exchange rates are CAD per USD.

/**
 * @param {{cad:number, ask:number, bid:number, commission:number, spreadPct:number, mid:number}} p
 *   cad: CAD to convert; ask: DLR ask in CAD; bid: DLR.U bid in USD; commission: per trade (charged on buy and sell);
 *   spreadPct: bank FX spread in percent (2.5 means 2.5%); mid: mid-market rate, CAD per USD.
 */
export function norbertGambit(p) {
  const cad = Math.max(0, Number(p.cad) || 0);
  const ask = Number(p.ask) || 0;
  const bid = Number(p.bid) || 0;
  const comm = Math.max(0, Number(p.commission) || 0);
  const s = Math.max(0, Number(p.spreadPct) || 0) / 100;
  const mid = Number(p.mid) || 0;

  const out = {
    units: 0, converted: 0, leftover: cad, usd: 0, effectiveRate: 0,
    ngCost: 0, bankUsd: 0, bankCost: cad * s, bankRate: 0, savings: 0, breakEven: Infinity, warning: '',
  };
  if (mid > 0) {
    out.bankUsd = (cad / mid) * (1 - s);
    out.bankRate = mid / (1 - s);
  }
  if (ask <= 0 || bid <= 0 || mid <= 0) {
    out.warning = 'Enter a DLR ask, a DLR.U bid and a rate above zero.';
    return out;
  }

  // Whole shares only: one share's ask must fit after the buy commission.
  const units = Math.max(0, Math.floor((cad - comm) / ask));
  if (units === 0) {
    out.warning = 'This amount does not buy one DLR after commission.';
    return out;
  }
  const converted = units * ask + comm;
  const usd = Math.max(0, units * bid - comm);
  const ngCost = converted - usd * mid; // CAD lost against the mid-market rate

  // Break-even solves C(1-r) + comm(r+mid) = C*s, where r = bid*mid/ask is the quote ratio.
  const r = (bid * mid) / ask;
  const denom = s - (1 - r);
  const breakEven = denom > 0 ? (comm * (r + mid)) / denom : Infinity;

  return {
    units,
    converted,
    leftover: cad - converted,
    usd,
    effectiveRate: usd > 0 ? converted / usd : 0,
    ngCost,
    bankUsd: out.bankUsd,
    bankCost: out.bankCost,
    bankRate: out.bankRate,
    savings: out.bankCost - ngCost,
    breakEven,
    warning: breakEven === Infinity ? 'At these quotes Norbert\'s Gambit never beats the bank spread.' : '',
  };
}
