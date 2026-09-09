// This is the backend API. It talks to PostgreSQL (to store data)
// and to RabbitMQ (to send order messages to the worker).

const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const amqp = require('amqplib');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Connect to PostgreSQL using environment variables set in docker-compose.yml
const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 5432,
});

let rabbitChannel = null;

// Connect to RabbitMQ, with retries because RabbitMQ can take a few seconds to start
async function connectRabbitMQ() {
  const url = process.env.RABBITMQ_URL;
  for (let i = 0; i < 15; i++) {
    try {
      const connection = await amqp.connect(url);
      rabbitChannel = await connection.createChannel();
      await rabbitChannel.assertQueue('orders', { durable: true });
      console.log('Connected to RabbitMQ');
      return;
    } catch (err) {
      console.log('Waiting for RabbitMQ... retry', i + 1);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  console.error('Could not connect to RabbitMQ after retries');
}
connectRabbitMQ();

// Health check endpoint - used by Docker to know the backend is alive
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// 1. List all bakery products
app.get('/api/products', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM products ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// 2. Place an order
app.post('/api/orders', async (req, res) => {
  const { productId, quantity, customerName } = req.body;

  if (!productId || !quantity || !customerName) {
    return res.status(400).json({ error: 'productId, quantity, and customerName are required' });
  }

  try {
    const productResult = await pool.query('SELECT * FROM products WHERE id = $1', [productId]);
    if (productResult.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    const product = productResult.rows[0];

    const orderResult = await pool.query(
      `INSERT INTO orders (product_id, product_name, quantity, customer_name, status)
       VALUES ($1, $2, $3, $4, 'pending') RETURNING *`,
      [productId, product.name, quantity, customerName]
    );
    const order = orderResult.rows[0];

    // Send the order to RabbitMQ so the worker can process it
    if (rabbitChannel) {
      rabbitChannel.sendToQueue('orders', Buffer.from(JSON.stringify(order)), { persistent: true });
      console.log('Order sent to queue:', order.id);
    } else {
      console.warn('RabbitMQ channel not ready, order saved but not queued');
    }

    res.status(201).json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to place order' });
  }
});

// 3. Check order status
app.get('/api/orders/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM orders WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend running on port ${PORT}`);
});
