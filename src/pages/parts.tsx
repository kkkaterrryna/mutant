import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import type { Product } from "../data/catalog";
import { Mark, ProductCard, SectionHead } from "../ui";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "done">("idle");
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
  return (
    <section className="bg-lav py-16 lg:py-24" aria-labelledby="nl-h">
      <div className="wrap grid-12 items-end gap-y-8">
        <div className="col-span-12 lg:col-span-7">
          <p className="label mb-4">Newsletter</p>
          <h2 id="nl-h" className="display fs-l">Get the next<br />mutation first.</h2>
        </div>
        <div className="col-span-12 lg:col-span-5">
          {state === "done" ? (
            <div className="flex items-start gap-4 border-t-[1.5px] border-carbon pt-5" role="status">
              <Mark className="size-10 shrink-0" />
              <div><p className="text-[17px] font-bold">You're on the list.</p><p className="mt-1 text-[15px]">Launches, restocks and new looks — about twice a month. Unsubscribe in one click whenever you want.</p></div>
            </div>
          ) : (
            <form noValidate onSubmit={(e) => { e.preventDefault(); setState(valid ? "done" : "error"); }}>
              <p className="mb-5 text-[16px] leading-relaxed">Early access to launches and limited editions, restock alerts and new looks. No daily emails, no filler.</p>
              <label htmlFor="nl" className="label-sm mb-2 block">Email address</label>
              <div className="flex">
                <input id="nl" type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); if (state === "error") setState("idle"); }}
                  aria-invalid={state === "error"} aria-describedby={state === "error" ? "nl-err" : undefined} className="field flex-1 border-carbon" placeholder="you@example.com" />
                <button className="btn btn-primary">Subscribe</button>
              </div>
              {state === "error" && <p id="nl-err" className="mt-2 text-[13px] font-semibold text-[#7a0d06]">Enter a valid email address, like name@example.com.</p>}
              <p className="mt-3 text-[12px]">By subscribing you agree to our <Link to="/help/privacy" className="underline underline-offset-2">privacy policy</Link>.</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export function Rail({ title, kicker, items, link }: { title: ReactNode; kicker?: string; items: Product[]; link?: { to: string; label: string } }) {
  if (!items.length) return null;
  return (
    <section className="border-t border-carbon/15 py-14 lg:py-20">
      <div className="wrap">
        <SectionHead kicker={kicker} title={title} link={link} />
        <div className="no-scrollbar snap-x-m -mx-[clamp(16px,3vw,48px)] mt-8 flex gap-4 overflow-x-auto px-[clamp(16px,3vw,48px)] md:mx-0 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:px-0">
          {items.slice(0, 4).map((p) => <div key={p.id} className="w-[64vw] shrink-0 sm:w-[40vw] md:w-auto"><ProductCard p={p} /></div>)}
        </div>
      </div>
    </section>
  );
}

export function PageHead({ kicker, title, children, dark, bg }: { kicker?: ReactNode; title: ReactNode; children?: ReactNode; dark?: boolean; bg?: string }) {
  return (
    <header className={`${dark ? "on-dark text-chalk" : ""} border-b border-carbon/15`} style={bg ? { background: bg } : undefined}>
      <div className="wrap pb-10 pt-10 lg:pb-14 lg:pt-16">
        {kicker && <div className="mb-6">{kicker}</div>}
        <h1 className="display fs-xl">{title}</h1>
        {children && <div className="mt-6">{children}</div>}
      </div>
    </header>
  );
}
