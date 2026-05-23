// ── Synthetic Data Engine ──────────────────────────────────────────────────

const RNG = (() => {
  let seed = 42;
  return () => {
    seed = (seed * 1664525 + 1013904223) & 0xffffffff;
    return (seed >>> 0) / 4294967296;
  };
})();

const pick = (arr) => arr[Math.floor(RNG() * arr.length)];
const rand = (min, max) => min + RNG() * (max - min);
const randInt = (min, max) => Math.floor(rand(min, max + 1));

// ── Engineer Definitions ──────────────────────────────────────────────────
const FIRST_NAMES = ['James','Sarah','Mohammed','Priya','David','Aisha','Tom','Mei','Carlos','Fatima','Luke','Yuki','Ahmed','Elena','Chris','Nadia','Ryan','Zara','Kevin','Ingrid'];
const LAST_NAMES = ['Harris','Chen','Al-Rashid','Patel','Williams','Osei','Kowalski','Tanaka','Ramirez','Hassan','Brennan','Nakamura','Ibrahim','Petrov','O\'Brien','Svensson','Murphy','Khan','Zhang','Lindqvist'];

const AIRCRAFT_TYPES = ['A320','A330','A350','B737','B777','B787'];
const SPECIALISATIONS = ['Avionics','Airframe','Powerplant','Hydraulics','Electrical','Pneumatics'];
const CERTIFICATIONS = ['EASA Part-66 B1','EASA Part-66 B2','FAA A&P','CAAS AMEC'];
const SHIFTS = ['Early (05:00–13:00)', 'Day (09:00–17:00)', 'Late (13:00–21:00)', 'Night (21:00–05:00)'];
const SHIFT_CODES = ['E', 'D', 'L', 'N'];
const BASES = ['Terminal 1', 'Terminal 2', 'Terminal 3', 'Hangar A', 'Hangar B'];

export const generateEngineers = (count = 52) => {
  const engineers = [];
  for (let i = 0; i < count; i++) {
    const exp = randInt(1, 22);
    const grade = exp >= 15 ? 'Senior' : exp >= 7 ? 'Mid' : 'Junior';
    const types = [];
    const numTypes = randInt(1, Math.min(4, Math.floor(exp / 3) + 1));
    const shuffled = [...AIRCRAFT_TYPES].sort(() => RNG() - 0.5);
    for (let j = 0; j < numTypes; j++) types.push(shuffled[j]);

    const specs = [];
    const numSpecs = randInt(1, 3);
    const shuffledSpecs = [...SPECIALISATIONS].sort(() => RNG() - 0.5);
    for (let j = 0; j < numSpecs; j++) specs.push(shuffledSpecs[j]);

    engineers.push({
      id: `AGE-${String(i + 1).padStart(3, '0')}`,
      name: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
      grade,
      experience: exp,
      aircraftTypes: types,
      specialisations: specs,
      certification: pick(CERTIFICATIONS),
      base: pick(BASES),
      preferredShift: SHIFT_CODES[randInt(0, 3)],
      maxHoursWeek: 40,
      hoursWorkedYTD: randInt(800, 1800),
      sickDaysProbability: parseFloat(rand(0.02, 0.12).toFixed(3)),
      leavePlanned: randInt(0, 8),
      performanceScore: parseFloat(rand(3.2, 5.0).toFixed(1)),
    });
  }
  return engineers;
};

// ── 30-Day Demand Forecast ────────────────────────────────────────────────
const WEATHER_EVENTS = [
  { day: 4, label: 'Storm advisory', impact: -0.12 },
  { day: 11, label: 'Heat wave', impact: -0.08 },
  { day: 18, label: 'Fog disruption', impact: -0.15 },
  { day: 25, label: 'Clear ops', impact: 0.05 },
];

export const generateDemandForecast = () => {
  const data = [];
  const base = 2050;
  for (let d = 1; d <= 30; d++) {
    const weekday = ((d + 2) % 7); // 0=Sun
    const isWeekend = weekday === 0 || weekday === 6;
    const seasonalFactor = 1 + 0.08 * Math.sin((d / 30) * Math.PI * 2);
    const weekdayFactor = isWeekend ? 0.82 : 1.0;
    const noise = rand(-0.04, 0.04);

    const weather = WEATHER_EVENTS.find(e => e.day === d);
    const weatherFactor = weather ? 1 + weather.impact : 1;

    const lstmPred = Math.round(base * seasonalFactor * weekdayFactor * (1 + noise * 0.7) * weatherFactor);
    const prophetPred = Math.round(base * seasonalFactor * weekdayFactor * (1 + rand(-0.035, 0.035)) * weatherFactor);
    const xgboostPred = Math.round(base * seasonalFactor * weekdayFactor * (1 + rand(-0.03, 0.03)) * weatherFactor);
    const ensemble = Math.round((lstmPred * 0.4 + prophetPred * 0.35 + xgboostPred * 0.25));
    const actual = d <= 5 ? Math.round(ensemble * (1 + rand(-0.025, 0.025))) : null;

    const engNeeded = Math.ceil(ensemble / 42);

    data.push({
      day: d,
      date: `May ${d + 22}`,
      flights_lstm: lstmPred,
      flights_prophet: prophetPred,
      flights_xgboost: xgboostPred,
      flights_ensemble: ensemble,
      flights_actual: actual,
      engineers_needed: engNeeded,
      engineers_lower: Math.max(engNeeded - 3, 0),
      engineers_upper: engNeeded + 4,
      weather: weather?.label || null,
      isWeekend,
      confidence: parseFloat(rand(0.87, 0.97).toFixed(2)),
    });
  }
  return data;
};

// ── Roster Grid (30 days × N engineers) ──────────────────────────────────
export const generateRoster = (engineers) => {
  const roster = {};
  engineers.forEach(eng => {
    roster[eng.id] = [];
    let consecutiveWork = 0;
    let restDue = false;

    for (let d = 0; d < 30; d++) {
      const weekday = ((d + 3) % 7);
      const isWeekend = weekday === 0 || weekday === 6;

      if (restDue || consecutiveWork >= 5) {
        roster[eng.id].push({ day: d + 1, type: 'OFF', code: 'OFF', hours: 0 });
        restDue = false;
        consecutiveWork = 0;
        continue;
      }

      if (isWeekend && RNG() > 0.35) {
        roster[eng.id].push({ day: d + 1, type: 'OFF', code: 'OFF', hours: 0 });
        continue;
      }

      if (d >= 10 && d < 10 + eng.leavePlanned && RNG() > 0.6) {
        roster[eng.id].push({ day: d + 1, type: 'LEAVE', code: 'AL', hours: 0 });
        continue;
      }

      if (RNG() < eng.sickDaysProbability) {
        roster[eng.id].push({ day: d + 1, type: 'SICK', code: 'SK', hours: 0 });
        restDue = true;
        continue;
      }

      const shiftIdx = SHIFT_CODES.indexOf(eng.preferredShift);
      const drift = randInt(-1, 1);
      const idx = Math.max(0, Math.min(3, shiftIdx + drift));
      const code = SHIFT_CODES[idx];
      roster[eng.id].push({ day: d + 1, type: 'WORK', code, shift: SHIFTS[idx], hours: 8, shiftIdx: idx });
      consecutiveWork++;
    }
  });
  return roster;
};

// ── Compliance Checks ────────────────────────────────────────────────────
export const generateComplianceReport = (engineers, roster) => {
  return engineers.map(eng => {
    const days = roster[eng.id] || [];
    const totalHours = days.reduce((s, d) => s + (d.hours || 0), 0);
    const maxConsecutive = (() => {
      let max = 0, cur = 0;
      days.forEach(d => { if (d.type === 'WORK') { cur++; max = Math.max(max, cur); } else cur = 0; });
      return max;
    })();
    const nightShifts = days.filter(d => d.code === 'N').length;
    const restViolations = (() => {
      let v = 0;
      for (let i = 1; i < days.length; i++) {
        if (days[i - 1].shiftIdx === 3 && days[i].shiftIdx === 0) v++;
      }
      return v;
    })();

    const violations = [];
    if (maxConsecutive > 6) violations.push(`Consecutive days: ${maxConsecutive}`);
    if (totalHours > 160) violations.push(`Monthly hours: ${totalHours}h`);
    if (nightShifts > 8) violations.push(`Night shifts: ${nightShifts}`);
    if (restViolations > 0) violations.push(`Rest violations: ${restViolations}`);

    return {
      id: eng.id,
      name: eng.name,
      totalHours,
      maxConsecutive,
      nightShifts,
      restViolations,
      violations,
      status: violations.length === 0 ? 'COMPLIANT' : violations.length === 1 ? 'WARNING' : 'VIOLATION',
    };
  });
};

// ── Skill Coverage Matrix ────────────────────────────────────────────────
export const generateSkillMatrix = (engineers) => {
  const matrix = {};
  AIRCRAFT_TYPES.forEach(type => {
    matrix[type] = {};
    SPECIALISATIONS.forEach(spec => {
      const qualified = engineers.filter(
        e => e.aircraftTypes.includes(type) && e.specialisations.includes(spec)
      );
      const seniors = qualified.filter(e => e.grade === 'Senior');
      matrix[type][spec] = {
        total: qualified.length,
        senior: seniors.length,
        coverage: parseFloat((qualified.length / engineers.length * 100).toFixed(1)),
        risk: qualified.length < 3 ? 'HIGH' : qualified.length < 6 ? 'MEDIUM' : 'LOW',
      };
    });
  });
  return matrix;
};

// ── Leave Probability (Bayesian Hierarchical) ────────────────────────────
export const generateLeaveProbability = () => {
  return Array.from({ length: 30 }, (_, i) => {
    const base = 0.06;
    const weekday = ((i + 3) % 7);
    const isWeekend = weekday === 0 || weekday === 6;
    const p_sick = parseFloat((base * (isWeekend ? 0.5 : 1) * (1 + rand(-0.02, 0.02))).toFixed(4));
    const p_leave = parseFloat((0.04 + (i >= 10 && i < 20 ? 0.06 : 0) + rand(-0.01, 0.01)).toFixed(4));
    const p_no_show = parseFloat((0.008 + rand(-0.003, 0.003)).toFixed(4));
    const p_combined = parseFloat(Math.min(p_sick + p_leave + p_no_show, 0.35).toFixed(4));
    return {
      day: i + 1,
      date: `May ${i + 23}`,
      p_sick,
      p_leave,
      p_no_show,
      p_absence: p_combined,
      expected_absences: parseFloat((p_combined * 52).toFixed(1)),
      lower_95: parseFloat(Math.max(0, p_combined - 0.04).toFixed(4)),
      upper_95: parseFloat(Math.min(0.5, p_combined + 0.04).toFixed(4)),
    };
  });
};

// ── MIP Optimisation Scores ───────────────────────────────────────────────
export const generateOptimisationMetrics = () => ({
  solver: 'OR-Tools CP-SAT',
  solvingTime: '4.2s',
  iterations: 1847,
  objectiveValue: 97.3,
  coverage: 99.1,
  fairnessScore: 91.4,
  complianceRate: 96.8,
  shiftBalance: 88.7,
  overtimeCost: 12400,
  unfilledSlots: 3,
  totalShifts: 1560,
  weeklyBreakdown: [
    { week: 'Wk 1', coverage: 99.4, fairness: 92.1, compliance: 97.2, overtime: 2800 },
    { week: 'Wk 2', coverage: 98.8, fairness: 90.3, compliance: 96.1, overtime: 3200 },
    { week: 'Wk 3', coverage: 99.6, fairness: 91.8, compliance: 97.0, overtime: 3100 },
    { week: 'Wk 4', coverage: 98.6, fairness: 91.4, compliance: 96.9, overtime: 3300 },
  ],
});

// ── Agent Status ──────────────────────────────────────────────────────────
export const AGENT_PIPELINE = [
  {
    id: 'demand-forecaster',
    name: 'Demand Forecaster',
    status: 'COMPLETE',
    algorithm: 'LSTM · Prophet · XGBoost',
    duration: '18.3s',
    lastRun: '2 min ago',
    confidence: 0.93,
    output: '30-day flight demand curve with ±4% CI',
  },
  {
    id: 'workforce-agent',
    name: 'Workforce Agent',
    status: 'COMPLETE',
    algorithm: 'MIP (OR-Tools) + CP-SAT',
    duration: '4.2s',
    lastRun: '1 min ago',
    confidence: 0.97,
    output: '1,560 shift assignments across 52 engineers',
  },
  {
    id: 'compliance-layer',
    name: 'Compliance Layer',
    status: 'COMPLETE',
    algorithm: 'CP-SAT Constraint Prog.',
    duration: '0.8s',
    lastRun: '58s ago',
    confidence: 0.99,
    output: '96.8% compliant · 3 warnings flagged',
  },
  {
    id: 'skill-matcher',
    name: 'Skill Matcher',
    status: 'COMPLETE',
    algorithm: 'Hungarian / Lin. Sum Assign.',
    duration: '1.1s',
    lastRun: '57s ago',
    confidence: 0.96,
    output: 'Task-to-engineer optimal assignment complete',
  },
  {
    id: 'leave-predictor',
    name: 'Leave Predictor',
    status: 'COMPLETE',
    algorithm: 'Bayesian Hierarchical Model',
    duration: '2.7s',
    lastRun: '55s ago',
    confidence: 0.89,
    output: 'Sick-call probability per engineer per day',
  },
  {
    id: 'knowledge-assistant',
    name: 'Knowledge Assistant',
    status: 'IDLE',
    algorithm: 'RAG + LLM',
    duration: '–',
    lastRun: '–',
    confidence: null,
    output: 'Available for SME queries',
  },
];
