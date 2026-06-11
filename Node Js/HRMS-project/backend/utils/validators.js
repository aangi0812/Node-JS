export const validateRegister = ({ name, email, password, role }) => {
  if (!name || !email || !password) {
    return "Name, email, and password are required.";
  }

  if (!email.includes("@")) {
    return "Please provide a valid email address.";
  }

  if (password.length < 6) {
    return "Password must contain at least 6 characters.";
  }

  if (role && !["employee", "manager", "admin"].includes(role)) {
    return "Role must be employee, manager, or admin.";
  }

  return null;
};

import { ObjectId } from "mongodb";

export const validateLogin = ({ email, password }) => {
  if (!email || !password) {
    return "Email and password are required.";
  }

  if (!email.includes("@")) {
    return "Please provide a valid email address.";
  }

  return null;
};

export const validateObjectId = (id) => {
  return typeof id === "string" && ObjectId.isValid(id);
};
