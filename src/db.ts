import Database from 'better-sqlite3';
import type { Scenario } from './types';

let db: Database.Database | null = null;

export function getDB(): Database.Database {
  if (!db) {
    db = new Database('healthcare_scenarios.db');
    initializeTables();
  }
  return db;
}

function initializeTables() {
  db!.exec(`
    CREATE TABLE IF NOT EXISTS scenarios (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      change_type TEXT NOT NULL,
      change_drivers TEXT NOT NULL,
      financial_scale TEXT NOT NULL,
      confidence_level TEXT,
      confidence_reasoning TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE TABLE IF NOT EXISTS main_impacts (
      scenario_id TEXT NOT NULL,
      stakeholder TEXT NOT NULL,
      timeframe TEXT NOT NULL,
      score INTEGER NOT NULL CHECK(score BETWEEN -10 AND 10),
      PRIMARY KEY (scenario_id, stakeholder, timeframe),
      FOREIGN KEY (scenario_id) REFERENCES scenarios(id) ON DELETE CASCADE
    );
    
    CREATE TABLE IF NOT EXISTS main_justifications (
      scenario_id TEXT NOT NULL,
      stakeholder TEXT NOT NULL,
      timeframe TEXT NOT NULL,
      justification TEXT NOT NULL,
      PRIMARY KEY (scenario_id, stakeholder, timeframe),
      FOREIGN KEY (scenario_id) REFERENCES scenarios(id) ON DELETE CASCADE
    );
    
    CREATE TABLE IF NOT EXISTS sub_impacts (
      scenario_id TEXT NOT NULL,
      parent_stakeholder TEXT NOT NULL,
      sub_stakeholder TEXT NOT NULL,
      timeframe TEXT NOT NULL,
      score INTEGER NOT NULL CHECK(score BETWEEN -10 AND 10),
      PRIMARY KEY (scenario_id, parent_stakeholder, sub_stakeholder, timeframe),
      FOREIGN KEY (scenario_id) REFERENCES scenarios(id) ON DELETE CASCADE
    );
    
    CREATE TABLE IF NOT EXISTS sub_justifications (
      scenario_id TEXT NOT NULL,
      parent_stakeholder TEXT NOT NULL,
      sub_stakeholder TEXT NOT NULL,
      timeframe TEXT NOT NULL,
      justification TEXT NOT NULL,
      PRIMARY KEY (scenario_id, parent_stakeholder, sub_stakeholder, timeframe),
      FOREIGN KEY (scenario_id) REFERENCES scenarios(id) ON DELETE CASCADE
    );
    
    CREATE TABLE IF NOT EXISTS insights (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      scenario_id TEXT NOT NULL,
      insight_type TEXT NOT NULL,
      description TEXT NOT NULL,
      significance TEXT NOT NULL,
      timeframe TEXT,
      FOREIGN KEY (scenario_id) REFERENCES scenarios(id) ON DELETE CASCADE
    );
    
    CREATE INDEX IF NOT EXISTS idx_main_impacts_scenario ON main_impacts(scenario_id);
    CREATE INDEX IF NOT EXISTS idx_main_justifications_scenario ON main_justifications(scenario_id);
    CREATE INDEX IF NOT EXISTS idx_sub_impacts_scenario ON sub_impacts(scenario_id);
    CREATE INDEX IF NOT EXISTS idx_sub_justifications_scenario ON sub_justifications(scenario_id);
    CREATE INDEX IF NOT EXISTS idx_insights_scenario ON insights(scenario_id);
  `);
}

export function listScenarios(): Array<{ id: string; name: string; description: string }> {
  const db = getDB();
  return db.prepare('SELECT id, name, description FROM scenarios ORDER BY created_at DESC').all() as any[];
}

export function loadScenario(scenarioId: string): Scenario {
  const db = getDB();
  
  const scenario = db.prepare('SELECT * FROM scenarios WHERE id = ?').get(scenarioId) as any;
  if (!scenario) throw new Error(`Scenario ${scenarioId} not found`);
  
  const mainImpacts = db.prepare(
    'SELECT stakeholder, timeframe, score FROM main_impacts WHERE scenario_id = ?'
  ).all(scenarioId) as any[];
  
  const mainJusts = db.prepare(
    'SELECT stakeholder, timeframe, justification FROM main_justifications WHERE scenario_id = ?'
  ).all(scenarioId) as any[];
  
  const subImpacts = db.prepare(
    'SELECT parent_stakeholder, sub_stakeholder, timeframe, score FROM sub_impacts WHERE scenario_id = ?'
  ).all(scenarioId) as any[];
  
  const subJusts = db.prepare(
    'SELECT parent_stakeholder, sub_stakeholder, timeframe, justification FROM sub_justifications WHERE scenario_id = ?'
  ).all(scenarioId) as any[];
  
  const insights = db.prepare(
    'SELECT insight_type, description, significance, timeframe FROM insights WHERE scenario_id = ?'
  ).all(scenarioId) as any[];
  
  return transformToScenario(scenario, mainImpacts, mainJusts, subImpacts, subJusts, insights);
}

function transformToScenario(
  scenario: any,
  mainImpacts: any[],
  mainJusts: any[],
  subImpacts: any[],
  subJusts: any[],
  insights: any[]
): Scenario {
  const impacts: any = { immediate: {}, fiveYear: {}, tenYear: {} };
  const justifications: any = { immediate: {}, fiveYear: {}, tenYear: {} };
  
  mainImpacts.forEach(row => {
    impacts[row.timeframe as keyof typeof impacts][row.stakeholder] = { score: row.score };
  });
  
  mainJusts.forEach(row => {
    justifications[row.timeframe as keyof typeof justifications][row.stakeholder] = row.justification;
  });
  
  const subStakeholders: any = {
    patients: { impacts: { immediate: {}, fiveYear: {}, tenYear: {} }, justifications: { immediate: {}, fiveYear: {}, tenYear: {} } },
    providers: { impacts: { immediate: {}, fiveYear: {}, tenYear: {} }, justifications: { immediate: {}, fiveYear: {}, tenYear: {} } },
    payers: { impacts: { immediate: {}, fiveYear: {}, tenYear: {} }, justifications: { immediate: {}, fiveYear: {}, tenYear: {} } },
    government: { impacts: { immediate: {}, fiveYear: {}, tenYear: {} }, justifications: { immediate: {}, fiveYear: {}, tenYear: {} } },
    suppliers: { impacts: { immediate: {}, fiveYear: {}, tenYear: {} }, justifications: { immediate: {}, fiveYear: {}, tenYear: {} } }
  };
  
  subImpacts.forEach(row => {
    subStakeholders[row.parent_stakeholder].impacts[row.timeframe][row.sub_stakeholder] = { score: row.score };
  });
  
  subJusts.forEach(row => {
    subStakeholders[row.parent_stakeholder].justifications[row.timeframe][row.sub_stakeholder] = row.justification;
  });
  
  return {
    id: scenario.id,
    name: scenario.name,
    description: scenario.description,
    changeType: scenario.change_type,
    changeDrivers: scenario.change_drivers.split(';'),
    financialScale: scenario.financial_scale,
    confidenceLevel: scenario.confidence_level,
    confidenceReasoning: scenario.confidence_reasoning,
    impacts,
    justifications,
    subStakeholders,
    insights: insights.map(i => ({
      type: i.insight_type,
      description: i.description,
      significance: i.significance,
      timeframe: i.timeframe
    }))
  };
}

export function saveScenario(scenario: Scenario): void {
  const db = getDB();
  
  const insert = db.transaction(() => {
    db.prepare(`
      INSERT INTO scenarios (id, name, description, change_type, change_drivers, financial_scale, confidence_level, confidence_reasoning)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      scenario.id,
      scenario.name,
      scenario.description,
      scenario.changeType,
      scenario.changeDrivers.join(';'),
      scenario.financialScale,
      scenario.confidenceLevel || null,
      scenario.confidenceReasoning || null
    );
    
    const impactStmt = db.prepare('INSERT INTO main_impacts VALUES (?, ?, ?, ?)');
    const justStmt = db.prepare('INSERT INTO main_justifications VALUES (?, ?, ?, ?)');
    const subImpactStmt = db.prepare('INSERT INTO sub_impacts VALUES (?, ?, ?, ?, ?)');
    const subJustStmt = db.prepare('INSERT INTO sub_justifications VALUES (?, ?, ?, ?, ?)');
    const insightStmt = db.prepare('INSERT INTO insights (scenario_id, insight_type, description, significance, timeframe) VALUES (?, ?, ?, ?, ?)');
    
    ['immediate', 'fiveYear', 'tenYear'].forEach(timeframe => {
      Object.entries(scenario.impacts[timeframe]).forEach(([stakeholder, data]: [string, any]) => {
        impactStmt.run(scenario.id, stakeholder, timeframe, data.score);
      });
      Object.entries(scenario.justifications[timeframe]).forEach(([stakeholder, text]: [string, any]) => {
        justStmt.run(scenario.id, stakeholder, timeframe, text);
      });
    });
    
    Object.entries(scenario.subStakeholders).forEach(([parent, data]: [string, any]) => {
      ['immediate', 'fiveYear', 'tenYear'].forEach(timeframe => {
        Object.entries(data.impacts[timeframe]).forEach(([sub, subData]: [string, any]) => {
          subImpactStmt.run(scenario.id, parent, sub, timeframe, subData.score);
        });
        Object.entries(data.justifications[timeframe]).forEach(([sub, text]: [string, any]) => {
          subJustStmt.run(scenario.id, parent, sub, timeframe, text);
        });
      });
    });
    
    scenario.insights.forEach(insight => {
      insightStmt.run(scenario.id, insight.type, insight.description, insight.significance, insight.timeframe || null);
    });
  });
  
  insert();
}

export function deleteScenario(scenarioId: string): void {
  const db = getDB();
  db.prepare('DELETE FROM scenarios WHERE id = ?').run(scenarioId);
}
