const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production'
    ? { rejectUnauthorized: false }
    : false,
  max: 10,              // max pool connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL client error:', err.message);
});

// Test connection on startup
pool.connect()
  .then(client => {
    console.log('✅ Connected to PostgreSQL database');
    client.release();
  })
  .catch(err => {
    console.warn('⚠️  PostgreSQL connection failed:', err.message);
    console.warn('   Running in demo mode (API returns static data)');
  });

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool
};
