// controllers/userController.js
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Simple email regex for validation
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Password validator function
const isValidPassword = (password) => {
  // Example rules: at least 8 chars, 1 uppercase, 1 lowercase, 1 number
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
  return passwordRegex.test(password);
};

// Controller function to create a new user
export const createUser = async (req, res) => {
  const { name, password, email } = req.body;

  try {
    // Basic validations
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required." });
    }

    // Email validation
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Invalid email format." });
    }

    // Password validation
    if (!isValidPassword(password)) {
      return res.status(400).json({ 
        error: "Password must be at least 8 characters, contain 1 uppercase letter, 1 lowercase letter, and 1 number." 
      });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({ error: "User with this email already exists." });
    }

    // Hash the password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
    });

    // Don't return password in response
    const { password: _, ...userWithoutPassword } = newUser;

    res.status(201).json({ message: "User created successfully", user: userWithoutPassword });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Controller to get a single user by email or id
export const getUser = async (req, res) => {
  try {
    const { email, id } = req.query;

    if (!email && !id) {
      return res.status(400).json({ error: "Please provide user email or id" });
    }

    const user = await prisma.user.findUnique({
      where: email ? { email } : { id: Number(id) },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Exclude password
    const { password, ...userWithoutPassword } = user;

    res.status(200).json({ user: userWithoutPassword });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Controller to get all users (optional)
export const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany();

    const usersWithoutPassword = users.map(({ password, ...user }) => user);

    res.status(200).json({ users: usersWithoutPassword });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id, email } = req.query;

    if (!id && !email) {
      return res.status(400).json({ error: "Please provide user id or email to delete" });
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: email ? { email } : { id: Number(id) },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Delete user
    await prisma.user.delete({
      where: email ? { email } : { id: Number(id) },
    });

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { id, email } = req.query; // identify user
    const { name, newEmail, password } = req.body; // new data

    if (!id && !email) {
      return res.status(400).json({ error: "Please provide user id or email to update" });
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: email ? { email } : { id: Number(id) },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const updateData = {};

    if (name) updateData.name = name;

    if (newEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(newEmail)) {
        return res.status(400).json({ error: "Invalid email format." });
      }
      updateData.email = newEmail;
    }

    if (password) {
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
      if (!passwordRegex.test(password)) {
        return res.status(400).json({ 
          error: "Password must be at least 8 characters, contain 1 uppercase, 1 lowercase letter, and 1 number." 
        });
      }
      const hashedPassword = await bcrypt.hash(password, 10);
      updateData.password = hashedPassword;
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: email ? { email } : { id: Number(id) },
      data: updateData,
    });

    const { password: _, ...userWithoutPassword } = updatedUser;

    res.status(200).json({ message: "User updated successfully", user: userWithoutPassword });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

