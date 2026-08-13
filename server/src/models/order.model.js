const { pool } = require("../config/database");

// Creates an order + its line items + decrements product stock, all inside
// one transaction. If anything fails partway through, everything rolls
// back — we never end up with a half-created order.
async function create(userId, { items, shipping_address, total_amount, payment_method, payment_status, stripe_payment_intent_id }) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [orderResult] = await connection.query(
      `INSERT INTO orders (user_id, total_amount, shipping_address, payment_method, payment_status, stripe_payment_intent_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userId,
        total_amount,
        shipping_address,
        payment_method || "cod",
        payment_status || "pending",
        stripe_payment_intent_id || null,
      ]
    );
    const orderId = orderResult.insertId;

    for (const item of items) {
      await connection.query(
        "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)",
        [orderId, item.product_id, item.quantity, item.price]
      );

      // Decrease stock, but never below zero — throws if not enough stock.
      const [stockRows] = await connection.query("SELECT stock FROM products WHERE id = ? FOR UPDATE", [
        item.product_id,
      ]);
      const currentStock = stockRows[0]?.stock ?? 0;
      if (currentStock < item.quantity) {
        throw new Error(`Insufficient stock for product ${item.product_id}`);
      }
      await connection.query("UPDATE products SET stock = stock - ? WHERE id = ?", [
        item.quantity,
        item.product_id,
      ]);
    }

    // Note: cart is frontend-only (localStorage), there is no `cart` table
    // to clear here — the frontend clears it itself after a successful order.

    await connection.commit();
    return findById(orderId);
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

async function findById(orderId) {
  const [orderRows] = await pool.query("SELECT * FROM orders WHERE id = ?", [orderId]);
  const order = orderRows[0];
  if (!order) return null;

  const [items] = await pool.query(
    `SELECT oi.*, p.name AS product_name, p.image_url
     FROM order_items oi
     JOIN products p ON oi.product_id = p.id
     WHERE oi.order_id = ?`,
    [orderId]
  );

  return { ...order, items };
}

async function findByUser(userId) {
  const [orders] = await pool.query("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC", [
    userId,
  ]);
  return Promise.all(orders.map((o) => findById(o.id)));
}

async function findAll() {
  // items_count (total quantity across all line items) is included here so
  // the admin analytics/dashboard pages can compute real "products sold"
  // numbers without an extra N+1 request per order.
  const [orders] = await pool.query(
    `SELECT o.*, u.name AS customer_name, u.email AS customer_email,
            COALESCE(SUM(oi.quantity), 0) AS items_count
     FROM orders o
     JOIN users u ON o.user_id = u.id
     LEFT JOIN order_items oi ON oi.order_id = o.id
     GROUP BY o.id
     ORDER BY o.created_at DESC`
  );
  return orders;
}

async function updateStatus(orderId, status) {
  await pool.query("UPDATE orders SET status = ? WHERE id = ?", [status, orderId]);
  return findById(orderId);
}

module.exports = { create, findById, findByUser, findAll, updateStatus };
