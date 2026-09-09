-- This file runs automatically the FIRST time the Postgres container starts.
-- It creates our two tables and inserts sample bakery products.

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255),
    price NUMERIC(10, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    product_id INTEGER REFERENCES products(id),
    product_name VARCHAR(100),
    quantity INTEGER NOT NULL,
    customer_name VARCHAR(100),
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO products (name, description, price) VALUES
('Chocolate Croissant', 'Buttery croissant filled with rich chocolate', 3.50),
('Sourdough Loaf', 'Traditional sourdough bread baked fresh daily', 5.00),
('Blueberry Muffin', 'Moist muffin loaded with blueberries', 2.75),
('Cinnamon Roll', 'Soft roll with cinnamon and cream cheese icing', 4.00),
('Baguette', 'Classic French baguette', 3.00),
('Red Velvet Cupcake', 'Cupcake with cream cheese frosting', 3.25);
