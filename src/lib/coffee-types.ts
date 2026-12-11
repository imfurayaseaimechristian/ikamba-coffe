import { textData } from "./site-text";
/*
 * Coffee styles shown on each coffee product page (Ground, Roasted, Green).
 * Meters run from 1 (low) to 5 (high). `tone` paints the swatch on each card.
 */
export type CoffeeStyle = {
  name: string;
  tagline: string;
  description: string;
  notes: string[];
  bestFor: string;
  body: number;
  acidity: number;
  intensity: number;
  tone: [string, string];
};

export type CoffeeStyleGroup = {
  kicker: string;
  title: string;
  intro: string;
  meterLabels: [string, string, string];
  guide: { title: string; body: string }[];
  styles: CoffeeStyle[];
};

export const coffeeStyleGroups: Record<string, CoffeeStyleGroup> = textData("coffeeStyles.coffeeStyleGroups", {
  "ground-coffee": {
    kicker: "Ground coffee styles",
    title: "Four ways to enjoy it, freshly ground",
    intro:
      "Ground coffee is ready to brew the moment the pack opens. Each style below brings a different character to the cup, from the gentle sweetness of Arabica to the bold strength of Robusta.",
    meterLabels: ["Body", "Acidity", "Strength"],
    guide: [
      {
        title: "Match the grind to the brewer",
        body: "Fine for espresso, medium for drip and pour-over, coarse for French press. Tell us your method and we can discuss the right grind.",
      },
      {
        title: "Keep it fresh",
        body: "Store ground coffee airtight, away from light, heat and moisture, and enjoy it within a few weeks of opening.",
      },
      {
        title: "Brew with balance",
        body: "A good starting ratio is about 1 g of coffee to 15–17 g of water. Adjust to taste.",
      },
    ],
    styles: [
      {
        name: "Ground Arabica Coffee",
        tagline: "Smooth, aromatic and elegant.",
        description:
          "Made from Arabica beans, prized for their sweetness, gentle acidity and layered aroma. A refined everyday cup that lets origin character shine.",
        notes: ["Floral", "Red fruit", "Caramel"],
        bestFor: "Drip, pour-over, French press",
        body: 3,
        acidity: 4,
        intensity: 3,
        tone: ["#8a5a3b", "#5b3622"],
      },
      {
        name: "Ground Robusta Coffee",
        tagline: "Bold, strong and full of energy.",
        description:
          "Robusta delivers a powerful, earthy cup with a heavier body and naturally higher caffeine. It produces a thick crema and stands up well to milk.",
        notes: ["Dark cocoa", "Earthy", "Nutty"],
        bestFor: "Espresso, strong morning cups, milk drinks",
        body: 5,
        acidity: 1,
        intensity: 5,
        tone: ["#5a3a28", "#2e1b11"],
      },
      {
        name: "Ground Bourbon Coffee",
        tagline: "Rwanda's heritage variety.",
        description:
          "Bourbon is a classic Arabica variety and the heart of Rwanda's coffee heritage. It is loved for its natural sweetness and complex, juicy character.",
        notes: ["Honey", "Black tea", "Stone fruit"],
        bestFor: "Pour-over, filter, Chemex",
        body: 3,
        acidity: 4,
        intensity: 3,
        tone: ["#93603d", "#603a24"],
      },
      {
        name: "Ground Coffee Blend",
        tagline: "Balanced and consistent, cup after cup.",
        description:
          "A carefully balanced blend designed for a dependable flavour every day. A practical choice for homes, offices, hotels and restaurants.",
        notes: ["Chocolate", "Toasted nut", "Smooth finish"],
        bestFor: "Everyday brewing, offices, hospitality",
        body: 4,
        acidity: 2,
        intensity: 4,
        tone: ["#6e4630", "#3d2417"],
      },
    ],
  },
  "roasted-coffee-beans": {
    kicker: "Roast styles",
    title: "From light and bright to dark and bold",
    intro:
      "Roasting transforms the bean. The longer it roasts, the more the bright origin flavours give way to caramel, chocolate and smoky depth. Choose the roast that suits how you brew and what you love to drink.",
    meterLabels: ["Body", "Acidity", "Roast depth"],
    guide: [
      {
        title: "Grind just before brewing",
        body: "Whole beans hold their aroma longer. Grinding right before brewing gives the freshest, most fragrant cup.",
      },
      {
        title: "Let fresh roasts rest",
        body: "Freshly roasted beans release gas for a few days. Most are at their best from about a week after roasting.",
      },
      {
        title: "Store whole, store dark",
        body: "Keep beans in an airtight, opaque container at room temperature, not in the fridge.",
      },
    ],
    styles: [
      {
        name: "Light Roast Coffee",
        tagline: "Bright, delicate and full of origin.",
        description:
          "Roasted for a shorter time to keep the bean's natural character. Expect lively acidity, a lighter body and clear floral and fruity notes.",
        notes: ["Citrus", "Jasmine", "Berry"],
        bestFor: "Pour-over, filter, cold brew",
        body: 2,
        acidity: 5,
        intensity: 1,
        tone: ["#b9844f", "#8c5a31"],
      },
      {
        name: "Medium Roast Coffee",
        tagline: "Sweet, balanced and versatile.",
        description:
          "The perfect middle ground: a rounded body with balanced acidity and natural sweetness. A crowd-pleasing roast for almost any brew method.",
        notes: ["Caramel", "Milk chocolate", "Orange"],
        bestFor: "Drip, French press, everyday espresso",
        body: 3,
        acidity: 3,
        intensity: 3,
        tone: ["#8b5734", "#5e361e"],
      },
      {
        name: "Medium-Dark Roast Coffee",
        tagline: "Rich, deep and chocolatey.",
        description:
          "A fuller roast with a heavier body and bittersweet richness. The oils begin to show, giving a satisfying cup that shines with milk.",
        notes: ["Dark chocolate", "Molasses", "Spice"],
        bestFor: "Espresso, cappuccino, latte",
        body: 4,
        acidity: 2,
        intensity: 4,
        tone: ["#5f3a22", "#3a2113"],
      },
      {
        name: "Dark Roast Coffee",
        tagline: "Bold, smoky and intense.",
        description:
          "Roasted longest for a deep, powerful cup with low acidity and a heavy body. Roast character leads, with smoky, roasty depth.",
        notes: ["Smoky", "Dark cocoa", "Toasted"],
        bestFor: "Strong espresso, moka pot, milk drinks",
        body: 5,
        acidity: 1,
        intensity: 5,
        tone: ["#3b2416", "#1c110a"],
      },
    ],
  },
  "green-coffee-beans": {
    kicker: "Green coffee styles",
    title: "Unroasted potential for every roaster",
    intro:
      "Green coffee is the raw, unroasted bean, the starting point for every roaster. It keeps well when stored correctly and lets you shape the final flavour through your own roast profile.",
    meterLabels: ["Body", "Acidity", "Cup potential"],
    guide: [
      {
        title: "Ask for the specifications",
        body: "Screen size, moisture and cup score help you plan the roast. Ikamba's profile reports A15+ screen, 10–12% moisture and 86–90 cupping scores.",
      },
      {
        title: "Store it cool and dry",
        body: "Keep green coffee in a cool, dry, well-ventilated place, ideally in GrainPro or lined jute bags.",
      },
      {
        title: "Sample before you scale",
        body: "Request a sample roast to confirm the profile suits your customers before ordering larger volumes.",
      },
    ],
    styles: [
      {
        name: "Green Arabica Coffee",
        tagline: "The foundation of specialty coffee.",
        description:
          "High-grown Arabica with excellent cup potential. When roasted, it develops sweetness, clarity and aromatic complexity.",
        notes: ["Sweet", "Clean", "Aromatic"],
        bestFor: "Specialty roasters, single-origin offers",
        body: 3,
        acidity: 4,
        intensity: 4,
        tone: ["#a9b27f", "#6f7a4b"],
      },
      {
        name: "Green Robusta Coffee",
        tagline: "Hardy, strong and dependable.",
        description:
          "A resilient bean with higher caffeine and a bold, earthy profile. Widely used in espresso blends for body and crema.",
        notes: ["Bold", "Earthy", "Full body"],
        bestFor: "Espresso blends, commercial roasting",
        body: 5,
        acidity: 1,
        intensity: 3,
        tone: ["#9aa173", "#5f6642"],
      },
      {
        name: "Green Bourbon Coffee",
        tagline: "Rwanda's celebrated heritage.",
        description:
          "Bourbon is the classic variety at the heart of Rwandan coffee, known for natural sweetness and juicy, complex cups once roasted.",
        notes: ["Red fruit", "Honey", "Floral"],
        bestFor: "Single-origin roasts, specialty menus",
        body: 3,
        acidity: 4,
        intensity: 5,
        tone: ["#b3b37f", "#77794a"],
      },
      {
        name: "Green Specialty Coffee",
        tagline: "Carefully graded for exceptional cups.",
        description:
          "Selected, high-graded lots for roasters seeking distinctive quality. Specialty coffee scores 80+ on the cupping scale, and Ikamba's profile reports scores of 86–90.",
        notes: ["Complex", "Distinctive", "Traceable"],
        bestFor: "Specialty roasters, premium blends",
        body: 4,
        acidity: 4,
        intensity: 5,
        tone: ["#b9c08a", "#7d8650"],
      },
    ],
  },
});
