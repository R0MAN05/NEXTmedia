import mongoose, { Document, Schema, model } from "mongoose";

export interface IPost extends Document {
    user: mongoose.Types.ObjectId;      // Fixed: One user per post (removed [])
    text?: string;                      // Added '?' because a post might only be an image
    img?: string;                     
    likes: mongoose.Types.ObjectId[];   // Correct: Array of user IDs who liked
    comments: {
        text: string;
        user: mongoose.Types.ObjectId;  // Fixed: One user per comment (removed [])
    }[];
}

const postSchema = new Schema<IPost>({
    user: {
        type: Schema.Types.ObjectId, //Specifies that this field must be a unique MongoDB ObjectId (the 24-character hex string).
        ref: 'User',  //Tells Mongoose that this ID points to a document in the 'User' collection, enabling "population" (linking data).
        required: true,  //Ensures a post cannot be saved unless it is linked to a user.
    },
    text: {
        type: String,
    },
    img: {
        type: String,
    },
    likes: [     //An Array ([]) of User ObjectIds. This keeps track of every user who liked the post to prevent duplicate likes and show total counts.
        {
            type: Schema.Types.ObjectId,
            ref: 'User',
        }
    ],
    comments: [   //An Array of Objects. Each object represents a single comment containing its own text (the message) and a user (who wrote it).
        {
            text: {
                type: String,
                required: true,
            },
            user: {
                type: Schema.Types.ObjectId,
                ref: 'User',
                required: true,
            },
        },
    ],


}, { timestamps: true });

const Post = model<IPost>('Post', postSchema);

export default Post;
