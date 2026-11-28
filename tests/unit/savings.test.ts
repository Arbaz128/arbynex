import { test } from "node:test";
import assert from "node:assert/strict";
import { supportSavings, opsSavings, salesSavings, defaults, SINGLE_AGENT_SETUP, SINGLE_AGENT_MONTHLY } from "../../lib/savings.ts";

const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test("support: hours = C × R × M ÷ 60, value = hours × H", () => {
  const r = supportSavings({ conversations: 1200, routineShare: 0.5, minutes: 5, hourlyCost: 25 });
  close(r.hoursSaved, 50);
  close(r.monthlyValue, 1250);
  close(r.netVsPlan, 1250 - SINGLE_AGENT_MONTHLY);
  close(r.paybackMonths ?? -1, SINGLE_AGENT_SETUP / 260);
});

test("ops: hours = D × A × M ÷ 60", () => {
  const r = opsSavings({ documents: 600, minutes: 4, agentShare: 0.5, hourlyCost: 30 });
  close(r.hoursSaved, 20);
  close(r.monthlyValue, 600);
  assert.equal(r.paybackMonths, null, "no payback when value is below the plan fee");
});

test("sales: extra deals = L × S × Q × P, value = deals × V", () => {
  const r = salesSavings({ leads: 300, slowShare: 0.4, closeRate: 0.1, dealValue: 1500, winBackShare: 0.2 });
  close(r.extraDeals, 2.4);
  close(r.monthlyValue, 3600);
  assert.equal(r.hoursSaved, 0);
});

test("inputs are clamped: negatives, NaN and shares above 1", () => {
  const r = supportSavings({ conversations: -50, routineShare: 2, minutes: Number.NaN, hourlyCost: 25 });
  assert.equal(r.hoursSaved, 0);
  assert.equal(r.monthlyValue, 0);
  const s = salesSavings({ leads: 100, slowShare: 5, closeRate: 1, dealValue: 10, winBackShare: 1 });
  close(s.extraDeals, 100);
});

test("defaults produce finite, non-negative results", () => {
  for (const r of [supportSavings(defaults.support), opsSavings(defaults.ops), salesSavings(defaults.sales)]) {
    assert.ok(Number.isFinite(r.monthlyValue) && r.monthlyValue >= 0);
  }
});
