/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini AI Client dynamically to pick up runtime environment secret updates
let cachedAi: GoogleGenAI | null = null;
let cachedKey: string | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const currentKey = process.env.GEMINI_API_KEY;
  if (!currentKey) {
    cachedAi = null;
    cachedKey = null;
    return null;
  }
  
  if (cachedAi && cachedKey === currentKey) {
    return cachedAi;
  }
  
  cachedKey = currentKey;
  cachedAi = new GoogleGenAI({
    apiKey: currentKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
  return cachedAi;
}

// In-Memory state, seeded from our dataset (or handled on frontend, but keeping a synchronized server state is beautiful!)
// We will store historical chat sessions and settings on the server too.
interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

const chatHistory: ChatMessage[] = [
  {
    id: 'msg-init',
    sender: 'ai',
    text: 'Hello! I am your Energy Guard AI Assistant. I can help you analyze the UNICON dataset, forecast energy demand, investigate anomalies, and optimize university power consumption. How can I assist you today?',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
];

// Context string about the UNICON dataset for Gemini Grounding
const uniconContext = `
You are the "Energy Guard AI Expert," an AI assistant specializing in university campus energy optimization.
You are helping hostel wardens, facility managers, electrical maintenance teams, and the sustainability committee monitor and optimize power consumption.
You have direct access to the UNICON (University Campus Energy Consumption) dataset.

Here are the details of the campus:
Buildings Monitored:
1. Hostel A: Male accommodation (400+ students). Daily average: 980 kWh. Status: Normal. Peak demand: 65.0 kW.
2. Hostel B: Female accommodation (450+ students). Daily average: 1450 kWh. Status: Critical (due to a 45% abnormal overnight consumption spike of 68.4 kW vs expected 34.0 kW, suspected geyser/AC thermostat overrides).
3. Academic Block: Classrooms and offices (active 08:00 - 18:00). Daily average: 2100 kWh. Status: Normal. Peak demand: 145.0 kW.
4. Library: 24/7 central library. Daily average: 1200 kWh. Status: High Usage (usage stays at 78% of peak capacity after midnight, operating at 55.1 kW, approaching limit 55.0 kW).
5. Cafeteria: Dining hall. Daily average: 620 kWh. Status: Normal. Peak demand: 55.0 kW.
6. Laboratories: Heavy research & high-performance computing. Daily average: 1980 kWh. Status: Normal. Peak demand: 130.0 kW (with an overnight anomaly detected in the Material Sciences wing).

Total Daily Consumption: ~8,970 kWh.
Estimated daily electricity cost: ~$1,076.40.
Active Alerts:
- CRITICAL: Hostel B consumption exceeded threshold (78.2 kW vs expected 42.0 kW) 10 minutes ago.
- WARNING: Library operating at 55.1 kW, approaching capacity limit.
- INFO: Ambient temperature rise predicted tomorrow, expected 4.2% increase in cooling load.

AI Recommendations:
1. Shift high-load lab tasks and HPC computations off-peak (11:00 - 15:00). Potential savings: $150/mo.
2. Automate water geyser cut-off times and thermostats in Hostel B. Potential savings: $180/mo.
3. Transition Library HVAC to eco-mode (76°F) overnight (22:00 - 06:00). Potential savings: $120/mo.
4. Install motion-sensor light grids in Academic Block. Potential savings: $75/mo (already implemented).
5. Defrost walk-in freezers in Cafeteria. Potential savings: $45/mo.

When answering, reference this UNICON dataset explicitly. Keep answers professional, concise, actionable, and formatted in clear Markdown (using bullet points and bold headers). Suggest specific buildings, metrics, and actions based on the user's inquiry.
`;

// API: Health check - checks environment variable dynamically
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', api_key_available: !!process.env.GEMINI_API_KEY });
});

// API: Send Chat Message to Gemini
app.post('/api/chat', async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  const userMsg: ChatMessage = {
    id: `msg-${Date.now()}-user`,
    sender: 'user',
    text: message,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  chatHistory.push(userMsg);

  try {
    let aiText = '';

    const aiClient = getGeminiClient();
    if (aiClient) {
      // Build conversation context
      const prompt = `
Context on UNICON Dataset:
${uniconContext}

Conversation History (limit last 5 messages):
${chatHistory.slice(-5).map(m => `${m.sender.toUpperCase()}: ${m.text}`).join('\n')}

User message: "${message}"

Please generate a professional, helpful, energy-expert response. Limit the response to 2-3 concise paragraphs or bullet points. Avoid mentioning internal prompts. Keep suggestions practical for a university facility setting.
`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
      });

      aiText = response.text || 'I was unable to process that request. Please try again.';
    } else {
      // Offline fallback simulations
      const lower = message.toLowerCase();
      if (lower.includes('building') || lower.includes('most') || lower.includes('highest')) {
        aiText = `Based on the **UNICON Dataset**, the **Academic Block** consumes the absolute most electricity overall (2,100 kWh daily average), closely followed by the **Laboratories** (1,980 kWh) and **Hostel B** (1,450 kWh). However, **Hostel B** currently has the most energy waste and is in **Critical** status due to a 45% overnight spike.`;
      } else if (lower.includes('yesterday') || lower.includes('increase')) {
        aiText = `Our daily trend shows campus electricity demand increased by **6.3% yesterday**, climbing to **8,970 kWh**. This increase was primarily driven by:
1. **Hostel B overnight anomalies** (68.4 kW consumption spike at 02:15 AM).
2. **Library HVAC schedule override** which kept the library consumption at 55.1 kW (High Usage status) during off-hours.`;
      } else if (lower.includes('predict') || lower.includes('forecast') || lower.includes('week')) {
        aiText = `Tomorrow's predicted electricity consumption is **8,350 kWh** with an estimated cost of **$1,002.00**. We predict peak usage will occur around **11:00 AM**. For the next week, we forecast a slight weekend drop (~5,500 kWh/day) before returning to a steady weekday load of ~8,300 kWh/day.`;
      } else if (lower.includes('inspect') || lower.includes('first')) {
        aiText = `**Inspection Priority Checklist:**
1. **Hostel B (Highest Urgency):** Investigate immediate geyser thermostat schedules and overnight load spikes.
2. **Library (Medium Urgency):** Verify why ventilation cycles are locked on manual override post 22:00.
3. **Laboratories (Medium Urgency):** Check Material Sciences autoclave/server-room cooling settings.`;
      } else if (lower.includes('reduce') || lower.includes('bill') || lower.includes('save')) {
        aiText = `We can reduce our monthly electricity bill by approximately **$450/month** by executing three high-priority actions:
- **Set Hostel B Geyser timers:** Estimated monthly savings of **$180**.
- **Configure Library Night setback HVAC (76°F):** Estimated monthly savings of **$120**.
- **Reschedule heavy computing labs to off-peak slots:** Estimated monthly savings of **$150**.`;
      } else {
        aiText = `Thank you for your question. Here are some quick stats from the UNICON dataset:
- **Total active buildings:** 6
- **Current total grid load:** ${280 + Math.floor(Math.random() * 50)} kW
- **Primary concern:** Hostel B overnight consumption is 45% above baseline.
- **Key saving target:** Library nighttime temperature setback and automated schedules.

Let me know if you would like me to predict next week's demand, detail the anomalies, or explain our energy cost forecasting formulas!`;
      }
    }

    const aiMsg: ChatMessage = {
      id: `msg-${Date.now()}-ai`,
      sender: 'ai',
      text: aiText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    chatHistory.push(aiMsg);
    res.json(aiMsg);
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    res.status(500).json({ error: 'Failed to generate response. Please ensure your Gemini API key is valid in Settings > Secrets.' });
  }
});

// API: Get entire Chat History
app.get('/api/chat/history', (req, res) => {
  res.json(chatHistory);
});

// API: Clear Chat History
app.post('/api/chat/clear', (req, res) => {
  chatHistory.length = 0;
  chatHistory.push({
    id: 'msg-init',
    sender: 'ai',
    text: 'Chat history cleared. How can I assist you with the UNICON dataset now?',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });
  res.json(chatHistory);
});

// Vite Middleware for Development / Static serving for production
async function bootstrap() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Start Server
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Energy Guard backend running on port ${PORT}`);
  });
}

bootstrap().catch(err => {
  console.error('Failed to start server:', err);
});
