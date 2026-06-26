const { ai } = require('../services/geminiService');

/**
 * Agent 2: Severity Assessment Agent
 * Classifies the urgency of the detected civic issue.
 * 
 * @param {object} issueData - Data from Agent 1 ({ category, description, confidence })
 * @returns {Promise<{severity: string, reasoning: string}>}
 */
async function runSeverityAgent(issueData) {
  const prompt = `You are a Severity Assessment Agent. Based on the detected civic issue below, classify its urgency.
  
Civic Issue Category: ${issueData.category}
Description: ${issueData.description}

Possible values for severity: Low, Medium, High, Critical.
Explain clearly why this severity level is selected based on public safety, property damage potential, or environmental impact.`;

  const schema = {
    type: "OBJECT",
    properties: {
      severity: { 
        type: "STRING", 
        enum: ["Low", "Medium", "High", "Critical"],
        description: "The assessed severity of the civic issue."
      },
      reasoning: { 
        type: "STRING", 
        description: "A detailed explanation of why this severity level was assigned."
      }
    },
    required: ["severity", "reasoning"]
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });

    const resultText = response.text;
    return JSON.parse(resultText);
  } catch (error) {
    console.error("Error in Severity Assessment Agent:", error);
    throw new Error(`Severity Assessment Agent failed: ${error.message}`);
  }
}

module.exports = runSeverityAgent;
