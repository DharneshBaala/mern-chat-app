import dns from "dns";
import mongoose from "mongoose";

/**
 * Connect to MongoDB Atlas using the configured connection string.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is not defined in environment variables.");
  }

  // On some Windows setups, Node's DNS resolver defaults to 127.0.0.1 which rejects SRV lookups
  const currentServers = dns.getServers();
  if (
    mongoUri.startsWith("mongodb+srv://") &&
    currentServers.every((s) => s === "127.0.0.1" || s === "::1")
  ) {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  }

  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB Atlas connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

export default connectDB;
