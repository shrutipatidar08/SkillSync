
const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },
    senderName: {
      type: String,
      default: ""
    },
    receiverName: {
      type: String,
      default: ""
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000
    },
    readAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

messageSchema.index({ sender: 1, receiver: 1, createdAt: -1 });
messageSchema.index({ receiver: 1, readAt: 1 });

module.exports = mongoose.model("Message", messageSchema);
