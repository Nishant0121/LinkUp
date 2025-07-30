const TypingTest = require("../models/TypingTest.model");
const User = require("../models/User.model");

exports.submitTestResult = async (req, res) => {
  try {
    const {
      wpm,
      accuracy,
      testDuration,
      charactersTyped,
      correctCharacters,
      incorrectCharacters,
    } = req.body;

    // Calculate score (you can adjust this formula)
    const score = Math.round(((wpm * accuracy) / 100) * 10);

    const testResult = new TypingTest({
      user: req.user.userId,
      wpm,
      accuracy,
      score,
      testDuration,
      charactersTyped,
      correctCharacters,
      incorrectCharacters,
    });

    await testResult.save();

    res.status(201).json({
      success: true,
      data: testResult,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

exports.getLeaderboard = async (req, res) => {
  try {
    const leaderboard = await TypingTest.aggregate([
      {
        $group: {
          _id: "$user",
          maxScore: { $max: "$score" },
          avgWpm: { $avg: "$wpm" },
          avgAccuracy: { $avg: "$accuracy" },
          testsTaken: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $project: {
          "user.password": 0,
          "user.__v": 0,
          "user.createdAt": 0,
          "user.updatedAt": 0,
        },
      },
      { $sort: { maxScore: -1 } },
      { $limit: 20 },
    ]);

    res.status(200).json({
      success: true,
      data: leaderboard,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

exports.getUserTests = async (req, res) => {
  try {
    const tests = await TypingTest.find({ user: req.user.userId })
      .sort({ testDate: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      data: tests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
