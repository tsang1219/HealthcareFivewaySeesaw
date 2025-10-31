import Database from 'better-sqlite3';

const db = new Database('healthcare_scenarios.db');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS scenarios (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    scenario_type TEXT,
    change_type TEXT NOT NULL,
    change_drivers TEXT NOT NULL,
    scope TEXT NOT NULL,
    confidence_level TEXT,
    confidence_reasoning TEXT,
    theoretical_impacts TEXT,
    default_power TEXT,
    trade_off_matrix TEXT,
    power_scenario_id TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (power_scenario_id) REFERENCES power_scenarios(id)
  );

  CREATE TABLE IF NOT EXISTS main_impacts (
    scenario_id TEXT NOT NULL,
    stakeholder TEXT NOT NULL,
    timeframe TEXT NOT NULL,
    score INTEGER NOT NULL CHECK(score BETWEEN -10 AND 10),
    power INTEGER NOT NULL CHECK(power BETWEEN 1 AND 10),
    mechanism_label TEXT,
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
    mechanism_label TEXT,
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

  CREATE TABLE IF NOT EXISTS power_scenarios (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    insight TEXT,
    patients_power INTEGER NOT NULL CHECK(patients_power BETWEEN 1 AND 10),
    providers_power INTEGER NOT NULL CHECK(providers_power BETWEEN 1 AND 10),
    payers_power INTEGER NOT NULL CHECK(payers_power BETWEEN 1 AND 10),
    government_power INTEGER NOT NULL CHECK(government_power BETWEEN 1 AND 10),
    suppliers_power INTEGER NOT NULL CHECK(suppliers_power BETWEEN 1 AND 10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS power_relationships (
    power_scenario_id TEXT NOT NULL,
    stakeholder_id TEXT NOT NULL,
    gains_from TEXT NOT NULL,
    loses_to TEXT NOT NULL,
    transfer_ratio REAL NOT NULL CHECK(transfer_ratio BETWEEN 0 AND 1),
    PRIMARY KEY (power_scenario_id, stakeholder_id),
    FOREIGN KEY (power_scenario_id) REFERENCES power_scenarios(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS power_justifications (
    power_scenario_id TEXT NOT NULL,
    stakeholder_id TEXT NOT NULL,
    power_level INTEGER NOT NULL CHECK(power_level BETWEEN 1 AND 10),
    timeframe TEXT NOT NULL,
    justification TEXT NOT NULL,
    PRIMARY KEY (power_scenario_id, stakeholder_id, power_level, timeframe),
    FOREIGN KEY (power_scenario_id) REFERENCES power_scenarios(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_power_relationships_scenario ON power_relationships(power_scenario_id);
  CREATE INDEX IF NOT EXISTS idx_power_justifications_scenario ON power_justifications(power_scenario_id);
  CREATE INDEX IF NOT EXISTS idx_scenarios_power_scenario ON scenarios(power_scenario_id);
`);

// Migration: Add trade_off_matrix column if it doesn't exist (for existing databases)
try {
  db.exec(`ALTER TABLE scenarios ADD COLUMN trade_off_matrix TEXT;`);
  console.log('[Migration] Added trade_off_matrix column to scenarios table');
} catch (error: any) {
  if (!error.message.includes('duplicate column name')) {
    console.error('[Migration] Error adding trade_off_matrix column:', error);
  }
}

// Migration: Add theoretical_impacts, default_power, and trade_off_matrix columns if they don't exist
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

try {
  db.prepare(`ALTER TABLE scenarios ADD COLUMN trade_off_matrix TEXT`).run();
} catch (e) {
  // Column already exists
}

// Migration: Add category column if it doesn't exist
try {
  db.prepare(`ALTER TABLE scenarios ADD COLUMN category TEXT DEFAULT 'User-Generated'`).run();
  console.log('[Migration] Added category column to scenarios table');
} catch (e: any) {
  if (!e.message.includes('duplicate column')) {
    console.error('[Migration] Error adding category column:', e);
  }
}

try {
  db.prepare(`ALTER TABLE scenarios ADD COLUMN power_scenario_id TEXT REFERENCES power_scenarios(id)`).run();
} catch (e) {
  // Column already exists
}

// Migration: Add scenario_type column if it doesn't exist
try {
  db.prepare(`ALTER TABLE scenarios ADD COLUMN scenario_type TEXT`).run();
  console.log('[Migration] Added scenario_type column to scenarios table');
} catch (e: any) {
  if (!e.message.includes('duplicate column')) {
    console.error('[Migration] Error adding scenario_type column:', e);
  }
}

// Migration: Add mechanism_label column to main_impacts if it doesn't exist
try {
  db.prepare(`ALTER TABLE main_impacts ADD COLUMN mechanism_label TEXT`).run();
  console.log('[Migration] Added mechanism_label column to main_impacts table');
} catch (e: any) {
  if (!e.message.includes('duplicate column')) {
    console.error('[Migration] Error adding mechanism_label column to main_impacts:', e);
  }
}

// Migration: Add mechanism_label column to sub_impacts if it doesn't exist
try {
  db.prepare(`ALTER TABLE sub_impacts ADD COLUMN mechanism_label TEXT`).run();
  console.log('[Migration] Added mechanism_label column to sub_impacts table');
} catch (e: any) {
  if (!e.message.includes('duplicate column')) {
    console.error('[Migration] Error adding mechanism_label column to sub_impacts:', e);
  }
}

// Migration function: Reverse-engineer theoretical impacts for pre-seeded scenarios
function migrateTheoreticalImpacts() {
  const allScenarios = db.prepare('SELECT id, theoretical_impacts, default_power FROM scenarios').all() as any[];
  console.log(`[DEBUG] Total scenarios in DB: ${allScenarios.length}`);
  console.log(`[DEBUG] Sample scenario data:`, allScenarios[0]);

  const scenarios = db.prepare('SELECT id FROM scenarios WHERE theoretical_impacts IS NULL').all() as any[];
  console.log(`[DEBUG] Scenarios needing migration (theoretical_impacts IS NULL): ${scenarios.length}`);

  if (scenarios.length === 0) {
    console.log('[DEBUG] No scenarios to migrate - all have theoretical_impacts populated');
    return;
  }

  console.log(`Migrating ${scenarios.length} scenarios to add theoretical impacts...`);

  scenarios.forEach(({ id }) => {
    const mainImpacts = db.prepare(
      'SELECT stakeholder, timeframe, score, power FROM main_impacts WHERE scenario_id = ?'
    ).all(id) as any[];

    const subImpacts = db.prepare(
      'SELECT parent_stakeholder, sub_stakeholder, timeframe, score, power FROM sub_impacts WHERE scenario_id = ?'
    ).all(id) as any[];

    // Reverse-engineer theoretical impacts from stored scores and powers
    const theoreticalImpacts: any = { immediate: {}, fiveYear: {}, tenYear: {} };
    const defaultPower: any = {};

    mainImpacts.forEach(row => {
      const { stakeholder, timeframe, score, power } = row;

      // Reverse the power formula to get theoretical impact
      let theoretical: number;
      if (score > 0) {
        // Positive: actual = theoretical * (power / 10) → theoretical = actual / (power / 10)
        theoretical = Math.round(score / (power / 10));
      } else if (score < 0) {
        // Negative: actual = theoretical * (1 - power / 10) → theoretical = actual / (1 - power / 10)
        const denominator = 1 - (power / 10);
        theoretical = denominator > 0 ? Math.round(score / denominator) : score;
      } else {
        theoretical = 0;
      }

      theoreticalImpacts[timeframe][stakeholder] = theoretical;

      // Store default power (use first timeframe encountered)
      if (!defaultPower[stakeholder]) {
        defaultPower[stakeholder] = power;
      }
    });

    // For sub-stakeholders, we'll just use the stored scores as theoretical (simpler approach)
    // since the primary use case is adjusting main stakeholder power

    // Update the scenario with theoretical impacts and default power
    db.prepare(
      'UPDATE scenarios SET theoretical_impacts = ?, default_power = ? WHERE id = ?'
    ).run(JSON.stringify(theoreticalImpacts), JSON.stringify(defaultPower), id);
  });

  console.log('Migration complete!');
}

// Export migration function so it can be called after seeding
export { migrateTheoreticalImpacts };

export interface IStorage {
  listScenarios(): any[];
  loadScenario(scenarioId: string): any;
  saveScenario(scenario: any): void;
  deleteScenario(scenarioId: string): void;
  loadPowerRelationships(powerScenarioId: string): any;
}

export class MemStorage implements IStorage {
  listScenarios() {
    return db.prepare('SELECT id, name, description, category FROM scenarios ORDER BY created_at DESC').all();
  }

  loadScenario(scenarioId: string) {
    const scenario = db.prepare('SELECT * FROM scenarios WHERE id = ?').get(scenarioId) as any;
    if (!scenario) throw new Error(`Scenario ${scenarioId} not found`);

    const mainImpacts = db.prepare(
      'SELECT stakeholder, timeframe, score, power, mechanism_label FROM main_impacts WHERE scenario_id = ?'
    ).all(scenarioId) as any[];

    const mainJusts = db.prepare(
      'SELECT stakeholder, timeframe, justification FROM main_justifications WHERE scenario_id = ?'
    ).all(scenarioId) as any[];

    const subImpacts = db.prepare(
      'SELECT parent_stakeholder, sub_stakeholder, timeframe, score, power, mechanism_label FROM sub_impacts WHERE scenario_id = ?'
    ).all(scenarioId) as any[];

    const subJusts = db.prepare(
      'SELECT parent_stakeholder, sub_stakeholder, timeframe, justification FROM sub_justifications WHERE scenario_id = ?'
    ).all(scenarioId) as any[];

    const insights = db.prepare(
      'SELECT insight_type, description, significance, timeframe FROM insights WHERE scenario_id = ?'
    ).all(scenarioId) as any[];

    const impacts: any = { immediate: {}, fiveYear: {}, tenYear: {} };
    const justifications: any = { immediate: {}, fiveYear: {}, tenYear: {} };

    const theoreticalImpactsData = scenario.theoretical_impacts ? JSON.parse(scenario.theoretical_impacts) : null;
    const scenarioType = scenario.scenario_type;

    // Power adjustment function
    const calculateActualImpact = (theoreticalImpact: number, powerLevel: number): number => {
      if (theoreticalImpact > 0) {
        return theoreticalImpact * (powerLevel / 10);
      } else if (theoreticalImpact < 0) {
        return theoreticalImpact * (1 - powerLevel / 10);
      }
      return 0;
    };

    // Map scenario types to power levels
    const scenarioPowerMap: { [key: string]: number } = {
      policy: 10, // Example: policy has high power
      market: 8,  // Example: market has significant power
      technology: 6, // Example: technology has moderate power
      crisis: 4,   // Example: crisis has lower power
      default: 5 // Default power level
    };

    const getPowerLevel = (type: string | undefined): number => {
      return type ? (scenarioPowerMap[type] || scenarioPowerMap.default) : scenarioPowerMap.default;
    };
    
    const currentPowerLevel = getPowerLevel(scenarioType);

    // If there are main impacts in the database, use those
    if (mainImpacts.length > 0) {
      mainImpacts.forEach((row) => {
        let theoreticalValue = theoreticalImpactsData?.[row.timeframe]?.[row.stakeholder] ?? row.score;
        
        // Handle both formats: theoretical_impacts can be a number OR an object with {score, power}
        const theoretical = typeof theoreticalValue === 'object' && theoreticalValue !== null 
          ? (theoreticalValue.score ?? row.score)
          : theoreticalValue;
          
        const actualImpact = calculateActualImpact(theoretical, currentPowerLevel);

        impacts[row.timeframe][row.stakeholder] = {
          score: Math.round(actualImpact), // Ensure integer
          power: row.power,
          theoretical: theoretical, // Store theoretical impact as number
          mechanismLabel: row.mechanism_label || null,
        };
      });
    } else if (theoreticalImpactsData) {
      // If no main_impacts rows but we have theoretical_impacts JSON, populate from that
      const defaultPower = scenario.default_power ? JSON.parse(scenario.default_power) : {};
      const stakeholders = ['patients', 'providers', 'payers', 'government', 'suppliers'];
      const timeframes = ['immediate', 'fiveYear', 'tenYear'];
      
      timeframes.forEach(timeframe => {
        stakeholders.forEach(stakeholder => {
          let theoreticalValue = theoreticalImpactsData[timeframe]?.[stakeholder] ?? 0;
          
          // Handle both formats: theoretical_impacts can be a number OR an object with {score, power}
          const theoretical = typeof theoreticalValue === 'object' && theoreticalValue !== null
            ? (theoreticalValue.score ?? 0)
            : theoreticalValue;
          
          const power = defaultPower[stakeholder] ?? 5;
          
          // Apply power adjustment to theoretical impact
          const actualScore = calculateActualImpact(theoretical, power);
          
          impacts[timeframe][stakeholder] = {
            score: Math.max(-10, Math.min(10, Math.round(actualScore))), // Clamp to -10..10 and ensure integer
            power: power,
            theoretical: theoretical, // Store as number
            mechanismLabel: null,
          };
        });
      });
    }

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
      subStakeholders[row.parent_stakeholder].impacts[row.timeframe][row.sub_stakeholder] = { 
        score: row.score, 
        power: row.power,
        mechanismLabel: row.mechanism_label || null
      };
    });

    subJusts.forEach(row => {
      subStakeholders[row.parent_stakeholder].justifications[row.timeframe][row.sub_stakeholder] = row.justification;
    });

    return {
      id: scenario.id,
      name: scenario.name,
      description: scenario.description,
      scenarioType: scenario.scenario_type,
      changeType: scenario.change_type,
      changeDrivers: scenario.change_drivers.split(';'),
      scope: scenario.scope,
      confidenceLevel: scenario.confidence_level,
      confidenceReasoning: scenario.confidence_reasoning,
      theoreticalImpacts: theoreticalImpactsData,
      defaultPower: scenario.default_power ? JSON.parse(scenario.default_power) : null,
      tradeOffMatrix: scenario.trade_off_matrix ? JSON.parse(scenario.trade_off_matrix) : null,
      powerScenarioId: scenario.power_scenario_id,
      category: scenario.category || 'User-Generated',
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
        INSERT OR REPLACE INTO scenarios (id, name, description, scenario_type, change_type, change_drivers, scope, confidence_level, confidence_reasoning, theoretical_impacts, default_power, trade_off_matrix, power_scenario_id, category)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        scenario.id,
        scenario.name,
        scenario.description,
        scenario.scenarioType || null,
        scenario.changeType,
        scenario.changeDrivers.join(';'),
        scenario.scope || 'National',
        scenario.confidenceLevel || null,
        scenario.confidenceReasoning || null,
        scenario.theoreticalImpacts ? JSON.stringify(scenario.theoreticalImpacts) : null,
        scenario.defaultPower ? JSON.stringify(scenario.defaultPower) : null,
        scenario.tradeOffMatrix ? JSON.stringify(scenario.tradeOffMatrix) : null,
        scenario.powerScenarioId || null,
        scenario.category || 'User-Generated'
      );

      db.prepare('DELETE FROM main_impacts WHERE scenario_id = ?').run(scenario.id);
      db.prepare('DELETE FROM main_justifications WHERE scenario_id = ?').run(scenario.id);
      db.prepare('DELETE FROM sub_impacts WHERE scenario_id = ?').run(scenario.id);
      db.prepare('DELETE FROM sub_justifications WHERE scenario_id = ?').run(scenario.id);
      db.prepare('DELETE FROM insights WHERE scenario_id = ?').run(scenario.id);

      const impactStmt = db.prepare('INSERT INTO main_impacts VALUES (?, ?, ?, ?, ?, ?)');
      const justStmt = db.prepare('INSERT INTO main_justifications VALUES (?, ?, ?, ?)');
      const subImpactStmt = db.prepare('INSERT INTO sub_impacts VALUES (?, ?, ?, ?, ?, ?, ?)');
      const subJustStmt = db.prepare('INSERT INTO sub_justifications VALUES (?, ?, ?, ?, ?)');
      const insightStmt = db.prepare('INSERT INTO insights (scenario_id, insight_type, description, significance, timeframe) VALUES (?, ?, ?, ?, ?)');

      ['immediate', 'fiveYear', 'tenYear'].forEach(timeframe => {
        // Skip timeframes that don't exist (for on-demand loading)
        if (!scenario.impacts[timeframe]) return;
        
        // Store theoretical impacts, and actual impacts based on default power
        Object.entries(scenario.impacts[timeframe]).forEach(([stakeholder, data]: [string, any]) => {
          const power = data.power || 5; // Default to medium power if missing
          const mechanismLabel = data.mechanismLabel || null;
          impactStmt.run(scenario.id, stakeholder, timeframe, data.score, power, mechanismLabel); // data.score is the actual impact
        });
        
        if (!scenario.justifications[timeframe]) return;
        Object.entries(scenario.justifications[timeframe]).forEach(([stakeholder, text]: [string, any]) => {
          justStmt.run(scenario.id, stakeholder, timeframe, text);
        });
      });

      Object.entries(scenario.subStakeholders).forEach(([parent, data]: [string, any]) => {
        ['immediate', 'fiveYear', 'tenYear'].forEach(timeframe => {
          // Skip timeframes that don't exist for this sub-stakeholder
          if (!data.impacts[timeframe]) return;
          
          Object.entries(data.impacts[timeframe]).forEach(([sub, subData]: [string, any]) => {
            const power = subData.power || 5; // Default to medium power if missing
            const mechanismLabel = subData.mechanismLabel || null;
            subImpactStmt.run(scenario.id, parent, sub, timeframe, subData.score, power, mechanismLabel);
          });
          
          if (!data.justifications[timeframe]) return;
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

  addScenarioTimeframe(scenarioId: string, timeframe: 'immediate' | 'fiveYear' | 'tenYear', timeframeData: any) {
    const insert = db.transaction(() => {
      // Delete existing data for this timeframe
      db.prepare('DELETE FROM main_impacts WHERE scenario_id = ? AND timeframe = ?').run(scenarioId, timeframe);
      db.prepare('DELETE FROM main_justifications WHERE scenario_id = ? AND timeframe = ?').run(scenarioId, timeframe);
      db.prepare('DELETE FROM sub_impacts WHERE scenario_id = ? AND timeframe = ?').run(scenarioId, timeframe);
      db.prepare('DELETE FROM sub_justifications WHERE scenario_id = ? AND timeframe = ?').run(scenarioId, timeframe);

      const impactStmt = db.prepare('INSERT INTO main_impacts VALUES (?, ?, ?, ?, ?, ?)');
      const justStmt = db.prepare('INSERT INTO main_justifications VALUES (?, ?, ?, ?)');
      const subImpactStmt = db.prepare('INSERT INTO sub_impacts VALUES (?, ?, ?, ?, ?, ?, ?)');
      const subJustStmt = db.prepare('INSERT INTO sub_justifications VALUES (?, ?, ?, ?, ?)');

      // Insert main stakeholder impacts and justifications
      Object.entries(timeframeData.impacts).forEach(([stakeholder, data]: [string, any]) => {
        const power = data.power || 5;
        const mechanismLabel = data.mechanismLabel || null;
        impactStmt.run(scenarioId, stakeholder, timeframe, data.score, power, mechanismLabel);
      });

      Object.entries(timeframeData.justifications).forEach(([stakeholder, text]: [string, any]) => {
        justStmt.run(scenarioId, stakeholder, timeframe, text);
      });

      // Insert sub-stakeholder impacts and justifications
      Object.entries(timeframeData.subStakeholders).forEach(([parent, data]: [string, any]) => {
        Object.entries(data.impacts).forEach(([sub, subData]: [string, any]) => {
          const power = subData.power || 5;
          const mechanismLabel = subData.mechanismLabel || null;
          subImpactStmt.run(scenarioId, parent, sub, timeframe, subData.score, power, mechanismLabel);
        });

        Object.entries(data.justifications).forEach(([sub, text]: [string, any]) => {
          subJustStmt.run(scenarioId, parent, sub, timeframe, text);
        });
      });
    });

    insert();
  }

  deleteScenario(scenarioId: string) {
    db.prepare('DELETE FROM scenarios WHERE id = ?').run(scenarioId);
  }

  loadPowerRelationships(powerScenarioId: string) {
    const relationships = db.prepare(
      'SELECT stakeholder_id, gains_from, loses_to, transfer_ratio FROM power_relationships WHERE power_scenario_id = ?'
    ).all(powerScenarioId) as any[];

    if (relationships.length === 0) {
      throw new Error(`No power relationships found for power scenario ${powerScenarioId}`);
    }

    // Convert to object format expected by frontend
    const result: any = {};
    relationships.forEach(row => {
      result[row.stakeholder_id] = {
        gainsFrom: JSON.parse(row.gains_from),
        losesTo: JSON.parse(row.loses_to),
        transferRatio: row.transfer_ratio,
      };
    });

    return result;
  }

  savePowerScenario(powerScenario: any) {
    const insert = db.transaction(() => {
      // Insert or replace power scenario
      db.prepare(`
        INSERT OR REPLACE INTO power_scenarios (id, name, description, insight, patients_power, providers_power, payers_power, government_power, suppliers_power)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        powerScenario.id,
        powerScenario.name,
        powerScenario.description,
        powerScenario.insight || '',
        powerScenario.powerLevels.patients,
        powerScenario.powerLevels.providers,
        powerScenario.powerLevels.payers,
        powerScenario.powerLevels.government,
        powerScenario.powerLevels.suppliers
      );

      // Delete existing relationships for this power scenario
      db.prepare('DELETE FROM power_relationships WHERE power_scenario_id = ?').run(powerScenario.id);

      // Insert power relationships
      const relationshipStmt = db.prepare(`
        INSERT INTO power_relationships (power_scenario_id, stakeholder_id, gains_from, loses_to, transfer_ratio)
        VALUES (?, ?, ?, ?, ?)
      `);

      const stakeholders = ['patients', 'providers', 'payers', 'government', 'suppliers'];
      stakeholders.forEach(stakeholder => {
        const rel = powerScenario.relationships[stakeholder];
        if (rel) {
          relationshipStmt.run(
            powerScenario.id,
            stakeholder,
            JSON.stringify(rel.gainsFrom || []),
            JSON.stringify(rel.losesTo || []),
            rel.transferRatio || 0.8
          );
        }
      });
    });

    insert();
  }
}

export const storage = new MemStorage();