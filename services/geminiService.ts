import { ScheduleConfig } from "../types";

// Groq API Key - Load from environment variable
const GROQ_API_KEY = process.env.REACT_APP_GROQ_API_KEY || "***REMOVED_FOR_SECURITY***";
const MODEL_NAME = "llama-3.3-70b-versatile";

/**
 * Generates an optimized academic schedule using Llama 3 via Groq.
 * Follows strict constraints for 11 bell slots and 24-hour HH:mm formatting.
 */
export const generateScheduleWithAI = async (
  prompt: string, 
  currentConfig: ScheduleConfig
): Promise<Partial<ScheduleConfig> | null> => {
  
  try {
    const context = `
      Current Schedule Data: ${JSON.stringify(currentConfig)}
      The system handles exactly 11 specific bell slots in this order:
      1. Period 1 (p1)
      2. Period 2 (p2)
      3. Interval 1 (i1)
      4. Period 3 (p3)
      5. Period 4 (p4)
      6. Lunch Break (l)
      7. Period 5 (p5)
      8. Period 6 (p6)
      9. Interval 2 (i2)
      10. Period 7 (p7)
      11. Period 8 (p8)
    `;

    const systemInstruction = `
      You are an expert systems architect for an academic IoT bell network.
      Adjust the schedule accurately based on user requests.
      REQUIREMENTS:
      1. Maintain exactly 11 slots in the array.
      2. Adhere to the strict order: P1, P2, I1, P3, P4, Lunch, P5, P6, I2, P7, P8.
      3. Format all times as HH:mm (24-hour). Unused slots must be "00:00".
      4. daysEnabled: Array of integers [0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat].
      5. Your output must be valid JSON matching this schema:
      {
        "daysEnabled": [number],
        "slots": [
          {
            "label": string,
            "startTime": string,
            "endTime": string,
            "type": "period" | "interval" | "lunch" | "dismissal"
          }
        ]
      }
    `;

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: MODEL_NAME,
        messages: [
          { role: "system", content: systemInstruction },
          { role: "user", content: `User Instructions: "${prompt}"\n\nContext for Adjustment: ${context}` }
        ],
        temperature: 0.1,
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || "Groq API Request Failed");
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;
    
    if (!content) return null;
    
    return JSON.parse(content.trim()) as Partial<ScheduleConfig>;
  } catch (error) {
    console.error("AI Scheduling Failure (Groq Engine):", error);
    return null;
  }
};
