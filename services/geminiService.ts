
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ResumeData, GradeResult } from "../types";

// Initialize Gemini Client
// CRITICAL: process.env.API_KEY is assumed to be available.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = "gemini-2.5-flash";

const gradingSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    atsScore: {
      type: Type.INTEGER,
      description: "An ATS score from 0 to 100 based on keyword matching, formatting, and impact.",
    },
    summary: {
      type: Type.STRING,
      description: "A brief 2-3 sentence summary of the resume's quality.",
    },
    issues: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          type: {
            type: Type.STRING,
            enum: ["grammar", "formatting", "impact", "keyword"],
          },
          text: {
            type: Type.STRING,
            description: "The original text segment containing the issue.",
          },
          suggestion: {
            type: Type.STRING,
            description: "The corrected or improved version of the text.",
          },
          location: {
            type: Type.STRING,
            description: "Where this issue was found (e.g., 'Summary', 'Experience 1').",
          },
        },
        required: ["type", "text", "suggestion"],
      },
    },
    missingKeywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Important industry keywords missing from the resume.",
    },
    foundKeywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Good keywords found in the resume.",
    },
  },
  required: ["atsScore", "summary", "issues", "missingKeywords", "foundKeywords"],
};

export const gradeResume = async (
  input: { text?: string; fileData?: { data: string; mimeType: string } },
  jobDescription: string = ""
): Promise<GradeResult> => {
  try {
    const promptText = `
      Act as an advanced Applicant Tracking System (ATS) and professional resume grader.
      Target Audience: College Students and Entry Level.

      Job Description Context:
      ${jobDescription ? jobDescription : "General Entry Level Professional Role"}

      Analyze the provided resume (either text or document).
      
      Analyze for:
      1. ATS Parseability and Keywords.
      2. Impactful Action Verbs (avoid passive voice).
      3. Grammar and Spelling.
      4. Formatting consistency.

      Provide a strict JSON response.
    `;

    const parts = [];
    
    // Add the file part if it exists (PDF or Image)
    if (input.fileData) {
      parts.push({
        inlineData: {
          data: input.fileData.data,
          mimeType: input.fileData.mimeType,
        },
      });
    }

    // Add text if it exists
    if (input.text) {
      parts.push({ text: `Resume Text:\n${input.text}` });
    }

    // Add the instruction prompt
    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: gradingSchema,
        temperature: 0.2,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as GradeResult;
  } catch (error) {
    console.error("Error grading resume:", error);
    throw error;
  }
};

export const polishContent = async (text: string, type: 'summary' | 'experience' | 'project'): Promise<string> => {
  try {
    let contextInstruction = "";
    if (type === 'summary') {
        contextInstruction = "Write a professional, 3-4 line summary highlighting skills and ambition.";
    } else if (type === 'experience') {
        contextInstruction = "Focus on achievements, action verbs, and quantifying results.";
    } else if (type === 'project') {
        contextInstruction = "Focus on technical implementation, technologies used, and the problem solved. Be concise.";
    }

    const prompt = `
      You are a professional resume writer. Rewrite the following ${type} text.
      
      Instruction: ${contextInstruction}
      
      Original Text:
      "${text}"

      Return ONLY the improved text. Do not add conversational filler.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });

    return response.text || text;
  } catch (error) {
    console.error("Error polishing content:", error);
    return text;
  }
};

export const generateSummary = async (resumeData: Partial<ResumeData>): Promise<string> => {
  try {
    const prompt = `
      Generate a professional resume summary (3-4 lines) for a college student based on these details:
      Skills: ${resumeData.skills}
      Education: ${resumeData.education?.map(e => `${e.degree} from ${e.school}`).join(', ')}
      Experience: ${resumeData.experience?.map(e => `${e.role} at ${e.company}`).join(', ')}
      Projects: ${resumeData.projects?.map(p => `${p.title}: ${p.technologies}`).join(', ')}

      Return ONLY the summary text.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });

    return response.text || "";
  } catch (error) {
    console.error("Error generating summary:", error);
    return "";
  }
};
