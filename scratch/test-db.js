const { Client } = require('pg');
const client = new Client({
  connectionString: "postgresql://neondb_owner:npg_cj83aRvPEoFk@ep-snowy-bar-apgalyus.c-7.us-east-1.aws.neon.tech/neondb?sslmode=require",
});

client.connect()
  .then(() => {
    console.log('Connected successfully');
    return client.query('SELECT NOW()');
  })
  .then(res => {
    console.log('Result:', res.rows[0]);
    return client.end();
  })
  .catch(err => {
    console.error('Connection error', err.stack);
    process.exit(1);
  });
