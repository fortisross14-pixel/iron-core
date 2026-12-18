/**
 * CITIES — top-level world map manifest.
 *
 * Each city has a tier (village/town/city). Cities have two descriptions:
 *   - shortDesc: 1 line, shown on the world map row
 *   - longDesc:  2-3 sentences, shown at the top of the town view
 *
 * The actual places located in each city live in /data/places/*.ts.
 *
 * `locked` is the INITIAL state. Runtime unlock lives in state.unlockedCities,
 * populated by scene `unlockCity` effects and tournament/test
 * `championCityUnlock`. Unlock map for the expansion:
 *   ironhaven  — start
 *   voltspire  — krait_rematch_won (scene)
 *   emberbold  ┐
 *   thornwell  │
 *   cairnmark  ├ world_opened (post-Apex "world opens" scene; storyExpansion.ts)
 *   rimefall   │
 *   hollowmere ┘  (also championCityUnlock on voltspire_apex, kept for safety)
 *   saltgill   — official_test_passed (championCityUnlock on the Official Test)
 *   auralis    — pro_test_passed     (championCityUnlock on the Pro Test)
 */

export type CityTier = 'village' | 'town' | 'city';

/** Type theme — drives wild mecha pool, faction biases, color cues.
 *  Widened to all 8 mecha types so bio/earth/ice/mental cities are typable.
 *  (Palette lookup is by city id with a default fallback, so adding a theme
 *   here never requires a matching palette entry.) */
export type CityTheme =
  | 'steel' | 'lightning' | 'water' | 'fire'
  | 'bio' | 'earth' | 'ice' | 'mental';

export interface City {
  id: string;
  name: string;
  region: string;                  // short subtitle ("Hometown", "Storm City")
  tier: CityTier;
  theme: CityTheme;
  /** 1-line description shown in the world map row (~10-14 words). */
  shortDesc: string;
  /** 2-3 sentence description shown at top of the town view (~40-80 words). */
  longDesc: string;
  /** @deprecated kept for backwards-compat; same content as shortDesc */
  desc: string;
  locked: boolean;                 // initial state; runtime unlock lives in state.unlockedCities
}

export const CITIES: Record<string, City> = {
  ironhaven: {
    id: 'ironhaven',
    name: 'Ironhaven',
    region: 'Hometown',
    tier: 'village',
    theme: 'steel',
    shortDesc: 'A foundry village. Iron, smoke, and your family.',
    longDesc: 'Ironhaven sits between the western hills and the Smelter\'s Gate. The whole village runs on the foundry — half the population works the line, the other half ships the metal out. Wild mechas around here are mostly old factory frames gone feral, salvageable for parts. Your uncle\'s workshop and the Academy are at the top of the hill. The road east leads to Voltspire, if you can get past the gate.',
    desc: 'A foundry village. Iron, smoke, and your family.',
    locked: false,
  },
  voltspire: {
    id: 'voltspire',
    name: 'Voltspire',
    region: 'Storm Town',
    tier: 'town',
    theme: 'lightning',
    shortDesc: 'Storm-powered town. Three factions, one circuit.',
    longDesc: 'Voltspire was built around the storm pylons — vast metal spires that draw lightning from the perpetual cloud cover and feed it into the town\'s grid. The three factions all keep houses here, but none of them will sign you until the gatekeeper passes you. The Storm Fields beyond the wall crackle with wild lightning mechas; the Circuit holds the town\'s tournaments.',
    desc: 'Storm-powered town. Three factions, one circuit.',
    locked: true,
  },
  emberbold: {
    id: 'emberbold',
    name: 'Emberbold',
    region: 'Volcanic Town',
    tier: 'town',
    theme: 'fire',
    shortDesc: 'A town built on a volcanic shelf. Heat and ash.',
    longDesc: 'Emberbold rises from black volcanic rock, half its buildings carved into old lava tubes. The town\'s wealth comes from geothermal forges — the heat that would kill anywhere else is harnessed here. Fire mechas wander the ash plains outside the walls, and somewhere out there a Magma Drake is keeping the foothills empty. The MFC official-tier gatekeeper makes his home here.',
    desc: 'A town built on a volcanic shelf. Heat and ash.',
    locked: true,
  },
  thornwell: {
    id: 'thornwell',
    name: 'Thornwell',
    region: 'The Heartwood',
    tier: 'town',
    theme: 'bio',
    shortDesc: "A town grown, not built. Nature's Own heartland.",
    longDesc: "Thornwell grew up around a single titan-oak that took root in a pre-Sundering meltdown and never stopped. Its roots are the streets; its hollows are the homes. This is the spiritual heart of Nature's Own, and the wild bio-frames in the surrounding groves heal off the damage they take — the toughest things in the region to grind down. The road runs on to the quarry at Cairnmark.",
    desc: "A town grown, not built. Nature's Own heartland.",
    locked: true,
  },
  cairnmark: {
    id: 'cairnmark',
    name: 'Cairnmark',
    region: 'The Contested Quarry',
    tier: 'town',
    theme: 'earth',
    shortDesc: 'A quarry town split between two factions at war.',
    longDesc: "Cairnmark is a mountain quarry and the hottest flashpoint of the Industrial–Nature land war. The Industrials strip the rare alloy from the lower pit; Nature's Own hold the green upper terraces they've kept for two generations. The town is physically divided, and which side opens its doors to you depends on the colors you wear. The earth-frames here fight like fortresses.",
    desc: 'A quarry town split between two factions at war.',
    locked: true,
  },
  rimefall: {
    id: 'rimefall',
    name: 'Rimefall',
    region: 'The Ice Frontier',
    tier: 'town',
    theme: 'ice',
    shortDesc: 'A glacier town where the Elementalist caravans winter.',
    longDesc: "Rimefall clings to the northern edge of the map, a market that drifts a little each year as the glacier moves under it. When the Elementalist caravans are in, the field outside town hosts the Convergence — the one cup that bears no MFC seal. The ice-frames on the slopes slow you before they strike; speed alone won't carry you here.",
    desc: 'A glacier town where the Elementalist caravans winter.',
    locked: true,
  },
  hollowmere: {
    id: 'hollowmere',
    name: 'Hollowmere',
    region: 'Coastal Trade City',
    tier: 'city',
    theme: 'water',
    shortDesc: 'Bay city of trade and tides. Seat of the MFC.',
    longDesc: 'Hollowmere wraps a deep natural bay on the southern coast. Trade ships move in and out at every tide, and the city\'s wealth made it the natural seat of the Mecha Fighting Club — the league above all leagues, where every serious trainer registers. The bay itself shelters wild water mechas; the deeper inlets are said to hold rares. The MFC tower stands at the harbor mouth like a lighthouse.',
    desc: 'Bay city of trade and tides. Seat of the MFC.',
    locked: true,
  },
  auralis: {
    id: 'auralis',
    name: 'Auralis',
    region: 'The Silent City',
    tier: 'city',
    theme: 'mental',
    shortDesc: 'A psi-research city. The Elite-tier crucible.',
    longDesc: "Auralis is glass and concrete and a quiet that gets into your teeth, built by the Industrials on the one pre-Sundering site whose machines never died. They study mental-frames here — psi-conductors that bypass armor entirely. It is the last city you reach, the home of the highest-level wilds in the world, and the gate you cross to fight as an Elite.",
    desc: 'A psi-research city. The Elite-tier crucible.',
    locked: true,
  },
  saltgill: {
    id: 'saltgill',
    name: 'Saltgill',
    region: 'The Forgotten Cove',
    tier: 'village',
    theme: 'water',
    shortDesc: 'A dying cove. One champion. One legend.',
    longDesc: "Past Hollowmere's headland, half the boats are sunk at their moorings and only one window stays lit. A retired MFC champion lives there with a single legendary frame — the Tide Sovereign — and he doesn't want students. He wants one good fight. Earn it, and the only water-and-ice wilds in the world open up to you.",
    desc: 'A dying cove. One champion. One legend.',
    locked: true,
  },
};

export const CITY_LIST = Object.values(CITIES);

export const CITY_TIER_LABEL: Record<CityTier, string> = {
  village: 'VILLAGE',
  town: 'TOWN',
  city: 'CITY',
};
