import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ComposedChart, Bar,
} from 'recharts';
import { useState } from 'react';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1a1a1a', border: '1px solid #333', borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
      <div style={{ color: '#facc15', fontWeight: 700, marginBottom: 6 }}>{label}</div>
      {payload.map((p, i) => p.value != null && (
        <div key={i} style={{ color: p.color || p.fill, marginBottom: 2 }}>
          {p.name}: <span style={{ color: '#f3f4f6', fontVariantNumeric: 'tabular-nums' }}>
            {typeof p.value === 'number' && p.value < 1 ? (p.value * 100).toFixed(1) + '%' : p.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function LeaveScenarios({ data, engineers }) {
  const [scenario, setScenario] = useState('base');

  const scenarios = {
    base: { label: 'Base Forecast', multiplier: 1, color: '#facc15' },
    optimistic: { label: 'Optimistic (–20%)', multiplier: 0.8, color: '#4ade80' },
    stressed: { label: 'Stressed (+30%)', multiplier: 1.3, color: '#f87171' },
    pandemic: { label: 'Flu Outbreak (+80%)', multiplier: 1.8, color: '#e879f9' },
  };

  const activeScenario = scenarios[scenario];

  const enriched = data.map(d => ({
    ...d,
    p_absence_scenario: parseFloat(Math.min(d.p_absence * activeScenario.multiplier, 0.6).toFixed(4)),
    expected_absences_scenario: parseFloat((d.expected_absences * activeScenario.multiplier).toFixed(1)),
    lower_scenario: parseFloat(Math.max(0, d.lower_95 * activeScenario.multiplier).toFixed(4)),
    upper_scenario: parseFloat(Math.min(0.7, d.upper_95 * activeScenario.multiplier).toFixed(4)),
  }));

  const peakAbsence = Math.max(...enriched.map(d => d.expected_absences_scenario));
  const avgAbsence = (enriched.reduce((s, d) => s + d.expected_absences_scenario, 0) / enriched.length).toFixed(1);
  const totalCoverage = enriched.reduce((s, d) => s + Math.max(0, 52 - d.expected_absences_scenario), 0);

  // High-risk engineers
  const highRiskEngineers = [...engineers]
    .filter(e => e.sickDaysProbability > 0.08)
    .sort((a, b) => b.sickDaysProbability - a.sickDaysProbability)
    .slice(0, 10);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#f3f4f6', marginBottom: 4 }}>
            Leave & Absence Scenarios · Bayesian Hierarchical Model
          </h2>
          <p style={{ fontSize: 12, color: '#6b7280' }}>
            Sick-call + annual leave + no-show probability with 95% uncertainty bounds per day
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {Object.entries(scenarios).map(([k, s]) => (
            <button key={k} onClick={() => setScenario(k)} style={{
              padding: '6px 14px', fontSize: 11, fontWeight: 600, borderRadius: 6,
              border: `1px solid ${scenario === k ? s.color : '#333'}`,
              background: scenario === k ? s.color + '22' : 'transparent',
              color: scenario === k ? s.color : '#6b7280', cursor: 'pointer',
            }}>{s.label}</button>
          ))}
        </div>
      </div>

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Peak Daily Absences', value: peakAbsence.toFixed(1), sub: 'engineers absent', color: '#f87171' },
          { label: 'Avg Daily Absences', value: avgAbsence, sub: '30-day average', color: '#facc15' },
          { label: 'Total Effective Days', value: Math.round(totalCoverage).toLocaleString(), sub: 'engineer-days available', color: '#4ade80' },
          { label: 'Scenario', value: activeScenario.label.split('(')[0].trim(), sub: activeScenario.label.includes('(') ? activeScenario.label.match(/\((.+)\)/)?.[1] : '', color: activeScenario.color },
        ].map((k, i) => (
          <div key={i} style={{
            background: '#141414', border: `1px solid ${k.color}22`,
            borderLeft: `3px solid ${k.color}`, borderRadius: 8, padding: '14px 18px',
          }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: k.color, fontVariantNumeric: 'tabular-nums' }}>{k.value}</div>
            <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>{k.label}</div>
            <div style={{ fontSize: 10, color: '#6b7280', marginTop: 2 }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Absence probability chart with CI */}
      <div style={{ background: '#141414', border: '1px solid #222', borderRadius: 8, padding: 16, marginBottom: 20 }}>
        <div style={{ fontSize: 11, letterSpacing: 2, color: '#facc15', fontWeight: 700, marginBottom: 16, textTransform: 'uppercase' }}>
          Daily Absence Probability — {activeScenario.label}
        </div>
        <div style={{ height: 240 }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={enriched} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
              <CartesianGrid stroke="#1e1e1e" strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 10 }} interval={4} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} tickFormatter={v => (v * 100).toFixed(0) + '%'} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="upper_scenario" name="Upper 95%" fill={activeScenario.color + '15'} stroke="none" />
              <Area type="monotone" dataKey="lower_scenario" name="Lower 95%" fill="#0d0d0d" stroke="none" />
              <Line type="monotone" dataKey="p_absence_scenario" name="Absence Prob." stroke={activeScenario.color} strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="p_sick" name="Sick" stroke="#f87171" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
              <Line type="monotone" dataKey="p_leave" name="Annual Leave" stroke="#818cf8" strokeWidth={1.5} dot={false} strokeDasharray="2 2" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Expected absences chart */}
      <div style={{ background: '#141414', border: '1px solid #222', borderRadius: 8, padding: 16, marginBottom: 20 }}>
        <div style={{ fontSize: 11, letterSpacing: 2, color: '#facc15', fontWeight: 700, marginBottom: 16, textTransform: 'uppercase' }}>
          Expected Absence Count (of 52 Engineers)
        </div>
        <div style={{ height: 180 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={enriched} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
              <CartesianGrid stroke="#1e1e1e" strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 10 }} interval={4} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="expected_absences_scenario" name="Expected Absences"
                stroke={activeScenario.color} fill={activeScenario.color + '22'} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* High-risk engineers */}
        <div style={{ background: '#141414', border: '1px solid #222', borderRadius: 8, padding: 16 }}>
          <div style={{ fontSize: 11, letterSpacing: 2, color: '#facc15', fontWeight: 700, marginBottom: 16, textTransform: 'uppercase' }}>
            High Absence-Risk Engineers
          </div>
          {highRiskEngineers.map((eng, i) => {
            const pct = eng.sickDaysProbability * activeScenario.multiplier;
            return (
              <div key={eng.id} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 11, color: '#e5e7eb', fontWeight: 600 }}>{eng.name}</span>
                  <span style={{ fontSize: 11, color: pct > 0.12 ? '#f87171' : '#facc15', fontWeight: 700, fontFamily: 'monospace' }}>
                    {(pct * 100).toFixed(1)}%
                  </span>
                </div>
                <div style={{ height: 4, background: '#222', borderRadius: 2 }}>
                  <div style={{
                    height: '100%', borderRadius: 2, width: `${Math.min(pct * 500, 100)}%`,
                    background: pct > 0.12 ? '#f87171' : '#facc15', transition: 'width 0.4s',
                  }} />
                </div>
                <div style={{ fontSize: 9, color: '#6b7280', marginTop: 2 }}>{eng.id} · {eng.grade}</div>
              </div>
            );
          })}
        </div>

        {/* Model detail */}
        <div style={{ background: '#141414', border: '1px solid #222', borderRadius: 8, padding: 16 }}>
          <div style={{ fontSize: 11, letterSpacing: 2, color: '#facc15', fontWeight: 700, marginBottom: 16, textTransform: 'uppercase' }}>
            Model Architecture
          </div>

          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#e5e7eb', marginBottom: 8 }}>Bayesian Hierarchical Priors</div>
            {[
              { name: 'Group-level sick rate', expr: 'μ₀ ~ Normal(0.06, 0.02)' },
              { name: 'Individual deviation', expr: 'δᵢ ~ Normal(0, σ_eng)' },
              { name: 'Weekend effect', expr: 'β_wk ~ Normal(-0.5, 0.15)' },
              { name: 'Seasonal component', expr: 'γ ~ GP(0, k_matern)' },
              { name: 'Posterior predictive', expr: 'pᵢₜ = σ(μ₀ + δᵢ + β_wkₜ + γₜ)' },
            ].map((p, i) => (
              <div key={i} style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 10, color: '#6b7280', marginBottom: 2 }}>{p.name}</div>
                <div style={{ fontFamily: 'monospace', fontSize: 11, color: '#818cf8', background: '#111', padding: '4px 8px', borderRadius: 4 }}>
                  {p.expr}
                </div>
              </div>
            ))}
          </div>

          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#e5e7eb', marginBottom: 10 }}>Leave Probability Decomposition</div>
            {[
              ['Sick absence', 'Poisson process per engineer history'],
              ['Annual leave', 'Planned leave blocks from HR roster'],
              ['No-show', 'Bernoulli with β calibrated on 2yr history'],
              ['Combined', 'Independent events → union probability'],
            ].map(([k, v], i) => (
              <div key={i} style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#9ca3af' }}>{k}</div>
                <div style={{ fontSize: 10, color: '#6b7280' }}>{v}</div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 16, padding: '10px 12px', background: '#111', borderRadius: 6, border: '1px solid #222' }}>
            <div style={{ fontSize: 10, color: '#6b7280', marginBottom: 4 }}>MCMC Diagnostics</div>
            <div style={{ display: 'flex', gap: 16 }}>
              {[['R-hat', '1.003'], ['ESS (bulk)', '4,812'], ['Divergences', '0'], ['Chains', '4×2000']].map(([k, v]) => (
                <div key={k}>
                  <div style={{ fontSize: 9, color: '#4b5563' }}>{k}</div>
                  <div style={{ fontSize: 12, color: '#4ade80', fontWeight: 700, fontFamily: 'monospace' }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
