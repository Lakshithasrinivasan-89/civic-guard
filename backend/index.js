const express = require('express');
const cors = require('cors');
const multer = require('multer');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const runIssueDetectionAgent = require('./agents/issueDetectionAgent');
const runSeverityAgent = require('./agents/severityAgent');
const runRoutingAgent = require('./agents/routingAgent');
const runComplaintAgent = require('./agents/complaintAgent');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend connection
app.use(cors());
app.use(express.json());

// Set up Multer for handling file uploads (in-memory storage for clean local workspace)
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Helper for Mock Data if Gemini API Key is not set
// Helper for Mock Data if Gemini API Key is not set
const getMockData = (location, manualCategory, manualDescription) => {
  const category = manualCategory || "Pothole";
  
  let description = manualDescription;
  if (!description) {
    if (category === "Pothole") {
      description = "A large, deep pothole spanning approximately 1.5 meters across the center of the asphalt road, creating immediate hazard for vehicles.";
    } else if (category === "Garbage Dump") {
      description = "A large open pile of overflowing household waste and plastic bags discarded on the pavement, generating foul odors and sanitary risks.";
    } else if (category === "Broken Streetlight") {
      description = "A streetlight fixture with a broken light grid, leaving the pedestrian lane and road section in complete darkness during the night.";
    } else if (category === "Water Leakage") {
      description = "Pressurized clean water leaking from a broken municipal underground pipeline, flooding the street and creating soil erosion.";
    } else if (category === "Fallen Tree") {
      description = "A medium-sized tree trunk that has fallen across the public pedestrian walkway, blocking foot traffic completely.";
    } else {
      description = "A public civic hazard causing community inconvenience and safety concerns at this location.";
    }
  }

  const department = category === "Garbage Dump" ? "Sanitation" : 
                     category === "Broken Streetlight" ? "Electricity Department" :
                     category === "Water Leakage" ? "Water Supply" :
                     category === "Fallen Tree" ? "Parks Department" : "Road Maintenance";

  return {
    detection: {
      category: category,
      description: description,
      confidence: 100
    },
    severity: {
      severity: "High",
      reasoning: `The ${category.toLowerCase()} is situated in a high-traffic urban zone, representing immediate public safety, infrastructure, or sanitary concerns.`
    },
    routing: {
      department: department,
      reasoning: `The reported problem involves ${category.toLowerCase()}, which falls directly under the scope and municipal jurisdiction of the local ${department} for corrective repairs.`
    },
    complaint: {
      title: `Official Complaint: Urgent Attention Required for ${category} at ${location}`,
      complaintText: `To,\nThe Department Head,\n${department} Department\n\nSubject: Official Complaint regarding a severe ${category.toLowerCase()} issue\n\nDear Sir/Madam,\n\nI am writing to formally log a civic grievance regarding a ${category.toLowerCase()} at the following location: ${location}.\n\nIncident Details:\n- Hazard: ${category}\n- Description: ${description}\n- Urgency Level: HIGH\n\nThis issue poses an immediate risk to local residents, vehicle traffic, and pedestrian safety. We request the ${department} to inspect this location and dispatch a field team for repair operations at the earliest.\n\nThank you for your prompt assistance.\n\nSincerely,\nLakshitha\nCivicGuard AI Citizen`
    }
  };
};

// Analysis route
app.post('/api/analyze', upload.single('image'), async (req, res) => {
  try {
    const { location, manualCategory, manualDescription } = req.body;
    const image = req.file;

    if (!location) {
      return res.status(400).json({ success: false, error: 'Location is required.' });
    }

    // Check if image was uploaded
    if (!image) {
      return res.status(400).json({ success: false, error: 'Civic issue image is required.' });
    }

    console.log(`\n--- Starting CivicGuard AI Analysis for Location: "${location}" ---`);

    // Check if Gemini API key exists
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey.trim() === '') {
      console.log('NOTICE: GEMINI_API_KEY not found. Running in mock workflow mode.');
      // Simulate network latency of agents processing sequentially
      await new Promise(resolve => setTimeout(resolve, 3000));
      const mockResult = getMockData(location, manualCategory, manualDescription);
      return res.json({
        success: true,
        data: mockResult
      });
    }

    // --- AGENT WORKFLOW SEQUENTIAL EXECUTION ---
    let detectionResult;
    const isManualOverride = manualCategory && manualCategory.trim() !== '' && manualDescription && manualDescription.trim() !== '';

    if (isManualOverride) {
      console.log('Manual Category & Description provided. Bypassing Agent 1 (Detection).');
      detectionResult = {
        category: manualCategory,
        description: manualDescription,
        confidence: 100
      };
    } else {
      // Stage 1: Issue Detection Agent (Multimodal)
      console.log('Executing Agent 1: Issue Detection...');
      detectionResult = await runIssueDetectionAgent(image.buffer, image.mimetype);
      console.log('Agent 1 Complete:', detectionResult);
    }

    // Stage 2: Severity Assessment Agent
    console.log('Executing Agent 2: Severity Assessment...');
    const severityResult = await runSeverityAgent(detectionResult);
    console.log('Agent 2 Complete:', severityResult);

    // Stage 3: Department Routing Agent
    console.log('Executing Agent 3: Department Routing...');
    const routingResult = await runRoutingAgent(detectionResult, severityResult);
    console.log('Agent 3 Complete:', routingResult);

    // Stage 4: Complaint Generation Agent
    console.log('Executing Agent 4: Complaint Writing...');
    const complaintResult = await runComplaintAgent(detectionResult, severityResult, routingResult, location);
    console.log('Agent 4 Complete:', complaintResult);

    console.log('--- Analysis Workflow Successfully Completed ---\n');

    res.json({
      success: true,
      data: {
        detection: detectionResult,
        severity: severityResult,
        routing: routingResult,
        complaint: complaintResult
      }
    });

  } catch (error) {
    console.error('Error during analysis pipeline:', error);
    res.status(500).json({
      success: false,
      error: 'An error occurred during the multi-agent analysis pipeline.',
      details: error.message
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  const apiKeySet = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '';
  res.json({
    status: 'healthy',
    geminiApiKeyConfigured: apiKeySet,
    mode: apiKeySet ? 'Production (Gemini AI Enabled)' : 'Demo (Mock Mode Fallback)'
  });
});

app.listen(PORT, () => {
  console.log(`CivicGuard Backend Server is running on port ${PORT}`);
  console.log(`Health check available at http://localhost:${PORT}/api/health`);
});
