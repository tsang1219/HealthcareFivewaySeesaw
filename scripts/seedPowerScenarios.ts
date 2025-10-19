import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const db = new Database('healthcare_scenarios.db');

function seedPowerScenarios() {
  console.log('=== Seeding Power Scenarios ===\n');

  // Read the generated JSON files
  const seedDataPath = path.join(process.cwd(), 'seed-data');
  
  const powerScenariosPath = path.join(seedDataPath, 'powerScenarios.json');
  const completeScenariosPath = path.join(seedDataPath, 'completeScenarios.json');
  
  if (!fs.existsSync(powerScenariosPath)) {
    console.error(`ERROR: ${powerScenariosPath} not found`);
    console.log('Run: npm run generate:scenarios first');
    process.exit(1);
  }

  if (!fs.existsSync(completeScenariosPath)) {
    console.error(`ERROR: ${completeScenariosPath} not found`);
    console.log('Run: npm run generate:scenarios first');
    process.exit(1);
  }

  const powerScenarios = JSON.parse(fs.readFileSync(powerScenariosPath, 'utf-8'));
  const completeScenarios = JSON.parse(fs.readFileSync(completeScenariosPath, 'utf-8'));

  console.log(`Loaded ${powerScenarios.length} power scenarios`);
  console.log(`Loaded ${completeScenarios.length} complete scenarios\n`);

  // Start transaction
  const seed = db.transaction(() => {
    // 1. Delete existing user-generated scenarios (keep only pre-seeded ones for now during development)
    console.log('Clearing existing scenarios...');
    db.prepare('DELETE FROM scenarios').run();
    db.prepare('DELETE FROM power_scenarios').run();
    db.prepare('DELETE FROM power_relationships').run();
    console.log('✓ Cleared\n');

    // 2. Insert power scenarios
    console.log('Inserting power scenarios...');
    const insertPowerScenario = db.prepare(`
      INSERT INTO power_scenarios (id, name, description, insight, patients_power, providers_power, payers_power, government_power, suppliers_power)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const ps of powerScenarios) {
      insertPowerScenario.run(
        ps.id,
        ps.name,
        ps.description,
        ps.insight,
        ps.powerLevels.patients,
        ps.powerLevels.providers,
        ps.powerLevels.payers,
        ps.powerLevels.government,
        ps.powerLevels.suppliers
      );
    }
    console.log(`✓ Inserted ${powerScenarios.length} power scenarios\n`);

    // 3. Insert power relationships
    console.log('Inserting power relationships...');
    const insertRelationship = db.prepare(`
      INSERT INTO power_relationships (power_scenario_id, stakeholder_id, gains_from, loses_to, transfer_ratio)
      VALUES (?, ?, ?, ?, ?)
    `);

    for (const ps of powerScenarios) {
      const stakeholders = ['patients', 'providers', 'payers', 'government', 'suppliers'];
      for (const stakeholder of stakeholders) {
        const rel = ps.relationships[stakeholder];
        insertRelationship.run(
          ps.id,
          stakeholder,
          JSON.stringify(rel.gainsFrom),
          JSON.stringify(rel.losesTo),
          rel.transferRatio
        );
      }
    }
    console.log(`✓ Inserted ${powerScenarios.length * 5} power relationships\n`);

    // 4. Insert complete scenarios
    console.log('Inserting complete policy scenarios...');
    const insertScenario = db.prepare(`
      INSERT INTO scenarios (id, name, description, change_type, change_drivers, scope, confidence_level, confidence_reasoning, theoretical_impacts, default_power, power_scenario_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertMainImpact = db.prepare(`
      INSERT INTO main_impacts (scenario_id, stakeholder, timeframe, score, power)
      VALUES (?, ?, ?, ?, ?)
    `);

    const insertMainJustification = db.prepare(`
      INSERT INTO main_justifications (scenario_id, stakeholder, timeframe, justification)
      VALUES (?, ?, ?, ?)
    `);

    const insertSubImpact = db.prepare(`
      INSERT INTO sub_impacts (scenario_id, parent_stakeholder, sub_stakeholder, timeframe, score, power)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const insertSubJustification = db.prepare(`
      INSERT INTO sub_justifications (scenario_id, parent_stakeholder, sub_stakeholder, timeframe, justification)
      VALUES (?, ?, ?, ?, ?)
    `);

    const insertInsight = db.prepare(`
      INSERT INTO insights (scenario_id, insight_type, description, significance, timeframe)
      VALUES (?, ?, ?, ?, ?)
    `);

    for (const scenario of completeScenarios) {
      // Insert main scenario record
      insertScenario.run(
        scenario.id,
        scenario.name,
        scenario.description,
        scenario.changeType,
        scenario.changeDrivers.join(';'),
        scenario.scope,
        null, // confidence_level
        null, // confidence_reasoning
        null, // theoretical_impacts - not needed for pre-seeded
        JSON.stringify(powerScenarios.find((ps: any) => ps.id === scenario.powerScenarioId)?.powerLevels || {}),
        scenario.powerScenarioId
      );

      // Insert main impacts and justifications
      const timeframes = ['immediate', 'fiveYear', 'tenYear'];
      const stakeholders = ['patients', 'providers', 'payers', 'government', 'suppliers'];

      for (const timeframe of timeframes) {
        for (const stakeholder of stakeholders) {
          const impact = scenario.impacts[timeframe]?.[stakeholder];
          if (impact) {
            insertMainImpact.run(
              scenario.id,
              stakeholder,
              timeframe,
              impact.score,
              impact.power
            );
          }

          const justification = scenario.justifications[timeframe]?.[stakeholder];
          if (justification) {
            insertMainJustification.run(
              scenario.id,
              stakeholder,
              timeframe,
              justification
            );
          }
        }
      }

      // Insert sub-stakeholder data
      const parentStakeholders = ['patients', 'providers', 'payers', 'government', 'suppliers'];
      
      for (const parent of parentStakeholders) {
        const subData = scenario.subStakeholders?.[parent];
        if (!subData) continue;

        for (const timeframe of timeframes) {
          const subImpacts = subData.impacts?.[timeframe] || {};
          const subJusts = subData.justifications?.[timeframe] || {};

          for (const [subStakeholder, impactData] of Object.entries(subImpacts)) {
            const impact = impactData as any;
            insertSubImpact.run(
              scenario.id,
              parent,
              subStakeholder,
              timeframe,
              impact.score,
              impact.power
            );

            const justification = subJusts[subStakeholder];
            if (justification) {
              insertSubJustification.run(
                scenario.id,
                parent,
                subStakeholder,
                timeframe,
                justification as string
              );
            }
          }
        }
      }

      // Insert insights
      if (scenario.insights) {
        for (const insight of scenario.insights) {
          insertInsight.run(
            scenario.id,
            insight.type,
            insight.description,
            insight.significance,
            insight.timeframe || null
          );
        }
      }
    }

    console.log(`✓ Inserted ${completeScenarios.length} complete policy scenarios\n`);
  });

  seed();

  console.log('=== Seeding Complete ===');
  console.log(`Total power scenarios: ${powerScenarios.length}`);
  console.log(`Total policy scenarios: ${completeScenarios.length}`);
  console.log(`\nDatabase ready!`);
}

seedPowerScenarios();
