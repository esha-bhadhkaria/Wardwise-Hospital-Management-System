const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const http = require("http");
const { init, getOnlineUsers } = require("./utils/socket");

const connectDB = require("./config/db");

dotenv.config();

connectDB();

const app = express();

app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));

app.use(express.json());

// USER ROUTES
const userRoutes = require("./routes/userRoutes");

// TASK ROUTES
const taskRoutes = require("./routes/taskRoutes");

// PATIENT REQUEST ROUTES
const patientRequestRoutes = require(
  "./routes/patientRequestRoutes"
);

// LAB REQUEST ROUTES
const labRequestRoutes = require(
  "./routes/labRequestRoutes"
);

// INVENTORY ROUTES
const inventoryRoutes = require(
  "./routes/inventoryRoutes"
);

// PATIENT ROUTES
const patientRoutes = require(
  "./routes/patientRoutes"
);

// MAINTENANCE TICKET ROUTES
const maintenanceTicketRoutes = require(
  "./routes/maintenanceTicketRoutes"
);
// AUDIT LOG ROUTES
const auditLogRoutes = require(
  "./routes/auditLogRoutes"
);
// ROOM ROUTES
const roomRoutes = require(
  "./routes/roomRoutes"
);
// NOTIFICATION ROUTES
const notificationRoutes = require(
  "./routes/notificationRoutes"
);

// ROUTES
app.use("/api/users", userRoutes);

app.use("/api/tasks", taskRoutes);

app.use(
  "/api/patient-requests",
  patientRequestRoutes
);

app.use(
  "/api/lab-requests",
  labRequestRoutes
);

app.use(
  "/api/inventory",
  inventoryRoutes
);

app.use(
  "/api/patients",
  patientRoutes
);

app.use(
  "/api/maintenance-tickets",
  maintenanceTicketRoutes
);

app.use(
  "/api/audit-logs",
  auditLogRoutes
);

app.use(
  "/api/rooms",
  roomRoutes
);

const { protect } = require("./middleware/authMiddleware");
app.use(
  "/api/notifications",
  notificationRoutes
);

app.get(
  "/api/users/online",
  protect,
  (req, res) => {
    res.status(200).json({
      success: true,
      data: getOnlineUsers(),
    });
  }
);

app.get("/", (req, res) => {
  res.send("WardWise Backend Running");
});

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
init(server);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});