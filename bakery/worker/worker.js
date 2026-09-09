// This worker listens to the "orders" queue in RabbitMQ.
// Whenever the backend publishes a new order, this worker picks it up,
// pretends to "process" it (simulated delay), and updates its status
// in PostgreSQL to 'completed'.

const amqp = require('amqplib');
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 5432,
});

async function start() {
  const url = process.env.RABBITMQ_URL;
  let connection;

  // Retry connecting to RabbitMQ since it may not be ready immediately
  for (let i = 0; i < 15; i++) {
    try {
      connection = await amqp.connect(url);
      break;
    } catch (err) {
      console.log('Worker waiting for RabbitMQ... retry', i + 1);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }

  if (!connection) {
    console.error('Worker could not connect to RabbitMQ. Exiting.');
    process.exit(1);
  }

  const channel = await connection.createChannel();
  await channel.assertQueue('orders', { durable: true });
  channel.prefetch(1);

  console.log('Worker is listening for orders...');

  channel.consume('orders', async (msg) => {
    if (msg !== null) {
      const order = JSON.parse(msg.content.toString());
      console.log('Processing order:', order.id);

      // Mark as "processing"
      await pool.query('UPDATE orders SET status = $1 WHERE id = $2', ['processing', order.id]);

      // Simulate the time it takes to bake/prepare the order
      await new Promise((r) => setTimeout(r, 5000));

      // Mark as "completed"
      await pool.query('UPDATE orders SET status = $1 WHERE id = $2', ['completed', order.id]);
      console.log('Order completed:', order.id);

      channel.ack(msg);
    }
  });
}

start();
