import { ArrowRight } from "lucide-react";

import { coffeeCategories } from "@/lib/coffee-catalog";
import { tx } from "@/lib/site-text";

export function CoffeeTypes({ id = "coffee-types" }: { id?: string }) {
  const titleId = `${id}-title`;

  return (
    <section className="coffee-types" aria-labelledby={titleId} id={id}>
      <div className="coffee-types-heading">
        <p className="section-kicker">{tx("coffeeTypesList.a9dc61", "THE IKAMBA COFFEE COLLECTION")}</p>
        <h2 id={titleId}>{tx("coffeeTypesList.de7058", "Choose your coffee, your way")}</h2>
        <p>{tx("coffeeTypesList.474572", "Explore the coffee types available across our three formats.")}</p>
      </div>
      <div className="coffee-types-grid">
        {coffeeCategories.map((category, index) => (
          <article className="coffee-type-card" key={category.title}>
            <span className="coffee-type-number">0{index + 1}</span>
            <h3>{category.title}</h3>
            <ul>
              {category.types.map((type) => (
                <li key={type}>
                  <span>{type}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
