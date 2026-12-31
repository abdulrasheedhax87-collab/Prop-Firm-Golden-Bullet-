"use client";

import { useState } from "react";

function buildPlan(startRisk, reward, target, maxLoss) {
  const rows = [];
  let lost = 0;

  for (let trade = 1; trade <= 50; trade++) {
    const risk = trade === 1 ? startRisk : (target + lost) / reward;

    // Stop if losing this trade would reach the loss limit
    if (lost + risk >= maxLoss - 0.000001) break;

    const ifWin = risk * reward - lost;
    rows.push({ trade, risk, ifWin, passes: ifWin >= target - 0.000001 });
    lost = lost + risk;
  }

  return { rows, lost };
}

const fields = [
  { key: "startRisk", label: "Starting risk (%)" },
  { key: "reward", label: "Reward (times the risk)" },
  { key: "target", label: "Profit target (%)" },
  { key: "maxLoss", label: "Maximum loss (%)" },
];

export default function Calculator() {
  const [values, setValues] = useState({
    startRisk: "1",
    reward: "10",
    target: "10",
    maxLoss: "10",
  });

  const startRisk = Number(values.startRisk);
  const reward = Number(values.reward);
  const target = Number(values.target);
  const maxLoss = Number(values.maxLoss);

  const valid = [startRisk, reward, target, maxLoss].every((n) => n > 0);
  const plan = valid ? buildPlan(startRisk, reward, target, maxLoss) : null;

  const cell = { padding: "10px 6px", borderBottom: "1px solid #334155" };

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

      {!valid && <p>Enter a number above zero in every box.</p>}

      {plan && plan.rows.length === 0 && (
        <p>Your first trade would already reach the loss limit.</p>
      )}

      {plan && plan.rows.length > 0 && (
        <>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ color: "#fbbf24" }}>
                <th style={cell}>Trade</th>
                <th style={cell}>Risk</th>
                <th style={cell}>If it wins</th>
              </tr>
            </thead>
            <tbody>
              {plan.rows.map((row) => (
                <tr key={row.trade}>
                  <td style={cell}>{row.trade}</td>
                  <td style={cell}>{row.risk.toFixed(2)}%</td>
                  <td style={cell}>
                    {row.ifWin.toFixed(2)}% {row.passes ? "(pass)" : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {plan.rows.length < 50 && (
            <p style={{ color: "#f87171" }}>
              After {plan.rows.length} losses in a row you are down{" "}
              {plan.lost.toFixed(2)}%. The next trade in this plan would reach
              or break your loss limit.
            </p>
          )}
        </>
      )}

      <p style={{ color: "#94a3b8", fontSize: 14 }}>
        For education only. Risk grows after every loss. Fees, daily loss limits
        and other firm rules are not included.
      </p>
    </section>
  );
}
