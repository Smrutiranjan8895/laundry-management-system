import { Router } from "express";
import {
  createOrder,
  getAllOrders,
  updateOrderStatus
} from "../controllers/orderController.js";

const router = Router();

// Create a new laundry order.
router.post("/", createOrder);
// Get all existing orders from memory.
router.get("/", getAllOrders);
// Update only the status of an existing order.
router.put("/:id/status", updateOrderStatus);

export default router;