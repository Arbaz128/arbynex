// Savings calculator formulas. Pure functions, shared by the calculator UI and
// the site agent's estimate_savings tool. Results are estimates, never promises.

export const SINGLE_AGENT_MONTHLY = 990;
export const SINGLE_AGENT_SETUP = 2500;

export type SupportInputs = { conversations: number; routineShare: number; minutes: number; hourlyCost: number };
export type OpsInputs = { documents: number; minutes: number; agentShare: number; hourlyCost: number };
export type SalesInputs = { leads: number; slowShare: number; closeRate: number; dealValue: number; winBackShare: number };

export type SavingsResult = {
  hoursSaved: number;
  extraDeals: number;
  monthlyValue: number;
  netVsPlan: number;
  paybackMonths: number | null;
};

export const defaults = {
  support: { conversations: 1500, routineShare: 0.5, minutes: 5, hourlyCost: 25 } satisfies SupportInputs,
  ops: { documents: 800, minutes: 4, agentShare: 0.7, hourlyCost: 25 } satisfies OpsInputs,
  sales: { leads: 300, slowShare: 0.4, closeRate: 0.1, dealValue: 1500, winBackShare: 0.2 } satisfies SalesInputs,
};

const clampNum = (n: number, min = 0, max = Number.MAX_SAFE_INTEGER) =>
  Number.isFinite(n) ? Math.min(Math.max(n, min), max) : 0;
const share = (n: number) => clampNum(n, 0, 1);

function finish(hoursSaved: number, extraDeals: number, monthlyValue: number): SavingsResult {
  const value = Math.max(0, monthlyValue);
  const net = value - SINGLE_AGENT_MONTHLY;
  return {
    hoursSaved: Math.max(0, hoursSaved),
    extraDeals: Math.max(0, extraDeals),
    monthlyValue: value,
    netVsPlan: net,
    paybackMonths: net > 0 ? SINGLE_AGENT_SETUP / net : null,
  };
}

/** Hours = C × R × M ÷ 60. Value = hours × H. */
export function supportSavings(i: SupportInputs): SavingsResult {
  const hours = (clampNum(i.conversations) * share(i.routineShare) * clampNum(i.minutes)) / 60;
  return finish(hours, 0, hours * clampNum(i.hourlyCost));
}

/** Hours = D × A × M ÷ 60. Value = hours × H. */
export function opsSavings(i: OpsInputs): SavingsResult {
  const hours = (clampNum(i.documents) * share(i.agentShare) * clampNum(i.minutes)) / 60;
  return finish(hours, 0, hours * clampNum(i.hourlyCost));
}

/** Extra deals = L × S × Q × P. Value = extra deals × V. */
export function salesSavings(i: SalesInputs): SavingsResult {
  const deals = clampNum(i.leads) * share(i.slowShare) * share(i.closeRate) * share(i.winBackShare);
  return finish(0, deals, deals * clampNum(i.dealValue));
}

export type SavingsType = "support" | "ops" | "sales";

export function estimate(type: "support", i: SupportInputs): SavingsResult;
export function estimate(type: "ops", i: OpsInputs): SavingsResult;
export function estimate(type: "sales", i: SalesInputs): SavingsResult;
export function estimate(type: SavingsType, i: SupportInputs | OpsInputs | SalesInputs): SavingsResult {
  if (type === "support") return supportSavings(i as SupportInputs);
  if (type === "ops") return opsSavings(i as OpsInputs);
  return salesSavings(i as SalesInputs);
}
