import { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const ORDER_STATUSES = ["RECEIVED", "PROCESSING", "READY", "DELIVERED"];

const createEmptyItem = () => ({
  type: "",
  quantity: "",
  price: ""
});

const defaultDashboard = {
  totalOrders: 0,
  totalRevenue: 0,
  ordersByStatus: {
    RECEIVED: 0,
    PROCESSING: 0,
    READY: 0,
    DELIVERED: 0
  }
};

function App() {
  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    items: [createEmptyItem()]
  });
  const [orders, setOrders] = useState([]);
  const [dashboard, setDashboard] = useState(defaultDashboard);
  const [statusSelection, setStatusSelection] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const request = async (path, options = {}) => {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      },
      ...options
    });

    const text = await response.text();
    let data = null;

    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }

    if (!response.ok) {
      const apiMessage = data && typeof data === "object" ? data.message : "";
      throw new Error(apiMessage || `Request failed with status ${response.status}`);
    }

    return data;
  };

  const loadOrders = async () => {
    const data = await request("/orders");
    setOrders(Array.isArray(data) ? data : []);
  };

  const loadDashboard = async () => {
    const data = await request("/dashboard");

    setDashboard({
      totalOrders: Number(data?.totalOrders) || 0,
      totalRevenue: Number(data?.totalRevenue) || 0,
      ordersByStatus: {
        ...defaultDashboard.ordersByStatus,
        ...(data?.ordersByStatus || {})
      }
    });
  };

  const loadAllData = async () => {
    setIsLoading(true);
    setError("");

    try {
      await Promise.all([loadOrders(), loadDashboard()]);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const updateItemField = (index, field, value) => {
    setForm((current) => {
      const nextItems = [...current.items];
      nextItems[index] = {
        ...nextItems[index],
        [field]: value
      };

      return {
        ...current,
        items: nextItems
      };
    });
  };

  const addItemRow = () => {
    setForm((current) => ({
      ...current,
      items: [...current.items, createEmptyItem()]
    }));
  };

  const removeItemRow = (index) => {
    setForm((current) => {
      if (current.items.length === 1) {
        return current;
      }

      return {
        ...current,
        items: current.items.filter((_, itemIndex) => itemIndex !== index)
      };
    });
  };

  const handleCreateOrder = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    const normalizedItems = form.items
      .map((item) => ({
        type: item.type.trim(),
        quantity: Number(item.quantity),
        price: Number(item.price)
      }))
      .filter((item) => item.type || item.quantity || item.price);

    const hasInvalidItems = normalizedItems.some((item) => {
      return (
        !item.type ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0 ||
        !Number.isFinite(item.price) ||
        item.price < 0
      );
    });

    if (!form.customerName.trim() || !form.phone.trim() || normalizedItems.length === 0) {
      setError("Please enter customer details and at least one valid item.");
      return;
    }

    if (hasInvalidItems) {
      setError("Each item needs type, integer quantity greater than 0, and non-negative price.");
      return;
    }

    try {
      await request("/orders", {
        method: "POST",
        body: JSON.stringify({
          customerName: form.customerName.trim(),
          phone: form.phone.trim(),
          items: normalizedItems
        })
      });

      setMessage("Order created successfully.");
      setForm({
        customerName: "",
        phone: "",
        items: [createEmptyItem()]
      });

      await loadAllData();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const handleStatusChange = (orderId, value) => {
    setStatusSelection((current) => ({
      ...current,
      [orderId]: value
    }));
  };

  const handleUpdateStatus = async (orderId, currentStatus) => {
    setMessage("");
    setError("");

    const nextStatus = statusSelection[orderId] || currentStatus;

    try {
      await request(`/orders/${orderId}/status`, {
        method: "PUT",
        body: JSON.stringify({ status: nextStatus })
      });

      setMessage("Order status updated.");
      await loadAllData();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <main className="container">
      <h1>Laundry Order Management</h1>
      <p className="subtitle">Simple React frontend connected to your Express backend</p>

      {isLoading && <p>Loading data...</p>}
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <section className="card">
        <h2>Create Order</h2>

        <form onSubmit={handleCreateOrder}>
          <div className="row">
            <label>
              Customer Name
              <input
                type="text"
                value={form.customerName}
                onChange={(event) => setForm((current) => ({ ...current, customerName: event.target.value }))}
                placeholder="John Doe"
              />
            </label>

            <label>
              Phone
              <input
                type="text"
                value={form.phone}
                onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                placeholder="9999999999"
              />
            </label>
          </div>

          <h3>Items</h3>

          {form.items.map((item, index) => (
            <div className="row" key={`item-${index}`}>
              <label>
                Type
                <input
                  type="text"
                  value={item.type}
                  onChange={(event) => updateItemField(index, "type", event.target.value)}
                  placeholder="Shirt"
                />
              </label>

              <label>
                Quantity
                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(event) => updateItemField(index, "quantity", event.target.value)}
                  placeholder="2"
                />
              </label>

              <label>
                Price
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={item.price}
                  onChange={(event) => updateItemField(index, "price", event.target.value)}
                  placeholder="10"
                />
              </label>

              <button
                type="button"
                className="secondary"
                onClick={() => removeItemRow(index)}
                disabled={form.items.length === 1}
              >
                Remove
              </button>
            </div>
          ))}

          <div className="row actions">
            <button type="button" className="secondary" onClick={addItemRow}>
              Add Item
            </button>
            <button type="submit">Create Order</button>
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Dashboard</h2>
        <p>Total Orders: {dashboard.totalOrders}</p>
        <p>Total Revenue: {dashboard.totalRevenue.toFixed(2)}</p>

        <h3>Orders by Status</h3>
        <ul>
          {ORDER_STATUSES.map((status) => (
            <li key={status}>
              {status}: {dashboard.ordersByStatus[status] || 0}
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>Orders List</h2>

        {orders.length === 0 ? (
          <p>No orders found.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.orderId}>
                  <td className="order-id">{order.orderId}</td>
                  <td>{order.customerName}</td>
                  <td>{Number(order.total || 0).toFixed(2)}</td>
                  <td>{order.status}</td>
                  <td>
                    <div className="status-actions">
                      <select
                        value={statusSelection[order.orderId] || order.status}
                        onChange={(event) => handleStatusChange(order.orderId, event.target.value)}
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(order.orderId, order.status)}
                      >
                        Update
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}

export default App;
