const { ai, fileToGenerativePart } = require('../services/geminiService');

/**
 * Agent 1: Issue Detection Agent
 * Analyzes the uploaded civic issue image. Identifies the issue category, describes it briefly, and provides a confidence score.
 * 
 * @param {Buffer} imageBuffer - Buffer of the uploaded image
 * @param {string} mimeType - Mime type of the image
 * @returns {Promise<{category: string, description: string, confidence: number}>}
 */
async function runIssueDetectionAgent(imageBuffer, mimeType) {
  const prompt = `You are an AI Issue Detection Agent. Analyze the uploaded civic issue image. Identify the issue category, describe it briefly, and provide a confidence score.`;
  
  const imagePart = fileToGenerativePart(imageBuffer, mimeType);

  const schema = {
    type: "OBJECT",
    properties: {
      category: { 
        type: "STRING",
        description: "The category of the civic issue (e.g., Pothole, Garbage Dump, Broken Streetlight, Water Leakage, Fallen Tree, Road Damage, etc.)"
      },
      description: { 
        type: "STRING", 
        description: "A brief, clear description of the civic issue as observed in the image." 
      },
      confidence: { 
        type: "INTEGER", 
        description: "Confidence percentage of the detection, an integer between 0 and 100." 
      }
    },
    required: ["category", "description", "confidence"]
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        imagePart,
        prompt
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });

    const resultText = response.text;
    return JSON.parse(resultText);
  } catch (error) {
    console.error("Error in Issue Detection Agent:", error);
    throw new Error(`Issue Detection Agent failed: ${error.message}`);
  }
}

module.exports = runIssueDetectionAgent;
