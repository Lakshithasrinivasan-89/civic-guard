const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("WARNING: GEMINI_API_KEY is not defined in the environment. Please configure it in your backend/.env file.");
}

// Initialize the Google GenAI client
const ai = new GoogleGenAI({ apiKey });

/**
 * Helper to structure file buffers for Gemini multimodal requests.
 * @param {Buffer} buffer - File buffer
 * @param {string} mimeType - File mime type (e.g. 'image/jpeg')
 * @returns {object} formatted object for Gemini contents API
 */
function fileToGenerativePart(buffer, mimeType) {
  return {
    inlineData: {
      data: buffer.toString("base64"),
      mimeType
    }
  };
}

module.exports = {
  ai,
  fileToGenerativePart
};
