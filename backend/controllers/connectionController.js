
const Student = require("../models/Student");

// Send connection request
exports.sendRequest = async (req, res) => {
  try {
    const senderId = req.user.id;
    const { receiverId } = req.body;

    if (senderId === receiverId) {
      return res.status(400).json({
        message: "You cannot send request to yourself"
      });
    }

    const sender = await Student.findById(senderId);
    const receiver = await Student.findById(receiverId);

    if (!sender || !receiver) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    if (sender.connections.includes(receiverId)) {
      return res.status(400).json({
        message: "Already connected"
      });
    }

    if (sender.sentRequests.includes(receiverId) ||
        sender.receivedRequests.includes(receiverId)) {
      return res.status(400).json({
        message: "Request already exists"
      });
    }

    sender.sentRequests.push(receiverId);
    receiver.receivedRequests.push(senderId);

    await sender.save();
    await receiver.save();

    res.json({ message: "Connection request sent successfully" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Get received requests
exports.getRequests = async (req, res) => {
  try {
    const student = await Student.findById(req.user.id)
      .populate("receivedRequests", "name college bio skills interests");

    res.json(student.receivedRequests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Accept request
exports.acceptRequest = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { requestId } = req.body;

    const student = await Student.findById(studentId);
    const sender = await Student.findById(requestId);

    if (!student || !sender) {
      return res.status(404).json({ message: "Student not found" });
    }

    if (!student.receivedRequests.includes(requestId)) {
      return res.status(400).json({ message: "Request not found" });
    }

    student.receivedRequests.pull(requestId);
    sender.sentRequests.pull(studentId);

    student.connections.addToSet(requestId);
    sender.connections.addToSet(studentId);

    await student.save();
    await sender.save();

    res.json({ message: "Connection request accepted" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Reject request
exports.rejectRequest = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { requestId } = req.body;

    const student = await Student.findById(studentId);
    const sender = await Student.findById(requestId);

    if (!student || !sender) {
      return res.status(404).json({ message: "Student not found" });
    }

    if (!student.receivedRequests.includes(requestId)) {
      return res.status(400).json({ message: "Request not found" });
    }

    student.receivedRequests.pull(requestId);
    sender.sentRequests.pull(studentId);

    await student.save();
    await sender.save();

    res.json({ message: "Connection request rejected" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Get accepted connections
exports.getConnections = async (req, res) => {
  try {
    const student = await Student.findById(req.user.id)
      .populate("connections", "name college bio skills interests");

    res.json(student.connections);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
