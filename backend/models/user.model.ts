import mongoose, { Document, Schema, model } from "mongoose";

// Defined the User Interface
export interface IUser extends Document {
  //extends Document tells TypeScript that this object also has Mongoose-specific properties like .save() or ._id. Notice we use string for text and mongoose.Types.ObjectId[] for your arrays.
  username: string;
  fullName: string;
  email: string;
  password: string;
  followers: mongoose.Types.ObjectId[]; // Array of IDs
  following: mongoose.Types.ObjectId[];
  profileImg: string;
  coverImg: string;
  bio: string;
  links: string;
  likedPosts: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

//Apply the interface to the Schema definition.
const userSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
    },
    fullName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
      minLength: 6,
    },

    followers: [
      {
        type: Schema.Types.ObjectId, //a follower would have a (some bit 16-bit id assigned to them by mongoDB)
        ref: "User",
        default: [],
      },
    ],
    following: [
      {
        type: Schema.Types.ObjectId, //a follower would have a (some bit 16-bit id assigned to them by mongoDB)
        ref: "User",
        default: [],
      },
    ],

    profileImg: {
      type: String,
      default: "",
    },
    coverImg: {
      type: String,
      default: "",
    },
    bio: {
      type: String,
      default: "",
    },
    links: {
      type: String,
      default: "",
    },
    likedPosts: [
      {
        type: Schema.Types.ObjectId,
        ref: "Post",
        default: [],
      },
    ],
  },
  {
    timestamps: true,
  },
);

// Define the model with a Capital Letter (Standard for Classes/Models)
const User = model<IUser>("User", userSchema);

export default User;
