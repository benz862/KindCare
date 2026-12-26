"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { createVoiceNote } from "@/app/message-actions";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/cn";
import {
  extensionForAudioType,
  maxVoiceBytes,
  maxVoiceSeconds,
  normalizeAudioType,
  preferredRecorderMime,
  voiceBucket,
  voiceObjectPath,
} from "@/lib/voice-storage";

type Recipient = {
  id: string;
  name: string;
  roleLabel: string;
};

type Status = "idle" | "recording" | "ready" | "sending" | "sent" | "unsupported";

function formatSeconds(value: number) {
  const minutes = Math.floor(value / 60);
  const seconds = value % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function LeaveMessage({
  patientId,
  recipients,
}: {
  patientId: string;
  recipients: Recipient[];
}) {
  const router = useRouter();
  const [recipientId, setRecipientId] = useState(recipients[0]?.id ?? "");
  const [status, setStatus] = useState<Status>("idle");
  const [seconds, setSeconds] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const secondsRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const recipient = recipients.find((person) => person.id === recipientId) ?? recipients[0];

  async function startRecording() {
    const mimeType = preferredRecorderMime();
    if (!navigator.mediaDevices?.getUserMedia || !mimeType) {
      setStatus("unsupported");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        if (timerRef.current) window.clearInterval(timerRef.current);
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const nextFile = new File(
          [blob],
          `kindcare-note.${mimeType === "audio/mp4" ? "m4a" : "webm"}`,
          { type: mimeType },
        );
        setPreviewUrl(URL.createObjectURL(nextFile));
        const duration = Math.max(1, secondsRef.current);
        setSeconds(duration);
        setFile(nextFile);
        setDurationSeconds(duration);
        setStatus("ready");
      };
      recorder.start();
      secondsRef.current = 0;
      setSeconds(0);
      setError(null);
      setStatus("recording");
      timerRef.current = window.setInterval(() => {
        secondsRef.current += 1;
        setSeconds(secondsRef.current);
        if (secondsRef.current >= maxVoiceSeconds) {
          stopRecording();
        }
      }, 1000);
    } catch {
      setStatus("unsupported");
    }
  }

  function stopRecording() {
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
  }

  function startOver() {
    setPreviewUrl(null);
    setFile(null);
    setDurationSeconds(0);
    setSeconds(0);
    setError(null);
    setSentTo(null);
    setStatus("idle");
  }

  async function sendMessage() {
    if (!file || !recipient) return;
    setStatus("sending");
    setError(null);

    try {
      const type = normalizeAudioType(file.type);
      if (!type || !extensionForAudioType(type)) {
        setError("That recording could not be saved. Please try again.");
        setStatus("ready");
        return;
      }
      if (file.size > maxVoiceBytes) {
        setError("That recording is too long. Please try a shorter message.");
        setStatus("ready");
        return;
      }
      const noteId = crypto.randomUUID();
      const path = voiceObjectPath(patientId, noteId, type);
      if (!path) {
        setError("That recording could not be saved. Please try again.");
        setStatus("ready");
        return;
      }
      const supabase = createClient();
      const { error: uploadError } = await supabase.storage
        .from(voiceBucket)
        .upload(path, file, { contentType: type, upsert: false });
      if (uploadError) {
        setError("KindCare could not save that recording. Please try again.");
        setStatus("ready");
        return;
      }

      const result = await createVoiceNote({
        recipientId: recipient.id,
        storagePath: path,
        durationSeconds: Math.max(1, durationSeconds),
        sendNow: true,
        recurrence: "none",
      });

      if (result.error) {
        setError(result.error);
        setStatus("ready");
        return;
      }

      setSentTo(recipient.name);
      setPreviewUrl(null);
      setFile(null);
      setDurationSeconds(0);
      setSeconds(0);
      setStatus("sent");
      router.refresh();
    } catch {
      setError("KindCare could not send that message. Please try again.");
      setStatus("ready");
    }
  }

  if (recipients.length === 0) {
    return (
      <p className="mt-3 text-lg leading-8 text-ink/75">
        Your care team is not set up yet. When a family member joins KindCare, you can
        leave them a voice message here.
      </p>
    );
  }

  return (
    <div className="mt-5 grid gap-5">
      {recipients.length > 1 ? (
        <fieldset>
          <legend className="text-lg font-semibold text-ink">Who is it for?</legend>
          <div className="mt-3 grid gap-3">
            {recipients.map((person) => {
              const selected = recipient?.id === person.id;
              return (
                <button
                  key={person.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setRecipientId(person.id)}
                  className={cn(
                    "min-h-14 rounded-2xl px-6 text-left text-lg font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-spark",
                    selected
                      ? "bg-navy text-cloud"
                      : "border border-navy/15 bg-white text-navy hover:border-navy/30 hover:bg-mist",
                  )}
                >
                  {person.name}
                  <span className={cn("block text-base font-normal", selected ? "text-cloud/75" : "text-navy/60")}>
                    Your {person.roleLabel.toLowerCase()}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : (
        <p className="text-lg leading-8 text-ink/75">
          For {recipient?.name}, your {recipient?.roleLabel.toLowerCase()}.
        </p>
      )}

      {status === "sent" ? (
        <div className="grid gap-4" aria-live="polite">
          <p className="rounded-2xl bg-mist px-5 py-4 text-lg font-semibold text-navy" role="status">
            Message sent to {sentTo}. They can listen to it in KindCare.
          </p>
          <Button type="button" size="member" variant="teal" onClick={startOver}>
            Leave another message
          </Button>
        </div>
      ) : status === "unsupported" ? (
        <p className="text-lg leading-8 text-ink/75" role="status">
          This device could not use the microphone. Please ask a family member to help
          check the microphone settings, then try again.
        </p>
      ) : (
        <div className="grid gap-4">
          {status === "recording" ? (
            <p className="text-lg font-semibold text-navy" aria-live="polite">
              Recording… {formatSeconds(seconds)}
            </p>
          ) : null}
          {status === "ready" ? (
            <p className="text-lg font-semibold text-navy" aria-live="polite">
              Your message is ready. You can listen to it below, then send it.
            </p>
          ) : null}
          {previewUrl ? (
            <audio className="w-full" controls src={previewUrl} preload="metadata">
              Your browser cannot play this recording yet.
            </audio>
          ) : null}
          <div className="flex flex-wrap gap-3">
            {status === "idle" ? (
              <Button type="button" size="member" variant="teal" onClick={() => void startRecording()}>
                Start recording
              </Button>
            ) : null}
            {status === "recording" ? (
              <Button type="button" size="member" variant="spark" onClick={stopRecording}>
                Stop recording
              </Button>
            ) : null}
            {status === "ready" ? (
              <>
                <Button
                  type="button"
                  size="member"
                  variant="teal"
                  onClick={() => void sendMessage()}
                >
                  Send message
                </Button>
                <Button type="button" size="member" variant="ghost" onClick={startOver}>
                  Start over
                </Button>
              </>
            ) : null}
            {status === "sending" ? (
              <Button type="button" size="member" variant="teal" disabled>
                Sending…
              </Button>
            ) : null}
          </div>
          {status === "idle" ? (
            <p className="text-base leading-6 text-navy/70">
              Tap Start recording, say your message out loud, then tap Stop. You can
              talk for up to 3 minutes.
            </p>
          ) : null}
          {error ? (
            <p className="rounded-2xl bg-mist px-5 py-4 text-lg text-navy" role="status">
              {error}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
