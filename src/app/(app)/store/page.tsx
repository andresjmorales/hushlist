"use client";

import Link from "next/link";
import { useState } from "react";
import { GiveAs, Picture, Swatches } from "@/components/bits";
import { useFamily } from "@/components/family";
import { ItemTitle, SpareTerms } from "@/components/gift";
import { cost, eventFor, forPath, giftName, giversIn, label, money, usualWay, waysToGive, type From, type Row } from "@/lib/people";

export default function SpareGifts() {
  const { s, act, busy } = useFamily();
  const rows: Row[] = s.items.flatMap((item) => (item.claims ?? []).map((claim) => ({ item, claim })));
  const isMine = (r: Row) => giversIn(r.claim).includes(s.me);
  // By who they're for, since that's what someone still short of a gift is looking for.
  const lists = new Map<string, { ids: string[]; rows: Row[] }>();
  for (const r of rows.filter((r) => r.claim.inStore && !isMine(r))) {
    const ids = [...r.item.recipients].sort();
    const list = lists.get(ids.join()) ?? { ids, rows: [] };
    lists.set(ids.join(), list);
    list.rows.push(r);
  }
  const bought = rows.filter((r) => isMine(r) && r.claim.status === "purchased");
  const offering = bought.some((r) => r.claim.inStore);

  return (
    <div className="stack-lg">
      <div className="stack">
        <h1>Spare gifts</h1>
        <p className="muted">Gifts someone in the family already bought but doesn&apos;t need to give. Take one over, give it as yours, and pay them back. Hushlist doesn&apos;t sell anything.</p>
      </div>
      {lists.size === 0 && <div className="empty"><p>{offering ? "Nobody else has a spare gift right now." : "No spare gifts right now."} {!bought.length && "Once you've marked a gift as purchased, you can offer it here."}</p></div>}
      {[...lists.values()].map((list) => (
        <section key={list.ids.join()} className="stack">
          <h2><Link href={forPath(list.ids)} className="row" style={{ textDecoration: "none" }}><Swatches ids={list.ids} />For {label(s, list.ids)}</Link></h2>
          <ul className="gifts">{list.rows.map((r) => <Spare key={r.claim.id} {...r} />)}</ul>
        </section>
      ))}

      {bought.length > 0 && (
        <section className="stack">
          <div><h2>Gifts you&apos;ve bought</h2><p className="muted small">Don&apos;t need to give one of these? Offer it here, and whoever takes it over pays back whoever bought it.</p></div>
          <div className="card">
            {bought.map(({ item, claim }) => (
              <div key={claim.id} className="plan-row">
                <div>
                  <b>{giftName(item, claim)}</b>
                  <div className="row small muted">
                    <span>For {label(s, item.recipients)}{cost(item, claim) !== null && `, ${money(cost(item, claim)!)}`}</span>
                    {claim.inStore && <span className="chip hot">Spare gift</span>}
                  </div>
                </div>
                <button className="btn sm" disabled={busy} onClick={() => act({ type: "editClaim", claimId: claim.id, inStore: !claim.inStore })}>{claim.inStore ? "Stop offering it" : "Let someone else give it"}</button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Spare({ item, claim }: Row) {
  const { s, act, busy, event } = useFamily();
  const [pick, setPick] = useState<From | null>(null);
  const ways = waysToGive(s, item.recipients);
  const way = ways.find((w) => w.id === (pick ?? usualWay(s, ways)));
  const from = way?.ids ?? [s.me];
  return (
    <li className="gift">
      <div className="spread" style={{ alignItems: "flex-start", flexWrap: "nowrap" }}>
        {item.image && <Picture src={item.image} />}
        <div className="grow stack" style={{ gap: "0.3rem" }}>
          <div className="title"><ItemTitle item={item} claim={claim} /></div>
          <SpareTerms item={item} claim={claim} from={from} />
          {claim.note && <p className="small notes">{claim.note}</p>}
        </div>
      </div>
      <div className="row">
        <GiveAs ways={ways} value={way?.id ?? "me"} onChange={setPick} />
        <button className="btn strong sm" disabled={busy} onClick={() => act({ type: "takeFromStore", claimId: claim.id, from, eventId: eventFor(s, item.recipients, event) })}>{from.length > 1 ? "We'll" : "I'll"} give this</button>
      </div>
    </li>
  );
}
