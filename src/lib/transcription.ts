/**
 * Automatic transcription for voice notes.
 *
 * When a household member sends a voice note with a recording and no typed
 * text, the recording is transcribed with the same OpenAI model the voice
 * companion already uses (gpt-4o-mini-transcribe) and the transcript is
 * stored in the note's body_text, where the app already renders a note's
 * written text. That keeps every note readable for household members who
 * cannot listen to it. A sender's own typed words always win: transcription
 * only fills an empty body_text, and any failure simply leaves the note
 * without a transcript — it never blocks or breaks sending.
 */

export const transcriptionModel = "gpt-4o-mini-transcribe";

/** body_text is capped at 2000 characters everywhere else in the app. */
export const maxTranscriptLength = 2000;

const contentTypeByExtension: Record<string, string> = {
  webm: "audio/webm",
  m4a: "audio/mp4",
  mp3: "audio/mpeg",
  ogg: "audio/ogg",
  wav: "audio/wav",
};

export type TranscriptionPlan = {
  /** File name sent to the transcription API; its extension sets the format. */
  filename: string;
  contentType: string;
};

/**
 * Decides whether a note should be transcribed and, if so, how its recording
 * should be presented to the transcription API. Returns null when there is
 * no recording, when the sender already typed the note's text, or when the
 * recording's format is not one the app accepts.
 */
export function transcriptionPlan(
  storagePath: string | null | undefined,
  bodyText: string | null | undefined,
): TranscriptionPlan | null {
  if (!storagePath) return null;
  if (bodyText && bodyText.trim().length > 0) return null;

  const filename = storagePath.split("/").pop() ?? "";
  const extension = filename.split(".").pop()?.toLowerCase() ?? "";
  const contentType = contentTypeByExtension[extension];
  if (!contentType) return null;

  return { filename, contentType };
}

/** Trims a raw transcript and caps it at the body_text limit; null when empty. */
export function cleanTranscript(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const text = raw.trim();
  if (!text) return null;
  return text.length > maxTranscriptLength
    ? text.slice(0, maxTranscriptLength).trimEnd()
    : text;
}

/**
 * Sends audio to the OpenAI transcription API and returns the transcript, or
 * null on any failure (missing key, network error, non-OK response, empty
 * result). Never throws: callers treat a transcript as a best-effort extra.
 */
export async function transcribeAudio(
  audio: Blob,
  plan: TranscriptionPlan,
  fetchImpl: typeof fetch = fetch,
): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  try {
    const form = new FormData();
    form.append("file", audio, plan.filename);
    form.append("model", transcriptionModel);
    form.append("response_format", "json");

    const response = await fetchImpl("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as { text?: unknown };
    return cleanTranscript(typeof payload.text === "string" ? payload.text : null);
  } catch {
    return null;
  }
}
