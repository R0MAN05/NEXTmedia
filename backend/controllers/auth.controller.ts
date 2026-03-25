import { type Request, type Response } from "express";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import { generateTokenAndSetCookie } from "../lib/generateToken.js"
import { type AuthenticatedRequest } from "../middleware/protectRoute.js"


// We define 'type' aliases for the incoming data
type SignupBody = {
  fullName: string;
  username: string;
  email: string;
  password: string;
};

type LoginBody = {
  username: string;
  password: string;
};

export const signup = async (
  req: Request<{}, {}, SignupBody>, // Params, ResBody, ReqBody
  res: Response,
) => {
  try {
    const { fullName, username, email, password } = req.body;

    //Will check if the entered email by the user is valid or not.
    // TypeScript now knows 'email' is a string because of SignupBody
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    //Checks if the username is already taken.
    const existingUser = await User.findOne({
      username: username,
    });
    if (existingUser) {
      return res.status(400).json({ error: "Username is already taken" });
    }

    // Password must be of atleast of 6 character handle.
    if (password.length < 6) {
      return res
        .status(400)
        .json({ error: "Password must be at least 6 characters." });
    }

    //Hashes the password.
    // remains same for .ts
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    //if the user is new (newly registering user).
    const newUser = new User({
      fullName: fullName, //could also use the shorthand property like fullname, username, email, since the value is same.
      username: username,
      email: email,
      password: hashedPassword, // taking the password from the user, hashing it, using the hashed password then registering the newUser.
    });

    if (newUser) {
      generateTokenAndSetCookie(newUser._id.toString(), res);
      await newUser.save(); //save the new user to the database (with above details)

      res.status(201).json({
        _id: newUser._id, //note here dont password for the security and possible leaks.
        username: newUser.username,
        fullname: newUser.fullName,
        email: newUser.email,
        follower: newUser.followers,
        following: newUser.following,
        profileImg: newUser.profileImg,
        coverImg: newUser.coverImg,
      });
    } else {
      res.status(400).json({ error: "Invalid user data" });
    }
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.log("Error in signup controller", error.message);
    }
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const login = async (req: Request<{}, {}, LoginBody>, res: Response) => {
  try {
    const { username, password } = req.body;

    // 1. INPUT CHECK: Did they even type anything?
    if (!username || !password) {
      return res.status(400).json({ error: "Please provide both username and password" });
    }

    // 2. DATABASE CHECK: Find the user
    const user = await User.findOne({ username });

    // 3. AUTH CHECK: We use the 'user?.password' safely
    const isPasswordCorrect = await bcrypt.compare(password, user?.password || "");

    // 4. THE GUARD: If 'user' is null OR password is wrong
    if (!user || !isPasswordCorrect) {
      return res.status(400).json({ error: "Invalid username or password" });
    }

    // SUCCESS: TS now knows 100% that 'user' exists here!
    generateTokenAndSetCookie(user._id.toString(), res);

    res.status(200).json({
      _id: user._id,
      username: user.username,
      // ...
    });

  } catch (error: unknown) {
    if (error instanceof Error) {
        console.log("Error in login controller", error.message);
    }
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    // 1. Clear the cookie by setting maxAge to 0
    res.cookie("jwt", "", { maxAge: 0 });

    // 2. Return success message
    res.status(200).json({ message: "Logged out successfully." });
  } catch (error: unknown) {
    // 3. MODERN STYLE: The "Unknown" Catch
    if (error instanceof Error) {
      console.log("Error in logout controller", error.message);
    } else {
      console.log("An unexpected error occurred in logout");
    }

    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const getMe = async (req: AuthenticatedRequest, res: Response) => {
  try {
    //// req.user is now recognized because of AuthenticatedRequest!
    const user = await User.findById(req.user?._id).select("-password"); // With the ?: If req.user is null or undefined, the code stops looking further and just returns undefined for that whole part. findById(undefined) won't crash your server; it will just return no user.
    res.status(200).json(user);
  } catch (error: unknown) {
    if(error instanceof Error) console.log("Error in getMe controller:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
