process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
require('dotenv').config();
const { Client } = require('pg');

const c = new Client(process.env.DIRECT_URL || process.env.DATABASE_URL);

c.connect().then(() => {
  return c.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'");
}).then((res) => {
  console.log(res.rows.map(r => r.table_name).join(', '));
  c.end();
}).catch(console.error);
