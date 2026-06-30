const mysql = require('mysql2/promise')
require('dotenv').config()

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'root',
  database: 'dolibarr',
  waitForConnections: true
})

module.exports = pool