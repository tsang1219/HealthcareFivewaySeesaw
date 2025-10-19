import Database from 'better-sqlite3';

const db = new Database('healthcare_scenarios.db');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS scenarios (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    change_type TEXT NOT NULL,
    change_drivers TEXT NOT NULL,
    scope TEXT NOT NULL,
    confidence_level TEXT,
    confidence_reasoning TEXT,
    theoretical_impacts TEXT,
    default_power TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
  
  CREATE TABLE IF NOT EXISTS main_impacts (
    scenario_id TEXT NOT NULL,
    stakeholder TEXT NOT NULL,
    timeframe TEXT NOT NULL,
    score INTEGER NOT NULL CHECK(score BETWEEN -10 AND 10),
    power INTEGER NOT NULL CHECK(power BETWEEN 1 AND 10),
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
    power INTEGER NOT NULL CHECK(power BETWEEN 1 AND 10),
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

// Migration: Add theoretical_impacts and default_power columns if they don't exist
try {
  db.prepare(`ALTER TABLE scenarios ADD COLUMN theoretical_impacts TEXT`).run();
} catch (e) {
  // Column already exists
}

try {
  db.prepare(`ALTER TABLE scenarios ADD COLUMN default_power TEXT`).run();
} catch (e) {
  // Column already exists
}

export interface IStorage {
  listScenarios(): any[];
  loadScenario(scenarioId: string): any;
  saveScenario(scenario: any): void;
  deleteScenario(scenarioId: string): void;
}

export class MemStorage implements IStorage {
  listScenarios() {
    return db.prepare('SELECT id, name, description FROM scenarios ORDER BY created_at DESC').all();
  }

  loadScenario(scenarioId: string) {
    const scenario = db.prepare('SELECT * FROM scenarios WHERE id = ?').get(scenarioId) as any;
    if (!scenario) throw new Error(`Scenario ${scenarioId} not found`);
    
    const mainImpacts = db.prepare(
      'SELECT stakeholder, timeframe, score, power FROM main_impacts WHERE scenario_id = ?'
    ).all(scenarioId) as any[];
    
    const mainJusts = db.prepare(
      'SELECT stakeholder, timeframe, justification FROM main_justifications WHERE scenario_id = ?'
    ).all(scenarioId) as any[];
    
    const subImpacts = db.prepare(
      'SELECT parent_stakeholder, sub_stakeholder, timeframe, score, power FROM sub_impacts WHERE scenario_id = ?'
    ).all(scenarioId) as any[];
    
    const subJusts = db.prepare(
      'SELECT parent_stakeholder, sub_stakeholder, timeframe, justification FROM sub_justifications WHERE scenario_id = ?'
    ).all(scenarioId) as any[];
    
    const insights = db.prepare(
      'SELECT insight_type, description, significance, timeframe FROM insights WHERE scenario_id = ?'
    ).all(scenarioId) as any[];
    
    const impacts: any = { immediate: {}, fiveYear: {}, tenYear: {} };
    const justifications: any = { immediate: {}, fiveYear: {}, tenYear: {} };
    
    mainImpacts.forEach(row => {
      impacts[row.timeframe][row.stakeholder] = { score: row.score, power: row.power };
    });
    
    mainJusts.forEach(row => {
      justifications[row.timeframe][row.stakeholder] = row.justification;
    });
    
    const subStakeholders: any = {
      patients: { impacts: { immediate: {}, fiveYear: {}, tenYear: {} }, justifications: { immediate: {}, fiveYear: {}, tenYear: {} } },
      providers: { impacts: { immediate: {}, fiveYear: {}, tenYear: {} }, justifications: { immediate: {}, fiveYear: {}, tenYear: {} } },
      payers: { impacts: { immediate: {}, fiveYear: {}, tenYear: {} }, justifications: { immediate: {}, fiveYear: {}, tenYear: {} } },
      government: { impacts: { immediate: {}, fiveYear: {}, tenYear: {} }, justifications: { immediate: {}, fiveYear: {}, tenYear: {} } },
      suppliers: { impacts: { immediate: {}, fiveYear: {}, tenYear: {} }, justifications: { immediate: {}, fiveYear: {}, tenYear: {} } }
    };
    
    subImpacts.forEach(row => {
      subStakeholders[row.parent_stakeholder].impacts[row.timeframe][row.sub_stakeholder] = { score: row.score, power: row.power };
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
      scope: scenario.scope,
      confidenceLevel: scenario.confidence_level,
      confidenceReasoning: scenario.confidence_reasoning,
      theoreticalImpacts: scenario.theoretical_impacts ? JSON.parse(scenario.theoretical_impacts) : null,
      defaultPower: scenario.default_power ? JSON.parse(scenario.default_power) : null,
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

  saveScenario(scenario: any) {
    const insert = db.transaction(() => {
      db.prepare(`
        INSERT OR REPLACE INTO scenarios (id, name, description, change_type, change_drivers, scope, confidence_level, confidence_reasoning, theoretical_impacts, default_power)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        scenario.id,
        scenario.name,
        scenario.description,
        scenario.changeType || 'policy', // Default to 'policy' if not provided
        scenario.changeDrivers.join(';'),
        scenario.scope,
        scenario.confidenceLevel || null,
        scenario.confidenceReasoning || null,
        scenario.theoreticalImpacts ? JSON.stringify(scenario.theoreticalImpacts) : null,
        scenario.defaultPower ? JSON.stringify(scenario.defaultPower) : null
      );
      
      db.prepare('DELETE FROM main_impacts WHERE scenario_id = ?').run(scenario.id);
      db.prepare('DELETE FROM main_justifications WHERE scenario_id = ?').run(scenario.id);
      db.prepare('DELETE FROM sub_impacts WHERE scenario_id = ?').run(scenario.id);
      db.prepare('DELETE FROM sub_justifications WHERE scenario_id = ?').run(scenario.id);
      db.prepare('DELETE FROM insights WHERE scenario_id = ?').run(scenario.id);
      
      const impactStmt = db.prepare('INSERT INTO main_impacts VALUES (?, ?, ?, ?, ?)');
      const justStmt = db.prepare('INSERT INTO main_justifications VALUES (?, ?, ?, ?)');
      const subImpactStmt = db.prepare('INSERT INTO sub_impacts VALUES (?, ?, ?, ?, ?, ?)');
      const subJustStmt = db.prepare('INSERT INTO sub_justifications VALUES (?, ?, ?, ?, ?)');
      const insightStmt = db.prepare('INSERT INTO insights (scenario_id, insight_type, description, significance, timeframe) VALUES (?, ?, ?, ?, ?)');
      
      ['immediate', 'fiveYear', 'tenYear'].forEach(timeframe => {
        Object.entries(scenario.impacts[timeframe]).forEach(([stakeholder, data]: [string, any]) => {
          const power = data.power || 5; // Default to medium power if missing
          impactStmt.run(scenario.id, stakeholder, timeframe, data.score, power);
        });
        Object.entries(scenario.justifications[timeframe]).forEach(([stakeholder, text]: [string, any]) => {
          justStmt.run(scenario.id, stakeholder, timeframe, text);
        });
      });
      
      Object.entries(scenario.subStakeholders).forEach(([parent, data]: [string, any]) => {
        ['immediate', 'fiveYear', 'tenYear'].forEach(timeframe => {
          Object.entries(data.impacts[timeframe]).forEach(([sub, subData]: [string, any]) => {
            const power = subData.power || 5; // Default to medium power if missing
            subImpactStmt.run(scenario.id, parent, sub, timeframe, subData.score, power);
          });
          Object.entries(data.justifications[timeframe]).forEach(([sub, text]: [string, any]) => {
            subJustStmt.run(scenario.id, parent, sub, timeframe, text);
          });
        });
      });
      
      scenario.insights.forEach((insight: any) => {
        insightStmt.run(scenario.id, insight.type, insight.description, insight.significance, insight.timeframe || null);
      });
    });
    
    insert();
  }

  deleteScenario(scenarioId: string) {
    db.prepare('DELETE FROM scenarios WHERE id = ?').run(scenarioId);
  }
}

export const storage = new MemStorage();
