import express from "express";
import { PrismaClient } from "@prisma/client";
import { createUser,getUser,deleteUser,getAllUsers,updateUser } from "../controllers/usercontroller.js";

export const userRouter = express.Router();

const prisma = new PrismaClient();

userRouter.get("/", (req, res) => {
  res.send("📃 Get all users");
});

userRouter.post("/user", createUser);
userRouter.get("/user/:id", getUser);
userRouter.get("/users", getAllUsers);
userRouter.delete("/user/:id", deleteUser);
userRouter.put("/user/:id", updateUser);

userRouter.get("/user/:id", (req, res) => {
    res.send("Get particular user");
})
