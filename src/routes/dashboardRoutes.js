import { Router } from "express";
import { getDashboard } from "../controllers/dashboardController.js";

const router = Router();

// Get high-level metrics for orders and revenue.
router.get("/", getDashboard);

export default router;