import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const db = new Database('healthcare_scenarios.db');

interface PowerRelationshipData {
  scenarioId: string;
  scenarioName: string;
  powerScenarioId: string;
  powerJustifications: {
    patients: string;
    providers: string;
    payers: string;
    government: string;
    suppliers: string;
  };
  relationships: {
    [stakeholder: string]: {
      gainsFrom: string[];
      losesTo: string[];
      transferRatio: number;
    };
  };
}

function seedPowerScenarios(powerData: PowerRelationshipData[], phase1Data: any[]) {
  console.log('\n=== Seeding Power Scenarios ===');
  
  const insertPowerScenario = db.prepare(`
    INSERT OR REPLACE INTO power_scenarios (
      id, name, description, insight,
      patients_power, providers_power, payers_power, government_power, suppliers_power
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertRelationship = db.prepare(`
    INSERT OR REPLACE INTO power_relationships (
      power_scenario_id, stakeholder_id, gains_from, loses_to, transfer_ratio
    ) VALUES (?, ?, ?, ?, ?)
  `);

  const insertJustification = db.prepare(`
    INSERT OR REPLACE INTO power_justifications (
      power_scenario_id, stakeholder_id, power_level, timeframe, justification
    ) VALUES (?, ?, ?, ?, ?)
  `);

  powerData.forEach((power, index) => {
    const scenario = phase1Data[index];
    const defaultPower = scenario.defaultPower;

    // Insert power scenario
    insertPowerScenario.run(
      power.powerScenarioId,
      power.scenarioName,
      scenario.description,
      `Power distribution: Patients=${defaultPower.patients}, Providers=${defaultPower.providers}, Payers=${defaultPower.payers}, Government=${defaultPower.government}, Suppliers=${defaultPower.suppliers}`,
      defaultPower.patients,
      defaultPower.providers,
      defaultPower.payers,
      defaultPower.government,
      defaultPower.suppliers
    );

    // Insert relationships for each stakeholder
    Object.entries(power.relationships).forEach(([stakeholder, rel]) => {
      insertRelationship.run(
        power.powerScenarioId,
        stakeholder,
        JSON.stringify(rel.gainsFrom),
        JSON.stringify(rel.losesTo),
        rel.transferRatio
      );
    });

    // Insert power justifications (using 'static' timeframe since power levels don't change with time)
    Object.entries(power.powerJustifications).forEach(([stakeholder, justification]) => {
      insertJustification.run(
        power.powerScenarioId,
        stakeholder,
        (defaultPower as any)[stakeholder],
        'static',
        justification
      );
    });

    console.log(`  ✓ ${power.scenarioName}`);
  });

  console.log(`\n✓ Seeded ${powerData.length} power scenarios with relationships`);
}

function seedScenarios(phase1Data: any[], powerData: PowerRelationshipData[]) {
  console.log('\n=== Seeding Scenarios ===');
  
  const insertScenario = db.prepare(`
    INSERT OR REPLACE INTO scenarios (
      id, name, description, change_type, change_drivers, scope,
      confidence_level, confidence_reasoning,
      theoretical_impacts, default_power, power_scenario_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertImpact = db.prepare(`
    INSERT OR REPLACE INTO main_impacts (
      scenario_id, stakeholder, timeframe, score, power
    ) VALUES (?, ?, ?, ?, ?)
  `);

  const insertJustification = db.prepare(`
    INSERT OR REPLACE INTO main_justifications (
      scenario_id, stakeholder, timeframe, justification
    ) VALUES (?, ?, ?, ?)
  `);

  const insertInsight = db.prepare(`
    INSERT INTO insights (
      scenario_id, insight_type, description, significance, timeframe
    ) VALUES (?, ?, ?, ?, ?)
  `);

  phase1Data.forEach((scenario, index) => {
    const power = powerData[index];
    
    // Insert scenario
    insertScenario.run(
      scenario.id,
      scenario.name,
      scenario.description,
      scenario.changeType,
      JSON.stringify(scenario.changeDrivers),
      'national',
      scenario.confidenceLevel,
      scenario.confidenceReasoning,
      JSON.stringify(scenario.theoreticalImpacts),
      JSON.stringify(scenario.defaultPower),
      power.powerScenarioId
    );

    // Insert impacts for each timeframe
    ['immediate', 'fiveYear', 'tenYear'].forEach(timeframe => {
      const impacts = scenario.impacts[timeframe];
      Object.entries(impacts).forEach(([stakeholder, data]: [string, any]) => {
        insertImpact.run(
          scenario.id,
          stakeholder,
          timeframe,
          data.score,
          data.power
        );
      });
    });

    // Insert justifications for each timeframe
    ['immediate', 'fiveYear', 'tenYear'].forEach(timeframe => {
      const justifications = scenario.justifications[timeframe];
      Object.entries(justifications).forEach(([stakeholder, justification]) => {
        insertJustification.run(
          scenario.id,
          stakeholder,
          timeframe,
          justification
        );
      });
    });

    // Clear existing insights for this scenario
    db.prepare('DELETE FROM insights WHERE scenario_id = ?').run(scenario.id);

    // Insert insights
    if (scenario.insights && Array.isArray(scenario.insights)) {
      scenario.insights.forEach((insight: any) => {
        insertInsight.run(
          scenario.id,
          insight.type,
          insight.description,
          insight.significance,
          insight.timeframe || null
        );
      });
    }

    console.log(`  ✓ ${scenario.name}`);
  });

  console.log(`\n✓ Seeded ${phase1Data.length} scenarios with impacts and justifications`);
}

async function main() {
  console.log('=== Phase 1 & 2 Database Seeding ===\n');

  // Load Phase 1 data
  const phase1Path = path.join(process.cwd(), 'seed-data', 'phase1-core-impacts.json');
  if (!fs.existsSync(phase1Path)) {
    console.error('ERROR: Phase 1 data not found');
    process.exit(1);
  }
  const phase1Data = JSON.parse(fs.readFileSync(phase1Path, 'utf-8'));
  console.log(`Loaded ${phase1Data.length} scenarios from Phase 1`);

  // Load Phase 2 data
  const phase2Path = path.join(process.cwd(), 'seed-data', 'phase2-power-relationships.json');
  if (!fs.existsSync(phase2Path)) {
    console.error('ERROR: Phase 2 data not found');
    process.exit(1);
  }
  const powerData = JSON.parse(fs.readFileSync(phase2Path, 'utf-8'));
  console.log(`Loaded ${powerData.length} power relationship sets from Phase 2`);

  if (phase1Data.length !== powerData.length) {
    console.error('ERROR: Phase 1 and Phase 2 data counts do not match');
    process.exit(1);
  }

  try {
    // Run in transaction for atomicity
    db.exec('BEGIN TRANSACTION');

    // Seed power scenarios first (referenced by scenarios table)
    seedPowerScenarios(powerData, phase1Data);

    // Seed scenarios and related data
    seedScenarios(phase1Data, powerData);

    db.exec('COMMIT');

    console.log('\n=== Seeding Complete ===');
    console.log('✓ All 10 scenarios loaded into database');
    console.log('✓ Power relationships configured for zero-sum rebalancing');
    console.log('\nNext: Test the application to verify zero-sum power rebalancing works');
  } catch (error) {
    db.exec('ROLLBACK');
    console.error('ERROR during seeding:', error);
    throw error;
  } finally {
    db.close();
  }
}

main().catch(console.error);
