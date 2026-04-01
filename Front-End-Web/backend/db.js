const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",       // sesuaikan dengan user PostgreSQL kamu
  host: "localhost",
  database: "toko_online",// sesuaikan nama database
  password: "postgres",  // sesuaikan password
  port: 5432,
});

module.exports = pool;
