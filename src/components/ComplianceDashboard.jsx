import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { useState } from 'react';

const STATUS_COLORS = { COMPLIANT: '#4ade80', WARNING: '#facc15', VIOLATION: '#f87171' };
const STATUS_BG = { COMPLIANT: '#14532d', WARNING: '#422006', VIOLATION: '#450a0a' };

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1a1a1a', border: '1px solid #333', borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
      <div style={{ color: '#facc15', fontWeight: 700, marginBottom: 6 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, marginBottom: 2 }}>
          {p.name}: <span style={{ color: '#f3f4f6' }}>{typeof p.value === 'number' ? p.value.toFixed ? p.value.toFixed(1) : p.value : p.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function ComplianceDashboard({ compliance, metrics }) {
  const [sortBy, setSortBy] = useState('status');
  const [filterStatus, setFilterStatus] = useState('ALL');

  const counts = {
    COMPLIANT: compliance.filter(c => c.status === 'COMPLIANT').length,
    WARNING: compliance.filter(c => c.status === 'WARNING').length,
    VIOLATION: compliance.filter(c => c.status === 'VIOLATION').length,
  };

  const pieData = Object.entries(counts).map(([name, value]) => ({ name, value }));

  const sorted = [...compliance]
    .filter(c => filterStatus === 'ALL' || c.status === filterStatus)
    .sort((a, b) => {
      if (sortBy === 'status') {
        const order = { VIOLATION: 0, WARNING: 1, COMPLIANT: 2 };
        return order[a.status] - order[b.status];
      }
      if (sortBy === 'hours') return b.totalHours - a.totalHours;
      if (sortBy === 'consecutive') return b.maxConsecutive - a.maxConsecutive;
      if (sortBy === 'nights') return b.nightShifts - a.nightShifts;
      return 0;
    });

  const hoursDistribution = [
    { range: '0–80h', count: compliance.filter(c => c.totalHours <= 80).length },
    { range: '80–120h', count: compliance.filter(c => c.totalHours > 80 && c.totalHours <= 120).length },
    { range: '120–140h', count: compliance.filter(c => c.totalHours > 120 && c.totalHours <= 140).length },
    { range: '140–160h', count: compliance.filter(c => c.totalHours > 140 && c.totalHours <= 160).length },
    { range: '>160h', count: compliance.filter(c => c.totalHours > 160).length },
  ];

  const ruleBreakdown = [
    { rule: 'Consecutive Days', violations: compliance.filter(c => c.maxConsecutive > 6).length },
    { rule: 'Monthly Hours', violations: compliance.filter(c => c.totalHours > 160).length },
    { rule: 'Night Shifts', violations: compliance.filter(c => c.nightShifts > 8).length },
    { rule: 'Rest Minimums', violations: compliance.filter(c => c.restViolations > 0).length },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#f3f4f6', marginBottom: 4 }}>
          Work-Hour Compliance · CP-SAT Constraint Programming
        </h2>
        <p style={{ fontSize: 12, color: '#6b7280' }}>
          Every roster pre-checked against EASA FTL, CAAS rest rules, and internal work-hour limits
        </p>
      </div>

      {/* Summary KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Overall Compliance', value: `${metrics.complianceRate}%`, color: '#4ade80', sub: `${counts.COMPLIANT} engineers` },
          { label: 'Warnings', value: counts.WARNING, color: '#facc15', sub: 'minor rule proximal' },
          { label: 'Violations', value: counts.VIOLATION, color: '#f87171', sub: 'require re-rostering' },
          { label: 'Unfilled Slots', value: metrics.unfilledSlots, color: '#9ca3af', sub: `of ${metrics.totalShifts} total` },
        ].map((k, i) => (
          <div key={i} style={{
            background: '#141414', border: `1px solid ${k.color}22`, borderRadius: 8,
            padding: '16px 20px', borderLeft: `3px solid ${k.color}`,
          }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: k.color, fontVariantNumeric: 'tabular-nums' }}>{k.value}</div>
            <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>{k.label}</div>
            <div style={{ fontSize: 10, color: '#6b7280', marginTop: 2 }}>{k.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* Compliance pie */}
        <div style={{ background: '#141414', border: '1px solid #222', borderRadius: 8, padding: 16 }}>
          <div style={{ fontSize: 11, letterSpacing: 2, color: '#facc15', fontWeight: 700, marginBottom: 8, textTransform: 'uppercase' }}>
            Status Distribution
          </div>
          <div style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={65} innerRadius={35} paddingAngle={3}>
                  {pieData.map((e, i) => (
                    <Cell key={i} fill={STATUS_COLORS[e.name]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend formatter={(v) => <span style={{ color: STATUS_COLORS[v], fontSize: 11 }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hours distribution */}
        <div style={{ background: '#141414', border: '1px solid #222', borderRadius: 8, padding: 16 }}>
          <div style={{ fontSize: 11, letterSpacing: 2, color: '#facc15', fontWeight: 700, marginBottom: 8, textTransform: 'uppercase' }}>
            Hours Distribution
          </div>
          <div style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hoursDistribution} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="#1e1e1e" strokeDasharray="3 3" />
                <XAxis dataKey="range" tick={{ fill: '#6b7280', fontSize: 9 }} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 9 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Engineers" fill="#818cf8" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Rule violation breakdown */}
        <div style={{ background: '#141414', border: '1px solid #222', borderRadius: 8, padding: 16 }}>
          <div style={{ fontSize: 11, letterSpacing: 2, color: '#facc15', fontWeight: 700, marginBottom: 12, textTransform: 'uppercase' }}>
            Violation by Rule
          </div>
          {ruleBreakdown.map((r, i) => (
            <div key={i} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 11, color: '#9ca3af' }}>{r.rule}</span>
                <span style={{ fontSize: 11, color: r.violations > 0 ? '#f87171' : '#4ade80', fontWeight: 700 }}>
                  {r.violations}
                </span>
              </div>
              <div style={{ height: 4, background: '#222', borderRadius: 2 }}>
                <div style={{
                  height: '100%', borderRadius: 2,
                  width: `${(r.violations / compliance.length) * 100}%`,
                  background: r.violations > 3 ? '#f87171' : r.violations > 0 ? '#facc15' : '#4ade80',
                  transition: 'width 0.3s',
                }} />
              </div>
            </div>
          ))}

          <div style={{ marginTop: 16, borderTop: '1px solid #222', paddingTop: 12 }}>
            <div style={{ fontSize: 10, color: '#6b7280', marginBottom: 6 }}>Applied rules</div>
            {['Max 6 consecutive days', 'Max 160h/month', 'Max 8 night shifts/month', 'Min 11h rest between shifts'].map((r, i) => (
              <div key={i} style={{ fontSize: 10, color: '#4b5563', marginBottom: 3 }}>· {r}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Weekly optimisation scores */}
      <div style={{ background: '#141414', border: '1px solid #222', borderRadius: 8, padding: 16, marginBottom: 24 }}>
        <div style={{ fontSize: 11, letterSpacing: 2, color: '#facc15', fontWeight: 700, marginBottom: 16, textTransform: 'uppercase' }}>
          Weekly Optimisation Performance — {metrics.solver}
        </div>
        <div style={{ height: 180 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={metrics.weeklyBreakdown} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid stroke="#1e1e1e" strokeDasharray="3 3" />
              <XAxis dataKey="week" tick={{ fill: '#6b7280', fontSize: 11 }} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} domain={[80, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="coverage" name="Coverage %" fill="#4ade80" radius={[3, 3, 0, 0]} />
              <Bar dataKey="fairness" name="Fairness %" fill="#818cf8" radius={[3, 3, 0, 0]} />
              <Bar dataKey="compliance" name="Compliance %" fill="#facc15" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Engineer table */}
      <div style={{ background: '#141414', border: '1px solid #222', borderRadius: 8, overflow: 'hidden' }}>
        <div style={{ display: 'flex', gap: 12, padding: '12px 16px', borderBottom: '1px solid #222', alignItems: 'center' }}>
          <div style={{ fontSize: 11, letterSpacing: 2, color: '#facc15', fontWeight: 700, textTransform: 'uppercase', flex: 1 }}>
            Engineer Compliance Log
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {['ALL', 'COMPLIANT', 'WARNING', 'VIOLATION'].map(s => (
              <button key={s} onClick={() => setFilterStatus(s)} style={{
                padding: '3px 10px', fontSize: 10, fontWeight: 700, borderRadius: 20,
                border: `1px solid ${filterStatus === s ? (STATUS_COLORS[s] || '#facc15') : '#333'}`,
                background: filterStatus === s ? (STATUS_COLORS[s] || '#facc15') + '22' : 'transparent',
                color: filterStatus === s ? (STATUS_COLORS[s] || '#facc15') : '#6b7280',
                cursor: 'pointer',
              }}>{s}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <span style={{ fontSize: 10, color: '#6b7280' }}>Sort:</span>
            {[['status', 'Status'], ['hours', 'Hours'], ['consecutive', 'Consec.'], ['nights', 'Nights']].map(([k, l]) => (
              <button key={k} onClick={() => setSortBy(k)} style={{
                padding: '3px 8px', fontSize: 10, borderRadius: 4,
                border: `1px solid ${sortBy === k ? '#333' : 'transparent'}`,
                background: sortBy === k ? '#222' : 'transparent',
                color: sortBy === k ? '#e5e7eb' : '#6b7280', cursor: 'pointer',
              }}>{l}</button>
            ))}
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
            <thead>
              <tr style={{ background: '#1a1a1a' }}>
                {['Engineer', 'Grade', 'Total Hours', 'Max Consec.', 'Night Shifts', 'Rest Viol.', 'Status', 'Violations'].map(h => (
                  <th key={h} style={{ padding: '8px 12px', color: '#6b7280', fontWeight: 600, textAlign: 'left', borderBottom: '1px solid #222', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((c, i) => (
                <tr key={c.id} style={{ background: i % 2 === 0 ? '#111' : '#141414' }}>
                  <td style={{ padding: '7px 12px', color: '#e5e7eb', fontWeight: 600 }}>{c.name}</td>
                  <td style={{ padding: '7px 12px', color: '#9ca3af' }}>–</td>
                  <td style={{
                    padding: '7px 12px', fontFamily: 'monospace',
                    color: c.totalHours > 160 ? '#f87171' : c.totalHours > 140 ? '#facc15' : '#9ca3af',
                  }}>{c.totalHours}h</td>
                  <td style={{
                    padding: '7px 12px', fontFamily: 'monospace',
                    color: c.maxConsecutive > 6 ? '#f87171' : '#9ca3af',
                  }}>{c.maxConsecutive}d</td>
                  <td style={{
                    padding: '7px 12px', fontFamily: 'monospace',
                    color: c.nightShifts > 8 ? '#f87171' : '#9ca3af',
                  }}>{c.nightShifts}</td>
                  <td style={{
                    padding: '7px 12px', fontFamily: 'monospace',
                    color: c.restViolations > 0 ? '#f87171' : '#9ca3af',
                  }}>{c.restViolations}</td>
                  <td style={{ padding: '7px 12px' }}>
                    <span style={{
                      fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 10,
                      background: STATUS_BG[c.status], color: STATUS_COLORS[c.status],
                    }}>{c.status}</span>
                  </td>
                  <td style={{ padding: '7px 12px', color: '#6b7280', fontSize: 10 }}>
                    {c.violations.join(' · ') || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
