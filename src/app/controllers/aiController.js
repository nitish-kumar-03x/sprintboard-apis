const aiService = require("../services/aiService");
const errorHandler = require("../../shared/utils/errorHandler");

const generateImprovedDescription = async (req, res) => {
  try {
    const { title, description } = req.body;
    const improvedDescription = await aiService.generateImprovedDescription(
      title,
      description,
    );

    return res.status(200).json({
      success: true,
      improvedDescription,
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

const convertSpeechToText = async (req, res) => {
  try {
    const text = await aiService.convertSpeechToText(req.file);

    return res.status(200).json({
      success: true,
      text,
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

module.exports = {
  generateImprovedDescription,
  convertSpeechToText,
};
