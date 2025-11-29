/**
 * Script to initialize payees in the database
 * Run with: node scripts/init-payees.js
 */

const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'prisma', 'dev.db');
const db = new Database(dbPath);

// Payment split configuration
const payees = [
  {
    id: 'payee_30_percent',
    name: 'Beneficiário 1 (30%)',
    email: 'beneficiario1@example.com',
    percentage: 30.0,
    pixKey: null,
    bankDetails: null,
    stripeAccountId: null,
    isActive: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'payee_70_percent',
    name: 'Beneficiário 2 (70%)',
    email: 'beneficiario2@example.com',
    percentage: 70.0,
    pixKey: null,
    bankDetails: null,
    stripeAccountId: null,
    isActive: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

try {
  console.log('Initializing payees...\n');

  const insertStmt = db.prepare(`
    INSERT OR REPLACE INTO Payee (id, name, email, percentage, pixKey, bankDetails, stripeAccountId, isActive, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const payee of payees) {
    insertStmt.run(
      payee.id,
      payee.name,
      payee.email,
      payee.percentage,
      payee.pixKey,
      payee.bankDetails,
      payee.stripeAccountId,
      payee.isActive,
      payee.createdAt,
      payee.updatedAt
    );
    console.log(`✓ Created/Updated payee: ${payee.name} (${payee.percentage}%)`);
  }

  console.log('\n✓ Payees initialized successfully!');
  console.log('\nPayees configured:');

  const payeesInDb = db.prepare('SELECT * FROM Payee WHERE isActive = 1').all();
  payeesInDb.forEach(payee => {
    console.log(`  - ${payee.name}: ${payee.percentage}% (${payee.email})`);
  });

  const totalPercentage = payeesInDb.reduce((sum, p) => sum + p.percentage, 0);
  console.log(`\nTotal percentage: ${totalPercentage}%`);

  if (Math.abs(totalPercentage - 100) < 0.01) {
    console.log('✓ Payment splits are correctly configured!\n');
  } else {
    console.warn('⚠ WARNING: Payment splits do not sum to 100%!\n');
  }

} catch (error) {
  console.error('Error initializing payees:', error);
  process.exit(1);
} finally {
  db.close();
}
