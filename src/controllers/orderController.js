import { randomUUID } from "crypto";
import { orders, allowedStatuses } from "../data/ordersStore.js";

const isNonEmptyString = (value) => {
  return typeof value === "string" && value.trim().length > 0;
};

const isPlainObject = (value) => {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};

const roundToTwoDecimals = (value) => {
  return Math.round((value + Number.EPSILON) * 100) / 100;
};

const normalizeStatus = (value) => {
  return isNonEmptyString(value) ? value.trim().toUpperCase() : "";
};

const isValidItems = (items) => {
  return (
    Array.isArray(items) &&
    items.length > 0 &&
    items.every((item) => {
      return (
        isPlainObject(item) &&
        isNonEmptyString(item?.type) &&
        Number.isInteger(item?.quantity) &&
        item.quantity > 0 &&
        Number.isFinite(item?.price) &&
        item.price >= 0
      );
    })
  );
};

const sanitizeItems = (items) => {
  return items.map((item) => ({
    type: item.type.trim(),
    quantity: item.quantity,
    price: item.price
  }));
};

const calculateTotal = (items) => {
  // Total is the sum of quantity * price across all items.
  const rawTotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  return roundToTwoDecimals(rawTotal);
};

export const createOrder = (req, res) => {
  // Guard against empty body or invalid JSON object shape.
  if (!isPlainObject(req.body)) {
    return res.status(400).json({
      message: "Request body must be a JSON object"
    });
  }

  const { customerName, phone, items } = req.body;

  // Basic request validation for required fields and item shape.
  if (!isNonEmptyString(customerName) || !isNonEmptyString(phone) || !isValidItems(items)) {
    return res.status(400).json({
      message:
        "customerName, phone, and a non-empty items array with valid type/integer quantity/non-negative price are required"
    });
  }

  const cleanedItems = sanitizeItems(items);
  const total = calculateTotal(cleanedItems);

  const newOrder = {
    orderId: randomUUID(),
    customerName: customerName.trim(),
    phone: phone.trim(),
    items: cleanedItems,
    total,
    status: "RECEIVED",
    createdAt: new Date().toISOString()
  };

  orders.push(newOrder);

  return res.status(201).json({
    orderId: newOrder.orderId,
    total: newOrder.total,
    status: newOrder.status
  });
};

export const getAllOrders = (req, res) => {
  const { status, customerName, phone } = req.query;
  let filteredOrders = [...orders];

  // Query params should be strings when provided.
  if (status !== undefined && typeof status !== "string") {
    return res.status(400).json({ message: "status query must be a string" });
  }

  if (customerName !== undefined && typeof customerName !== "string") {
    return res.status(400).json({ message: "customerName query must be a string" });
  }

  if (phone !== undefined && typeof phone !== "string") {
    return res.status(400).json({ message: "phone query must be a string" });
  }

  // Filter by status when provided.
  if (isNonEmptyString(status)) {
    const normalizedStatus = normalizeStatus(status);

    if (!allowedStatuses.includes(normalizedStatus)) {
      return res.status(400).json({
        message: `status must be one of: ${allowedStatuses.join(", ")}`
      });
    }

    filteredOrders = filteredOrders.filter((order) => order.status === normalizedStatus);
  }

  // Customer name supports partial, case-insensitive matching.
  if (isNonEmptyString(customerName)) {
    const customerNameQuery = customerName.trim().toLowerCase();
    filteredOrders = filteredOrders.filter((order) => {
      return order.customerName.toLowerCase().includes(customerNameQuery);
    });
  }

  // Phone supports exact or partial matching.
  if (isNonEmptyString(phone)) {
    const phoneQuery = phone.trim();
    filteredOrders = filteredOrders.filter((order) => {
      return order.phone.includes(phoneQuery);
    });
  }

  return res.json(filteredOrders);
};

export const updateOrderStatus = (req, res) => {
  const { id } = req.params;

  if (!isPlainObject(req.body)) {
    return res.status(400).json({
      message: "Request body must be a JSON object"
    });
  }

  const { status } = req.body;

  const normalizedStatus = normalizeStatus(status);

  if (!allowedStatuses.includes(normalizedStatus)) {
    return res.status(400).json({
      message: `status must be one of: ${allowedStatuses.join(", ")}`
    });
  }

  const order = orders.find((item) => item.orderId === id);

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  order.status = normalizedStatus;
  order.updatedAt = new Date().toISOString();

  return res.json(order);
};