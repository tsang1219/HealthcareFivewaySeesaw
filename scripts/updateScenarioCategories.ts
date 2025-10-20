import Database from 'better-sqlite3';

const db = new Database('healthcare_scenarios.db');

// Map of scenario IDs to new realistic names and categories
const scenarioUpdates = [
  // Regulatory-Driven scenarios
  { id: 'ps_001', name: 'Current Healthcare Landscape (2025 Baseline)', category: 'Regulatory-Driven' },
  { id: 'ps_003', name: 'Medicare Drug Price Negotiation Expansion', category: 'Regulatory-Driven' },
  { id: 'ps_005', name: 'State-Federal Public Option Partnership', category: 'Regulatory-Driven' },
  { id: 'ps_007', name: 'Site-Neutral Medicare Payment Reform', category: 'Regulatory-Driven' },
  { id: 'ps_009', name: 'Medicare Advantage Market Dominance', category: 'Regulatory-Driven' },
  { id: 'ps_010', name: 'Advanced Practice Provider Scope Expansion', category: 'Regulatory-Driven' },
  { id: 'ex_001', name: 'Hospital Price Transparency Enforcement', category: 'Regulatory-Driven' },
  
  // Market-Driven scenarios
  { id: 'ps_002', name: 'Regional Hospital System Consolidation', category: 'Market-Driven' },
  { id: 'ps_004', name: 'PBM-Insurer Vertical Integration Wave', category: 'Market-Driven' },
  { id: 'ps_006', name: 'Direct Employer-Provider Contracting Growth', category: 'Market-Driven' },
  
  // Technology Disruption scenarios
  { id: 'ps_008', name: 'Big Tech Healthcare Platform Entry', category: 'Technology Disruption' },
  { id: 'ex_002', name: 'AI-Powered Prior Authorization Deployment', category: 'Technology Disruption' },
];

function updateScenarios() {
  console.log('=== Updating Scenario Names and Categories ===\n');

  const updateStmt = db.prepare(`
    UPDATE scenarios 
    SET name = ?, category = ? 
    WHERE id = ?
  `);

  let updatedCount = 0;
  const transaction = db.transaction(() => {
    for (const update of scenarioUpdates) {
      const result = updateStmt.run(update.name, update.category, update.id);
      if (result.changes > 0) {
        console.log(`✓ Updated ${update.id}: ${update.name} [${update.category}]`);
        updatedCount++;
      } else {
        console.log(`⚠ Scenario ${update.id} not found in database`);
      }
    }
  });

  transaction();

  console.log(`\n✓ Successfully updated ${updatedCount} scenarios`);

  // Display current scenarios grouped by category
  console.log('\n=== Current Scenarios by Category ===\n');
  const scenarios = db.prepare(`
    SELECT id, name, category 
    FROM scenarios 
    ORDER BY category, name
  `).all() as any[];

  let currentCategory = '';
  scenarios.forEach(s => {
    if (s.category !== currentCategory) {
      currentCategory = s.category;
      console.log(`\n${currentCategory}:`);
    }
    console.log(`  - ${s.name} (${s.id})`);
  });
}

updateScenarios();
db.close();
