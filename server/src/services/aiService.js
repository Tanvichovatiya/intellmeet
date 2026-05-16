import MeetingSummary from "../models/MeetingSummary.js";
import Meeting from "../models/Meeting.js";
import Task from "../models/Task.js";
import ApiError from "../utils/ApiError.js";
import config from "../config/index.js";
import logger from "../utils/logger.js";

const buildPrompt = (transcript) => `
Analyze this meeting transcript and respond in JSON only:
{
  "summary": "2-3 paragraph concise summary",
  "keyPoints": ["point1", "point2"],
  "actionItems": [{ "text": "...", "assigneeName": "name or null" }],
  "accuracyScore": 85
}

Transcript:
${transcript.slice(0, 12000)}
`;

const callOpenAI = async (transcript) => {
  if (!config.openai.apiKey) {
    return null;
  }

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.openai.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: config.openai.model,
      messages: [
        { role: "system", content: "You are a meeting intelligence assistant. Output valid JSON only." },
        { role: "user", content: buildPrompt(transcript) },
      ],
      temperature: 0.3,
      response_format: { type: "json_object" },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI API error: ${err}`);
  }

  const data = await res.json();
  return JSON.parse(data.choices[0].message.content);
};

const fallbackSummary = (transcript) => ({
  summary: transcript
    ? `Meeting summary (AI unavailable): ${transcript.slice(0, 500)}...`
    : "No transcript available.",
  keyPoints: [],
  actionItems: [],
  accuracyScore: 0,
});

export const generateMeetingIntelligence = async (meetingId, transcript) => {
  const meeting = await Meeting.findById(meetingId);
  if (!meeting) throw new ApiError(404, "Meeting not found");

  let summaryDoc = await MeetingSummary.findOne({ meeting: meetingId });
  if (!summaryDoc) {
    summaryDoc = await MeetingSummary.create({ meeting: meetingId });
  }

  summaryDoc.status = "processing";
  summaryDoc.transcript = transcript || summaryDoc.transcript;
  await summaryDoc.save();

  try {
    const result = (await callOpenAI(summaryDoc.transcript)) || fallbackSummary(summaryDoc.transcript);

    summaryDoc.summary = result.summary;
    summaryDoc.keyPoints = result.keyPoints || [];
    summaryDoc.actionItems = (result.actionItems || []).map((item) => ({
      text: item.text,
      assigneeName: item.assigneeName,
    }));
    summaryDoc.accuracyScore = result.accuracyScore ?? 85;
    summaryDoc.aiModel = config.openai.apiKey ? config.openai.model : "fallback";
    summaryDoc.status = "completed";
    summaryDoc.generatedAt = new Date();
    await summaryDoc.save();

    for (const item of summaryDoc.actionItems) {
      await Task.create({
        title: item.text,
        status: "todo",
        meeting: meetingId,
        team: meeting.team,
        createdBy: meeting.host,
        description: `AI-extracted from meeting: ${meeting.title}`,
      });
    }

    return summaryDoc;
  } catch (err) {
    logger.error("AI summary failed:", err.message);
    summaryDoc.status = "failed";
    summaryDoc.errorMessage = err.message;
    await summaryDoc.save();
    throw new ApiError(502, "Failed to generate meeting intelligence");
  }
};

export const appendTranscript = async (meetingId, chunk) => {
  let summaryDoc = await MeetingSummary.findOne({ meeting: meetingId });
  if (!summaryDoc) {
    summaryDoc = await MeetingSummary.create({ meeting: meetingId, transcript: chunk });
    return summaryDoc;
  }
  summaryDoc.transcript = `${summaryDoc.transcript || ""}\n${chunk}`.trim();
  summaryDoc.status = "processing";
  await summaryDoc.save();
  return summaryDoc;
};
