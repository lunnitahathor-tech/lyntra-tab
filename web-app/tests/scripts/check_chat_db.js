const { Client } = require('pg');
require('dotenv').config();

async function checkTables() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    await client.connect();
    console.log('Connected to DB...');
    
    const tablesToCheck = [
      'eth_conversations',
      'eth_messages',
      'eth_conversation_participants',
      'eth_read_states',
      'eth_message_mentions'
    ];

    const res = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = ANY($1)
    `, [tablesToCheck]);

    console.log('--- FOUND TABLES ---');
    if (res.rows.length === 0) {
      console.log('No chat tables found in the database.');
    } else {
      res.rows.forEach(row => console.log(`Table: ${row.table_name}`));
    }
    
    const rlsRes = await client.query(`
      SELECT tablename, policyname 
      FROM pg_policies 
      WHERE tablename IN ('eth_conversations', 'eth_messages', 'eth_read_states', 'eth_conversation_participants')
    `);
    
    console.log('\n--- RLS POLICIES ---');
    if (rlsRes.rows.length === 0) {
      console.log('No chat RLS policies found.');
    } else {
      rlsRes.rows.forEach(row => console.log(`${row.tablename}: ${row.policyname}`));
    }

  } catch (err) {
    console.error('Error connecting or querying database:', err);
  } finally {
    await client.end();
  }
}

checkTables();
