import jwt from "jsonwebtoken";

const secret = process.env.JWT_SECRET || "supersecretjwtkey";

export const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    },
    secret,
    {
      expiresIn: "1d",
    }
  );
};
