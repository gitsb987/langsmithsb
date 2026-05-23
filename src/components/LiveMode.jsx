import { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar,
} from 'recharts';

const useRealtime = () => {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 3000);
    return () => clearInterval(id);
  }, []);
  return tick;
};

const liveRand = (base, noise) => parseFloat((base + (Math.random() - 0.5) * noise * 2).toFixed(1));

const TERMINAL_EVENTS = [
  { time: '04:47', id: 'FLT-001', type: 'A320', gate: 'T1-B12', engineer: 'AGE-007', status: 'ASSIGNED', priority: 'NORMAL' },
  { time: '04:53', id: 'FLT-044', type: 'B737', gate: 'T2-A08', engineer: 'AGE-023', status: 'IN PROGRESS', priority: 'NORMAL' },
  { time: '05:01', id: 'FLT-012', type: 'A330', gate: 'T1-C02', engineer: 'AGE-041', status: 'COMPLETE', priority: 'NORMAL' },
  { time: '05:08', id: 'FLT-089', type: 'B787', gate: 'T3-D05', engineer: 'AGE-015', status: 'ASSIGNED', priority: 'HIGH' },
  { time: '05:12', id: 'FLT-003', type: 'A350', gate: 'HA-01', engineer: 'AGE-002', status: 'IN PROGRESS', priority: 'NORMAL' },
  { time: '05:15', id: 'FLT-077', type: 'B777', gate: 'T2-B11', engineer: 'AGE-038', status: 'PENDING', priority: 'HIGH' },
  { time: '05:19', id: 'FLT-021', type: 'A320', gate: 'T1-A04', engineer: 'AGE-019', status: 'ASSIGNED', priority: 'NORMAL' },
  { time: '05:22', id: 'FLT-056', type: 'B737', gate: 'T3-C09', engineer: 'UNASSIGNED', status: 'UNASSIGNED', priority: 'CRITICAL' },
];

const statusColor = { ASSIGNED: '#93c5fd', 'IN PROGRESS': '#86efac', COMPLETE: '#4ade80', PENDING: '#facc15', UNASSIGNED: '#f87171' };
const priorityColor = { NORMAL: '#6b7280', HIGH: '#fb923c', CRITICAL: '#f87171' };

export default function LiveMode() {
  const tick = useRealtime();

  const liveMetrics = {
    flightsNow: liveRand(2048, 30),
    engOnShift: 38 + (tick % 3),
    unassigned: [2, 1, 3, 2, 1, 0][tick % 6],
    avgResponseMin: liveRand(6.4, 0.8),
    complianceNow: liveRand(97.2, 0.6),
    coveragePct: liveRand(99.1, 0.5),
  };

  const realtimeFeed = Array.from({ length: 20 }, (_, i) => ({
    t: `${String(4 + Math.floor(i / 4)).padStart(2, '0')}:${String((i * 15) % 60).padStart(2, '0')}`,
    flights: Math.round(1800 + Math.sin(i * 0.5 + tick * 0.1) * 150 + Math.random() * 40),
    engineers: 32 + Math.round(Math.sin(i * 0.4 + tick * 0.05) * 4),
  }));

  const resolveQueue = [
    { id: 'IRQ-001', desc: 'AGE-031 sick call — A330 cover needed T2-B04', severity: 'HIGH', eta: '3 min' },
    { id: 'IRQ-002', desc: 'FLT-056 unassigned — B737 T3-C09 — dep in 40min', severity: 'CRITICAL', eta: '1 min' },
    { id: 'IRQ-003', desc: 'AGE-017 overtime cap approaching (158h / 160h)', severity: 'WARN', eta: '8 min' },
  ];

  const engStatuses = [
    { id: 'AGE-007', name: 'James Harris', status: 'ON SHIFT', task: 'FLT-001 A320 T1-B12', shift: 'Early', elapsed: '1h 12m' },
    { id: 'AGE-023', name: 'Sarah Chen', status: 'ON SHIFT', task: 'FLT-044 B737 T2-A08', shift: 'Early', elapsed: '1h 05m' },
    { id: 'AGE-041', name: 'Priya Patel', status: 'COMPLETE', task: 'FLT-012 A330 T1-C02', shift: 'Early', elapsed: '57m' },
    { id: 'AGE-015', name: 'Tom Kowalski', status: 'TRANSIT', task: 'FLT-089 B787 T3-D05', shift: 'Early', elapsed: '–' },
    { id: 'AGE-031', name: 'Carlos Ramirez', status: 'SICK', task: '–', shift: 'Early', elapsed: '–' },
    { id: 'AGE-019', name: 'Mei Tanaka', status: 'ON SHIFT', task: 'FLT-021 A320 T1-A04', shift: 'Early', elapsed: '31m' },
  ];

  const engStatusColor = { 'ON SHIFT': '#4ade80', TRANSIT: '#facc15', COMPLETE: '#818cf8', SICK: '#f87171', BREAK: '#6b7280' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#f3f4f6' }}>Live Operations Mode</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '3px 10px', background: '#14532d', borderRadius: 20, border: '1px solid #4ade8044' }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ade80', animation: 'pulse 1.5s infinite' }} />
              <span style={{ fontSize: 10, fontWeight: 700, color: '#4ade80' }}>LIVE</span>
            </div>
          </div>
          <p style={{ fontSize: 12, color: '#6b7280' }}>
            Real-time re-solve in seconds — MIP re-optimises against live schedule changes
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 11, color: '#6b7280' }}>Last solve</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#facc15' }}>4.2s ago</div>
          <div style={{ fontSize: 10, color: '#6b7280' }}>Next: auto on event</div>
        </div>
      </div>

      {/* Live KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10, marginBottom: 20 }}>
        {[
          { label: 'Active Flights', value: liveMetrics.flightsNow.toFixed(0), unit: '', color: '#93c5fd' },
          { label: 'Engineers On Shift', value: liveMetrics.engOnShift, unit: ' / 52', color: '#4ade80' },
          { label: 'Unassigned Slots', value: liveMetrics.unassigned, unit: '', color: liveMetrics.unassigned > 1 ? '#f87171' : '#facc15' },
          { label: 'Avg Response', value: liveMetrics.avgResponseMin.toFixed(1), unit: 'min', color: '#fb923c' },
          { label: 'Compliance', value: liveMetrics.complianceNow.toFixed(1), unit: '%', color: '#4ade80' },
          { label: 'Coverage', value: liveMetrics.coveragePct.toFixed(1), unit: '%', color: '#4ade80' },
        ].map((k, i) => (
          <div key={i} style={{
            background: '#141414', border: `1px solid ${k.color}22`,
            borderBottom: `2px solid ${k.color}`, borderRadius: 8, padding: '12px 14px',
          }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: k.color, fontVariantNumeric: 'tabular-nums' }}>
              {k.value}<span style={{ fontSize: 12, fontWeight: 400 }}>{k.unit}</span>
            </div>
            <div style={{ fontSize: 10, color: '#6b7280', marginTop: 4 }}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* IRQ Queue */}
      {resolveQueue.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, letterSpacing: 2, color: '#f87171', fontWeight: 700, marginBottom: 10, textTransform: 'uppercase' }}>
            ⚡ Resolution Queue — {resolveQueue.length} item{resolveQueue.length !== 1 ? 's' : ''}
          </div>
          {resolveQueue.map(irq => (
            <div key={irq.id} style={{
              display: 'flex', alignItems: 'center', gap: 16,
              padding: '10px 16px', marginBottom: 6,
              background: '#1a0a0a', border: `1px solid ${irq.severity === 'CRITICAL' ? '#f87171' : irq.severity === 'HIGH' ? '#fb923c' : '#facc15'}44`,
              borderRadius: 8, borderLeft: `3px solid ${irq.severity === 'CRITICAL' ? '#f87171' : irq.severity === 'HIGH' ? '#fb923c' : '#facc15'}`,
            }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: irq.severity === 'CRITICAL' ? '#f87171' : irq.severity === 'HIGH' ? '#fb923c' : '#facc15', fontFamily: 'monospace', minWidth: 70 }}>
                {irq.severity}
              </div>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#e5e7eb', fontFamily: 'monospace', flex: 1 }}>{irq.id}</div>
              <div style={{ fontSize: 12, color: '#d1d5db', flex: 4 }}>{irq.desc}</div>
              <div style={{ fontSize: 11, color: '#6b7280', minWidth: 60, textAlign: 'right' }}>ETA {irq.eta}</div>
              <button style={{
                padding: '4px 12px', fontSize: 10, fontWeight: 700, borderRadius: 4,
                border: '1px solid #facc15', background: '#facc1522', color: '#facc15', cursor: 'pointer',
              }}>RE-SOLVE</button>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Flight event log */}
        <div style={{ background: '#141414', border: '1px solid #222', borderRadius: 8, overflow: 'hidden' }}>
          <div style={{ padding: '10px 16px', borderBottom: '1px solid #222', fontSize: 11, letterSpacing: 2, color: '#facc15', fontWeight: 700, textTransform: 'uppercase' }}>
            Flight Assignment Feed
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
            <thead>
              <tr style={{ background: '#1a1a1a' }}>
                {['Time', 'Flight', 'Type', 'Gate', 'Engineer', 'Status', 'Priority'].map(h => (
                  <th key={h} style={{ padding: '6px 10px', color: '#6b7280', fontWeight: 600, textAlign: 'left', borderBottom: '1px solid #1e1e1e', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TERMINAL_EVENTS.map((ev, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? '#0d0d0d' : '#111' }}>
                  <td style={{ padding: '6px 10px', color: '#6b7280', fontFamily: 'monospace' }}>{ev.time}</td>
                  <td style={{ padding: '6px 10px', color: '#e5e7eb', fontFamily: 'monospace', fontWeight: 600 }}>{ev.id}</td>
                  <td style={{ padding: '6px 10px', color: '#93c5fd', fontFamily: 'monospace' }}>{ev.type}</td>
                  <td style={{ padding: '6px 10px', color: '#9ca3af', fontFamily: 'monospace' }}>{ev.gate}</td>
                  <td style={{ padding: '6px 10px', color: ev.engineer === 'UNASSIGNED' ? '#f87171' : '#9ca3af', fontFamily: 'monospace' }}>{ev.engineer}</td>
                  <td style={{ padding: '6px 10px' }}>
                    <span style={{ fontSize: 9, fontWeight: 700, color: statusColor[ev.status] || '#9ca3af', fontFamily: 'monospace' }}>
                      {ev.status}
                    </span>
                  </td>
                  <td style={{ padding: '6px 10px' }}>
                    <span style={{ fontSize: 9, fontWeight: 700, color: priorityColor[ev.priority] }}>{ev.priority}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Engineer status board */}
        <div style={{ background: '#141414', border: '1px solid #222', borderRadius: 8, overflow: 'hidden' }}>
          <div style={{ padding: '10px 16px', borderBottom: '1px solid #222', fontSize: 11, letterSpacing: 2, color: '#facc15', fontWeight: 700, textTransform: 'uppercase' }}>
            Engineer Status Board
          </div>
          {engStatuses.map((eng, i) => (
            <div key={eng.id} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px',
              borderBottom: '1px solid #1a1a1a', background: eng.status === 'SICK' ? '#1a0a0a' : 'transparent',
            }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: engStatusColor[eng.status] || '#6b7280', flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#e5e7eb' }}>{eng.name}</div>
                <div style={{ fontSize: 10, color: '#6b7280', fontFamily: 'monospace' }}>{eng.id} · {eng.task}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: engStatusColor[eng.status] || '#6b7280' }}>{eng.status}</div>
                <div style={{ fontSize: 9, color: '#4b5563' }}>{eng.elapsed}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Realtime sparklines */}
      <div style={{ background: '#141414', border: '1px solid #222', borderRadius: 8, padding: 16 }}>
        <div style={{ fontSize: 11, letterSpacing: 2, color: '#facc15', fontWeight: 700, marginBottom: 16, textTransform: 'uppercase' }}>
          Operational Pulse — Last 5h
        </div>
        <div style={{ height: 160 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={realtimeFeed} margin={{ top: 5, right: 20, left: 10, bottom: 0 }}>
              <CartesianGrid stroke="#1e1e1e" strokeDasharray="3 3" />
              <XAxis dataKey="t" tick={{ fill: '#6b7280', fontSize: 9 }} interval={3} />
              <YAxis yAxisId="flights" orientation="left" tick={{ fill: '#6b7280', fontSize: 9 }} domain={[1500, 2200]} />
              <YAxis yAxisId="eng" orientation="right" tick={{ fill: '#6b7280', fontSize: 9 }} domain={[20, 50]} />
              <Tooltip
                contentStyle={{ background: '#1a1a1a', border: '1px solid #333', borderRadius: 8, fontSize: 11 }}
                labelStyle={{ color: '#facc15' }}
              />
              <Line yAxisId="flights" type="monotone" dataKey="flights" name="Active Flights"
                stroke="#93c5fd" strokeWidth={2} dot={false} />
              <Line yAxisId="eng" type="monotone" dataKey="engineers" name="Engineers On Shift"
                stroke="#4ade80" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
