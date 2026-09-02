export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-24 text-center">
      <div className="relative border border-glow-dim bg-slab px-8 py-10 sm:px-14">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 border border-glow/40 motion-safe:animate-glow-pulse"
        />
        <p className="font-terminal text-xs uppercase tracking-[0.35em] text-glow">
          stato: spenta
        </p>
        <h1 className="mt-6 font-carved text-3xl leading-tight text-bone sm:text-4xl">
          Scatola delle decisioni discutibili
        </h1>
        <p className="mx-auto mt-6 max-w-md text-sm leading-6 text-ash">
          La Scatola non è ancora operativa. Il cimitero non accetta ospiti e
          nessun verdetto è stato emesso.
        </p>
      </div>
      <p className="font-terminal text-xs uppercase tracking-[0.25em] text-glow-dim">
        fondazioni posate — in attesa dello schermo
      </p>
    </main>
  );
}
