// // ===============
// import express from "express";
// import mongoose from "mongoose";
// import cors from "cors";
// import dotenv from "dotenv";

// // Load environment variables
// dotenv.config();

// const app = express();
// const PORT = process.env.PORT || 5000;

// // Middleware - SIMPLE AND RELIABLE
// app.use(
//   cors({
//     origin: "*", // All origins allowed
//     methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
//     allowedHeaders: ["Content-Type", "Authorization"],
//   })
// );

// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // Import routes
// import studentRoutes from "./routes/students.js";
// import courseRoutes from "./routes/courses.js";
// import adminRoutes from "./routes/admin.js";

// // Use routes
// app.use("/api/students", studentRoutes);
// app.use("/api/courses", courseRoutes);
// app.use("/api/admin", adminRoutes);

// // MongoDB Connection with better error handling
// const MONGODB_URI = process.env.MONGODB_URI;

// const connectDB = async () => {
//   try {
//     await mongoose.connect(MONGODB_URI);
//     console.log("✅ MongoDB Atlas Connected Successfully");
//   } catch (error) {
//     console.error("❌ MongoDB Connection Failed:", error.message);
//     process.exit(1);
//   }
// };

// // Basic routes
// app.get("/", (req, res) => {
//   res.json({
//     success: true,
//     message: "আত তারতীল একাডেমি API is running!",
//     version: "1.0.0",
//     timestamp: new Date().toISOString(),
//   });
// });

// app.get("/health", (req, res) => {
//   const dbStatus =
//     mongoose.connection.readyState === 1 ? "connected" : "disconnected";

//   res.json({
//     success: true,
//     status: "OK",
//     database: dbStatus,
//     timestamp: new Date().toISOString(),
//     uptime: process.uptime(),
//   });
// });

// // Error handling
// app.use((err, req, res, next) => {
//   console.error("Error:", err.message);
//   res.status(500).json({
//     success: false,
//     message: "Internal Server Error",
//   });
// });

// // 404 handler
// app.use("*", (req, res) => {
//   res.status(404).json({
//     success: false,
//     message: "Route not found",
//   });
// });

// // Start server
// const startServer = async () => {
//   try {
//     await connectDB();

//     app.listen(PORT, () => {
//       console.log(`🚀 Server is running on port ${PORT}`);
//       console.log(`📍 URL: http://localhost:${PORT}`);
//       console.log(`🌐 CORS: Enabled for all origins`);
//       console.log(`📊 Database: MongoDB Atlas`);
//     });
//   } catch (error) {
//     console.error("❌ Failed to start server:", error);
//     process.exit(1);
//   }
// };

// // Handle graceful shutdown
// process.on("SIGINT", async () => {
//   console.log("🛑 Shutting down server gracefully...");
//   await mongoose.connection.close();
//   process.exit(0);
// });

// process.on("SIGTERM", async () => {
//   console.log("🛑 Server terminated");
//   await mongoose.connection.close();
//   process.exit(0);
// });

// // Start the server
// startServer();

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Environment-based CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      process.env.FRONTEND_URL, // http://localhost:3000
      process.env.FRONTEND_PRODUCTION_URL, // https://at-tarteel.com
      "https://www.at-tarteel.com", // Add www subdomain
      "http://localhost:3000", // Explicit localhost
      "http://localhost:5173", // Vite dev server
    ].filter(Boolean); // Remove any undefined values

    // Allow requests with no origin (like mobile apps, postman, server-to-server)
    if (!origin) return callback(null, true);

    // Check if origin is in allowed list
    if (
      allowedOrigins.some(
        (allowedOrigin) =>
          origin === allowedOrigin ||
          origin.startsWith(allowedOrigin.replace("https://", "http://"))
      )
    ) {
      callback(null, true);
    } else {
      console.log("🚫 Blocked by CORS:", origin);
      console.log("✅ Allowed origins:", allowedOrigins);
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "Accept",
    "Origin",
  ],
  credentials: true,
  preflightContinue: false,
  optionsSuccessStatus: 204,
};

// Apply CORS middleware
app.use(cors(corsOptions));
app.options("*", cors(corsOptions)); // Handle pre-flight for all routes

// Additional security headers middleware
app.use((req, res, next) => {
  const origin = req.headers.origin;
  const allowedOrigins = [
    process.env.FRONTEND_URL,
    process.env.FRONTEND_PRODUCTION_URL,
    "https://www.at-tarteel.com",
  ].filter(Boolean);

  // Set appropriate origin header
  if (origin && allowedOrigins.includes(origin)) {
    res.header("Access-Control-Allow-Origin", origin);
  } else if (process.env.NODE_ENV === "development" && origin) {
    // In development, allow the requesting origin
    res.header("Access-Control-Allow-Origin", origin);
  }

  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, PATCH, OPTIONS"
  );
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization"
  );
  res.header("Access-Control-Allow-Credentials", "true");

  // Handle pre-flight requests
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import routes
import studentRoutes from "./routes/students.js";
import courseRoutes from "./routes/courses.js";
import adminRoutes from "./routes/admin.js";

// Use routes
app.use("/api/students", studentRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/admin", adminRoutes);

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI;

const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ MongoDB Atlas Connected Successfully");
  } catch (error) {
    console.error("❌ MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
};

// Basic routes with CORS info
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "আত তারতীল একাডেমি API is running!",
    version: "1.0.0",
    cors: {
      allowedOrigins: [
        process.env.FRONTEND_URL,
        process.env.FRONTEND_PRODUCTION_URL,
      ],
      environment: process.env.NODE_ENV || "development",
    },
    timestamp: new Date().toISOString(),
  });
});

app.get("/health", (req, res) => {
  const dbStatus =
    mongoose.connection.readyState === 1 ? "connected" : "disconnected";

  res.json({
    success: true,
    status: "OK",
    database: dbStatus,
    cors: {
      allowedOrigins: [
        process.env.FRONTEND_URL,
        process.env.FRONTEND_PRODUCTION_URL,
      ],
    },
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Test CORS endpoint
app.get("/api/cors-test", (req, res) => {
  res.json({
    success: true,
    message: "CORS is working!",
    origin: req.headers.origin,
    allowed: true,
    timestamp: new Date().toISOString(),
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error("Error:", err.message);

  // Handle CORS errors
  if (err.message.includes("CORS")) {
    return res.status(403).json({
      success: false,
      message: "CORS Error: Request not allowed",
      allowedOrigins: [
        process.env.FRONTEND_URL,
        process.env.FRONTEND_PRODUCTION_URL,
      ],
      yourOrigin: req.headers.origin,
    });
  }

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Start server
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📍 URL: http://localhost:${PORT}`);
      console.log(`🌐 CORS Enabled for:`);
      console.log(`   - ${process.env.FRONTEND_URL}`);
      console.log(`   - ${process.env.FRONTEND_PRODUCTION_URL}`);
      console.log(`   - https://www.at-tarteel.com`);
      console.log(`📊 Database: MongoDB Atlas`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on("SIGINT", async () => {
  console.log("🛑 Shutting down server gracefully...");
  await mongoose.connection.close();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("🛑 Server terminated");
  await mongoose.connection.close();
  process.exit(0);
});

// Start the server
startServer();
