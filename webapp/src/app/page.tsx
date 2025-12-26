'use client';

import { FormEvent, useState } from "react";

export default function Home() {
  const [input, setInput] = useState("");
  const [telegramNote, setTelegramNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [translation, setTranslation] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setTranslation(null);
    setTelegramNote(null);

    const trimmed = input.trim();
    if (!trimmed) {
      setError("لطفاً متن خروجی نوت‌بوک را وارد کنید.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: trimmed }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "مشکلی در پردازش درخواست رخ داد.");
      }

      setTranslation(payload.translation);
      setTelegramNote("ترجمه با موفقیت به تلگرام ارسال شد.");
      setInput("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ارسال ناموفق بود، لطفاً دوباره تلاش کنید."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-black px-4 py-16 text-white">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-10 rounded-3xl border border-white/10 bg-white/5 p-10 shadow-xl backdrop-blur-xl">
        <section className="space-y-4 text-right">
          <p className="text-sm text-white/60">دفترچه هوش مصنوعی → ترجمه → تلگرام</p>
          <h1 className="text-3xl font-semibold leading-relaxed text-white lg:text-4xl">
            ترجمه‌ی خروجی نوت‌بوک با هوش مصنوعی و ارسال فوری به تلگرام
          </h1>
          <p className="text-sm leading-7 text-white/70">
            متن خروجی مدل زبانی خود را اینجا قرار دهید؛ سامانه به‌طور خودکار آن را با
            استفاده از ChatGPT به فارسی روان ترجمه کرده و برایتان در تلگرام ارسال
            می‌کند.
          </p>
        </section>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-6 rounded-2xl border border-white/10 bg-black/30 p-8"
        >
          <label className="flex flex-col gap-2 text-right">
            <span className="text-sm font-medium text-white/70">
              متن خروجی نوت‌بوک (انگلیسی یا هر زبان دیگر)
            </span>
            <textarea
              className="h-48 w-full resize-none rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-left text-sm leading-6 text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/40"
              placeholder="خروجی مدل زبانی را اینجا بچسبانید..."
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
          </label>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center justify-center gap-2 rounded-xl bg-cyan-500 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-cyan-600/50"
          >
            {isSubmitting ? "در حال ترجمه و ارسال..." : "ترجمه و ارسال به تلگرام"}
          </button>
        </form>

        {translation && (
          <section className="space-y-4 rounded-2xl border border-cyan-400/20 bg-cyan-400/5 p-6 text-right">
            <h2 className="text-lg font-semibold text-cyan-100">
              ترجمه نهایی (ذخیره شده در تلگرام شما)
            </h2>
            <p className="whitespace-pre-line text-sm leading-7 text-white/80">
              {translation}
            </p>
          </section>
        )}

        {telegramNote && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-right text-sm text-emerald-100">
            {telegramNote}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-right text-sm text-red-100">
            {error}
          </div>
        )}
      </div>
    </main>
  );
}
