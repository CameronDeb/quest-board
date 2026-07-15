// Guild Notes — SEO content targeting Tucson service searches.
// Static and server-rendered; add posts here and they appear on
// /blog and in the sitemap automatically.

export interface BlogBlock {
  type: "h2" | "p";
  text: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  category: string;
  date: string; // ISO, used for sorting + JSON-LD
  blocks: BlogBlock[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "car-detailing-cost-tucson",
    title: "How Much Does Car Detailing Cost in Tucson? (2026 Price Guide)",
    description:
      "Real price ranges for interior, exterior, and full details in Tucson, AZ — plus why desert dust, monsoon season, and sun damage change what you should ask for.",
    category: "Detailing",
    date: "2026-07-14",
    blocks: [
      {
        type: "p",
        text: "Tucson is hard on cars in a very specific way: it's not rust or road salt, it's UV, dust, and monsoon grime. That changes both what detailing costs here and what's actually worth paying for. Here's what local drivers typically pay, and how to post a request that gets you accurate quotes instead of guesses.",
      },
      { type: "h2", text: "Typical Tucson detailing prices" },
      {
        type: "p",
        text: "For a sedan, a basic interior-and-exterior detail in Tucson generally runs $120–$200. A deep interior detail — seat extraction, carpet shampoo, pet hair, the works — lands around $150–$250. Full details on SUVs, trucks, and minivans usually add $40–$80 because there's simply more cabin and more glass. Paint correction starts around $300 and climbs with the condition of the clear coat, and ceramic coating packages typically run $600–$1,200 including prep.",
      },
      { type: "h2", text: "Why the desert changes the math" },
      {
        type: "p",
        text: "Two Tucson-specific factors are worth telling a detailer up front. First, sun damage: if your car parks outside near Speedway or on campus, the clear coat and interior plastics take real UV abuse, and a good detailer will recommend UV protectant treatments that are more than upsell here. Second, monsoon season (roughly mid-June through September) leaves water spots loaded with mineral dust. Those etch into glass and paint if they sit, so a post-monsoon detail is one of the smartest times of year to book.",
      },
      { type: "h2", text: "Interior, exterior, or full?" },
      {
        type: "p",
        text: "If you're choosing one, most Tucson cars need the interior more — dust infiltrates everything, and fabric seats hold it. Families and dog owners should ask specifically about extraction (hot water pulled through the fabric) rather than just shampooing. Exterior-only makes sense right after monsoon season or before selling the car.",
      },
      { type: "h2", text: "How to get an accurate quote" },
      {
        type: "p",
        text: "Detailers can't price 'my car is dirty.' Say the year and model, whether it's parked outside, when it was last detailed, and the specific problems: pet hair, stains, smoke smell, water spots, oxidized paint. A request like '2019 Highlander, three kids, juice stains, parked outside, needs full interior with extraction' will get you tight quotes fast — and businesses take it seriously because the scope is clear.",
      },
      { type: "h2", text: "Mobile or shop?" },
      {
        type: "p",
        text: "Tucson has strong mobile detailing — most residential jobs happen in your driveway, which is perfect if you're near Oro Valley, Marana, or Vail where shops are sparse. Just have water and shade available in summer; some mobile detailers bring their own water tanks, so ask when you book.",
      },
    ],
  },
  {
    slug: "tucson-monsoon-landscaping",
    title: "Monsoon-Ready Landscaping: Preparing Your Tucson Yard for Summer Storms",
    description:
      "A June checklist for Tucson homeowners — grading and drainage, tree trimming before microbursts, drip line checks, and what desert landscapers charge.",
    category: "Landscaping",
    date: "2026-07-14",
    blocks: [
      {
        type: "p",
        text: "Every Tucson summer follows the same script: two months of bone-dry heat, then the monsoon arrives and dumps an inch of rain in forty minutes. Yards that weren't prepared shed gravel into the street, flood at the patio door, and lose mesquite limbs onto roofs. The good news is that monsoon prep is straightforward — if it happens in May or June, not after the first storm.",
      },
      { type: "h2", text: "Trim trees before the microbursts" },
      {
        type: "p",
        text: "The most expensive monsoon damage in Tucson is almost always a tree. Mesquites and palo verdes grow fast, top-heavy canopies that act like sails in a microburst. A pre-monsoon thinning — selective cuts that let wind pass through the canopy — typically costs $200–$500 per tree depending on size, and it's dramatically cheaper than removing a split trunk from your carport in August.",
      },
      { type: "h2", text: "Check your grading and drainage" },
      {
        type: "p",
        text: "Walk your yard and picture where water goes when it arrives all at once. Soil here is heavy with caliche and doesn't absorb fast, so surface flow is everything: gravel should slope away from the house, and swales or dry riverbeds should route water toward the street or a basin. Re-leveling gravel and cutting a simple drainage path usually runs $300–$800 for a typical front yard — far less than repairing a flooded room.",
      },
      { type: "h2", text: "Service the drip system" },
      {
        type: "p",
        text: "Monsoon season is ironically when drip systems fail silently — emitters clog with mineral buildup right when plants are stressed, and cracked lines wash out gravel underground. A full drip inspection with emitter replacement is often a $100–$250 job and pays for itself in saved plants and water.",
      },
      { type: "h2", text: "Plant with the storms, not against them" },
      {
        type: "p",
        text: "Monsoon season is actually Tucson's best planting window for natives — ocotillo, desert willow, and most cacti establish beautifully with storm water doing the irrigation. If you're planning a landscape refresh, scheduling it for late June means the desert waters it in for free.",
      },
      { type: "h2", text: "Posting a landscaping request that gets good bids" },
      {
        type: "p",
        text: "Include your neighborhood (Oro Valley caliche differs from midtown soil), roughly how big the yard is, and photos-worth of description: 'front yard gravel re-leveled, two ocotillos planted, drip line checked before summer' tells a landscaper exactly what crew and day-count to quote. Vague requests get padded bids; specific ones get sharp ones.",
      },
    ],
  },
  {
    slug: "tucson-move-out-cleaning-deposit",
    title: "Move-Out Cleaning in Tucson: How to Get Your Full Deposit Back",
    description:
      "What Tucson landlords and property managers actually check, what move-out deep cleans cost near the UA campus and beyond, and when hiring a pro beats DIY.",
    category: "Cleaning",
    date: "2026-07-14",
    blocks: [
      {
        type: "p",
        text: "Tucson's rental market turns over hard every summer — especially the blocks around the University of Arizona, where thousands of leases end within the same few weeks of July. Property managers walk through with a checklist, and the difference between a full deposit refund and a $300 cleaning deduction usually comes down to a handful of spots most tenants miss.",
      },
      { type: "h2", text: "What Tucson property managers actually check" },
      {
        type: "p",
        text: "Ask anyone who's done walk-throughs here: it's the oven, the blinds, the baseboards, and the shower glass. Desert dust settles on horizontal surfaces constantly, so baseboards and ceiling fan blades betray a 'surface-only' clean instantly. Hard water is the other Tucson signature — mineral spots on shower doors and faucets read as neglect even in an otherwise spotless unit.",
      },
      { type: "h2", text: "What a move-out clean costs" },
      {
        type: "p",
        text: "In Tucson, a professional move-out deep clean for a 1-bedroom apartment typically runs $150–$250; a 2-bedroom, $200–$320; a 3-bedroom house, $280–$450. That usually includes the oven, inside the fridge, blinds, baseboards, and bathrooms to walk-through standard. Compare that against a typical deposit deduction — property managers bill cleaning back at premium rates plus admin fees — and hiring a pro is often the cheaper path, not the lazier one.",
      },
      { type: "h2", text: "DIY or hire it out?" },
      {
        type: "p",
        text: "If the unit is small and you have a full day, DIY is doable: work top-down, rent a carpet machine if there's carpet, and buy a hard-water remover for the glass. But if you're timing a move, working, and returning a truck, the math flips fast. One thing pros bring that renters rarely have: the walk-through eye. A cleaner who does move-outs weekly knows exactly what your specific property manager will look at.",
      },
      { type: "h2", text: "Book early in summer" },
      {
        type: "p",
        text: "Late July in Tucson is move-out cleaning's Super Bowl. If your lease ends July 31 near campus, book two to three weeks ahead — good cleaners fill those weeks completely. Posting your request with the exact walk-through date, unit size, and problem areas ('oven heavily used, one cat, carpet in both bedrooms') gets you accurate bids and a cleaner who shows up with the right equipment.",
      },
    ],
  },
  {
    slug: "tucson-photo-spots-engagement",
    title: "The Best Photo Spots in Tucson for Engagement and Family Shoots",
    description:
      "Where Tucson photographers actually shoot — Gates Pass, Sabino Canyon, Saguaro National Park, Barrio Viejo — plus golden hour timing and what sessions cost.",
    category: "Photography",
    date: "2026-07-14",
    blocks: [
      {
        type: "p",
        text: "Tucson might be the most underrated photography city in the Southwest. Within thirty minutes of downtown you can shoot saguaro silhouettes at sunset, adobe walls in every shade of pink, and mountain light that photographers move here for. If you're planning an engagement, family, or graduation shoot, here's where locals actually go — and how to book it well.",
      },
      { type: "h2", text: "Gates Pass: the sunset classic" },
      {
        type: "p",
        text: "Gates Pass, where Speedway dead-ends into the Tucson Mountains, is the city's iconic golden-hour spot for a reason: west-facing desert, dense saguaro stands, and pullouts that put you on a ridge in minutes. It's popular, so weekend evenings get busy — photographers who shoot there weekly know the quieter pullouts and exactly how many minutes of usable light follow the official sunset time.",
      },
      { type: "h2", text: "Sabino Canyon and the Catalina foothills" },
      {
        type: "p",
        text: "For a lusher desert look — cottonwoods, creek crossings when water's running, and the Santa Catalinas glowing pink — Sabino Canyon is the pick. Morning sessions work better here since the mountains block late-evening light in parts of the canyon. Note that commercial photography in Coronado National Forest can require a permit; established local photographers handle this routinely, which is itself a good reason to hire one.",
      },
      { type: "h2", text: "Barrio Viejo for color and character" },
      {
        type: "p",
        text: "Not every shoot wants cactus. Barrio Viejo's restored adobe rowhouses — saturated turquoise, ochre, and rose walls — give sessions an entirely different palette, and it's walkable, shaded, and forgiving in warmer months. It's a neighborhood, so good photographers shoot respectfully from the street and know which corners photograph best.",
      },
      { type: "h2", text: "Timing: golden hour is a precision game here" },
      {
        type: "p",
        text: "Desert light is harsh at midday year-round; virtually every outdoor session in Tucson is scheduled around the last 60–90 minutes before sunset or the first hour after sunrise. Summer adds a twist: monsoon clouds can produce the most dramatic skies of the year, or swallow the sunset entirely — local photographers usually build in a weather-flex date during July and August.",
      },
      { type: "h2", text: "What sessions cost in Tucson" },
      {
        type: "p",
        text: "A 60–90 minute engagement or family session with an experienced Tucson photographer typically runs $250–$450 including edited digital images; mini-sessions (20–30 minutes, fewer images) go for $100–$200. When you post a request, include the location you're hoping for, group size, and how many edited shots you want — 'golden hour at Gates Pass, 90 minutes, 30+ edited images for save-the-dates' is a brief a photographer can quote in one read.",
      },
    ],
  },
];

export function getPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
