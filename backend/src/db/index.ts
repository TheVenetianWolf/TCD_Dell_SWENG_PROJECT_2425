import mongoose from "mongoose";

// Connecting to SWENG cluster
export const initDb = async () => {
  try {
    await mongoose.connect(
      "mongodb+srv://SwengGroup16:Monday$1@reviewlenscluster.61w55.mongodb.net/Review-Lens?retryWrites=true&w=majority&appName=ReviewLensCluster",
      { serverSelectionTimeoutMS: 30000 }
    );
    console.info("Connection successful");
  } catch (error) {
    console.error("Error connecting to cluster:", error);
    process.exit(1);
  }
};