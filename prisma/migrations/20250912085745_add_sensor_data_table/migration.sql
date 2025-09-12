-- CreateTable
CREATE TABLE "public"."SensorData" (
    "id" SERIAL NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "temperature" DOUBLE PRECISION,
    "humidity" DOUBLE PRECISION,
    "device_id" TEXT,

    CONSTRAINT "SensorData_pkey" PRIMARY KEY ("id")
);
