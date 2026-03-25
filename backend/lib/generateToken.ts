import jwt from "jsonwebtoken";
import { type Response } from "express";

export const generateTokenAndSetCookie = (userId: String, res: Response) => {
  //userId: string: This ensures that when you call this from your controller using user._id.toString(), the types match perfectly.
  const token = jwt.sign({ userId }, process.env.JWT_SECRET!, {
    // the {userId} is passed in a playload in this creacted token. Is used in protectRoute.js
    expiresIn: "15d",
  });

  res.cookie("jwt", token, {
    maxAge: 15 * 24 * 60 * 60 * 1000, // 15 days in milliseconds
    httpOnly: true, // prevents XSS attacks
    sameSite: "strict", // prevents CSRF attacks
    secure: process.env.NODE_ENV !== "development",
  });

  return token;
};
