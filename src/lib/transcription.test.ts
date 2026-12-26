import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  cleanTranscript,
  maxTranscriptLength,
  transcribeAudio,
  transcriptionPlan,
} from "./transcription.ts";

const patientId = "11111111-1111-4111-8111-111111111111";
const noteId = "22222222-2222-4222-8222-222222222222";

describe("transcriptionPlan", () => {
  it("plans transcription for a recording with no typed text", () => {
    assert.deepEqual(transcriptionPlan(`${patientId}/${noteId}.webm`, null), {
      filename: `${noteId}.webm`,
      contentType: "audio/webm",
    });
    assert.deepEqual(transcriptionPlan(`${patientId}/${noteId}.m4a`, ""), {
      filename: `${noteId}.m4a`,
      contentType: "audio/mp4",
    });
    assert.deepEqual(transcriptionPlan(`${patientId}/${noteId}.mp3`, "   "), {
      filename: `${noteId}.mp3`,
      contentType: "audio/mpeg",
    });
  });

  it("keeps the sender's typed words instead of transcribing", () => {
    assert.equal(
      transcriptionPlan(`${patientId}/${noteId}.webm`, "See you at lunch!"),
      null,
    );
  });

  it("skips notes without a recording or with an unknown format", () => {
    assert.equal(transcriptionPlan(null, null), null);
    assert.equal(transcriptionPlan(undefined, undefined), null);
    assert.equal(transcriptionPlan(`${patientId}/${noteId}.txt`, null), null);
    assert.equal(transcriptionPlan(`${patientId}/${noteId}`, null), null);
  });
});

describe("cleanTranscript", () => {
  it("trims surrounding whitespace", () => {
    assert.equal(cleanTranscript("  Hello, love.  \n"), "Hello, love.");
  });

  it("returns null for empty results", () => {
    assert.equal(cleanTranscript(null), null);
    assert.equal(cleanTranscript(undefined), null);
    assert.equal(cleanTranscript("   "), null);
  });

  it("caps the transcript at the body_text limit", () => {
    const long = "word ".repeat(600).trim();
    const cleaned = cleanTranscript(long);
    assert.ok(cleaned);
    assert.ok(cleaned.length <= maxTranscriptLength);
  });
});

describe("transcribeAudio", () => {
  it("returns null without an API key and never throws", async () => {
    const saved = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;
    try {
      const plan = transcriptionPlan(`${patientId}/${noteId}.webm`, null);
      assert.ok(plan);
      const result = await transcribeAudio(new Blob(["audio"]), plan, async () => {
        throw new Error("fetch should not be called without a key");
      });
      assert.equal(result, null);
    } finally {
      if (saved !== undefined) process.env.OPENAI_API_KEY = saved;
    }
  });

  it("posts the recording to the transcription API and returns its text", async () => {
    const saved = process.env.OPENAI_API_KEY;
    process.env.OPENAI_API_KEY = "test-key";
    try {
      const plan = transcriptionPlan(`${patientId}/${noteId}.webm`, null);
      assert.ok(plan);
      let seenUrl = "";
      let seenInit: RequestInit | undefined;
      const fakeFetch: typeof fetch = async (input, init) => {
        seenUrl = String(input);
        seenInit = init;
        return new Response(JSON.stringify({ text: "  Hi Mom, love you. " }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      };
      const result = await transcribeAudio(new Blob(["audio"]), plan, fakeFetch);
      assert.equal(result, "Hi Mom, love you.");
      assert.equal(seenUrl, "https://api.openai.com/v1/audio/transcriptions");
      const form = seenInit?.body as FormData;
      assert.equal(form.get("model"), "gpt-4o-mini-transcribe");
      assert.ok(form.get("file") instanceof Blob);
    } finally {
      if (saved === undefined) delete process.env.OPENAI_API_KEY;
      else process.env.OPENAI_API_KEY = saved;
    }
  });

  it("returns null when the API declines or the network fails", async () => {
    const saved = process.env.OPENAI_API_KEY;
    process.env.OPENAI_API_KEY = "test-key";
    try {
      const plan = transcriptionPlan(`${patientId}/${noteId}.webm`, null);
      assert.ok(plan);
      const declined: typeof fetch = async () =>
        new Response("nope", { status: 500 });
      assert.equal(await transcribeAudio(new Blob(["audio"]), plan, declined), null);
      const offline: typeof fetch = async () => {
        throw new Error("offline");
      };
      assert.equal(await transcribeAudio(new Blob(["audio"]), plan, offline), null);
    } finally {
      if (saved === undefined) delete process.env.OPENAI_API_KEY;
      else process.env.OPENAI_API_KEY = saved;
    }
  });
});
