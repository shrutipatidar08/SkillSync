
const Message = require("../models/Message");
const Student = require("../models/student");

// Get all conversations
exports.getConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    const messages = await Message.find({
      $or: [{ sender: userId }, { receiver: userId }]
    }).sort({ createdAt: -1 });

    const otherIds = [
      ...new Set(
        messages.map((message) =>
          message.sender.toString() === userId
            ? message.receiver.toString()
            : message.sender.toString()
        )
      )
    ];

    const students = await Student.find({
      _id: { $in: otherIds }
    }).select("name college");

    const studentMap = new Map(
      students.map((student) => [
        student._id.toString(),
        student
      ])
    );

    const conversations = new Map();

    messages.forEach((message) => {
      const senderId = message.sender.toString();
      const receiverId = message.receiver.toString();

      const otherId =
        senderId === userId ? receiverId : senderId;

      if (!conversations.has(otherId)) {
        const otherStudent = studentMap.get(otherId);

        conversations.set(otherId, {
          user: otherStudent || {
            _id: otherId,
            name: "Unknown User",
            college: ""
          },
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

    res.json(Array.from(conversations.values()));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get chat history
exports.getMessages = async (req, res) => {
  try {
    const userId = req.user.id;
    const otherId = req.params.userId;

    if (userId === otherId) {
      return res.status(400).json({
        message: "You cannot chat with yourself"
      });
    }

    const currentStudent = await Student.findById(userId);

    if (!currentStudent) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    const otherStudent = await Student.findById(otherId);

    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: otherId },
        { sender: otherId, receiver: userId }
      ]
    }).sort({ createdAt: 1 });

    if (!messages.length) {
      return res.status(404).json({
        message: "Conversation not found"
      });
    }

    // If the other account still exists, check accepted connection.
    if (otherStudent) {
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
    }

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
    res.status(500).json({ message: error.message });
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
    res.status(500).json({ message: error.message });
  }
};
