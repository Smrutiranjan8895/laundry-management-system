import express from "express";
import cors from "cors";
import orderRoutes from "./routes/orderRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.send("Server running");
});

app.use("/orders", orderRoutes);
app.use("/dashboard", dashboardRoutes);

export default app;