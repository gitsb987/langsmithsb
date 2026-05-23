import { AGENT_PIPELINE } from '../data/syntheticData';

const statusColor = { COMPLETE: '#4ade80', RUNNING: '#facc15', IDLE: '#6b7280', ERROR: '#f87171' };

export default function PlanningOverview({ metrics }) {
  const algorithms = [
    { name: 'LSTM · Prophet · XGBoost', desc: '30-day demand forecast with seasonal & weather covariates' },
    { name: 'MIP (Gurobi · OR-Tools)', desc: 'Roster optimisation — workload balance, shift cover, fairness' },
    { name: 'CP-SAT (Constraint Prog.)', desc: 'Work-hour compliance and rest minimums (feasibility-heavy)' },
    { name: 'Hungarian / Lin. Sum Assign.', desc: 'Skill + experience matched task-to-engineer allocation' },
    { name: 'Bayesian Hierarchical Model', desc: 'Sick-call & leave probability with uncertainty bounds' },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
      {/* Left column */}
      <div>
        <div style={{ marginBottom: 32 }}>
          <div style={{
            display: 'inline-block', border: '2px solid #facc15', color: '#facc15',
            fontWeight: 700, fontSize: 11, letterSpacing: 3, padding: '6px 16px',
            textTransform: 'uppercase', marginBottom: 24,
          }}>Planning Mode</div>

          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 10, letterSpacing: 3, color: '#facc15', fontWeight: 700, marginBottom: 10, textTransform: 'uppercase' }}>
              Problem as Stated
            </div>
            <p style={{ color: '#d1d5db', lineHeight: 1.7, fontSize: 14 }}>
              Aircraft Ground Engineers (AGE) are rostered manually each month in Excel, with shifts allocated
              reactively 1–2 days ahead. With ~2,000 flights today and +500 expected, the current process
              cannot scale. No systematic forecast exists for resource needs beyond the immediate shift.
            </p>
          </div>

          <div>
            <div style={{ fontSize: 10, letterSpacing: 3, color: '#facc15', fontWeight: 700, marginBottom: 12, textTransform: 'uppercase' }}>
              Expected Outputs
            </div>
            {[
              '30-day rolling maintenance demand forecast',
              'Auto-generated rosters balanced across engineers',
              'Skill + experience matched task allocation',
              'Scenarios for planned and unplanned leave',
              'Dynamic re-forecast on schedule change',
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 8 }}>
                <div style={{ width: 4, height: 4, borderRadius: '50%', background: '#facc15', marginTop: 7, flexShrink: 0 }} />
                <span style={{ color: '#d1d5db', fontSize: 13 }}>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* KPI cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          {[
            { label: 'Engineers', value: '52', sub: 'active workforce' },
            { label: 'Flights/day', value: '2,050', sub: 'avg demand' },
            { label: 'Horizon', value: '30 days', sub: 'planning window' },
            { label: 'Shift slots', value: '1,560', sub: 'total assignments' },
            { label: 'Compliance', value: `${metrics.complianceRate}%`, sub: 'rule adherence' },
            { label: 'Coverage', value: `${metrics.coverage}%`, sub: 'demand fulfilled' },
          ].map((k, i) => (
            <div key={i} style={{
              background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 6,
              padding: '14px 16px',
            }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#facc15', fontVariantNumeric: 'tabular-nums' }}>{k.value}</div>
              <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>{k.label}</div>
              <div style={{ fontSize: 10, color: '#6b7280', marginTop: 1 }}>{k.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right column */}
      <div>
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: '#f3f4f6', marginBottom: 6 }}>
            Agents activated · Workforce Decision + Demand Forecaster
          </div>
          <p style={{ color: '#9ca3af', fontSize: 13, lineHeight: 1.6 }}>
            The Workforce Agent owns roster optimisation. The Demand Forecaster predicts task volumes and
            seasonal swings. The Compliance layer pre-checks every roster against work-hour rules.
            Knowledge Assistant available for SME queries throughout.
          </p>
        </div>

        {/* Agent pipeline */}
        <div style={{ marginBottom: 28 }}>
          {AGENT_PIPELINE.map(agent => (
            <div key={agent.id} style={{
              display: 'flex', alignItems: 'center', gap: 14,
              padding: '10px 14px', marginBottom: 4,
              background: '#141414', border: '1px solid #222',
              borderRadius: 6,
            }}>
              <div style={{
                width: 8, height: 8, borderRadius: '50%',
                background: statusColor[agent.status],
                boxShadow: agent.status === 'COMPLETE' ? '0 0 6px #4ade8088' : 'none',
                flexShrink: 0,
              }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#e5e7eb' }}>{agent.name}</div>
                <div style={{ fontSize: 10, color: '#6b7280', marginTop: 1 }}>{agent.output}</div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: 10, color: '#facc15', fontFamily: 'monospace' }}>{agent.duration}</div>
                {agent.confidence && (
                  <div style={{ fontSize: 9, color: '#6b7280' }}>{(agent.confidence * 100).toFixed(0)}% conf.</div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Algorithms */}
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#f3f4f6', marginBottom: 16 }}>
            Algorithms invoked (based on data availability)
          </div>
          {algorithms.map((alg, i) => (
            <div key={i} style={{ display: 'flex', gap: 16, marginBottom: 12, alignItems: 'flex-start' }}>
              <div style={{ width: 3, background: '#facc15', borderRadius: 2, alignSelf: 'stretch', flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#facc15', fontFamily: 'monospace', marginBottom: 2 }}>{alg.name}</div>
                <div style={{ fontSize: 12, color: '#9ca3af' }}>{alg.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 20, padding: '14px 16px', background: '#111', border: '1px solid #222', borderRadius: 6 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#e5e7eb', marginBottom: 6 }}>
            Modelling discipline — applied sub-rotation philosophy
          </div>
          <p style={{ fontSize: 11, color: '#6b7280', lineHeight: 1.6 }}>
            Don't model each task atomically. Model pre-validated "shift chunks" — pre-bundled tasks for
            one engineer, one shift, with skill + work-hour feasibility baked in at generation time.
            One binary per chunk: x_s ∈ {'{'}0,1{'}'}, ∀ shift chunk s.
          </p>
        </div>
      </div>
    </div>
  );
}
