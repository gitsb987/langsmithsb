import { useState, useMemo } from 'react';
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';

const AIRCRAFT_TYPES = ['A320', 'A330', 'A350', 'B737', 'B777', 'B787'];
const SPECIALISATIONS = ['Avionics', 'Airframe', 'Powerplant', 'Hydraulics', 'Electrical', 'Pneumatics'];

const riskColor = { LOW: '#4ade80', MEDIUM: '#facc15', HIGH: '#f87171' };
const riskBg = { LOW: '#14532d', MEDIUM: '#422006', HIGH: '#450a0a' };

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1a1a1a', border: '1px solid #333', borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
      <div style={{ color: '#facc15', fontWeight: 700, marginBottom: 6 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, marginBottom: 2 }}>
          {p.name}: <span style={{ color: '#f3f4f6', fontVariantNumeric: 'tabular-nums' }}>{p.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function SkillMatrix({ matrix, engineers }) {
  const [selectedType, setSelectedType] = useState('A320');
  const [selectedSpec, setSelectedSpec] = useState(null);

  const typeData = SPECIALISATIONS.map(spec => ({
    spec,
    ...matrix[selectedType][spec],
  }));

  const radarData = SPECIALISATIONS.map(spec => ({
    spec: spec.slice(0, 5),
    coverage: matrix[selectedType][spec].coverage,
  }));

  const coverageByType = AIRCRAFT_TYPES.map(type => ({
    type,
    avg_coverage: parseFloat(
      (SPECIALISATIONS.reduce((s, spec) => s + matrix[type][spec].coverage, 0) / SPECIALISATIONS.length).toFixed(1)
    ),
    engineers: SPECIALISATIONS.reduce((s, spec) => s + matrix[type][spec].total, 0),
    high_risk: SPECIALISATIONS.filter(spec => matrix[type][spec].risk === 'HIGH').length,
  }));

  const criticalGaps = [];
  AIRCRAFT_TYPES.forEach(type => {
    SPECIALISATIONS.forEach(spec => {
      const cell = matrix[type][spec];
      if (cell.risk !== 'LOW') {
        criticalGaps.push({ type, spec, ...cell });
      }
    });
  });
  criticalGaps.sort((a, b) => (a.risk === 'HIGH' ? -1 : 1));

  const topEngineers = useMemo(() => {
    return engineers
      .filter(e => e.aircraftTypes.includes(selectedType))
      .sort((a, b) => b.aircraftTypes.length + b.specialisations.length - (a.aircraftTypes.length + a.specialisations.length))
      .slice(0, 8);
  }, [engineers, selectedType]);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#f3f4f6', marginBottom: 4 }}>
          Skill Coverage Matrix — Hungarian / Lin. Sum Assignment
        </h2>
        <p style={{ fontSize: 12, color: '#6b7280' }}>
          Task-to-engineer optimal matching across aircraft type ratings and technical specialisations
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
        {/* Coverage by aircraft type */}
        <div style={{ background: '#141414', border: '1px solid #222', borderRadius: 8, padding: 16 }}>
          <div style={{ fontSize: 11, letterSpacing: 2, color: '#facc15', fontWeight: 700, marginBottom: 16, textTransform: 'uppercase' }}>
            Coverage by Aircraft Type
          </div>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={coverageByType} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid stroke="#1e1e1e" strokeDasharray="3 3" />
                <XAxis dataKey="type" tick={{ fill: '#6b7280', fontSize: 10 }} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} domain={[0, 100]} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="avg_coverage" name="Avg Coverage %" fill="#facc15" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Radar for selected type */}
        <div style={{ background: '#141414', border: '1px solid #222', borderRadius: 8, padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ fontSize: 11, letterSpacing: 2, color: '#facc15', fontWeight: 700, textTransform: 'uppercase' }}>
              Specialisation Radar
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {AIRCRAFT_TYPES.map(t => (
                <button key={t} onClick={() => setSelectedType(t)} style={{
                  padding: '3px 8px', fontSize: 10, fontWeight: 700, borderRadius: 4,
                  border: `1px solid ${selectedType === t ? '#facc15' : '#333'}`,
                  background: selectedType === t ? '#facc1522' : 'transparent',
                  color: selectedType === t ? '#facc15' : '#6b7280', cursor: 'pointer',
                }}>{t}</button>
              ))}
            </div>
          </div>
          <div style={{ height: 190 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#222" />
                <PolarAngleAxis dataKey="spec" tick={{ fill: '#6b7280', fontSize: 10 }} />
                <Radar name="Coverage %" dataKey="coverage" stroke="#facc15" fill="#facc15" fillOpacity={0.15} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Skill matrix heatmap */}
      <div style={{ background: '#141414', border: '1px solid #222', borderRadius: 8, padding: 16, marginBottom: 24, overflowX: 'auto' }}>
        <div style={{ fontSize: 11, letterSpacing: 2, color: '#facc15', fontWeight: 700, marginBottom: 16, textTransform: 'uppercase' }}>
          Skill × Aircraft Matrix — Coverage Heatmap
        </div>
        <table style={{ borderCollapse: 'separate', borderSpacing: 4, fontSize: 11 }}>
          <thead>
            <tr>
              <th style={{ color: '#6b7280', textAlign: 'left', padding: '4px 12px', fontWeight: 600 }}>Specialisation</th>
              {AIRCRAFT_TYPES.map(t => (
                <th key={t} style={{
                  color: selectedType === t ? '#facc15' : '#9ca3af',
                  padding: '4px 8px', fontWeight: 700, textAlign: 'center', fontSize: 11,
                  cursor: 'pointer',
                }} onClick={() => setSelectedType(t)}>{t}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SPECIALISATIONS.map(spec => (
              <tr key={spec}>
                <td style={{ color: '#9ca3af', padding: '4px 12px', whiteSpace: 'nowrap', fontWeight: 600 }}>{spec}</td>
                {AIRCRAFT_TYPES.map(type => {
                  const cell = matrix[type][spec];
                  const intensity = cell.coverage / 100;
                  const isSelected = selectedSpec === `${type}-${spec}`;
                  return (
                    <td key={type}
                      onClick={() => setSelectedSpec(isSelected ? null : `${type}-${spec}`)}
                      style={{ padding: '3px 3px', textAlign: 'center', cursor: 'pointer' }}>
                      <div style={{
                        borderRadius: 6, padding: '8px 6px', minWidth: 64,
                        background: `rgba(250, 204, 21, ${intensity * 0.3 + 0.05})`,
                        border: `1px solid ${riskColor[cell.risk]}33`,
                        outline: isSelected ? `2px solid ${riskColor[cell.risk]}` : 'none',
                        transition: 'all 0.15s',
                      }}>
                        <div style={{ fontSize: 14, fontWeight: 700, color: riskColor[cell.risk], fontFamily: 'monospace' }}>
                          {cell.total}
                        </div>
                        <div style={{ fontSize: 9, color: '#6b7280' }}>{cell.coverage}%</div>
                        <div style={{
                          fontSize: 8, fontWeight: 700, color: riskColor[cell.risk],
                          background: riskBg[cell.risk], borderRadius: 3, padding: '1px 4px', marginTop: 3,
                        }}>{cell.risk}</div>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Critical gaps */}
        <div style={{ background: '#141414', border: '1px solid #222', borderRadius: 8, padding: 16 }}>
          <div style={{ fontSize: 11, letterSpacing: 2, color: '#facc15', fontWeight: 700, marginBottom: 16, textTransform: 'uppercase' }}>
            Coverage Risk Gaps
          </div>
          {criticalGaps.slice(0, 8).map((g, i) => (
            <div key={i} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              marginBottom: 8, padding: '6px 10px', background: '#111', borderRadius: 6,
              border: `1px solid ${riskBg[g.risk]}`,
            }}>
              <div>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#e5e7eb' }}>{g.type} · {g.spec}</span>
                <div style={{ fontSize: 10, color: '#6b7280' }}>{g.senior} senior / {g.total} total</div>
              </div>
              <div style={{
                fontSize: 10, fontWeight: 700, color: riskColor[g.risk],
                background: riskBg[g.risk], borderRadius: 4, padding: '2px 8px',
              }}>{g.risk}</div>
            </div>
          ))}
        </div>

        {/* Top engineers for selected type */}
        <div style={{ background: '#141414', border: '1px solid #222', borderRadius: 8, padding: 16 }}>
          <div style={{ fontSize: 11, letterSpacing: 2, color: '#facc15', fontWeight: 700, marginBottom: 16, textTransform: 'uppercase' }}>
            Top Engineers · {selectedType}
          </div>
          {topEngineers.map((eng, i) => (
            <div key={eng.id} style={{
              display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10,
              padding: '8px 10px', background: '#111', borderRadius: 6,
            }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#4b5563', width: 20 }}>#{i + 1}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#e5e7eb' }}>{eng.name}</div>
                <div style={{ display: 'flex', gap: 4, marginTop: 3 }}>
                  {eng.aircraftTypes.map(t => (
                    <span key={t} style={{
                      fontSize: 9, padding: '1px 5px',
                      background: t === selectedType ? '#1e3a5f' : '#1a1a1a',
                      color: t === selectedType ? '#93c5fd' : '#4b5563',
                      borderRadius: 3, fontWeight: 700,
                    }}>{t}</span>
                  ))}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 10, color: '#facc15', fontWeight: 700 }}>{eng.performanceScore}/5</div>
                <div style={{ fontSize: 9, color: '#6b7280' }}>{eng.experience}yr · {eng.grade}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
