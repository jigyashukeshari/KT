/**
 * MongoDB Database Connection Utility
 * Handles connection pooling and error handling for MongoDB using Mongoose
 */

import mongoose from "mongoose";
import config from "@/lib/config";

// Connection state tracking
interface ConnectionState {
  isConnected: boolean;
  isConnecting: boolean;
}

const connection: ConnectionState = {
  isConnected: false,
  isConnecting: false,
};

// Cache the in-flight connection promise so concurrent calls await the same
// promise instead of attempting multiple simultaneous connects.
let _connectionPromise: Promise<typeof mongoose> | null = null;

/**
 * Connect to MongoDB database
 * Uses connection pooling and handles reconnection automatically
 */
export async function connectDB(): Promise<typeof mongoose> {
  // Use mongoose readyState as source of truth (handles reconnects correctly)
  if (mongoose.connection.readyState === 1) {
    connection.isConnected = true;
    console.log("Using existing database connection");
    return mongoose;
  }

  // Return the in-flight promise so concurrent callers all await the same connection
  if (_connectionPromise) {
    console.log("Database connection already in progress — awaiting existing promise");
    return _connectionPromise;
  }

  _connectionPromise = (async () => {
    try {
      connection.isConnecting = true;

      // Configure Mongoose
      mongoose.set("strictQuery", true);

      // Connection options from config
      const options = {
        dbName: config.database.dbName,
        ...config.database.options,
      };

      console.log("Connecting to MongoDB...");
      console.log(
        "MongoDB URI:",
        config.database.uri.replace(/\/\/[^:]+:[^@]+@/, "//***:***@"),
      ); // Hide credentials
      console.log("Database name:", config.database.dbName);

      // Connect to MongoDB
      const db = await mongoose.connect(config.database.uri, options);

      connection.isConnected = db.connections[0].readyState === 1;
      connection.isConnecting = false;

      console.log("MongoDB connected successfully");
      console.log("Connection ready state:", db.connections[0].readyState);

      // Setup connection event listeners (idempotent — mongoose ignores duplicate listeners)
      setupConnectionListeners();

      return mongoose;
    } catch (error) {
      connection.isConnecting = false;
      connection.isConnected = false;
      console.error("MongoDB connection error:", error);
      console.error(
        "Error details:",
        error instanceof Error ? error.message : "Unknown error",
      );
      throw new Error(
        `Failed to connect to MongoDB: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    } finally {
      // Always clear the cached promise so the next call can retry on failure
      _connectionPromise = null;
    }
  })();

  return _connectionPromise;
}

/**
 * Disconnect from MongoDB
 */
export async function disconnectDB(): Promise<void> {
  if (!connection.isConnected) {
    return;
  }

  try {
    await mongoose.disconnect();
    connection.isConnected = false;
    console.log("MongoDB disconnected successfully");
  } catch (error) {
    console.error("Error disconnecting from MongoDB:", error);
    throw error;
  }
}

/**
 * Check database connection health
 */
export async function checkDBHealth(): Promise<{
  isHealthy: boolean;
  status: string;
  details?: any;
}> {
  try {
    if (!connection.isConnected) {
      return {
        isHealthy: false,
        status: "disconnected",
      };
    }

    // Ping database
    const adminDb = mongoose.connection.db?.admin();
    const result = await adminDb?.ping();

    return {
      isHealthy: true,
      status: "connected",
      details: {
        readyState: mongoose.connection.readyState,
        host: mongoose.connection.host,
        name: mongoose.connection.name,
        ping: result,
      },
    };
  } catch (error) {
    return {
      isHealthy: false,
      status: "error",
      details: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Get current database connection status
 */
export function getConnectionStatus(): {
  isConnected: boolean;
  readyState: number;
  readyStateText: string;
} {
  const readyState = mongoose.connection.readyState;
  const states = ["disconnected", "connected", "connecting", "disconnecting"];

  return {
    isConnected: connection.isConnected,
    readyState,
    readyStateText: states[readyState] || "unknown",
  };
}

/**
 * Setup connection event listeners
 */
function setupConnectionListeners(): void {
  // Connected event
  mongoose.connection.on("connected", () => {
    console.log("Mongoose connected to MongoDB");
    connection.isConnected = true;
  });

  // Error event
  mongoose.connection.on("error", (err) => {
    console.error("Mongoose connection error:", err);
    connection.isConnected = false;
  });

  // Disconnected event
  mongoose.connection.on("disconnected", () => {
    console.log("Mongoose disconnected from MongoDB");
    connection.isConnected = false;
  });

  // Reconnected event
  mongoose.connection.on("reconnected", () => {
    console.log("Mongoose reconnected to MongoDB");
    connection.isConnected = true;
  });

  // Handle process termination
  process.on("SIGINT", async () => {
    try {
      await mongoose.connection.close();
      console.log("Mongoose connection closed due to app termination");
      process.exit(0);
    } catch (err) {
      console.error("Error closing mongoose connection:", err);
      process.exit(1);
    }
  });
}

/**
 * Ensure database connection before operation
 * Use this in API routes or server actions
 */
export async function ensureDBConnection(): Promise<void> {
  // Use readyState as ground truth — handles reconnects after timeouts
  if (mongoose.connection.readyState === 1) {
    connection.isConnected = true;
    return;
  }
  await connectDB();
}

// Export connection state for monitoring
export { connection };
