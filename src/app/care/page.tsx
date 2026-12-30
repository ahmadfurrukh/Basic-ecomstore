import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Care guides", description: "How to look after iron, wood, clay, glass and non-stick kitchenware.", alternates: { canonical: "/care" } };
const G: [string, string, string, string, string[]][] = [
  ["iron", "Iron", "لوہا", "Karahi and tawa", ["Wash a new piece, dry it over a low flame and rub in a thin coat of cooking oil. Heat it until it just smokes, then let it cool.", "After cooking, rinse with warm water. Use salt and a cloth on stuck food.", "Dry it straight away. Water left standing is what makes iron rust.", "Wipe on a little oil before you put it back.", "If rust appears, scrub it off with steel wool, dry it and oil it again. The pan is not ruined."]],
  ["wood", "Wood", "لکڑی", "Boards, chakla belan and spoons", ["Wash by hand with warm water and a little soap. Never soak it.", "Dry it standing up so air reaches both sides.", "Rub in food-safe oil when the wood looks pale and dry.", "Keep it away from direct sun and the back of the stove."]],
  ["clay", "Clay", "مٹی", "Chai cups", ["Soak new cups in clean water overnight, then let them dry.", "Rinse with warm water after use. Clay can take in the taste of strong soap.", "Do not pour boiling chai into a cold, wet cup. The sudden change can crack it."]],
  ["glass", "Glass", "کانچ", "Jars and bottles", ["Wash by hand and dry fully before filling. One wet jar can spoil a kilo of daal.", "Do not move glass from the fridge to hot water.", "Take the lids off to dry so they do not hold a smell."]],
  ["", "Non-stick", "", "Coated pans", ["Cook on a low or medium flame.", "Use wooden, bamboo or silicone spoons.", "Let the pan cool before washing. Use a soft sponge, never steel wool."]],
];
export default function Care() {
  return (
    <main className="page">
      <div className="page-head">
        <h1>Care guides</h1>
        <p className="lead">Small habits that make things last.</p>
      </div>
      {G.map(([tag, name, urdu, what, tips]) => (
        <section key={name} className="care">
          <div>
            <h2 className="d2">{name}</h2>
            {urdu && <span className="urdu" lang="ur" dir="rtl" style={{ fontSize: 30 }}>{urdu}</span>}
            <p className="muted">{what}</p>
            {tag && <Link className="textbtn" href={`/products?tag=${tag}`}><span>Shop {name.toLowerCase()}</span></Link>}
          </div>
          <ul className="prose">{tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
        </section>
      ))}
    </main>
  );
}
