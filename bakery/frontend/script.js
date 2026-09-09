// The frontend talks to the backend at this address.
// Since the backend container publishes port 5000 to your laptop,
// your browser (running on your laptop, not inside Docker) reaches it via localhost.
const API_URL = window.location.hostname.includes('github.dev')
  ? window.location.origin.replace('-8080.', '-5000.')
  : 'http://localhost:5000';

const productsDiv = document.getElementById('products');
const productSelect = document.getElementById('productId');

async function loadProducts() {
  try {
    const res = await fetch(`${API_URL}/api/products`);
    const products = await res.json();

    productsDiv.innerHTML = '';
    productSelect.innerHTML = '';

    products.forEach((p) => {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.innerHTML = `<h3>${p.name}</h3><p>${p.description}</p><p class="price">$${p.price}</p>`;
      productsDiv.appendChild(card);

      const option = document.createElement('option');
      option.value = p.id;
      option.textContent = `${p.name} - $${p.price}`;
      productSelect.appendChild(option);
    });
  } catch (err) {
    productsDiv.innerHTML = 'Could not load products. Is the backend running?';
    console.error(err);
  }
}

document.getElementById('order-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const customerName = document.getElementById('customerName').value;
  const productId = document.getElementById('productId').value;
  const quantity = document.getElementById('quantity').value;
  const resultDiv = document.getElementById('order-result');

  resultDiv.textContent = 'Placing order...';

  try {
    const res = await fetch(`${API_URL}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerName, productId: Number(productId), quantity: Number(quantity) }),
    });
    const data = await res.json();

    if (res.ok) {
      resultDiv.textContent = `Order placed! Your Order ID is ${data.id}. Status: ${data.status}\nUse this ID below to check status.`;
    } else {
      resultDiv.textContent = `Error: ${data.error}`;
    }
  } catch (err) {
    resultDiv.textContent = 'Could not place order. Is the backend running?';
    console.error(err);
  }
});

document.getElementById('status-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const orderId = document.getElementById('orderIdInput').value;
  const resultDiv = document.getElementById('status-result');

  resultDiv.textContent = 'Checking...';

  try {
    const res = await fetch(`${API_URL}/api/orders/${orderId}`);
    const data = await res.json();

    if (res.ok) {
      resultDiv.textContent = `Order #${data.id} - ${data.product_name} x${data.quantity}\nStatus: ${data.status}`;
    } else {
      resultDiv.textContent = `Error: ${data.error}`;
    }
  } catch (err) {
    resultDiv.textContent = 'Could not fetch order status.';
    console.error(err);
  }
});

loadProducts();
