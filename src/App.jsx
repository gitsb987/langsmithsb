import { useState } from 'react';
import PlanningOverview from './components/PlanningOverview';
import DemandForecast from './components/DemandForecast';
import RosterGrid from './components/RosterGrid';
import SkillMatrix from './components/SkillMatrix';
import ComplianceDashboard from './components/ComplianceDashboard';
import LeaveScenarios from './components/LeaveScenarios';
import LiveMode from './components/LiveMode';
import {
  generateEngineers,
  generateDemandForecast,
  generateRoster,
  generateComplianceReport,
  generateSkillMatrix,
  generateLeaveProbability,
  generateOptimisationMetrics,
} from './data/syntheticData';

const engineers = generateEngineers(52);
const demandForecast = generateDemandForecast();
const roster = generateRoster(engineers);
const compliance = generateComplianceReport(engineers, roster);
const skillMatrix = generateSkillMatrix(engineers);
const leaveProbability = generateLeaveProbability();
const optimisationMetrics = generateOptimisationMetrics();

const TABS = [
  { id: 'overview', label: 'Planning Overview', mode: 'PLANNING' },
  { id: 'forecast', label: 'Demand Forecast', mode: 'PLANNING' },
  { id: 'roster', label: 'Roster Grid', mode: 'PLANNING' },
  { id: 'skills', label: 'Skill Matrix', mode: 'PLANNING' },
  { id: 'compliance', label: 'Compliance', mode: 'PLANNING' },
  { id: 'leave', label: 'Leave Scenarios', mode: 'PLANNING' },
  { id: 'live', label: 'Live Mode', mode: 'LIVE' },
];

export default function App() {
  const [tab, setTab] = useState('overview');

  const activeTab = TABS.find(t => t.id === tab);
  const isLive = activeTab?.mode === 'LIVE';

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#f3f4f6', fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif" }}>
      {/* Top bar */}
      <div style={{
        borderBottom: '1px solid #1a1a1a', padding: '0 32px',
        background: '#0d0d0d', position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 0, maxWidth: 1600, margin: '0 auto' }}>
          <div style={{ padding: '14px 0', marginRight: 32, flexShrink: 0 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#facc15', letterSpacing: 2, textTransform: 'uppercase' }}>
              AGE Workforce
            </div>
            <div style={{ fontSize: 9, color: '#6b7280', letterSpacing: 1 }}>DUTY PLANNING PLAYBOOK</div>
          </div>
          <div style={{ width: 1, height: 32, background: '#222', marginRight: 32, flexShrink: 0 }} />
          <div style={{ display: 'flex', gap: 0, flex: 1, overflowX: 'auto' }}>
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                style={{
                  padding: '16px 18px', fontSize: 12, fontWeight: tab === t.id ? 700 : 500,
                  color: tab === t.id ? (t.mode === 'LIVE' ? '#4ade80' : '#facc15') : '#6b7280',
                  background: 'transparent', border: 'none',
                  borderBottom: tab === t.id ? `2px solid ${t.mode === 'LIVE' ? '#4ade80' : '#facc15'}` : '2px solid transparent',
                  cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.15s',
                }}
              >
                {t.mode === 'LIVE' && (
                  <span style={{
                    display: 'inline-block', width: 6, height: 6, borderRadius: '50%',
                    background: '#4ade80', marginRight: 6, verticalAlign: 'middle',
                  }} />
                )}
                {t.label}
              </button>
            ))}
          </div>
          <div style={{
            marginLeft: 24, flexShrink: 0,
            padding: '4px 12px', borderRadius: 4,
            border: `1px solid ${isLive ? '#4ade80' : '#facc15'}`,
            background: isLive ? '#14532d22' : '#facc1511',
            fontSize: 10, fontWeight: 700, letterSpacing: 2,
            color: isLive ? '#4ade80' : '#facc15',
            textTransform: 'uppercase',
          }}>
            {isLive ? '● LIVE' : 'PLANNING'}
          </div>
        </div>
      </div>

      {/* Subtitle bar */}
      <div style={{ background: '#0d0d0d', borderBottom: '1px solid #111', padding: '10px 32px' }}>
        <div style={{ maxWidth: 1600, margin: '0 auto' }}>
          <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>
            Duty Planning and Workforce Decision Playbook (Agent Workflow) ·{' '}
            <span style={{ color: isLive ? '#4ade80' : '#facc15' }}>{isLive ? 'Live Mode' : 'Planning Mode'}</span>
            {!isLive && ' · From reactive 1-2 day manual rostering to a 30-day forward-looking plan — balanced, skill-matched, seasonally-aware'}
          </p>
        </div>
      </div>

      {/* Main content */}
      <div style={{ maxWidth: 1600, margin: '0 auto', padding: '32px 32px' }}>
        {tab === 'overview' && <PlanningOverview metrics={optimisationMetrics} />}
        {tab === 'forecast' && <DemandForecast data={demandForecast} />}
        {tab === 'roster' && <RosterGrid engineers={engineers} roster={roster} compliance={compliance} />}
        {tab === 'skills' && <SkillMatrix matrix={skillMatrix} engineers={engineers} />}
        {tab === 'compliance' && <ComplianceDashboard compliance={compliance} metrics={optimisationMetrics} />}
        {tab === 'leave' && <LeaveScenarios data={leaveProbability} engineers={engineers} />}
        {tab === 'live' && <LiveMode />}
      </div>
    </div>
  );
}
