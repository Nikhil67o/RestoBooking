const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));

const dbConfig = {
    host: process.env.DB_HOST || 'db',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'vroom_restaurant'
};

let db;

function handleDisconnect() {
    console.log('🔄 Connecting to Database...');
    db = mysql.createConnection(dbConfig);

    db.connect((err) => {
        if (err) {
            console.error('❌ Connection Failed! MySQL abhi ready nahi hai. 5 seconds mein fir koshish karenge...');
            setTimeout(handleDisconnect, 5000); // Yahan 'throw' nahi karna hai
        } else {
            console.log('✅ Connected to MySQL Database!');
            setupTables(); 
        }
    });

    db.on('error', (err) => {
        if (err.code === 'PROTOCOL_CONNECTION_LOST') {
            handleDisconnect();
        } else {
            console.error('Database Error:', err);
        }
    });
}

function setupTables() {
    const bTable = `CREATE TABLE IF NOT EXISTS bookings (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100), email VARCHAR(100), guests INT, date_time DATETIME)`;
    const oTable = `CREATE TABLE IF NOT EXISTS orders (id INT AUTO_INCREMENT PRIMARY KEY, customer_name VARCHAR(100), item_name VARCHAR(100), address TEXT)`;
    
    db.query(bTable);
    db.query(oTable);
    console.log('✅ Tables are ready!');
}

handleDisconnect();

// Routes
app.get('/', (req, res) => res.render('index'));

app.post('/book-table', (req, res) => {
    const { name, email, guests, date } = req.body;
    db.query("INSERT INTO bookings (name, email, guests, date_time) VALUES (?, ?, ?, ?)", [name, email, guests, date], (err) => {
        if (err) return res.status(500).send(err.message);
        res.send('<h1>Success!</h1><a href="/">Back</a>');
    });
});

app.post('/order', (req, res) => {
    const { customer_name, item_name, address } = req.body;
    db.query("INSERT INTO orders (customer_name, item_name, address) VALUES (?, ?, ?)", [customer_name, item_name, address], (err) => {
        if (err) return res.status(500).send(err.message);
        res.send('<h1>Order Placed!</h1><a href="/">Back</a>');
    });
});

app.listen(3000, () => console.log('🚀 Server running on http://localhost:3000'));