import { orders, allowedStatuses } from "../data/ordersStore.js";

const roundToTwoDecimals = (value) => {
  return Math.round((value + Number.EPSILON) * 100) / 100;
};

export const getDashboard = (req, res) => {
  // Initialize all known statuses with zero so the response shape is predictable.
  const initialStatusSummary = allowedStatuses.reduce((summary, status) => {
    summary[status] = 0;
    return summary;
  }, {});

  const summary = orders.reduce(
    (acc, order) => {
      const orderTotal = Number(order.total);

      if (Number.isFinite(orderTotal)) {
        acc.totalRevenue += orderTotal;
      }

      if (acc.ordersByStatus[order.status] === undefined) {
        acc.ordersByStatus[order.status] = 0;
      }

      acc.ordersByStatus[order.status] += 1;
      return acc;
    },
    {
      totalRevenue: 0,
      ordersByStatus: initialStatusSummary
    }
  );

  return res.json({
    totalOrders: orders.length,
    totalRevenue: roundToTwoDecimals(summary.totalRevenue),
    ordersByStatus: summary.ordersByStatus
  });
};