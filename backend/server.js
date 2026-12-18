
require("dotenv").config();
const Application = require("./models/Application");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const Job = require("./models/Job");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));
app.use(express.json());

app.get("/", (req, res) => {
  res.send("CareerHub Backend Working");
});

app.get("/api/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    status: connected ? "healthy" : "unhealthy",
    database: connected ? "connected" : "disconnected",
    uptime: process.uptime()
  });
});

app.get("/api/jobs", async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json(jobs);
  } catch {
    res.status(500).json({ message: "Unable to fetch jobs" });
  }
});

app.get("/api/jobs/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid job ID" });
    }

    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.json(job);
  } catch {
    res.status(500).json({ message: "Server error" });
  }
});
app.post("/api/applications", async (req, res) => {
  try {
    const { jobId, name, email } = req.body;

    if (!mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID"
      });
    }

    if (!(await Job.exists({ _id: jobId }))) {
      return res.status(404).json({
        message: "Job not found"
      });
    }

    const application = await Application.create({
      jobId,
      name,
      email
    });

    res.status(201).json({
      message: "Application submitted successfully",
      id: application._id
    });

  } catch (error) {
    res.status(error.name === "ValidationError" ? 400 : 500)
      .json({ message: "Unable to submit application" });
  }
});
async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully");

    app.listen(PORT, "127.0.0.1", () => {
      console.log(`Backend Running on Port ${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
}

startServer();
