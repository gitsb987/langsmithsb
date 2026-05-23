import {
  ComposedChart, Line, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine, Bar,
} from 'recharts';
import { useState } from 'react';

const COLORS = {
  lstm: '#818cf8',
  prophet: '#34d399',
  xgboost: '#fb923c',
  ensemble: '#facc15',
  actual: '#f9fafb',
  engineers: '#e879f9',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: '#1a1a1a', border: '1px solid #333', borderRadius: 8,
      padding: '12px 16px', fontSize: 12,
    }}>
      <div style={{ color: '#facc15', fontWeight: 700, marginBottom: 8 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, marginBottom: 3 }}>
          {p.name}: <span style={{ color: '#f3f4f6', fontVariantNumeric: 'tabular-nums' }}>
            {typeof p.value === 'number' ? p.value.toLocaleString() : '–'}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function DemandForecast({ data }) {
  const [view, setView] = useState('flights');
  const [showModels, setShowModels] = useState({ lstm: true, prophet: true, xgboost: false, ensemble: true, actual: true });

  const weatherDays = data.filter(d => d.weather);

  const toggle = (key) => setShowModels(prev => ({ ...prev, [key]: !prev[key] }));

  const ModelToggle = ({ k, label }) => (
    <button
      onClick={() => toggle(k)}
      style={{
        padding: '4px 12px', fontSize: 11, fontWeight: 600,
        borderRadius: 20, border: `1px solid ${COLORS[k]}`,
        background: showModels[k] ? COLORS[k] + '22' : 'transparent',
        color: showModels[k] ? COLORS[k] : '#6b7280',
        cursor: 'pointer', transition: 'all 0.15s',
      }}
    >{label}</button>
  );

  const accuracy = {
    lstm: '91.2%',
    prophet: '88.7%',
    xgboost: '90.4%',
    ensemble: '94.1%',
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#f3f4f6', marginBottom: 4 }}>
            30-Day Maintenance Demand Forecast
          </h2>
          <p style={{ fontSize: 12, color: '#6b7280' }}>
            Ensemble of LSTM · Prophet · XGBoost — seasonal, weekday & weather covariates
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {['flights', 'engineers'].map(v => (
            <button key={v} onClick={() => setView(v)} style={{
              padding: '6px 16px', fontSize: 12, fontWeight: 600, borderRadius: 6,
              border: `1px solid ${view === v ? '#facc15' : '#333'}`,
              background: view === v ? '#facc1522' : 'transparent',
              color: view === v ? '#facc15' : '#6b7280', cursor: 'pointer',
            }}>
              {v === 'flights' ? 'Flight Demand' : 'Engineers Needed'}
            </button>
          ))}
        </div>
      </div>

      {/* Model accuracy chips */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        {Object.entries(accuracy).map(([k, v]) => (
          <div key={k} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '4px 12px', background: '#1a1a1a', border: '1px solid #2a2a2a',
            borderRadius: 20, fontSize: 11,
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: COLORS[k] }} />
            <span style={{ color: '#9ca3af', textTransform: 'capitalize' }}>{k}</span>
            <span style={{ color: '#facc15', fontWeight: 700 }}>{v}</span>
          </div>
        ))}
      </div>

      {/* Model toggles */}
      {view === 'flights' && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          <ModelToggle k="lstm" label="LSTM" />
          <ModelToggle k="prophet" label="Prophet" />
          <ModelToggle k="xgboost" label="XGBoost" />
          <ModelToggle k="ensemble" label="Ensemble" />
          <ModelToggle k="actual" label="Actual" />
        </div>
      )}

      {/* Main chart */}
      <div style={{ height: 340, marginBottom: 24 }}>
        <ResponsiveContainer width="100%" height="100%">
          {view === 'flights' ? (
            <ComposedChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
              <CartesianGrid stroke="#1e1e1e" strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 10 }} interval={4} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} domain={[1600, 2400]}
                tickFormatter={v => v.toLocaleString()} />
              <Tooltip content={<CustomTooltip />} />
              {weatherDays.map(d => (
                <ReferenceLine key={d.day} x={d.date} stroke="#f87171" strokeDasharray="3 3"
                  label={{ value: '⚠', position: 'top', fill: '#f87171', fontSize: 12 }} />
              ))}
              {showModels.lstm && <Line type="monotone" dataKey="flights_lstm" name="LSTM"
                stroke={COLORS.lstm} strokeWidth={1.5} dot={false} strokeDasharray="4 2" />}
              {showModels.prophet && <Line type="monotone" dataKey="flights_prophet" name="Prophet"
                stroke={COLORS.prophet} strokeWidth={1.5} dot={false} strokeDasharray="2 2" />}
              {showModels.xgboost && <Line type="monotone" dataKey="flights_xgboost" name="XGBoost"
                stroke={COLORS.xgboost} strokeWidth={1.5} dot={false} strokeDasharray="6 2" />}
              {showModels.ensemble && <Line type="monotone" dataKey="flights_ensemble" name="Ensemble"
                stroke={COLORS.ensemble} strokeWidth={2.5} dot={false} />}
              {showModels.actual && <Line type="monotone" dataKey="flights_actual" name="Actual"
                stroke={COLORS.actual} strokeWidth={2} dot={{ r: 3, fill: '#fff' }} />}
            </ComposedChart>
          ) : (
            <ComposedChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
              <CartesianGrid stroke="#1e1e1e" strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 10 }} interval={4} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} domain={[35, 65]} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="engineers_upper" name="Upper 95%" fill="#e879f922"
                stroke="none" />
              <Area type="monotone" dataKey="engineers_lower" name="Lower 95%" fill="#0d0d0d"
                stroke="none" />
              <Line type="monotone" dataKey="engineers_needed" name="Engineers Needed"
                stroke={COLORS.engineers} strokeWidth={2.5} dot={false} />
            </ComposedChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Weather events & weekend flags */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        <div style={{ background: '#141414', border: '1px solid #222', borderRadius: 8, padding: 16 }}>
          <div style={{ fontSize: 11, letterSpacing: 2, color: '#facc15', fontWeight: 700, marginBottom: 12, textTransform: 'uppercase' }}>
            Weather Events Encoded
          </div>
          {data.filter(d => d.weather).map(d => (
            <div key={d.day} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <div style={{ fontSize: 12, color: '#e5e7eb' }}>
                <span style={{ color: '#f87171', marginRight: 8 }}>Day {d.day}</span>
                {d.weather}
              </div>
              <div style={{ fontSize: 11, color: '#9ca3af', fontFamily: 'monospace' }}>
                {d.flights_ensemble.toLocaleString()} flt
              </div>
            </div>
          ))}
        </div>

        <div style={{ background: '#141414', border: '1px solid #222', borderRadius: 8, padding: 16 }}>
          <div style={{ fontSize: 11, letterSpacing: 2, color: '#facc15', fontWeight: 700, marginBottom: 12, textTransform: 'uppercase' }}>
            Forecast Summary Stats
          </div>
          {[
            ['Peak demand', `${Math.max(...data.map(d => d.flights_ensemble)).toLocaleString()} flights`],
            ['Trough demand', `${Math.min(...data.map(d => d.flights_ensemble)).toLocaleString()} flights`],
            ['Avg ensemble', `${Math.round(data.reduce((s, d) => s + d.flights_ensemble, 0) / data.length).toLocaleString()} flights`],
            ['Max engineers req.', `${Math.max(...data.map(d => d.engineers_upper))} FTEs`],
            ['Min engineers req.', `${Math.min(...data.map(d => d.engineers_lower))} FTEs`],
            ['Avg confidence', `${(data.reduce((s, d) => s + d.confidence, 0) / data.length * 100).toFixed(1)}%`],
          ].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
              <span style={{ fontSize: 12, color: '#9ca3af' }}>{k}</span>
              <span style={{ fontSize: 12, color: '#facc15', fontFamily: 'monospace', fontWeight: 600 }}>{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Day-by-day mini table */}
      <div style={{ background: '#141414', border: '1px solid #222', borderRadius: 8, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
            <thead>
              <tr style={{ background: '#1a1a1a' }}>
                {['Day', 'Date', 'LSTM', 'Prophet', 'XGBoost', 'Ensemble', 'Actual', 'Eng. Req.', 'Conf.', 'Event'].map(h => (
                  <th key={h} style={{ padding: '8px 12px', color: '#6b7280', fontWeight: 600, textAlign: 'left', borderBottom: '1px solid #222', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? '#111' : '#141414', borderLeft: row.weather ? '2px solid #f87171' : '2px solid transparent' }}>
                  <td style={{ padding: '6px 12px', color: '#6b7280', fontFamily: 'monospace' }}>{row.day}</td>
                  <td style={{ padding: '6px 12px', color: row.isWeekend ? '#6b7280' : '#e5e7eb', fontFamily: 'monospace' }}>{row.date}</td>
                  <td style={{ padding: '6px 12px', color: '#818cf8', fontFamily: 'monospace' }}>{row.flights_lstm.toLocaleString()}</td>
                  <td style={{ padding: '6px 12px', color: '#34d399', fontFamily: 'monospace' }}>{row.flights_prophet.toLocaleString()}</td>
                  <td style={{ padding: '6px 12px', color: '#fb923c', fontFamily: 'monospace' }}>{row.flights_xgboost.toLocaleString()}</td>
                  <td style={{ padding: '6px 12px', color: '#facc15', fontFamily: 'monospace', fontWeight: 700 }}>{row.flights_ensemble.toLocaleString()}</td>
                  <td style={{ padding: '6px 12px', color: '#f9fafb', fontFamily: 'monospace' }}>{row.flights_actual?.toLocaleString() ?? '–'}</td>
                  <td style={{ padding: '6px 12px', color: '#e879f9', fontFamily: 'monospace' }}>{row.engineers_needed}</td>
                  <td style={{ padding: '6px 12px', color: '#9ca3af', fontFamily: 'monospace' }}>{(row.confidence * 100).toFixed(0)}%</td>
                  <td style={{ padding: '6px 12px', color: '#f87171', fontSize: 10 }}>{row.weather ?? ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
