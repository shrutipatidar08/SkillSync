
const Message = require("../models/Message");
const Student = require("../models/student");

// Get all conversations
exports.getConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    const messages = await Message.find({
      $or: [
        { sender: userId },
        { receiver: userId }
      ]
    })
      .populate("sender", "name college")
      .populate("receiver", "name college")
      .sort({ createdAt: -1 });

    const conversations = new Map();

    messages.forEach((message) => {
      const senderId = message.sender._id.toString();
      const receiverId = message.receiver._id.toString();

      const otherUser =
        senderId === userId
          ? message.receiver
          : message.sender;

      const otherId = otherUser._id.toString();

      if (!conversations.has(otherId)) {
        conversations.set(otherId, {
          user: otherUser,
          lastMessage: message,
          unreadCount: 0
        });
      }

      if (
        receiverId === userId &&
        !message.readAt
      ) {
        conversations.get(otherId).unreadCount++;
      }
    });

    res.json(
      Array.from(conversations.values())
    );

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Get chat history with a student
exports.getMessages = async (req, res) => {
  try {
    const userId = req.user.id;
    const otherId = req.params.userId;

    if (userId === otherId) {
      return res.status(400).json({
        message: "You cannot chat with yourself"
      });
    }

    const [currentStudent, otherStudent] = await Promise.all([
      Student.findById(userId).select("connections"),
      Student.findById(otherId).select("connections")
    ]);

    if (!currentStudent || !otherStudent) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    const isConnected =
      currentStudent.connections.some(
        (id) => id.toString() === otherId
      ) &&
      otherStudent.connections.some(
        (id) => id.toString() === userId
      );

    if (!isConnected) {
      return res.status(403).json({
        message: "You can chat only with accepted connections"
      });
    }

    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: otherId },
        { sender: otherId, receiver: userId }
      ]
    })
      .populate("sender", "name")
      .populate("receiver", "name")
      .sort({ createdAt: 1 });

    // Mark received messages as read
    await Message.updateMany(
      {
        sender: otherId,
        receiver: userId,
        readAt: null
      },
      {
        $set: { readAt: new Date() }
      }
    );

    res.json(messages);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Mark messages as read
exports.markMessagesRead = async (req, res) => {
  try {
    const userId = req.user.id;
    const otherId = req.params.userId;

    await Message.updateMany(
      {
        sender: otherId,
        receiver: userId,
        readAt: null
      },
      {
        $set: { readAt: new Date() }
      }
    );

    res.json({
      message: "Messages marked as read"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
