"use client";

import { useRef, useState } from "react";
import { Dialog, Menu } from "@/components/bits";
import { useFamily } from "@/components/family";
import { byId } from "@/lib/people";
import type { ThankYou } from "@/lib/types";

export default function ThankYous() {
  const { s } = useFamily();
  const todo = s.thankYous.filter((t) => !t.thanked);
  const done = s.thankYous.filter((t) => t.thanked);
  return (
    <div className="stack-lg">
      <div className="stack">
        <h1>Thank-yous</h1>
        <p className="muted">Write down what you were given, and check people off once you&apos;ve thanked them. They don&apos;t need to be on Hushlist. Only you can see this{!byId(s, s.me)!.hasPin && ", though without a PIN, so can anyone who opens the app as you"}.</p>
      </div>
      <AddThankYou />
      {todo.length > 0 ? (
        <section className="stack">
          <h2>Still to thank</h2>
          <div className="card">{todo.map((t) => <ThankYouRow key={t.id} t={t} />)}</div>
        </section>
      ) : <div className="empty"><p>{done.length ? "Everyone's been thanked." : "Nothing here yet. Add the first gift above."}</p></div>}
      {done.length > 0 && (
        <details className="removed">
          <summary>Thanked ({done.length})</summary>
          <div className="card">{done.map((t) => <ThankYouRow key={t.id} t={t} />)}</div>
        </details>
      )}
    </div>
  );
}

function AddThankYou() {
  const { act, busy } = useFamily();
  const [f, setF] = useState({ giver: "", gift: "" });
  const first = useRef<HTMLInputElement>(null);
  return (
    <form className="card stack" onSubmit={async (e) => {
      e.preventDefault();
      if (!await act({ type: "saveThankYou", thankYouId: null, ...f })) return;
      setF({ giver: "", gift: "" });
      first.current?.focus(); // there's usually a pile of them
    }}>
      <Fields f={f} onChange={setF} first={first} />
      <div><button className="btn primary" disabled={busy || !f.giver.trim()}>Add</button></div>
    </form>
  );
}

type Draft = Pick<ThankYou, "giver" | "gift">;
function Fields({ f, onChange, first }: { f: Draft; onChange: (f: Draft) => void; first?: React.Ref<HTMLInputElement> }) {
  return (
    <div className="two-up">
      <label className="field">Who gave it?<input ref={first} value={f.giver} maxLength={100} required autoComplete="off" placeholder="Aunt Rosa" onChange={(e) => onChange({ ...f, giver: e.target.value })} /></label>
      <label className="field">What was it?<input value={f.gift} maxLength={500} autoComplete="off" placeholder="Blue scarf" onChange={(e) => onChange({ ...f, gift: e.target.value })} /></label>
    </div>
  );
}

function ThankYouRow({ t }: { t: ThankYou }) {
  const { act, busy, say } = useFamily();
  const [draft, setDraft] = useState<Draft | null>(null);
  const { id, ...rest } = t;
  const mark = (thanked: boolean) => act({ type: "saveThankYou", thankYouId: id, ...rest, thanked });
  return (
    <div className="plan-row">
      <div style={{ overflowWrap: "anywhere" }}><b>{t.giver}</b>{t.gift && <p className="small muted">{t.gift}</p>}</div>
      <div className="row" style={{ flexWrap: "nowrap" }}>
        <label className="check"><input type="checkbox" aria-label={`Thanked ${t.giver}`} checked={t.thanked} disabled={busy}
          onChange={async (e) => { const on = e.target.checked; if (await mark(on) && on) say(`Thanked ${t.giver}`, () => mark(false)); }} />Thanked</label>
        <Menu name={`More for ${t.giver}`}>
          <button className="navlink" onClick={() => setDraft({ giver: t.giver, gift: t.gift })}>Edit</button>
          <button className="navlink" disabled={busy} onClick={async () => { if (await act({ type: "removeThankYou", thankYouId: id })) say(`Removed the one for ${t.giver}`, () => act({ type: "saveThankYou", thankYouId: null, ...rest })); }}>Remove</button>
        </Menu>
      </div>
      {draft && (
        <Dialog title="Edit thank-you" onClose={() => setDraft(null)}>
          <form className="stack" onSubmit={async (e) => { e.preventDefault(); if (await act({ type: "saveThankYou", thankYouId: id, ...draft, thanked: t.thanked })) setDraft(null); }}>
            <Fields f={draft} onChange={setDraft} />
            <div><button className="btn primary" disabled={busy || !draft.giver.trim()}>Save</button></div>
          </form>
        </Dialog>
      )}
    </div>
  );
}
