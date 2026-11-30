export interface Project {
  slug: string;
  title: string;
  description: string;
  extendedDescription?: string;
  imageUrl: string;
  videoUrl?: string;
  link: string;
  externalLink?: string;
  highlight?: string;
  size: 'normal' | 'wide' | 'full';
  hoverStyle: 'half' | 'full';
  category: 'web' | 'game';
  tags?: string[];
  // Homepage showcase: which group the card sits in, and the facts on it
  showcase: 'featured' | 'games' | 'systems' | 'software';
  role?: string;
  stack?: string;
  result?: string;
  skills: Skill[];
  // Engines, languages and frameworks used, shown in the Tools list on the homepage
  tools?: string[];
  caseStudy?: CaseStudy;
  // Position among the writeup cards at the top of Projects (1 = first). Leave out for no card.
  featured?: number;
}

export const skills = [
  'Game design',
  'Level design',
  'Gameplay programming',
  'Audio',
  'Web development',
  'Production',
  '3D modeling',
  'Game jams',
] as const;
export type Skill = (typeof skills)[number];

// Skills and tools from the resume that no project on the site is tagged with yet.
// They're listed in the Skills & Tools section but don't highlight anything.
export const resumeOnlySkills = [
  'C++',
  'Python',
  'HTML/CSS',
  'Node.js',
  'Gameplay prototyping',
  'Agile/Scrum',
  'Kanban boards',
  'Code reviews',
  'Cross-functional teams',
  'Bitbucket',
];

// Does this project use the skill or tool?
export const uses = (p: Project, term: string) => (p.skills as string[]).includes(term) || (p.tools ?? []).includes(term);

export interface CaseStudySection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  code?: { caption: string; source: string };
  quote?: { text: string; attribution: string };
  images?: { src: string; alt: string; caption?: string }[];
  table?: { columns: string[]; rows: string[][] };
  // Small print shown after the bullets
  note?: string;
  // A track the reader can play on the page
  audio?: { src: string; title: string };
  // Button that opens a PDF in a modal
  pdf?: { label: string; src: string; title: string };
}

export interface DownloadGroup {
  heading: string;
  files: { label: string; href: string; size: number }[];
}

// Longer write-up shown on the project page. Only facts that can be backed up go here.
export interface CaseStudy {
  facts: { label: string; value: string }[];
  summary?: string;
  sections: CaseStudySection[];
  links?: { label: string; href: string }[];
  downloads?: DownloadGroup[];
}

export const projects: Project[] = [
  {
    slug: 'spotcheck', tools: ['Next.js', 'React', 'Firebase', 'Vitest', 'GitHub Actions', 'CI/CD', 'REST APIs', 'Git'],
    showcase: 'featured', featured: 3, role: 'Co-creator: Statcheck design, content tools & live ops', stack: 'Next.js · Firebase', result: '10,000+ users', skills: ['Game design', 'Web development'],
    title: 'spotcheck.lol',
    description: 'Daily puzzle games for TFT players',
    imageUrl: '/images/spotcheck.png',
    // videoUrl: '/videos/spotcheck.mp4',
    link: '/Projects/spotcheck',
    extendedDescription: 'Daily puzzle games that help Teamfight Tactics players improve. I designed the Statcheck mode and built and run the live site, including an admin dashboard that non-technical staff used to publish 30+ puzzles. Reached 10,000+ users and was featured on prominent TFT streams.',
    externalLink: 'https://spotcheck.lol/',
    size: 'full',
    hoverStyle: 'half',
    category: 'web',
    tags: ['Daily Puzzles', 'Content Tools', 'Live Ops', 'Next.js'],
    caseStudy: {
      facts: [
        { label: 'Role', value: 'Co-creator: Statcheck design, development & live ops' },
        { label: 'Team', value: '2 (me + a TFT creator)' },
        { label: 'Timeline', value: 'June 2025 – present' },
        { label: 'Stack', value: 'Next.js, React, Firebase, Vercel' },
        { label: 'Result', value: '10,000+ users' },
      ],
      summary:
        'spotcheck.lol is a set of free browser games that help Teamfight Tactics (TFT) players get better. I co-created it with the TFT content creator WaterParkTactics. I built and run the site while he creates the puzzles and promotes it on his social media.',
      sections: [
        {
          heading: 'The games',
          paragraphs: [
            'Spotcheck, the original mode, shows a snapshot from a TFT game and asks what you would do through a multiple-choice question. After you answer, it shows the choice a pro player made, an explanation, and how the community voted.',
            'Statcheck, the mode I designed, shows two filters (sets of things that happened in a game) and asks which filter has the better average placement. Players try for the longest streak of correct answers.',
          ],
          bullets: [
            'Player stats (games played, accuracy, streak) are saved in the browser, so there is no sign-up.',
            'Each daily puzzle can only be answered once, and when all of the day\'s puzzles are done the game shows a countdown to the next set.',
          ],
        },
        {
          heading: 'Engineering',
          paragraphs: [
            'Community votes are written with Firestore\'s atomic increment, so many players can vote at once without race conditions. The results screen adds the player\'s own vote optimistically, so feedback appears instantly without needing to wait for the database.',
          ],
          code: {
            caption: 'Vote submission (app/spotcheck/page.js, trimmed)',
            source: `await updateDoc(doc(db, "dailyGames", todayId), {
  [\`games.\${gameId}.votes.\${choiceId}\`]: increment(1),
  [\`games.\${gameId}.totalVotes\`]: increment(1),
});`,
          },
          bullets: [
            'Admin dashboard: a login-protected panel (Firebase Auth) where non-technical admins create and preview puzzles. It was used to publish 30+ puzzles.',
            'MetaTFT integration: Statcheck\'s numbers come from MetaTFT\'s explorer API. I set up access by working directly with the API\'s developer, and wrote a URL builder plus scripts that pull each new set\'s unit, item and trait data.',
            'Quality: pure game logic (dates, vote math, filters) is kept out of the React components and unit-tested with Vitest, with the database mocked. GitHub Actions runs lint, tests and a production build on every pull request.',
          ],
          images: [
            {
              src: '/images/spotcheck/admin-dashboard.png',
              alt: 'The spotcheck admin dashboard for Statcheck (Higher Lower): a searchable picker of TFT units, items and traits on the left, and the filter being built on the right.',
              caption: 'Admin dashboard: building a Statcheck filter by clicking units, items and traits. The name and MetaTFT URL fill in automatically.',
            },
          ],
        },
        {
          heading: 'Community',
          paragraphs: [
            'I used the community feedback to identify bugs and prioritize new features.',
          ],
        },
      ],
      links: [{ label: 'Visit spotcheck.lol', href: 'https://spotcheck.lol/' }],
    },
  },
  {
    slug: 'lyinjack', tools: ['Unity', 'C#', 'Git'],
    showcase: 'featured', featured: 1, role: 'Game designer, programmer & producer', stack: 'Unity · C#', result: 'GCC Summer Jam Grand Prize', skills: ['Game design', 'Gameplay programming', 'Production', 'Game jams'],
    title: "Lyin' Jack",
    description: 'GCC Summer Jam Winner',
    imageUrl: '/images/lyinjack.png',
     videoUrl: '/videos/lyinjack.mp4',
    link: '/Projects/lyinjack',
    extendedDescription: "A blackjack-based game themed around betting with the devil who sets rules but is bound by a contract. Won the 2025 GCC Summer Jam.",
    externalLink: 'https://mcalmic.itch.io/lyin-jack',
    size: 'full',
    hoverStyle: 'half',
    category: 'game',
    tags: ['Unity', 'C#', 'Game Jam', 'Card Game'],
    caseStudy: {
      facts: [
        { label: 'Role', value: 'Game design, programming, producing' },
        { label: 'Team', value: '6 people' },
        { label: 'Duration', value: '1-month jam (Aug–Sep 2025)' },
        { label: 'Engine', value: 'Unity, C#, WebGL' },
        { label: 'Result', value: 'Grand Prize, GCC Summer Jam' },
      ],
      summary:
        'Lyin\' Jack is a blackjack game where you play against a demonic dealer and have to work out whether they are telling the truth. We made it for the Gamecrafters\' Collective Summer Jam, which it won.',
      sections: [
        {
          heading: 'Design',
          paragraphs: [
            'The jam\'s theme was "Unreliable Narrator". We made the dealer the narrator. The dealer gives clues the player has to judge as true or false, talks to the player throughout the game, and manipulates the rules of blackjack. The dealer is a devil who sets the rules but is bound by a contract.',
          ],
        },
        {
          heading: "Design case study: \"All evens below 9 are negative\"",
          paragraphs: [
            "I designed all of the game's rules, and I'll look at how I tuned one of them here. The goal of the rule was to make a large share of the deck count as negative, so it would cause exciting moments where a player would draw many more cards than they usually would.",
            "While designing the rule, I wrote a script to compare versions alongside playtesting. It draws cards from a shuffled deck until the hand goes over 21 and averages how many cards were drawn. I ran it on a full deck, and on a mid-round deck with one of each odd and face card already dealt, to see how each version behaves once a round is underway.",
            "In normal blackjack a hand busts after about 4 cards. The shipped version nearly doubles that to 7, which gives the long, interesting chains of cards I wanted, and it only rises to about 8 later in a round. Including 10 pushes the average to 11 cards and to 16 once some cards are gone, which was unacceptably long and could result in drawing the whole deck if enough of the deck was gone.",
          ],
          table: {
            columns: ['Version', 'Avg. cards to bust: full deck', 'Avg. cards to bust: mid-round', 'What happened in testing', 'Verdict'],
            rows: [
              ['Normal blackjack (for comparison)', '3.92', '3.93', '—', 'Baseline'],
              ['All black (or all red) cards are negative', '—', '—', 'There are as many black cards as red ones, so it was trivially easy to deal the entire deck without going over 21.', 'Cut'],
              ['All even cards are negative (2–10)', '11.10', '16.02', 'Chains ran far too long. Later in a round, once about half the deck was gone, players could draw the entire rest of the deck.', 'Cut'],
              ['All evens below 7 are negative (2, 4, 6)', '5.35', '5.84', 'Tested side by side with "below 9", but it caused shorter chains and was a lot less exciting.', 'Cut'],
              ['All evens below 9 are negative (2, 4, 6, 8)', '7.00', '8.18', 'Longer chains and much more exciting (including 8 made a big difference), and it essentially never drew the entire deck.', 'Shipped'],
            ],
          },
          code: {
            caption: 'The shipped rule (Assets/Scripts/BlackjackManager.cs, branch feature/game_ui_and_polish)',
            source: `case ResultType.AllEvensAreNegative:
    if (card.Rank % 2 == 0 && card.Rank < 9) // only number cards
    {
        return -currentValue;
    }
    break;`,
          },
          images: [
            {
              src: '/images/lyinjack/evens-negative-rule.png',
              alt: "Lyin' Jack round 5 with the rule \"All even cards with value less than 9 are negative\". The dealer's hand of six cards totals 19 and the player's hand of six cards totals 18.",
              caption: 'The finished rule in play: with low evens counting as negative, both hands run to six cards without busting.',
            },
          ],
        },
        {
          heading: 'Results',
          bullets: [
            'Grand Prize and Judge\'s Choice #1',
            '#1 Aesthetics, #2 Overall, #2 Gameplay, #3 Uniqueness in the community vote',
            'The only entry to place top 3 in every category',
          ],
          quote: {
            text: 'a strong central mechanic, a great aesthetic, and very clear plans for future growth',
            attribution: 'Gamecrafters\' Collective, announcing the winner',
          },
        },
        {
          heading: 'Engineering',
          paragraphs: [
            "Once the team had the base blackjack system in place, our programming capacity dropped mid-jam, so I took over most of the implementation. The main systems I built:",
          ],
          bullets: [
            "Rules: every round adds a random rule that modifies the core rules of blackjack, such as a suit being worth nothing, a higher bust threshold (22–27), paying extra for every hit, or even cards counting as negative.",
            "Dealer Lies: from round 3, a second rule decides when the dealer lies (for example \"if the dealer's face-up card is odd, they tell the truth\"). It is checked at the moment the player hits \"Ask the dealer\". The dealer then makes a statement about their face-down card or the top of the deck that is guaranteed to be true or false.",
            "Core Game: most of the blackjack state machine, betting with bets locked during a round, drag-and-drop chips with multiple chip stacks, and sequential dealing animations with DOTween.",
            "Polish: the tutorial, credits, pause menu, win and loss states, and implementation of sound effects.",
          ],
          code: {
            caption: 'Two of the dealer-lie conditions (Assets/Scripts/RulesManager.cs, branch feature/game_ui_and_polish, trimmed)',
            source: `var predicateGenerators = new System.Func<(string desc, System.Func<bool> predicate)>[]
{
    () => {
        string desc = "If the dealer's face-up card is odd, " + truthStr;
        return (desc, DealerCardIsOdd());
    },
    () => {
        int threshold = UnityEngine.Random.Range(12, 20);
        string desc = $"If the Player hand's value is over {threshold}, " + truthStr;
        return (desc, PlayerHandOverNumber(threshold));
    },
};

public Func<bool> PlayerHandOverNumber(int num)
{
    return () => _blackjackManager != null && _blackjackManager.GetScoreOfPlayerHand() > num;
}`,
          },
        },
        {
          heading: 'Producing',
          paragraphs: [
            'I also worked as a producer, using a Notion board that keeps art, music and programming on schedule.',
          ],
        },
      ],
      links: [
        { label: 'Play on itch.io', href: 'https://mcalmic.itch.io/lyin-jack' },
        { label: 'Source code', href: 'https://github.com/Refugee-Games/GCC-2025-BlackJack/tree/feature/game_ui_and_polish' },
        { label: 'Jam results', href: 'https://itch.io/jam/gamecrafters-collective-summer-jam/rate/3885033' },
      ],
    },
  },
  {
    slug: 'trichromatomy', tools: ['Unity', 'C#', 'FL Studio'],
    showcase: 'games', featured: 2, role: 'Level designer, programmer, composer & sound', stack: 'Unity · C# · FL Studio', result: 'ACM Studio Jam 2026', skills: ['Level design', 'Game design', 'Gameplay programming', 'Audio', 'Game jams'],
    title: 'Trichromatomy',
    description: 'Puzzle platformer about chromatic aberration',
    imageUrl: '/images/trichromatomy.png',
    link: '/Projects/trichromatomy',
    externalLink: 'https://mcalmic.itch.io/trichromatomy',
    extendedDescription: 'A puzzle platformer about chromatic aberration: an axolotl splits into three colours, and one set of controls moves all three at once. Made for Studio Jam 2026. I worked on level design and programming, and composed the music and made the sound.',
    size: 'normal',
    hoverStyle: 'full',
    category: 'game',
    tags: ['Unity', 'C#', 'Game Jam', 'Puzzle Platformer', 'Level Design'],
    caseStudy: {
      facts: [
        { label: 'Role', value: 'Level design, programming, music & sound' },
        { label: 'Event', value: 'Studio Jam 2026 (ACM Studio)' },
        { label: 'Theme', value: 'Aberration' },
        { label: 'Genre', value: 'Puzzle platformer' },
        { label: 'Tools', value: 'Unity, C#, FL Studio' },
      ],
      summary:
        'Trichromatomy is a puzzle platformer we made for Studio Jam 2026, whose theme was "Aberration", so we themed it around chromatic aberration. Our axolotl comes out of a prism split into three colours, and the player has to bring all three back to the prism. Every input moves all three axolotls at once, so each move has to be planned. We wanted the controls to be minimalist and the game to be easy to understand even without reading anything.',
      sections: [
        {
          heading: 'The core mechanic',
          paragraphs: [
            "Because one set of controls moves all three axolotls at once, every level is about how to get each of them where it needs to go. The tool we used most is walls. If two axolotls are pressed against a wall and the third has room to move, walking that way moves only the third one. This is the key to most of the puzzles, and it made interesting levels easy to come up with.",
          ],
        },
        {
          heading: 'Getting the players to understand the mechanic',
          paragraphs: [
            "Level 1 is very easy, and its solution doesn't need the axolotls to split up. But the obvious path pushes two of them into a wall while the third keeps moving, so players see the idea by themselves and can utilize it in the levels to come.",
            'Level 2 builds on it, and Level 3 is built entirely around using walls.',
          ],
          images: [
            { src: '/videos/lvl3capture.gif', alt: 'Playthrough of Level 3 of Trichromatomy: the right axolotl walks against a small wall in the middle while the other two axolotls move right past the spikes.', caption: 'Notice how the right axolotl walks against the small wall in the middle so the other two axolotls can move right without causing the right axolotl to hit a spike. This use of walls is what the previous levels have been building up to.' },
          ],
        },
        {
          heading: 'Changing the levels based on playtesting',
          paragraphs: [
            "One mechanic I really loved is that an axolotl can jump off another axolotl's head in mid-air, if you can get them stacked. But it was unintuitive, and almost no playtesters figured it out.",
            "Another designer on the team made Level 4, which asks the player to find a way to stack the axolotls. I loved the level, but playtesters found it extremely unintuitive. Spelling out the solution in the level's description would have made it boring, so I changed Level 2 instead so that the axolotls now start the level stacked. That shows players that stacking is possible, and the fastest way through Level 2 uses a jump off another axolotl in mid-air.",
          ],
          table: {
            columns: ['Approach', 'Result', 'Verdict'],
            rows: [
              ['Leave stacking for players to discover', 'Almost no playtesters found it, so Level 4 felt extremely unintuitive.', 'Cut'],
              ["Explain the solution in Level 4's description", 'Would give the puzzle away and make it boring.', 'Cut'],
              ['Start Level 2 with the axolotls stacked', 'Shows that stacking is possible, and the fastest route through Level 2 uses the mid-air jump.', 'Shipped'],
            ],
          },
          images: [
            { src: '/images/trichromatomy/level-2.png', alt: 'Level 2 of Trichromatomy: the blue, red and green axolotls start stacked on top of each other on a ledge.', caption: 'Level 2 after the change: the axolotls start stacked.' },
            { src: '/images/trichromatomy/level-4.png', alt: 'Level 4 of Trichromatomy: the three axolotls stand apart below a high ledge.', caption: 'Level 4 asks the player to stack the axolotls themselves.' },
          ],
        },
        {
          heading: 'Music',
          paragraphs: [
            "I learned FL Studio to compose an atmospheric, jungle-style soundtrack inspired by the opening melody and chord progression of John Coltrane's \"Equinox\". I also made all of the game's sound effects.",
          ],
          audio: { src: '/audio/trichromatomy-soundtrack.mp3', title: 'Trichromatomy soundtrack' },
        },
      ],
      links: [{ label: 'Play on itch.io', href: 'https://mcalmic.itch.io/trichromatomy' }],
    },
  },
  {
    slug: 'frostyfisher', tools: ['Unity', 'C#'],
    showcase: 'games', role: 'Lead programmer', stack: 'Unity · C#', result: 'Winter Jam 2026', skills: ['Gameplay programming', 'Game design', 'Game jams'],
    title: 'Frosty Fisher',
    description: 'Ice Fish as a Stoat!',
    imageUrl: '/images/frostyfisher.png',
    videoUrl: '/videos/frostyfisher.mp4',
    link: '/Projects/frostyfisher',
    externalLink: 'https://mcalmic.itch.io/frosty-fisher',
    extendedDescription: 'An ice fishing game where you play as a stoat. Made for Winter Jam 2026. I was the lead programmer: I built the fishing and shop systems, and tuned the numbers for the upgrades.',
    size: 'wide',
    hoverStyle: 'full',
    category: 'game',
    tags: ['Unity', 'C#', 'Simulation'],
  },

  {
    slug: '5secondrule', tools: ['Unity', 'C#'],
    showcase: 'games', role: 'Team lead & producer', stack: 'Unity · C#', result: 'Ludum Dare 58', skills: ['Gameplay programming', 'Production', 'Game jams'],
    title: '5 Second Rule',
    description: 'Made in a weekend by first-time developers',
    imageUrl: '/images/5secondrule.png',
    videoUrl: '/videos/5secondrule.mp4',
    link: '/Projects/5secondrule',
    externalLink: 'https://mcalmic.itch.io/5-second-rule',
    extendedDescription: 'Made for Ludum Dare 58. I led a team of 8 first-time game developers and produced the game, using task boards to keep everyone on track so we could finish it in a weekend.',
    size: 'full',
    hoverStyle: 'half',
    category: 'game',
    tags: ['Unity', 'C#', 'Ludum Dare', 'Survival'],
  },
    {
    slug: "protecttheslime", tools: ['Unity', 'C#'],
    showcase: 'games', role: 'Solo developer', stack: 'Unity · C#', result: 'Brackeys Game Jam 2025.1', skills: ['Game design', 'Gameplay programming', 'Game jams'],
    title: "Protect the Slime",
    description: 'Physics-based Puzzles',
    imageUrl: '/images/protecttheslime.png',
    videoUrl: '/videos/protecttheslime.mp4',
    link: '/Projects/protecttheslime',
    externalLink: 'https://mcalmic.itch.io/protect-the-slime',
    extendedDescription: 'A physics-based puzzle game: protect the slime from a series of disasters by building your own defenses. Made solo for Brackeys Game Jam 2025.1.',
    size: 'normal',
    hoverStyle: 'full',
    category: 'game',
    tags: ['Unity', 'C#', 'Physics', 'Puzzle'],
  },
  {
    slug: 'countdowncourier', tools: ['Unity', 'C#'],
    showcase: 'games', role: 'Programmer, designer & sound effects', stack: 'Unity · C#', result: 'GMTK Game Jam 2026', skills: ['Game design', 'Gameplay programming', 'Audio', 'Game jams'],
    title: 'Countdown Courier',
    description: 'Deliver pizza to a vampire, fast',
    imageUrl: '/images/countdowncourier.png',
    link: '/Projects/countdowncourier',
    externalLink: 'https://candidaries.itch.io/count-down-courier',
    extendedDescription: "A top-down arena fighter: deliver a pizza to a vampire count's clocktower in under 30 minutes while fighting off his pizza-stealing henchmen. Made by a 12-person ACM Studio team for GMTK Game Jam 2026. I worked on programming, design and sound effects.",
    size: 'normal',
    hoverStyle: 'full',
    category: 'game',
    tags: ['Unity', 'C#', 'Game Jam', 'Action'],
  },
  {
    slug: 'escapevelocity', tools: ['Unity', 'C#'],
    showcase: 'games', role: 'Programmer & designer', stack: 'Unity · C#', result: 'UCLA Fiat Ludum 2026', skills: ['Game design', 'Gameplay programming', 'Game jams'],
    title: 'Escape Velocity',
    description: 'Survive the event horizon',
    imageUrl: '/images/escapevelocity.png',
    link: '/Projects/escapevelocity',
    externalLink: 'https://toastercosplay.itch.io/escape-velocity',
    extendedDescription: "A survival game about a traveller crossing a black hole's event horizon. Keep her battery and oxygen running while fighting off asteroids, computer viruses and an intruder on the ship. Made for UCLA Fiat Ludum 2026. I worked on programming and design.",
    size: 'normal',
    hoverStyle: 'full',
    category: 'game',
    tags: ['Unity', 'C#', 'Game Jam', 'Survival'],
  },
  {
    slug: 'techtonic', tools: ['Unity'],
    showcase: 'games', role: 'Sound effects', stack: 'Unity', result: 'Ludum Dare 60', skills: ['Audio', 'Game jams'],
    title: 'TechTonic',
    description: 'Retro arcade fighting game',
    imageUrl: '/images/techtonic.png',
    link: '/Projects/techtonic',
    externalLink: 'https://littlesachem.itch.io/techtonic',
    extendedDescription: 'A retro fighting game where fighters from different eras of history fight together after being kidnapped by aliens. Made in 72 hours for Ludum Dare 60 (theme "Old Tech") by a team of 50+. I made sound effects for 5 of the characters.',
    size: 'normal',
    hoverStyle: 'full',
    category: 'game',
    tags: ['Unity', 'Game Jam', 'Fighting', 'Sound Design'],
  },
      {
    slug: "monkeybusiness",
    showcase: 'systems', featured: 4, role: 'Game design, writing, 3D modeling', stack: 'Tabletop', result: 'Board game jam 2025', skills: ['Game design', '3D modeling', 'Game jams'],
    title: "Monkey Business",
    description: 'Market Manipulation Board Game',
    imageUrl: '/images/monkeybusiness.png',
    //videoUrl: '/videos/monkeybusiness.mp4',
    link: '/Projects/monkeybusiness',
    size: 'normal',
    hoverStyle: 'full',
    category: 'game',
    tags: ['Board Game', 'Game Design', '3D Modeling'],
    caseStudy: {
      facts: [
        { label: 'Role', value: 'Game design, writing, 3D modeling' },
        { label: 'Team', value: '5 people' },
        { label: 'Event', value: 'Board game jam, 2025' },
        { label: 'Players', value: 'Up to 6' },
        { label: 'Length', value: '10 rounds' },
      ],
      summary:
        "Monkey Business is a board game about manipulating a stock market. Players trade three stocks (rocks, shells and sticks) for bananas, and whoever has the most bananas after 10 rounds wins.",
      sections: [
        {
          heading: 'Core Gameplay',
          paragraphs: [
            "Each stock has a price from 1 to 10. Every round an event card changes the conditions, then every player secretly plays a market manipulation card (such as +2, −3 or \"Stick to 5\") and secretly chooses how many shares to buy or sell. The cards are shuffled and revealed in random order, prices move, and the orders go through. Because every action is hidden, players can promise to pump a stock and then quietly sell it.",
          ],
          pdf: { label: 'Read the rulebook', src: '/downloads/monkeybusiness/rulebook/monkey-business-manual.pdf', title: 'Monkey Business rulebook' },
        },
        {
          heading: 'My contributions',
          bullets: [
            'Designed most of the core rules, including the market manipulation theme, keeping every player\'s actions hidden, and putting events and actions into decks of cards.',
            'Organized the iterative playtests, and through them set the final numbers for every event card, every market manipulation card and the starting bananas.',
            'Helped design several of the event cards.',
            'Made all the 3D-printable pieces: banana crates, silver and yellow bananas, the rock, shell and stick tokens, and the round marker.',
            'Helped write the rulebook.',
          ],
        },
        {
          heading: 'Playtesting changes',
          paragraphs: [
            'At first every stock shared the same special market manipulation cards, so shells could be set to 5 and then multiplied, and so on. In playtests this made every market far too volatile, and the random order the cards were revealed in decided too much.',
            "I still wanted to keep that randomness exciting. Setting a stock to 3 while convincing everyone else to pump it is a great moment, once or twice a game, but having it happen so often got tiring and made the players feel helpless.",
            'So, we cut the number of special cards a lot and gave each stock its own themed special cards. Rocks can ignore manipulation, shells can be doubled or halved, and sticks can be pinned to a fixed price. The chaos is still there, but players can now predict it and plan around it.',
          ],
        },
      ],
      downloads: [
        {
          heading: 'Everything',
          files: [
          { label: "All Monkey Business files (zip)", href: '/downloads/monkeybusiness/monkey-business-all-files.zip', size: 21962926 },
          ],
        },
        {
          heading: 'Rulebook and board',
          files: [
          { label: "Rulebook", href: '/downloads/monkeybusiness/rulebook/monkey-business-manual.pdf', size: 2115150 },
          { label: "Board (15 × 15)", href: '/downloads/monkeybusiness/board/monkeybusinessboard15x15.pdf', size: 5342946 },
          ],
        },
        {
          heading: 'Market manipulation cards',
          files: [
          { label: "Stock-changing and special cards", href: '/downloads/monkeybusiness/market-manipulation-cards/restofthecards.pdf', size: 7475925 },
          { label: "Round +1 / −1 cards", href: '/downloads/monkeybusiness/market-manipulation-cards/roundmm.pdf', size: 681948 },
          { label: "Market manipulation card 1", href: '/downloads/monkeybusiness/market-manipulation-cards/card.png', size: 260832 },
          { label: "Market manipulation card 2", href: '/downloads/monkeybusiness/market-manipulation-cards/card-1.png', size: 259216 },
          { label: "Market manipulation card 3", href: '/downloads/monkeybusiness/market-manipulation-cards/card-2.png', size: 249012 },
          { label: "Market manipulation card 4", href: '/downloads/monkeybusiness/market-manipulation-cards/card-3.png', size: 261077 },
          { label: "Market manipulation card 5", href: '/downloads/monkeybusiness/market-manipulation-cards/card-4.png', size: 259428 },
          { label: "Market manipulation card 6", href: '/downloads/monkeybusiness/market-manipulation-cards/card-5.png', size: 249226 },
          { label: "Market manipulation card back", href: '/downloads/monkeybusiness/market-manipulation-cards/card-back-mm.png', size: 436228 },
          ],
        },
        {
          heading: 'Event cards',
          files: [
          { label: "Event card 1", href: '/downloads/monkeybusiness/event-cards/card.png', size: 315354 },
          { label: "Event card 2", href: '/downloads/monkeybusiness/event-cards/card-1.png', size: 476091 },
          { label: "Event card 3", href: '/downloads/monkeybusiness/event-cards/card-2.png', size: 316783 },
          { label: "Event card 4", href: '/downloads/monkeybusiness/event-cards/card-3.png', size: 306811 },
          { label: "Event card 5", href: '/downloads/monkeybusiness/event-cards/card-4.png', size: 302979 },
          { label: "Event card 6", href: '/downloads/monkeybusiness/event-cards/card-5.png', size: 323829 },
          { label: "Event card 7", href: '/downloads/monkeybusiness/event-cards/card-6.png', size: 336075 },
          { label: "Event card 8", href: '/downloads/monkeybusiness/event-cards/card-7.png', size: 312741 },
          { label: "Event card 9", href: '/downloads/monkeybusiness/event-cards/card-8.png', size: 314323 },
          { label: "Event card 10", href: '/downloads/monkeybusiness/event-cards/card-9.png', size: 307666 },
          { label: "Event card 11", href: '/downloads/monkeybusiness/event-cards/card-10.png', size: 293816 },
          { label: "Event card 12", href: '/downloads/monkeybusiness/event-cards/card-11.png', size: 277087 },
          { label: "Event card 13", href: '/downloads/monkeybusiness/event-cards/card-12.png', size: 277815 },
          { label: "Event card 14", href: '/downloads/monkeybusiness/event-cards/card-13.png', size: 275596 },
          { label: "Event card 15", href: '/downloads/monkeybusiness/event-cards/card-14.png', size: 314367 },
          { label: "Event card 16", href: '/downloads/monkeybusiness/event-cards/card-15.png', size: 302244 },
          { label: "Event card 17", href: '/downloads/monkeybusiness/event-cards/card-16.png', size: 277579 },
          { label: "Event card back", href: '/downloads/monkeybusiness/event-cards/card-back-events.png', size: 318590 },
          ],
        },
        {
          heading: '3D-printable pieces (STL)',
          files: [
          { label: "Banana crate (15 mm, ×16)", href: '/downloads/monkeybusiness/3d-models/banana-crate-15mm-16x.stl', size: 1128184 },
          { label: "Rock stock token (10 mm, ×24)", href: '/downloads/monkeybusiness/3d-models/rock-10mm-x24.stl', size: 89484 },
          { label: "Round marker (8 mm, ×1)", href: '/downloads/monkeybusiness/3d-models/round-marker-8mm-x1.stl', size: 115284 },
          { label: "Shell stock token (11 mm, ×24)", href: '/downloads/monkeybusiness/3d-models/seashell-11mm-x24.stl', size: 14484 },
          { label: "Silver banana (15 mm, ×20)", href: '/downloads/monkeybusiness/3d-models/silver-bananas-15mm-20x.stl', size: 400084 },
          { label: "Stick stock token (12 mm, ×24)", href: '/downloads/monkeybusiness/3d-models/stick-12mm-x24.stl', size: 14484 },
          { label: "Yellow banana (10 mm, ×20)", href: '/downloads/monkeybusiness/3d-models/yellow-bananas-10mm-20x.stl', size: 400084 },
          ],
        },
      ],
    },
  },
  {
    slug: 'pokedrafter', tools: ['Next.js', 'React'],
    showcase: 'software', role: 'Solo developer', stack: 'Next.js · React', result: 'Hobby project', skills: ['Web development'],
    title: 'Pokedrafter',
    description: 'Fantasy sports for Pokemon TCG tournaments',
    imageUrl: '/images/pokedrafter.png',
    // videoUrl: '/videos/pokedrafter.mp4',
    link: '/Projects/pokedrafter',
    externalLink: 'https://pokedrafter.vercel.app/',
    extendedDescription: 'Fantasy sports for Pokemon TCG tournaments. Players drafted the competitors they thought would do best at a given major, and a leaderboard ranked everyone at the end.',
    size: 'wide',
    hoverStyle: 'full',
    category: 'web',
    tags: ['Next.js', 'React'],
  },
  {
    slug: '', tools: ['Next.js', 'React', 'TypeScript'],
    showcase: 'software', role: 'Solo developer', stack: 'Next.js · React · TypeScript', result: 'Hobby project', skills: ['Web development'],
    title: 'Limitlessdle',
    description: 'Guessing game for Pokemon TCG Cards',
    imageUrl: '/images/limitlessdle.png',
    // videoUrl: '/videos/limitlessdle.mp4',
    link: '/Projects/Limitlessdle',
    size: 'wide',
    hoverStyle: 'full',
    category: 'web',
    tags: ['Next.js', 'React', 'TypeScript'],
  },

];
