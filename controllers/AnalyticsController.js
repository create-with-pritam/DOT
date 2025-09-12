import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export const getAnalytics = async (req, res) => {
  try {
    const analytics = await prisma.analytics.findMany();
    res.json(analytics);
  } catch (err) {
    console.error("Fetch Analytics Error:", err);
    res.status(500).json({ error: "Failed to fetch analytics data" });
  }
};

export const uploadAnalytics = async (req, res) => {
  try {
    const data = req.body;
    const newAnalytics = await prisma.analytics.create({
      data: data,
    });
    res.status(201).json(newAnalytics);
  } catch (err) {
    console.error("Upload Analytics Error:", err);
    res.status(500).json({ error: "Failed to upload analytics data" });
  }
};