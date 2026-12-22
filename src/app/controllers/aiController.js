const aiService = require("../services/aiService");
const sendResponse = require("../../shared/utils/responseHandler");
const errorHandler = require("../../shared/utils/errorHandler");

const generateImprovedDescription = async (req, res) => {
  try {
    const { title, description } = req.body;
    const improvedDescription = await aiService.generateImprovedDescription(
      title,
      description,
    );
    return sendResponse(res, 200, true, "Description improved", {
      improvedDescription,
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

const convertSpeechToText = async (req, res) => {
  try {
    const text = await aiService.convertSpeechToText(req.file);
    return sendResponse(res, 200, true, "Audio converted to text", { text });
  } catch (error) {
    return errorHandler(error, res);
  }
};

module.exports = {
  generateImprovedDescription,
  convertSpeechToText,
};
