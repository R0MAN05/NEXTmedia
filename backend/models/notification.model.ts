import mongoose, { Document, Schema, model } from "mongoose";

export interface INotification extends Document {
  from: mongoose.Types.ObjectId;
  to: mongoose.Types.ObjectId;
  type: "follow" | "like" | "comment";
  //  type Literal Types: Instead of just saying type is a string, we can tell TypeScript exactly which strings are allowed. This is called a Union Type. If you later try to create a notification with the type "poke", TypeScript will stop you because it's not in your allowed list.
  read: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    from: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    to: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      required: true,
      enum: ["follow", "like", "comment"],
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

const Notification = model<INotification>("Notification", notificationSchema);
export default Notification;
