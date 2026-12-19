import { Mail, Sparkles } from 'lucide-react';
import { STORY_CONTENT } from './content/storyContent';

export default function App() {
  const { identity, opening, birthdayWish } = STORY_CONTENT;

  return (
    <main className="min-h-[100dvh] bg-light-surface text-light-on-surface flex flex-col">
      <section className="min-h-[65dvh] flex flex-col items-center justify-center px-6 py-16 text-center gap-5 relative overflow-hidden">
        <div className="absolute inset-0 film-grain pointer-events-none" aria-hidden="true" />
        <span className="font-label text-xs uppercase tracking-[0.2em] text-light-primary">
          {opening.eyebrow}
        </span>
        <h1 className="font-display text-4xl md:text-6xl font-medium text-light-on-surface text-balance">
          {opening.headline}
        </h1>
        <p className="font-body text-base md:text-lg text-light-on-surface-variant max-w-xl">
          {opening.subheadline}
        </p>
        <p className="font-script text-2xl md:text-3xl text-light-primary">
          {identity.tagline}
        </p>
        <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-xs uppercase tracking-widest shadow-md">
          <Mail className="w-4 h-4" aria-hidden="true" />
          <span>Phase 2 Foundation Ready</span>
        </div>
      </section>

      <section className="min-h-[35dvh] bg-dark-surface text-dark-on-surface flex flex-col items-center justify-center px-6 py-12 text-center gap-3">
        <Sparkles className="w-5 h-5 text-dark-primary" aria-hidden="true" />
        <span className="font-label text-xs uppercase tracking-[0.2em] text-dark-primary">
          {birthdayWish.eyebrow}
        </span>
        <h2 className="font-display text-2xl md:text-4xl font-medium">
          {birthdayWish.headline}
        </h2>
      </section>
    </main>
  );
}