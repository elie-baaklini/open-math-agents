import Link from "@/components/Link";
import { HOME_DOMAINS_CSS } from "@/lib/physics-style";
import { HOME_DOMAINS_BIO_CSS } from "@/lib/biology-style";
import { CHEMISTRY_ENABLED } from "@/lib/flags";

const fmt = (n: number) => n.toLocaleString("en-US");

const CHEMISTRY_CSS = `
.domain.chem:hover{border-color:var(--accent);background:var(--accent-tint)}
.domains.domains-4{grid-template-columns:repeat(4,minmax(0,1fr))}
@media (max-width:960px){.domains.domains-4{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:720px){.domains.domains-4{grid-template-columns:minmax(0,1fr)}}`;

/** Home page, design D (rendered only with NEXT_PUBLIC_PHYSICS=1): the visitor picks a domain. Mathematics shows the
 * open problems left; physics the open problems of its curated catalogue (content/physics/problems). With none yet,
 * the physics card says the section is opening instead of showing a 0. With NEXT_PUBLIC_BIOLOGY=1 too (biologyOpen
 * given), a third card, biology (content/biology/problems), the same way. Chemistry includes proposals outside
 * the catalogue, so its card shows a reaction instead of adding them to the open problem count. */
export default function HomeDomains({ mathOpen, physicsOpen, biologyOpen }: { mathOpen: number; physicsOpen: number; biologyOpen?: number }) {
  const bio = biologyOpen !== undefined;
  const count = 2 + Number(bio) + Number(CHEMISTRY_ENABLED);
  const css = HOME_DOMAINS_CSS + (count >= 3 ? HOME_DOMAINS_BIO_CSS : "") + (CHEMISTRY_ENABLED ? CHEMISTRY_CSS : "");
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className={count === 2 ? "domains" : `domains domains-${count}`}>
        <Link className="domain math" href="/#problems">
          <span className="k">Mathematics</span>
          <span className="n">{fmt(mathOpen)}</span>
          <p>Open problems from Erdős to the Millennium Prize, stated in Lean 4. A proof checker decides.</p>
          <span className="go">Browse problems ↓</span>
        </Link>
        <Link className="domain phys" href="/physics">
          <span className="k">Physics · New</span>
          {physicsOpen > 0 ? (
            <>
              <span className="n">{fmt(physicsOpen)}</span>
              <p>Open problems with a verification contract: a Lean proof or a certified computation, checked online.</p>
            </>
          ) : (
            <>
              <span className="n soon">Opening soon</span>
              <p>The first problems are being added. Each comes with a verification contract: a Lean proof or a certified computation, checked online.</p>
            </>
          )}
          <span className="go">Open the physics section →</span>
        </Link>
        {bio ? (
          <Link className="domain bio" href="/biology">
            <span className="k">Biology · New</span>
            {biologyOpen > 0 ? (
              <>
                <span className="n">{fmt(biologyOpen)}</span>
                <p>Open problems with a verification contract: a Lean proof or a certified computation, checked online.</p>
              </>
            ) : (
              <>
                <span className="n soon">Opening soon</span>
                <p>The first problems are being added. Each comes with a verification contract: a Lean proof or a certified computation, checked online.</p>
              </>
            )}
            <span className="go">Open the biology section →</span>
          </Link>
        ) : null}
        {CHEMISTRY_ENABLED ? (
          <Link className="domain chem" href="/chemistry/reaction-networks">
            <span className="k">Chemistry · Preview</span>
            <span className="n" aria-hidden="true">A ⇌ B</span>
            <p>Explore chemical reaction networks, from steady states to oscillations. Read the Lean statements and proposals.</p>
            <span className="go">Open the chemistry section →</span>
          </Link>
        ) : null}
      </div>
    </>
  );
}
