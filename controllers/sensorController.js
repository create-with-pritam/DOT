import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// Insert data
export const addSensorData = async (req, res) => {
  try {
    const { temperature, humidity, device_id } = req.body;

    const newData = await prisma.sensorData.create({
      data: { temperature, humidity, device_id }
    });

    res.status(201).json({ message: "Data saved", newData });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to save sensor data" });
  }
};

// Fetch all data
export const getSensorData = async (req, res) => {
  try {
    const data = await prisma.sensorData.findMany({
      orderBy: { timestamp: "desc" }
    });
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch sensor data" });
  }
};
