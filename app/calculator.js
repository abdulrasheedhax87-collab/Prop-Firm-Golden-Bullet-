"use client";

import { useState } from "react";

const MAX_TRADES = 50;

// Lists the trades you can take if every trade after the first one loses
function buildPlan(s, startBalance, firstRisk) {
  const rows = [];
  let balance = startBalance;
  let day = 1;
  let dayStart = startBalance;

  // In a one-day challenge the daily limit is also the final limit
  const limit =
    s.oneDay && s.dailyLimit > 0
      ? Math.min(s.maxLoss, s.dailyLimit)
      : s.maxLoss;

  while (rows.length < MAX_TRADES) {
    const risk =
      rows.length === 0 && firstRisk
        ? firstRisk
        : (s.target - balance + s.cost) / s.reward;
    const loss = risk + s.cost;

    // Stop if losing this trade would reach the loss limit
    if (-(balance - loss) >= limit - 0.000001) break;

    // Wait for a new day if this loss would reach the daily limit
    if (!s.oneDay && s.dailyLimit > 0) {
      if (loss >= s.dailyLimit - 0.000001) break;
      if (dayStart - (balance - loss) >= s.dailyLimit - 0.000001) {
        day = day + 1;
        dayStart = balance;
      }
    }

    const ifWin = balance + risk * s.reward - s.cost;
    rows.push({
      trade: rows.length + 1,
      day,
      risk,
      ifWin,
      passes: ifWin >= s.target - 0.000001,
    });
    balance = balance - loss;
  }

  return { rows, balance };
}

// Chance that at least one of these trades wins
function atLeastOneWin(winChance, trades) {
  return 1 - Math.pow(1 - winChance, trades);
}

function passChance(s, plan) {
  if (plan.rows.length === 0) return 0;

  const w = s.winRate / 100;
  const first = plan.rows[0];
  if (first.passes) return atLeastOneWin(w, plan.rows.length);

  // The first win is not enough, so work out what happens after it
  const afterWin = buildPlan(s, first.ifWin);
  return (
    w * atLeastOneWin(w, afterWin.rows.length) +
    (1 - w) * atLeastOneWin(w, plan.rows.length - 1)
  );
}

const fields = [
  { key: "winRate", label: "Win rate (%)" },
  { key: "startRisk", label: "Starting risk (%)" },
  { key: "reward", label: "Reward (times the risk)" },
  { key: "target", label: "Profit target (%)" },
  { key: "maxLoss", label: "Maximum loss (%)" },
  { key: "cost", label: "Cost per trade (% of account)" },
  { key: "dailyLimit", label: "Daily loss limit (%), 0 turns it off" },
];

export default function Calculator() {
  const [values, setValues] = useState({
    winRate: "20",
    startRisk: "1",
    reward: "10",
    target: "10",
    maxLoss: "10",
    cost: "0",
    dailyLimit: "0",
  });
  const [oneDay, setOneDay] = useState(false);

  const s = { oneDay };
  for (const field of fields) s[field.key] = Number(values[field.key]);

  const valid =
    [s.startRisk, s.reward, s.target, s.maxLoss].every((n) => n > 0) &&
    s.winRate >= 0 &&
    s.winRate <= 100 &&
    s.cost >= 0 &&
    s.dailyLimit >= 0;

  const plan = valid ? buildPlan(s, 0, s.startRisk) : null;
  const pass = plan ? passChance(s, plan) * 100 : 0;
  const greenSquares = Math.round(pass);

  const cell = { padding: "10px 6px", borderBottom: "1px solid #334155" };
  const card = {
    background: "#1e293b",
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    textAlign: "center",
  };

  return (
    <section style={{ marginTop: 32, textAlign: "left" }}>
      {fields.map((field) => (
        <label key={field.key} style={{ display: "block", marginBottom: 16 }}>
          {field.label}
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={values[field.key]}
            onChange={(e) =>
              setValues({ ...values, [field.key]: e.target.value })
            }
            style={{
              display: "block",
              width: "100%",
              boxSizing: "border-box",
              marginTop: 6,
              padding: 12,
              fontSize: 16,
              borderRadius: 8,
              border: "1px solid #334155",
              background: "#1e293b",
              color: "#f8fafc",
            }}
          />
        </label>
      ))}

      <label style={{ display: "block", marginBottom: 24 }}>
        <input
          type="checkbox"
          checked={oneDay}
          onChange={(e) => setOneDay(e.target.checked)}
          style={{ marginRight: 8 }}
        />
        All trades happen in one day
      </label>

      {!valid && (
        <p>Check your numbers. Win rate must be from 0 to 100.</p>
      )}

      {plan && (
        <div style={card}>
          <div>Estimated pass rate</div>
          <div style={{ fontSize: 56, fontWeight: 700, color: "#fbbf24" }}>
            {pass.toFixed(1)}%
          </div>
          <div
            aria-hidden="true"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(20, 1fr)",
              gap: 3,
              marginTop: 12,
            }}
          >
            {Array.from({ length: 100 }, (_, i) => (
              <div
                key={i}
                style={{
                  aspectRatio: "1",
                  borderRadius: 2,
                  background: i < greenSquares ? "#34d399" : "#475569",
                }}
              />
            ))}
          </div>
          <p style={{ marginBottom: 0 }}>
            About {greenSquares} in 100 pass
          </p>
        </div>
      )}

      {plan && plan.rows.length === 0 && (
        <p>Your first trade would already reach a loss limit.</p>
      )}

      {plan && plan.rows.length > 0 && (
        <>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ color: "#fbbf24" }}>
                <th style={cell}>Trade</th>
                <th style={cell}>Day</th>
                <th style={cell}>Risk</th>
                <th style={cell}>If it wins</th>
              </tr>
            </thead>
            <tbody>
              {plan.rows.map((row) => (
                <tr key={row.trade}>
                  <td style={cell}>{row.trade}</td>
                  <td style={cell}>{row.day}</td>
                  <td style={cell}>{row.risk.toFixed(2)}%</td>
                  <td style={cell}>
                    {row.ifWin.toFixed(2)}% {row.passes ? "(pass)" : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {plan.rows.length < MAX_TRADES ? (
            <p style={{ color: "#f87171" }}>
              After {plan.rows.length} losses in a row you are down{" "}
              {(-plan.balance).toFixed(2)}%. Another trade in this plan would
              reach a loss limit.
            </p>
          ) : (
            <p>The calculator stops counting at {MAX_TRADES} trades.</p>
          )}
        </>
      )}

      <p style={{ color: "#94a3b8", fontSize: 14 }}>
        For education only. This assumes each trade has the same chance of
        winning and that you stop before breaking a daily limit. Other firm
        rules are not included. Risk grows after every loss.
      </p>
    </section>
  );
}
