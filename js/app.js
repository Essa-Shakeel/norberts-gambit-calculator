// UI wiring for Norbert's Gambit Calculator.
import { $, money, num, kpis, table, readForm, onInput, ready } from './ui.js';
import { lineChart } from './chart.js';
import { norbertGambit } from './calc.js';

const AMOUNTS = [500, 1000, 2500, 5000, 10000, 25000, 50000];

function render() {
  const f = readForm($('#inputs'));
  const r = norbertGambit(f);
  const usdText = num(r.usd, 2) + ' USD';

  kpis($('#kpis'), [
    { label: 'USD you receive', value: usdText, tone: 'main' },
    { label: 'Effective rate (CAD per USD)', value: num(r.effectiveRate, 4) },
    { label: 'Gambit cost vs mid', value: money(r.ngCost) },
    { label: 'Bank cost at spread', value: money(r.bankCost) },
    { label: 'Savings vs bank', value: money(r.savings), tone: r.savings > 0 ? 'good' : 'bad' },
  ]);

  $('#verdict').textContent = r.warning
    || (r.savings > 0
      ? `Norbert's Gambit saves ${money(r.savings)} on ${money(f.cad, 0)}. It beats the bank above about ${money(r.breakEven, 0)}.`
      : `At ${money(f.cad, 0)} the bank costs less. Norbert's Gambit pays off above about ${money(r.breakEven, 0)}.`);

  table($('#table'), ['Step', 'Amount'], [
    ['DLR shares bought (whole shares)', num(r.units)],
    ['CAD spent on shares, incl. buy commission', money(r.converted)],
    ['USD received after sell commission', usdText],
    ['CAD left unconverted', money(r.leftover)],
    ['Cost against mid-market rate', money(r.ngCost)],
    ['Bank cost at spread', money(r.bankCost)],
    ['Bank effective rate (CAD per USD)', num(r.bankRate, 4)],
  ], { num: [1] });

  lineChart($('#chart'), {
    labels: AMOUNTS.map((a) => money(a, 0)),
    series: [
      { name: "Norbert's Gambit", data: AMOUNTS.map((a) => norbertGambit({ ...f, cad: a }).ngCost) },
      { name: 'Bank spread', data: AMOUNTS.map((a) => a * f.spreadPct / 100), color: '#ef4444' },
    ],
    y: (v) => money(v, 0),
  });
}

onInput($('#inputs'), render);
render();
ready();
