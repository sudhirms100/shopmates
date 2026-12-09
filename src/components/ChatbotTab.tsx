import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Bot, Database, Mic, Send, Square, Volume2, VolumeX } from 'lucide-react';
import type { TranslationDictionary } from '../i18n';
import type { ChatMessage, LanguageCode } from '../types';
import { Spinner, btnPrimary, btnSecondary, card, inputCls } from './ui';

interface ChatbotTabProps {
  t: TranslationDictionary;
  lang: LanguageCode;
  catalogCount: number;
  messages: ChatMessage[];
  isSending: boolean;
  voiceReplyEnabled: boolean;
  speakingMessageId: string | null;
  onToggleVoiceReply: () => void;
  onSendMessage: (text: string) => void | Promise<void>;
  onSpeakMessage: (id: string, text: string) => void;
  onStopSpeaking: () => void;
  onAudioError: (msg: string) => void;
}

type MicState = 'idle' | 'recording' | 'transcribing';

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read audio.'));
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.readAsDataURL(blob);
  });
}

function pickMimeType(): string {
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
  if (typeof MediaRecorder === 'undefined') return '';
  return candidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
}

export function ChatbotTab(props: ChatbotTabProps) {
  const { t, lang, catalogCount, messages, isSending, voiceReplyEnabled, speakingMessageId } = props;
  const [input, setInput] = useState('');
  const [micState, setMicState] = useState<MicState>('idle');
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isSending]);

  // Release the microphone if the user leaves the tab mid-recording.
  useEffect(() => () => streamRef.current?.getTracks().forEach((tr) => tr.stop()), []);

  function send(text: string) {
    const clean = text.trim();
    if (!clean || isSending) return;
    setInput('');
    void props.onSendMessage(clean);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    send(input);
  }

  async function startRecording() {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      props.onAudioError(t.micDenied);
      return;
    }
    try {
      props.onStopSpeaking();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = pickMimeType();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => ev.data.size > 0 && chunksRef.current.push(ev.data);
      recorder.onstop = () => void transcribe(recorder.mimeType || mimeType || 'audio/webm');
      recorderRef.current = recorder;
      recorder.start();
      setMicState('recording');
    } catch {
      props.onAudioError(t.micDenied);
      setMicState('idle');
    }
  }

  function stopRecording() {
    recorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
  }

  async function transcribe(mimeType: string) {
    setMicState('transcribing');
    try {
      const blob = new Blob(chunksRef.current, { type: mimeType });
      if (blob.size === 0) throw new Error('No audio captured.');
      const audioBase64 = await blobToBase64(blob);
      const res = await fetch('/api/audio/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioBase64, mimeType: mimeType.split(';')[0], language: lang }),
      });
      const data = (await res.json()) as { text?: string; error?: string };
      if (!res.ok || !data.text) throw new Error(data.error || 'Transcription failed.');
      send(data.text);
    } catch (err) {
      props.onAudioError(err instanceof Error ? err.message : 'Transcription failed.');
    } finally {
      chunksRef.current = [];
      setMicState('idle');
    }
  }

  const quickPrompts = [t.qp1, t.qp2, t.qp3];

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">{t.chatTitle}</h1>
          <p className="text-sm text-[#6B6862] mt-2 max-w-2xl">{t.chatDesc}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#E7F3EF] text-[#1F6E58] text-xs font-semibold">
            <Database className="h-3.5 w-3.5" /> {catalogCount} {t.sqliteConnected}
          </span>
          <button type="button" onClick={props.onToggleVoiceReply} className={btnSecondary} aria-pressed={voiceReplyEnabled}>
            {voiceReplyEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            {voiceReplyEnabled ? t.voiceReplyOn : t.voiceReplyOff}
          </button>
        </div>
      </div>

      <div className={`${card} flex flex-col h-[65vh] min-h-[420px]`}>
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4" aria-live="polite">
          {messages.map((m) => {
            const isUser = m.role === 'user';
            const speaking = speakingMessageId === m.id;
            return (
              <div key={m.id} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
                {!isUser && (
                  <span className="h-8 w-8 shrink-0 rounded-full bg-[#F7F0E2] text-[#B68A42] flex items-center justify-center">
                    <Bot className="h-4 w-4" />
                  </span>
                )}
                <div className="max-w-[80%]">
                  <div
                    className={`px-4 py-3 rounded-2xl text-sm whitespace-pre-wrap leading-relaxed ${
                      isUser
                        ? 'bg-[#16161A] text-white rounded-br-sm'
                        : m.isError
                          ? 'bg-[#FCECEC] text-[#B43C3C] border border-[#F2CACA] rounded-bl-sm'
                          : 'bg-[#F3EFE8] text-[#16161A] rounded-bl-sm'
                    }`}
                  >
                    {m.text}
                  </div>
                  {!isUser && !m.isError && m.id !== 'welcome' && (
                    <button
                      type="button"
                      onClick={() => (speaking ? props.onStopSpeaking() : props.onSpeakMessage(m.id, m.text))}
                      className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#6B6862] hover:text-[#16161A] cursor-pointer"
                    >
                      {speaking ? <Square className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                      {speaking ? t.stopAudioBtn : t.listenBtn}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {isSending && (
            <div className="flex items-center gap-2 text-xs text-[#6B6862]">
              <Spinner className="h-3.5 w-3.5" /> …
            </div>
          )}
        </div>

        <div className="border-t border-[#E8E2D8] p-4 space-y-3">
          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-2">
              {quickPrompts.map((q) => (
                <button key={q} type="button" onClick={() => send(q)} disabled={isSending} className={btnSecondary}>
                  {q}
                </button>
              ))}
            </div>
          )}
          {micState !== 'idle' && (
            <p className="text-xs font-semibold text-[#B68A42]">{micState === 'recording' ? t.micListening : t.micTranscribing}</p>
          )}
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.chatPlaceholder}
              className={inputCls}
              disabled={micState !== 'idle'}
              aria-label={t.chatPlaceholder}
            />
            <button
              type="button"
              onClick={() => (micState === 'recording' ? stopRecording() : void startRecording())}
              disabled={micState === 'transcribing' || isSending}
              className={`${btnSecondary} ${micState === 'recording' ? 'border-[#B43C3C] text-[#B43C3C]' : ''}`}
              aria-label={micState === 'recording' ? t.micStop : t.micSpeak}
            >
              {micState === 'transcribing' ? <Spinner className="h-3.5 w-3.5" /> : micState === 'recording' ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{micState === 'recording' ? t.micStop : t.micSpeak}</span>
            </button>
            <button type="submit" disabled={!input.trim() || isSending || micState !== 'idle'} className={btnPrimary}>
              <Send className="h-4 w-4" /> <span className="hidden sm:inline">{t.btnSend}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
