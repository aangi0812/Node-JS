import bcrypt from "bcryptjs";
import { getDB } from "../config/db.js";
import { USER_COLLECTION } from "../models/user.model.js";
import { generateToken } from "../utils/generateToken.js";
import { validateLogin, validateRegister } from "../utils/validators.js";

export const register = async (req, res) => {
  try {
    const error = validateRegister(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const db = getDB();
    const existingUser = await db.collection(USER_COLLECTION).findOne({ email: req.body.email });
    if (existingUser) {
      return res.status(409).json({ message: "A user with that email already exists." });
    }

    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    const newUser = {
      name: req.body.name,
      email: req.body.email,
      password: hashedPassword,
      role: req.body.role || "employee",
      createdAt: new Date(),
    };

    const result = await db.collection(USER_COLLECTION).insertOne(newUser);
    const user = result.insertedId ? { ...newUser, _id: result.insertedId } : newUser;

    const token = generateToken(user);

    res.status(201).json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const error = validateLogin(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const db = getDB();
    const user = await db.collection(USER_COLLECTION).findOne({ email: req.body.email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const validPassword = await bcrypt.compare(req.body.password, user.password);
    if (!validPassword) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const token = generateToken(user);

    res.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
