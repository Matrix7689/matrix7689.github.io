// Page-level copy that isn't a collection entry (SPEC §4.1, §4.3, §4.6, §4.7).
// "(proposed)" text is Claude's tightening of Jay's own wording, pending his approval.
// null = hidden by the template. `npm run check:inputs` lists every open gap.
// Sources: SPEC §4, the resume PDF, the old site and Jay's LinkedIn profile export (Stage 4 checkpoint).

export const HOME = {
  // Tags under the name (Jay, Stage 5 checkpoint); they replace the eyebrow badge and the role line.
  tags: ['Software Engineer', 'Amazon', 'Seattle'],
  // Experience timeline (Jay, Stage 5 follow-up; the template's "Thread Profiler"). One lane per organisation,
  // top to bottom; `org` matches an experience `company` or an education `school`. Bars come from their dates.
  timeline: {
    from: '2015-01',
    lanes: [
      { label: 'amazon', org: 'Amazon' },
      { label: 'bigshine', org: 'Bigshine Media & Entertainment' },
      { label: 'drag2death', org: 'Drag2Death' },
      { label: 'usc', org: 'University of Southern California' },
      { label: 'djsce', org: 'Dwarkadas J. Sanghvi College of Engineering' },
    ],
  },
  // Approved by Jay with the list after the colon removed (N3, Stage 4 checkpoint).
  oneLiner: "I build and scale Amazon's shopping cart service.",
  // Highlights (Jay, Stage 4 checkpoint). Numbers come from §4.2, the resume, the old site, LinkedIn or
  // Jay directly (programming since 2011, 6 simulations, 3 mentees, 3 hackathons, 975 coffees, Spotify 2025). No source labels on the cards.
  highlights: [
    {
      group: 'Engineering',
      items: [
        // Computed from CAREER (Jay: 15 years in 2026, from 8th-grade Java in 2011; professional since 2021).
        { stat: 'professional' as const, caption: 'of professional software engineering' },
        { stat: 'learning' as const, caption: 'of programming through school and college' },
        { value: '$1.74M', caption: 'infrastructure cost saved by refactoring cart cache storage' },
        { value: '15 ms', caption: 'global TM99 latency reduction from the cart cache storage refactor' },
        { value: '3', caption: 'hackathons won at Amazon' },
        { value: '6', caption: 'peak-traffic simulations run' },
        { value: '3', caption: 'engineers mentored' },
        { value: '10 ms', caption: 'global TM99 latency reduction from a cross-team service migration' },
      ],
    },
    {
      group: 'Gaming & community',
      items: [
        // Old-site total, confirmed by Jay (N11); LinkedIn's summary says "over 30 eSports tournaments in India".
        { value: '32', caption: 'eSports tournaments organised in India, online and LAN' },
        { value: '24+', caption: 'custom gaming servers built, configured, and maintained' },
        { value: '100,000+', caption: 'users served by those servers' },
        { value: '500+', caption: 'students in a 7-week online 3D level design workshop' },
      ],
    },
    {
      // Views, downloads and maps are computed from the level-design data at build time (lib/levels.ts; the old
      // 55 / 1,052,075 / 12,340,926 were ballpark figures). Maps counts the whole archive, including the unreleased
      // awp_taj_mahal (Jay). "9 years" is from LinkedIn.
      group: 'Map making',
      items: [
        { stat: 'views' as const, caption: 'map views' },
        { stat: 'downloads' as const, caption: 'map downloads' },
        { value: '9 years', caption: 'designing 3D levels (maps) for video games' },
        { stat: 'maps' as const, caption: 'custom multiplayer maps' },
      ],
    },
    {
      // Old-site fun stats as of 2024, updated by Jay where noted above.
      group: 'Off the clock',
      items: [
        { value: '123 WPM', caption: 'typing speed' },
        { value: '975', caption: 'cups of coffee' },
        { value: '340', caption: 'bowls of ramen' },
        { value: '25', caption: 'pairs of sneakers' },
        { value: '72', caption: 'video games played' },
        { value: '74,156 mins', caption: 'on Spotify (2025)' },
        // Hours played, from Jay.
        { value: '3,167 hours', caption: 'played in CS:GO and CS2' },
        { value: '1,659 hours', caption: 'played in CS:Source' },
      ],
    },
  ],
  // Resume "Software skills" plus LinkedIn's top skills. The Stage 3 list (N6) is a subset.
  skillGroups: [
    { label: 'Languages', items: ['Java', 'Kotlin', 'C++', 'Python', 'C', 'TypeScript'] },
    { label: 'Web & mobile', items: ['React', 'Node.js', 'Express', 'REST APIs', 'JavaScript', 'HTML5', 'CSS3', 'PHP', 'MySQL', 'jQuery', 'Android Studio'] },
    { label: 'Platforms', items: ['AWS', 'GCP', 'Docker', 'Linux', 'Windows', 'Git'] },
    { label: 'Practices', items: ['Distributed systems', 'Caching', 'Load testing', 'Observability', 'CI/CD', 'SDLC'] },
    { label: 'Tools', items: ['Unity', 'Hammer World Editor', 'Adobe Premiere Pro', 'Adobe Photoshop', 'Anaconda'] },
  ],
};

export const BLOG_INDEX = {
  // NEEDS INPUT (N12): one line on what you write about. Hidden while null.
  subtitle: null as string | null,
};

// Years of programming (Jay: started 8th-grade Java in 2011) and of professional work (Amazon SDE I, 2021).
export const CAREER = { programmingSince: 2011, professionalSince: 2021 };
/** Whole years since a year, as of the build. */
export const yearsSince = (year: number) => new Date().getFullYear() - year;
// Jay writes small counts as words ("the last five professionally").
const numberWord = (n: number) =>
  ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] ?? String(n);
/** Fills {years} and {proYears} in copy from CAREER, as of the build. */
export const fillYears = (text: string) =>
  text
    .replace('{years}', String(yearsSince(CAREER.programmingSince)))
    .replace('{proYears}', numberWord(yearsSince(CAREER.professionalSince)));

export const ABOUT = {
  // Approved by Jay with the last clause removed (N4, Stage 3 checkpoint).
  bio: "I'm a software engineer on Amazon's Shopping Cart team in Seattle. Before Amazon I studied CS at USC, and before that I spent years designing 3D game levels and running gaming servers.",
  // Home "~/about" text, Jay's own words (December 2026). Followed by a "more about me" button.
  // {years} and {proYears} are filled in by fillYears, as on the About page.
  summary: [
    'I’m a software engineer on Amazon’s Shopping Cart team. We build the backend behind 1 billion carts, a Tier-1 service that every Amazon customer relies on. My team keeps it fast, always available and accurate, even through migrations, traffic spikes and bot attacks.',
    'I like solving complex problems, and I’ve been programming for {years} years, the last {proYears} professionally.',
    'Before Amazon, I ran two gaming startups in Mumbai, Drag2Death and Mammoth Gaming. Our game servers served 100,000+ users, and we organized 32 eSports events.',
    'Away from work, I write tech blogs, play badminton, and get lost in video games.',
  ],
  // The About page: Jay's own text (December 2026), shown with his photo and nothing else. **bold** is
  // supported (rendered by inlineMarkdown) but this version uses none.
  // {years} and {proYears} are filled in at build time from CAREER (Jay: programming since 2011, 8th
  // grade Java), so they stay right each year. `logos` name SVGs in src/assets/logos/ (missing ones are
  // skipped, so a file Jay adds later just appears).
  story: [
    {
      heading: null,
      logos: [],
      paragraphs: [
        'I’m a software engineer on Amazon’s Shopping Cart team. I’ve been programming for {years} years, the last {proYears} professionally. Java, C, C++ and Python came first, and Java is still my strongest language. Before any of that, though, there were games.',
      ],
    },
    {
      heading: 'Counter-Strike Obsession',
      logos: ['counterstrike', 'csgo', 'cs-source'],
      paragraphs: [
        'From 2011 to 2019, I did almost anything related to Counter-Strike (CSS and CSGO): designing 3D levels, hosting online game servers, organizing tournaments online and offline, and handling livestreams. It began as a side project next to school and college, and it taught me to balance both. I picked up level design from YouTube series, blogs and veteran map designers. My early maps were rough, but they improved with practice. Over time I published 40 maps on GameBanana and Steam Workshop, with over 1 million downloads and 1.3 million views. The hardest and most time-consuming was a Taj Mahal built from scratch, which took a month. My Lego-themed and sci-fi maps went viral and were featured on the Steam front page. I later hosted a YouTube series of map-making workshops, with 500 to 1,000 viewers per livestream.',
        'The technical side taught me just as much. I configured and maintained game servers on AWS and in local data centers, handled DDoS attacks, and worked with data centers to keep latency low for players. The same skills carried into the two gaming startups I ran in Mumbai, Drag2Death and Mammoth Gaming, and into technical operations for 32 eSports events in India, both online and LAN.',
      ],
    },
    {
      heading: 'Engineering at Amazon',
      logos: ['amazon'],
      paragraphs: [
        'Gaming is a hobby now. What stayed with me was the pull of complex problems, which led to a master’s degree in Computer Science at the University of Southern California, and then to Amazon.',
        'Anyone can build a basic shopping cart with CRUD APIs. The real challenge is building and maintaining a Tier-1 service that stays fast, available and accurate through migrations, traffic spikes and bot attacks. Working on a service that serves 1 billion carts changed what I thought the job was. At first, coding felt like the whole thing. It isn’t. Software engineering is design documents, unit tests, launch dashboards, documentation, deployments, and then the code. The hard part was never typing the code. It was knowing what to type. That’s why I write down the problem and sketch a simple solution before opening an AI tool. AI makes code easy to produce, but it doesn’t make a system simple, and I’d rather ship something I can still understand six months later.',
        'What matters most comes after the code: deploying, testing, and making sure customers in prod see the correct results. Watching a change move through the pipeline from beta to prod is my favorite part of the job.',
      ],
    },
    {
      heading: 'How I work',
      logos: [],
      paragraphs: [
        'Good mentors, peers and managers shaped how I work today. They taught me to stay calm when things get difficult, on-call included, and to mitigate first and find the root cause afterward. They instilled strong coding principles (SOLID, the Boy Scout Rule, design patterns) and a solid work ethic, and they pushed me to look past the problem as stated and ask whether the solution holds up long-term. They also taught me to ask better questions: do the research first, then bring what I tried and what I think. When I’m stuck, I talk to someone early instead of grinding alone, because a fresh perspective often saves days. In short, they taught me to be solution-oriented.',
      ],
    },
    {
      heading: 'Outside work',
      logos: [],
      paragraphs: [
        'Music is a constant, and Spotify says I listen to 15 genres. I love exploring new cafes and traveling. Badminton is a great stress buster, and I can get competitive. Okay, I’m always competitive. After a long day of critical thinking, a game or a quiet evening does more for me than pushing through. I save the deep thinking for the big decisions and keep the small ones, like where to eat, easy. Post-work decision fatigue is real.',
        'Whenever there’s a chance to write, I do. Lately, that’s been tech blogs for software engineers.',
      ],
    },
  ] as { heading: string | null; logos: string[]; paragraphs: string[] }[],
  // GPA hidden (Q6). High school added back at the Stage 4 checkpoint ("add everything").
  education: [
    {
      level: 'university',
      school: 'University of Southern California',
      degree: 'Master of Science in Computer Science',
      start: '2019-08',
      end: '2021-05',
      location: 'Los Angeles',
      coursework: ['Web Technologies', 'Analysis of Algorithms', 'Foundations of Artificial Intelligence', '3-D Graphics and Rendering', 'Advanced Mobile Devices and Game Consoles'],
    },
    {
      level: 'university',
      school: 'Dwarkadas J. Sanghvi College of Engineering',
      affiliation: 'University of Mumbai',
      degree: 'Bachelor of Engineering in Information Technology',
      start: '2015-08',
      end: '2019-05',
      location: 'Mumbai',
      coursework: ['Data Structures & Algorithm Analysis', 'Computer Graphics & VR', 'OOP', 'Image Processing', 'Web Programming'],
    },
    {
      level: 'school',
      school: 'Jai Hind College',
      degree: 'High School, Computer Science specialization',
      start: '2013-08',
      end: '2015-05',
      location: 'Mumbai',
      coursework: ['C++', 'Operating Systems', 'Data Structures', 'HTML', 'CSS', '8085 Microprocessors', 'Networking Technology', 'Microcontrollers', 'Assembly Language'],
    },
  ] as { level: 'university' | 'school'; school: string; affiliation?: string; degree: string; start: string; end: string; location: string; coursework: string[] }[],
  // N7: Jay replaces public/Jay_Parekh_Resume.pdf himself; update the size in this label when he does.
  resumeLabel: 'Download resume (PDF, 310 KB)',
  // N8 was "no headshot" (Stage 3). Jay later supplied two (Stage 5 follow-up): src/assets/about/headshot-{light,dark}.jpg,
  // shown in the home about section. This field is for the /about/ page (Stage 8), still unset.
  headshot: null as string | null,
};

// From the LinkedIn profile export (Stage 4 checkpoint).
// NEEDS INPUT (N14): issuer and year for each certification, year for the scholarship, and venue, year and link for each publication.
export const CREDENTIALS = {
  certifications: ['Learning Git and GitHub', 'Introduction to Python: Absolute Beginner'],
  honors: ['Scholarship for Higher Education (SHE)'],
  publications: ['User-Based Text Summarization', 'Data Visualization and Improving Accuracy of Attrition Using Stacked Classifier'],
  languages: [
    { name: 'Gujarati', level: 'native or bilingual' },
    { name: 'Hindi', level: 'native or bilingual' },
    { name: 'English', level: 'professional working' },
  ],
};

export const LEVEL_DESIGN = {
  // (proposed) Years removed at the Stage 4 checkpoint: LinkedIn shows map-making from at least 2015 over 9 years.
  intro: 'Before software engineering, I designed custom multiplayer maps. This is the archive.',
  // Totals are computed from the levels collection (lib/levels.ts, Stage 7 revision): downloads = GameBanana
  // downloads + Steam current subscribers, views = GameBanana views + Steam unique visitors (data as of 2026-11-03).
  // Jay removed the on-page footnote saying so.
};

export const PROJECTS_PAGE = {
  // (proposed) Stage 6: plain description of what the page lists; no course context (N9).
  intro: 'Software projects first, then an archive of the multiplayer maps I designed.',
  // Detail pages: one note for screenshots not yet supplied (N13, Jay, Stage 3 checkpoint).
  screenshotsNote: 'Screenshots coming soon.',
};
