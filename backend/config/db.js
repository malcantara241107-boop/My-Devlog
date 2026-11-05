const mysql = require('mysql2/promise');

// Creamos un "pool" de conexiones para que sea eficiente
const pool = mysql.createPool({
    host: 'localhost',      // O tu host de AWS RDS más adelante
    user: 'root',           // Tu usuario de MySQL
    password: 'Root_MySQL_241107',           // Tu contraseña de MySQL
    database: 'devlog_db',  // El nombre de la base de datos que creamos
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = pool;