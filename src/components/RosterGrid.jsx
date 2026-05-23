import { useState, useMemo } from 'react';

const SHIFT_COLORS = {
  E: { bg: '#1e3a5f', text: '#93c5fd', label: 'Early' },
  D: { bg: '#1a3a1a', text: '#86efac', label: 'Day' },
  L: { bg: '#3b2500', text: '#fb923c', label: 'Late' },
  N: { bg: '#2d1b4e', text: '#c084fc', label: 'Night' },
  OFF: { bg: '#1a1a1a', text: '#4b5563', label: 'Off' },
  AL: { bg: '#1c2a1c', text: '#6b7280', label: 'Annual Leave' },
  SK: { bg: '#3b1010', text: '#f87171', label: 'Sick' },
};

const DAYS = Array.from({ length: 30 }, (_, i) => i + 1);

export default function RosterGrid({ engineers, roster, compliance }) {
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [hoveredCell, setHoveredCell] = useState(null);
  const [selectedEngineer, setSelectedEngineer] = useState(null);

  const grades = ['ALL', 'Senior', 'Mid', 'Junior'];

  const filtered = useMemo(() =>
    engineers.filter(e =>
      (filter === 'ALL' || e.grade === filter) &&
      (search === '' || e.name.toLowerCase().includes(search.toLowerCase()) || e.id.toLowerCase().includes(search.toLowerCase()))
    ), [engineers, filter, search]);

  const compMap = useMemo(() => {
    const m = {};
    compliance.forEach(c => { m[c.id] = c; });
    return m;
  }, [compliance]);

  const statusBadge = (id) => {
    const c = compMap[id];
    if (!c) return null;
    const colors = { COMPLIANT: '#4ade80', WARNING: '#facc15', VIOLATION: '#f87171' };
    return (
      <div style={{
        width: 6, height: 6, borderRadius: '50%',
        background: colors[c.status], flexShrink: 0,
      }} />
    );
  };

  const summary = useMemo(() => {
    const s = { E: 0, D: 0, L: 0, N: 0, OFF: 0, AL: 0, SK: 0 };
    Object.values(roster).forEach(days => {
      days.forEach(d => { if (s[d.code] !== undefined) s[d.code]++; });
    });
    return s;
  }, [roster]);

  const selectedEng = selectedEngineer ? engineers.find(e => e.id === selectedEngineer) : null;
  const selectedDays = selectedEngineer ? roster[selectedEngineer] || [] : [];
  const selectedComp = selectedEngineer ? compMap[selectedEngineer] : null;

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#f3f4f6', marginBottom: 4 }}>
            30-Day Roster · Auto-Generated
          </h2>
          <p style={{ fontSize: 12, color: '#6b7280' }}>
            MIP-optimised shift assignments — balanced workload, skill cover, rest compliance
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {Object.entries(SHIFT_COLORS).map(([code, c]) => (
            <div key={code} style={{
              padding: '3px 8px', borderRadius: 4, fontSize: 10, fontWeight: 700,
              background: c.bg, color: c.text,
            }}>{code}</div>
          ))}
        </div>
      </div>

      {/* Summary strip */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        {Object.entries(summary).map(([code, count]) => {
          const c = SHIFT_COLORS[code];
          return (
            <div key={code} style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '6px 14px', background: '#141414', border: '1px solid #222',
              borderRadius: 6, fontSize: 11,
            }}>
              <div style={{ width: 8, height: 8, borderRadius: 2, background: c.bg, border: `1px solid ${c.text}` }} />
              <span style={{ color: '#9ca3af' }}>{c.label}</span>
              <span style={{ color: c.text, fontWeight: 700, fontFamily: 'monospace' }}>{count}</span>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center' }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search engineer..."
          style={{
            background: '#1a1a1a', border: '1px solid #333', borderRadius: 6,
            padding: '6px 12px', color: '#e5e7eb', fontSize: 12, outline: 'none', width: 200,
          }}
        />
        {grades.map(g => (
          <button key={g} onClick={() => setFilter(g)} style={{
            padding: '5px 14px', fontSize: 11, fontWeight: 600, borderRadius: 20,
            border: `1px solid ${filter === g ? '#facc15' : '#333'}`,
            background: filter === g ? '#facc1522' : 'transparent',
            color: filter === g ? '#facc15' : '#6b7280', cursor: 'pointer',
          }}>{g}</button>
        ))}
        <span style={{ fontSize: 11, color: '#6b7280', marginLeft: 'auto' }}>
          {filtered.length} of {engineers.length} engineers
        </span>
      </div>

      {/* Grid */}
      <div style={{ overflowX: 'auto', marginBottom: 20 }}>
        <table style={{ borderCollapse: 'separate', borderSpacing: 0, fontSize: 10, minWidth: 900 }}>
          <thead>
            <tr>
              <th style={{ padding: '6px 10px', textAlign: 'left', color: '#6b7280', fontWeight: 600, background: '#111', position: 'sticky', left: 0, zIndex: 2, minWidth: 180, borderBottom: '1px solid #222' }}>Engineer</th>
              <th style={{ padding: '6px 6px', textAlign: 'center', color: '#6b7280', fontWeight: 600, background: '#111', borderBottom: '1px solid #222', minWidth: 32 }}>H</th>
              {DAYS.map(d => {
                const wd = ((d + 2) % 7);
                const isWE = wd === 0 || wd === 6;
                return (
                  <th key={d} style={{
                    padding: '4px 2px', textAlign: 'center', color: isWE ? '#4b5563' : '#6b7280',
                    fontWeight: 600, background: '#111', borderBottom: '1px solid #222', minWidth: 26,
                  }}>
                    {d}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {filtered.map((eng, ri) => {
              const days = roster[eng.id] || [];
              const hours = days.reduce((s, d) => s + (d.hours || 0), 0);
              const comp = compMap[eng.id];
              return (
                <tr
                  key={eng.id}
                  onClick={() => setSelectedEngineer(selectedEngineer === eng.id ? null : eng.id)}
                  style={{
                    background: selectedEngineer === eng.id ? '#1a1f1a' : ri % 2 === 0 ? '#0d0d0d' : '#111',
                    cursor: 'pointer',
                  }}
                >
                  <td style={{
                    padding: '5px 10px', color: '#e5e7eb', background: selectedEngineer === eng.id ? '#1a1f1a' : ri % 2 === 0 ? '#0d0d0d' : '#111',
                    position: 'sticky', left: 0, zIndex: 1, borderBottom: '1px solid #1a1a1a',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {statusBadge(eng.id)}
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 11 }}>{eng.name}</div>
                        <div style={{ color: '#6b7280', fontSize: 9 }}>{eng.id} · {eng.grade}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{
                    padding: '5px 6px', textAlign: 'center', fontFamily: 'monospace',
                    color: hours > 160 ? '#f87171' : '#9ca3af', borderBottom: '1px solid #1a1a1a', fontSize: 10,
                  }}>{hours}</td>
                  {days.map((day, di) => {
                    const c = SHIFT_COLORS[day.code] || SHIFT_COLORS.OFF;
                    const isHovered = hoveredCell?.eng === eng.id && hoveredCell?.day === di;
                    return (
                      <td key={di}
                        onMouseEnter={() => setHoveredCell({ eng: eng.id, day: di, data: day })}
                        onMouseLeave={() => setHoveredCell(null)}
                        style={{
                          padding: '3px 2px', textAlign: 'center', borderBottom: '1px solid #1a1a1a',
                          position: 'relative',
                        }}>
                        <div style={{
                          borderRadius: 3, padding: '2px 0',
                          background: isHovered ? c.text + '33' : c.bg,
                          color: c.text, fontWeight: 700, fontSize: 9, minWidth: 20,
                          transition: 'background 0.1s',
                        }}>
                          {day.code}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Engineer detail panel */}
      {selectedEng && (
        <div style={{
          background: '#141414', border: '1px solid #facc1544', borderRadius: 8,
          padding: 20, marginTop: 8,
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#facc15', marginBottom: 10 }}>{selectedEng.name}</div>
              {[
                ['ID', selectedEng.id],
                ['Grade', selectedEng.grade],
                ['Experience', `${selectedEng.experience} years`],
                ['Base', selectedEng.base],
                ['Certification', selectedEng.certification],
                ['Performance', `${selectedEng.performanceScore}/5.0`],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 11, color: '#6b7280' }}>{k}</span>
                  <span style={{ fontSize: 11, color: '#e5e7eb', fontFamily: 'monospace' }}>{v}</span>
                </div>
              ))}
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 8 }}>Aircraft Type Ratings</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 16 }}>
                {selectedEng.aircraftTypes.map(t => (
                  <span key={t} style={{ padding: '2px 8px', background: '#1e3a5f', color: '#93c5fd', borderRadius: 4, fontSize: 10, fontWeight: 600 }}>{t}</span>
                ))}
              </div>
              <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 8 }}>Specialisations</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {selectedEng.specialisations.map(s => (
                  <span key={s} style={{ padding: '2px 8px', background: '#1a3a1a', color: '#86efac', borderRadius: 4, fontSize: 10, fontWeight: 600 }}>{s}</span>
                ))}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 8 }}>Compliance Status</div>
              {selectedComp && (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <div style={{
                      width: 10, height: 10, borderRadius: '50%',
                      background: selectedComp.status === 'COMPLIANT' ? '#4ade80' : selectedComp.status === 'WARNING' ? '#facc15' : '#f87171',
                    }} />
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#e5e7eb' }}>{selectedComp.status}</span>
                  </div>
                  {[
                    ['Total hours', `${selectedComp.totalHours}h / 160h limit`],
                    ['Max consecutive', `${selectedComp.maxConsecutive} days`],
                    ['Night shifts', `${selectedComp.nightShifts} shifts`],
                    ['Rest violations', selectedComp.restViolations],
                  ].map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <span style={{ fontSize: 11, color: '#6b7280' }}>{k}</span>
                      <span style={{ fontSize: 11, color: '#9ca3af', fontFamily: 'monospace' }}>{v}</span>
                    </div>
                  ))}
                  {selectedComp.violations.length > 0 && (
                    <div style={{ marginTop: 8 }}>
                      {selectedComp.violations.map((v, i) => (
                        <div key={i} style={{ fontSize: 10, color: '#f87171', marginBottom: 3 }}>⚠ {v}</div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
