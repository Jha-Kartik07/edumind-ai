import React, { useState } from 'react';
import { Send } from 'lucide-react';
import type { AcademicProfileData, TutorMessageData } from '../types/academic';

interface TutorPanelProps {
  profile: AcademicProfileData;
  messages: TutorMessageData[];
  isDemoMode: boolean;
  onSendQuestion: (question: string, subject: string) => Promise<void>;
  isSending: boolean;
  error: string | null;
}

export function TutorPanel({
  profile,
  messages,
  isDemoMode,
  onSendQuestion,
  isSending,
  error,
}: TutorPanelProps) {
  const [question, setQuestion] = useState('');
  const [subject, setSubject] = useState<string>(profile.subjects[0] ?? 'General Study');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || isSending || isDemoMode) return;
    setQuestion('');
    await onSendQuestion(trimmed, subject);
  };

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
      <div className="px-6 py-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#0F172A]">Subject Tutor</h2>
          <p className="text-xs text-[#64748B]">
            Ask for step-by-step concept explanations tailored to {profile.className} · {profile.board}.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="tutor-subject" className="text-xs text-[#475569] font-medium">
            Subject
          </label>
          <select
            id="tutor-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="h-9 px-3 bg-white border border-[#CBD5E1] rounded-md text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30"
          >
            <option value="General Study">General Study</option>
            {profile.subjects.map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="p-6 min-h-[280px] max-h-[460px] overflow-y-auto space-y-4 bg-[#F8FAFC]">
        {messages.length === 0 ? (
          <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-center max-w-md mx-auto">
            <p className="text-sm font-medium text-[#0F172A] mb-1">
              {isDemoMode ? 'Tutor disabled in demonstration preview' : 'No tutor questions yet'}
            </p>
            <p className="text-xs text-[#64748B] leading-relaxed">
              {isDemoMode
                ? 'Sign in and submit your real academic profile to chat with the AI Subject Tutor privately.'
                : 'Ask about a difficult chapter, formula derivation, or exam strategy to receive a focused explanation.'}
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isStudent = msg.role === 'student';
            return (
              <div
                key={msg.id}
                className={`flex ${isStudent ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    isStudent
                      ? 'bg-[#0F4C81] text-white'
                      : 'bg-white border border-[#E2E8F0] text-[#0F172A]'
                  }`}
                >
                  <div
                    className={`text-[11px] font-medium mb-1 ${
                      isStudent ? 'text-white/75' : 'text-[#64748B]'
                    }`}
                  >
                    {isStudent ? 'You' : 'EduMind Tutor'} · {msg.subject}
                  </div>
                  {msg.content}
                </div>
              </div>
            );
          })
        )}

        {isSending && (
          <div className="flex justify-start">
            <div className="bg-white border border-[#E2E8F0] rounded-lg px-4 py-3 text-xs text-[#64748B]">
              Preparing step-by-step explanation...
            </div>
          </div>
        )}
      </div>

      {error && (
        <div role="alert" className="px-6 py-3 bg-[#FEF2F2] border-t border-[#FECACA] text-xs text-[#991B1B]">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-4 bg-white border-t border-[#E2E8F0] flex gap-2.5">
        <label htmlFor="tutor-input" className="sr-only">
          Ask a study question
        </label>
        <input
          id="tutor-input"
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={isDemoMode || isSending}
          maxLength={1500}
          placeholder={
            isDemoMode
              ? 'Sign in to use the AI Tutor with your real profile'
              : `Ask a question about ${subject}...`
          }
          className="flex-1 h-11 px-3.5 bg-white border border-[#CBD5E1] rounded-md text-sm text-[#0F172A] disabled:bg-[#F1F5F9] disabled:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81]"
        />
        <button
          type="submit"
          disabled={isDemoMode || isSending || !question.trim()}
          aria-label="Send question"
          className="inline-flex items-center gap-1.5 h-11 px-5 bg-[#0F4C81] text-white text-sm font-medium rounded-md hover:bg-[#0B3A63] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Ask</span>
        </button>
      </form>
    </div>
  );
}
