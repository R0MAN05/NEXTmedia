//.js at the end cause the final end process is ts gonna convert it back to .js so NODE Js check for .js file during runtime so import as .js
import jwt from "jsonwebtoken";

// Add 'type' before the curly braces or inside them
import { type Request, type Response, type NextFunction } from "express";

// For your User model, 'User' is a Value (the model),
// but 'IUser' is just a Type (the interface).
import User, { type IUser } from "../models/user.model.js"; // Import IUser interface



// 1. Define a custom interface for this request
export interface AuthenticatedRequest extends Request {
  user?: IUser; // Tell TS that a user might exist on this request
}

interface JwtPayload {
  userId: string;
}

export const protectRoute = async (
  req: AuthenticatedRequest, // Use our custom type here
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = req.cookies.jwt; // to get the jwt cookie like this we need to add a middleware in server.js

    // if the token can't be retrieved:
    if (!token) {
      return res.status(401).json({ error: "Unauthorized No Token Provided" });
    }

    // if we got the token decode it:
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
    // The '!' tells TS the secret definitely exists. 'as JwtPayload' tells it the shape.

    // if the token doesn't get decoded(invalid token):
    if (!decoded) {
      return res.status(400).json({ error: "Unauthorized: Invalid Token" });
    }

    // if the token is decoded success
    const user = await User.findById(decoded.userId).select("-password"); //using the userId created by DB which was passed to the token as a playload when created, we use it to find the user in the DB and return this decoded token back to the client by removing the password field.

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Now TypeScript is happy because AuthenticatedRequest has 'user'
    req.user = user; //into the request object add this user field.
    next(); //and at last call the next function.

  } catch (error: unknown) { 
    // 1. We check: "Is this actually an Error object?"
    if (error instanceof Error) {
        // Now TypeScript KNOWS this has a .message property
        console.log("Error in protectRoute middleware:", error.message);
    } else {
        // This handles cases where something weird was thrown
        console.log("An unexpected error occurred:", error);
    }

    res.status(500).json({ error: "Internal Server Error" });
}
};
