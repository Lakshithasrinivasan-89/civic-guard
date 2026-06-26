const { ai } = require('../services/geminiService');

/**
 * Agent 4: Complaint Generation Agent
 * Generates a professional, official civic complaint draft.
 * 
 * @param {object} issueData - Data from Agent 1 ({ category, description })
 * @param {object} severityData - Data from Agent 2 ({ severity, reasoning })
 * @param {object} routingData - Data from Agent 3 ({ department, reasoning })
 * @param {string} location - User-entered location of the issue
 * @returns {Promise<{title: string, complaintText: string}>}
 */
async function runComplaintAgent(issueData, severityData, routingData, location) {
  const prompt = `You are an AI Complaint Writing Agent. Generate a professional civic complaint.
  
Issue Details:
- Issue Category: ${issueData.category}
- Description: ${issueData.description}
- Location: ${location}
- Severity: ${severityData.severity} (Reasoning: ${severityData.reasoning})
- Responsible Department: ${routingData.department} (Reasoning: ${routingData.reasoning})

Format it as an official complaint. Include:
1. Formal Title (Subject)
2. Salutation (e.g., To the Commissioner / Department Head)
3. Issue and Location description
4. Urgency details (Severity)
5. Recommended Action
6. A professional closing sign-off.
`;

  const schema = {
    type: "OBJECT",
    properties: {
      title: {
        type: "STRING",
        description: "A formal, concise subject line for the complaint."
      },
      complaintText: { 
        type: "STRING", 
        description: "The complete body text of the official civic complaint, formatted professionally."
      }
    },
    required: ["title", "complaintText"]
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
    console.error("Error in Complaint Writing Agent:", error);
    throw new Error(`Complaint Writing Agent failed: ${error.message}`);
  }
}

module.exports = runComplaintAgent;
