import { POLICY_SECTIONS, STORE_CONFIG } from "../data/store";

export function PolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-10 px-4 py-12 sm:px-6 sm:py-16">
      <div className="border-b border-[var(--line)] pb-6">
        <p className="text-xs font-medium text-[var(--muted)]">{STORE_CONFIG.storeDomain}</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Store Policy & Terms
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Plain-language rules covering monthly rank duration, gifting, refunds, and account responsibility.
        </p>
      </div>

      <div className="space-y-5">
        {POLICY_SECTIONS.map((sec) => (
          <section key={sec.title} className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6">
            <h2 className="font-display text-lg font-bold">{sec.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{sec.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
