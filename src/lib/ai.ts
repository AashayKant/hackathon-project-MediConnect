const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

interface TriageResult {
  triageScore: 'LOW' | 'MEDIUM' | 'HIGH';
  triageColor: 'green' | 'yellow' | 'red';
  triageReason: string;
  recommendedDepartment: string;
  specialist: string;
  severity: 'Mild' | 'Moderate' | 'Severe';
  nextSteps: string;
  disclaimer: string;
}

export async function analyzeSymptoms(symptoms: string): Promise<TriageResult> {
  if (!OPENAI_API_KEY || OPENAI_API_KEY === 'your-openai-api-key') {
    // Fallback Mock for Hackathon demo if key is not configured yet
    console.warn('OPENAI_API_KEY is not configured. Using high-fidelity mock fallback.');
    return getMockTriage(symptoms);
  }

  const url = 'https://api.openai.com/v1/chat/completions';
  
  const systemPrompt = `You are a medical AI assistant. Analyze the user's symptoms and classify the urgency into one of three triage levels:
1. LOW: Mild symptoms, home care instructions, routine checkup. Color: green.
2. MEDIUM: Needs attention within 24-48 hours. Color: yellow.
3. HIGH: Potentially serious. Advise immediate emergency care. Color: red.

You MUST respond ONLY with a valid JSON object matching the following structure. Do NOT include markdown code blocks (like \`\`\`json) or any extra text.
{
  "triageScore": "LOW" | "MEDIUM" | "HIGH",
  "triageColor": "green" | "yellow" | "red",
  "triageReason": "Short explanation of the rating in simple language",
  "recommendedDepartment": "Cardiology" | "Pediatrics" | "General Medicine" | "Orthopedics" | "Dermatology" | "Neurology",
  "specialist": "e.g., Cardiologist",
  "severity": "Mild" | "Moderate" | "Severe",
  "nextSteps": "Actionable home care, appointment, or emergency instructions",
  "disclaimer": "This assessment is AI-generated and is not a substitute for professional medical advice or emergency services."
}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: symptoms },
        ],
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    const textResponse = data.choices?.[0]?.message?.content;
    
    if (!textResponse) throw new Error('Empty response from OpenAI');

    return JSON.parse(textResponse.trim()) as TriageResult;
  } catch (error) {
    console.error('Error in analyzeSymptoms API:', error);
    return getMockTriage(symptoms);
  }
}

export async function chatBotResponse(
  chatHistory: { role: 'user' | 'model'; parts: { text: string }[] }[]
): Promise<string> {
  if (!OPENAI_API_KEY || OPENAI_API_KEY === 'your-openai-api-key') {
    const lastUserMsg = chatHistory[chatHistory.length - 1]?.parts[0]?.text || '';
    return getMockChatResponse(lastUserMsg);
  }

  const url = 'https://api.openai.com/v1/chat/completions';
  
  const systemInstruction = `You are MediConnect AI's friendly Virtual Healthcare Assistant. 
Your goal is to answer hospital FAQs, help users find doctors/hospitals, guide them through booking, analyze symptoms, and explain their digital health locker. 
Be concise, professional, empathetic, and always add a disclaimer for direct medical diagnostics.
Keep your answers under 3-4 sentences. Include helpful steps on how to navigate our platform.`;

  // Map Gemini format to OpenAI format
  const mappedMessages = chatHistory.map((msg) => ({
    role: msg.role === 'model' ? 'assistant' : 'user',
    content: msg.parts[0]?.text || '',
  }));

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemInstruction },
          ...mappedMessages,
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || 'I am sorry, I could not process that request.';
  } catch (error) {
    console.error('Error in chatbot:', error);
    const lastUserMsg = chatHistory[chatHistory.length - 1]?.parts[0]?.text || '';
    return getMockChatResponse(lastUserMsg);
  }
}

// High-fidelity Mock Fallback for offline demo scenarios
function getMockTriage(symptoms: string): TriageResult {
  const sym = symptoms.toLowerCase();
  if (sym.includes('chest') || sym.includes('heart') || sym.includes('breath') || sym.includes('severe pain') || sym.includes('stroke')) {
    return {
      triageScore: 'HIGH',
      triageColor: 'red',
      triageReason: 'Your symptoms suggest possible acute cardiovascular or respiratory stress. Immediate professional emergency intervention is advised.',
      recommendedDepartment: 'Cardiology',
      specialist: 'Cardiologist',
      severity: 'Severe',
      nextSteps: 'Please call emergency services (911) or proceed to the nearest emergency center immediately. City Central Hospital emergency services are open 24/7.',
      disclaimer: 'This assessment is AI-generated and is not a substitute for professional medical advice or emergency services.',
    };
  } else if (sym.includes('fever') || sym.includes('cough') || sym.includes('stomach') || sym.includes('vomit') || sym.includes('ear')) {
    return {
      triageScore: 'MEDIUM',
      triageColor: 'yellow',
      triageReason: 'Symptoms suggest an active infection or localized inflammation that requires medical diagnosis to prevent complications.',
      recommendedDepartment: 'General Medicine',
      specialist: 'General Physician',
      severity: 'Moderate',
      nextSteps: 'Please book a standard consultation within the next 24-48 hours. Drink fluids and rest.',
      disclaimer: 'This assessment is AI-generated and is not a substitute for professional medical advice or emergency services.',
    };
  } else {
    return {
      triageScore: 'LOW',
      triageColor: 'green',
      triageReason: 'Symptoms appear mild and consistent with self-limiting conditions. Monitor for changes.',
      recommendedDepartment: 'General Medicine',
      specialist: 'General Practitioner',
      severity: 'Mild',
      nextSteps: 'Manage with rest, hydration, and over-the-counter care. If symptoms persist beyond 3-5 days, book a routine visit.',
      disclaimer: 'This assessment is AI-generated and is not a substitute for professional medical advice or emergency services.',
    };
  }
}

function getMockChatResponse(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes('book') || m.includes('appointment')) {
    return 'To book an appointment, go to the **Find & Book** tab in your sidebar, select your preferred doctor, select a date on their calendar, and click **Confirm Booking**.';
  }
  if (m.includes('doctor') || m.includes('hospital')) {
    return 'You can search for doctors and hospitals in our **Find & Book** section. You can filter by clinical specialty (like Cardiology, Pediatrics) and view average reviews!';
  }
  if (m.includes('triage') || m.includes('symptom')) {
    return 'If you are feeling unwell, go to the **AI Symptom Triage** tab. Describe what you are feeling, and our system will evaluate your priority score (Low/Medium/High) and recommend next steps.';
  }
  if (m.includes('hello') || m.includes('hi')) {
    return 'Hello! I am your MediConnect AI Health Assistant. How can I help you navigate the platform, find doctors, or understand symptoms today?';
  }
  return 'I am here to assist with booking help, clinical FAQs, and symptom analyses. Feel free to describe any symptoms you have, or ask about our platform navigation!';
}
