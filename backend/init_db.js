const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const { Client } = require('pg');
require('dotenv').config();

const createDatabaseAndSeed = async () => {
  // Parse the DATABASE_URL to connect to the default 'postgres' database first
  const dbUrl = process.env.DATABASE_URL;
  // Fallback if not defined
  const connectionString = dbUrl || 'postgres://postgres:omkar123@localhost:5432/store_rating';

  // Extract base connection string (replacing '/store_rating' with '/postgres')
  let baseConnectionString = connectionString;
  let targetDbName = 'store_rating';

  try {
    const urlObj = new URL(connectionString);
    targetDbName = urlObj.pathname.substring(1) || 'store_rating';
    urlObj.pathname = '/postgres';
    baseConnectionString = urlObj.toString();
  } catch (urlErr) {
    // Basic regex fallback if URL parsing fails
    const lastSlash = connectionString.lastIndexOf('/');
    if (lastSlash !== -1) {
      baseConnectionString = connectionString.substring(0, lastSlash) + '/postgres';
    }
  }

  console.log(`Connecting to default 'postgres' DB to check if '${targetDbName}' exists...`);
  const client = new Client({ connectionString: baseConnectionString });

  try {
    await client.connect();

    // Check if database exists
    const checkDbQuery = `SELECT 1 FROM pg_database WHERE datname = $1`;
    const res = await client.query(checkDbQuery, [targetDbName]);

    if (res.rows.length === 0) {
      console.log(`Database '${targetDbName}' does not exist. Creating it...`);
      // CREATE DATABASE cannot be run inside a transaction block or with parameterized parameters
      await client.query(`CREATE DATABASE ${targetDbName}`);
      console.log(`Database '${targetDbName}' created successfully.`);
    } else {
      console.log(`Database '${targetDbName}' already exists.`);
    }
  } catch (err) {
    console.error('Error checking/creating database:', err.message);
    console.log('Continuing, assuming database may already exist or will be handled by pool.');
  } finally {
    await client.end();
  }

  // Now connect to the target database and execute the schema
  console.log(`Connecting to '${targetDbName}' to execute schema and seed default admin...`);
  const targetClient = new Client({ connectionString });

  try {
    await targetClient.connect();

    console.log('Reading schema.sql...');
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');

    console.log('Executing schema.sql...');
    await targetClient.query(schemaSql);
    console.log('Tables created successfully.');

    // Seed default admin user
    const adminName = 'System Administrator User'; // 27 chars (min 20, max 60)
    const adminEmail = 'admin@platform.com';
    const adminPassword = 'Admin@123'; // 15 chars (8-16 chars, uppercase A, special !)
    const adminAddress = '123 Admin Headquarter St, City';
    const adminRole = 'system_admin';

    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    console.log('Checking if default admin user exists...');
    const adminCheck = await targetClient.query('SELECT id FROM users WHERE email = $1', [adminEmail]);

    if (adminCheck.rows.length === 0) {
      console.log('Seeding default system_admin...');
      const insertQuery = `
        INSERT INTO users (name, email, password, address, role)
        VALUES ($1, $2, $3, $4, $5)
      `;
      await targetClient.query(insertQuery, [
        adminName,
        adminEmail,
        hashedPassword,
        adminAddress,
        adminRole,
      ]);
      console.log('----------------------------------------------------');
      console.log('Default Admin Account Created:');
      console.log(`Email: ${adminEmail}`);
      console.log(`Password: ${adminPassword}`);
      console.log('----------------------------------------------------');
    } else {
      console.log('Default admin already exists.');
    }

    process.exit(0);
  } catch (err) {
    console.error('Error running setup and seeding:', err);
    process.exit(1);
  }
};

createDatabaseAndSeed();
