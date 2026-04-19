# Laundry Order Management System

A simple full-stack project for managing laundry orders.

## Features Implemented

- Create order API with validation and total calculation
- Get all orders API with optional filters
- Update order status API
- Dashboard API for total orders, total revenue, and status breakdown
- Simple React frontend with:
- Create order form
- Orders list
- Status update actions
- Dashboard view
- In-memory data storage (no database)

## Tech Stack

- Backend: Node.js, Express, CORS
- Frontend: React (functional components), Vite
- API calls: Fetch API
- Data store: In-memory array/object

## Project Structure

~~~text
assignment/
├─ src/
│  ├─ app.js
│  ├─ server.js
│  ├─ controllers/
│  │  ├─ orderController.js
│  │  └─ dashboardController.js
│  ├─ routes/
│  │  ├─ orderRoutes.js
│  │  └─ dashboardRoutes.js
│  └─ data/
│     └─ ordersStore.js
├─ frontend/
│  ├─ index.html
│  ├─ package.json
│  ├─ vite.config.js
│  └─ src/
│     ├─ main.jsx
│     ├─ App.jsx
│     └─ App.css
├─ package.json
└─ README.md
~~~

## Setup Instructions

### 1. Backend setup

~~~bash
npm install
npm run dev
~~~

Backend runs at:

~~~text
http://localhost:5000
~~~

### 2. Frontend setup

Open a second terminal and run:

~~~bash
cd frontend
npm install
npm run dev
~~~

Frontend runs at:

~~~text
http://localhost:5173
~~~

Optional frontend environment variable:

~~~text
VITE_API_BASE_URL=http://localhost:5000
~~~

If the backend port is busy, set a different backend port before starting backend:

~~~powershell
$env:PORT=5001
npm run dev
~~~

Then update frontend API base URL to match.

## API Endpoints

### Health

- GET /health
- Response: Server running

### Create Order

- POST /orders
- Request Body:

~~~json
{
  "customerName": "John Doe",
  "phone": "9999999999",
  "items": [
    {
      "type": "Shirt",
      "quantity": 2,
      "price": 10
    }
  ]
}
~~~

- Success Response:

~~~json
{
  "orderId": "uuid",
  "total": 20,
  "status": "RECEIVED"
}
~~~

### Get Orders (with optional filters)

- GET /orders
- GET /orders?status=PROCESSING
- GET /orders?customerName=john
- GET /orders?phone=999

### Update Order Status

- PUT /orders/:id/status
- Request Body:

~~~json
{
  "status": "READY"
}
~~~

### Dashboard

- GET /dashboard
- Response:

~~~json
{
  "totalOrders": 10,
  "totalRevenue": 2500,
  "ordersByStatus": {
    "RECEIVED": 2,
    "PROCESSING": 3,
    "READY": 4,
    "DELIVERED": 1
  }
}
~~~

## Frontend Pages and Behavior

- Create Order section:
- Enter customer name and phone
- Add one or more items
- Submit to create a new order

- Orders List section:
- Shows order ID, customer, total, status
- Includes status dropdown and update button per row

- Dashboard section:
- Shows total orders
- Shows total revenue
- Shows orders per status

## AI Usage Report

### Tools Used

- GitHub Copilot
- ChatGPT

### Sample Prompts Used

- Build a minimal Express backend for laundry order management.
- Add order filtering by status, customer name, and phone.
- Create a simple React frontend for create/list/update/dashboard flows.
- Review AI-generated code for bugs and edge-case validations.

### Common AI Mistakes Observed

- Missing body-shape validation for bad request payloads
- Money calculations without two-decimal rounding
- Overly broad numeric validation for item quantity
- Not handling occasional local port conflicts during runtime checks

### Fixes and Improvements Applied

- Added request body validation guards
- Enforced integer quantity and non-negative price
- Added total rounding for stable monetary values
- Improved filtering input checks
- Simplified dashboard aggregation with a single pass

## Tradeoffs

- No database used:
- Reason: keeps setup simple for assignment/demo scope

- No authentication or role management:
- Reason: not required for current use case

- Minimal UI styling:
- Reason: focus kept on functionality and API integration

- No automated test suite yet:
- Reason: prioritized feature completion and readability first

## Future Improvements

- Persist data using PostgreSQL or MongoDB
- Add automated tests for controllers and routes
- Add status transition rules (for example block invalid jumps)
- Add pagination and sorting in orders list
- Add better input formatting for phone numbers and currency
- Add toast notifications and loading skeletons in frontend

## Bonus

### Estimated Delivery Date Logic (Suggested)

Simple approach:

- Base date = order creation date
- Add days based on total quantity:
- 1-3 items: +1 day
- 4-7 items: +2 days
- 8+ items: +3 days

Store as estimatedDeliveryDate on each order.

### Deployment Suggestions

- Backend on Render:
- Create Web Service
- Set start command to npm start
- Set Node version and environment variables

- Frontend on Vercel:
- Import frontend folder
- Build command: npm run build
- Output directory: dist
- Set VITE_API_BASE_URL to backend URL
