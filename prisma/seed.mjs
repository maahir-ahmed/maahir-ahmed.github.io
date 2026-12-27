// Seeds the content that used to be hardcoded in the components.
// Each list is only filled when it is empty, so running this on every deploy
// never clobbers edits made in /admin.
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
})

const experience = [
  {
    period: 'Aug 2026 – Present',
    role: 'Technical Solutions Specialist',
    org: 'Wave OCE',
    description: 'Technical Solutions Specialist at Wave OCE, an Oceanic esports organisation.',
    tags: ['Esports'],
  },
  {
    period: 'Sep 2025 – Present',
    role: 'Pick Packer',
    org: 'DB Schenker',
    description:
      'Supported logistics operations for major product launches (e.g. iPhone 17, MacBook series), ensuring accurate inventory handling in a high-volume warehouse environment under strict WH&S procedures.',
    tags: ['Logistics', 'Inventory Management', 'WH&S'],
  },
  {
    period: 'Dec 2025 – Jan 2026',
    role: 'Technical Assistant',
    org: 'UNSW',
    description:
      'Assisted in event technical setup of gaming arena and broadcast production using vMix for an international intervarsity academic esports event run by the Faculty of Arts, Design and Architecture.',
    tags: ['vMix', 'Broadcast Production', 'Event Tech', 'Esports'],
  },
  {
    period: 'Jun 2025',
    role: 'Student Ambassador',
    org: 'UNSW',
    description:
      'Supported delivery of SECeduCon through event setup, coordination, and attendee engagement for SECedu.',
    tags: ['Event Support', 'SECedu'],
  },
  {
    period: 'Feb 2022 – Jul 2024',
    role: 'Homework Marker, Substitute Tutor & Receptionist',
    org: 'Pre Uni College',
    description:
      'Tutored classes of 2–15 students in Mathematics, English, and Thinking Skills. Marked assignments with constructive feedback, improving student performance by up to 30%. Handled enrolment inquiries and parent communications.',
    tags: ['Teaching', 'Tutoring', 'Communication', 'Customer Service'],
  },
  {
    period: 'May 2025',
    role: 'Temporary Administrative Assistant',
    org: 'Australian Electoral Commission',
    description:
      'Supported administrative operations during the election period, assisting with data handling and process execution in a compliance-heavy environment requiring accuracy and confidentiality.',
    tags: ['Administration', 'Data Handling', 'Compliance'],
  },
]

const societies = [
  {
    period: 'Dec 2025 – Present',
    role: 'Production Subcommittee',
    org: 'UNSW ESports Club',
    description:
      'Assist in regular live broadcasts of esports events in a wide range of roles, including producer, replay operator, cinematics, and POV observing.',
    tags: ['Live Production', 'vMix', 'Replay', 'Esports', 'Broadcasting'],
  },
  {
    period: 'Oct 2025 – Present',
    role: 'Treasurer',
    org: 'UNSW Security Society (SecSoc)',
    description:
      'Managed a $20,000 annual budget, overseeing financial planning, budget allocation, and cash flow. Invoiced and managed over $10,000 in sponsorship funding. Liaised with the ACNC and ATO to ensure tax compliance and maintain Not-for-Profit status.',
    tags: ['Financial Management', 'Sponsorship', 'Tax Compliance', 'NFP'],
  },
  {
    period: 'Oct 2025 – Present',
    role: 'Treasurer',
    org: 'PCSoc: Computers and Tech',
    description:
      'Managed ~$5,000+ society capital, overseeing budgeting, forecasting, and cash flow. Maintained 100% accuracy in financial records through monthly reconciliation. Secured and managed $5,000+ in sponsorship funding for large-scale events. Ensured ACNC and ATO compliance to maintain Not-for-Profit status. Deployed self-hosted Vaultwarden and Snipe-IT to overhaul security and asset management for equipment valued at $100,000+.',
    tags: ['Financial Management', 'Sponsorship', 'NFP Compliance', 'Vaultwarden', 'Snipe-IT', 'Self-Hosted'],
  },
  {
    period: 'Mar 2025 – Oct 2025',
    role: 'Projects Subcommittee',
    org: 'UNSW Security Society (SecSoc)',
    description:
      'Designed the Scones hardware badge and ran a beginner-friendly PCB design workshop producing NFC business cards for UNSW security society members.',
    tags: ['PCB Design', 'Hardware', 'Workshop Facilitation'],
  },
  {
    period: 'Mar 2025 – Oct 2025',
    role: 'Events, Hardware & DevOps Subcommittee',
    org: 'PCSoc: Computers and Tech',
    description:
      'Helped plan and deliver society events including hardware workshops and gaming nights. Assisted with technical setup, content preparation, and event execution.',
    tags: ['Event Logistics', 'Hardware', 'DevOps'],
  },
]

const volunteering = [
  {
    period: 'Jun 2025 – Present',
    role: 'eReuse Volunteer',
    org: 'Arc – UNSW Student Life',
    description:
      'Refurbish and repurpose donated electronic devices to provide accessible technology to those in need. Diagnose and repair laptops and desktops, install operating systems, configure software, perform data sanitisation, and test hardware for reliability.',
    tags: ['Hardware Repair', 'IT Support', 'Data Sanitisation', 'Sustainability', 'E-Waste'],
  },
  {
    period: 'Nov 2023 – Nov 2024',
    role: 'Charter Member',
    org: 'Leo Clubs',
    description:
      "Led community initiatives including organising book and care package drives with Parramatta High School Leo's Club and participating in Clean Up Australia Day. Volunteered at The Y NSW Empowered Minds Festival 2024.",
    tags: ['Community Service', 'Leadership', 'Fundraising'],
  },
]

const productions = [
  {
    slug: 'hsp-productions-splash-fest-26',
    event: 'Splash Fest 26',
    date: '20 Dec 2026',
    year: 2026,
    role: 'Tournament Referee',
    description:
      'Tournament referee for Splash Fest 26, an online Marvel Rivals tournament run by HSP Productions.',
    tech: ['Marvel Rivals', 'Esports'],
    photos: [],
  },
  {
    slug: 'ocl-ascension',
    event: 'OCL Ascension',
    date: '20 Nov – 20 Dec 2026',
    year: 2026,
    role: 'Producer / In-Game Director',
    description:
      'Producer and in-game director for the live broadcast of OCL Ascension, a 32-team League of Legends tournament for Oceania presented by EZmode and Oceanic Champions League with prizing supported by Riot Games.',
    tech: ['League of Legends', 'vMix', 'Live Broadcast', 'Esports'],
    photos: [],
  },
  {
    slug: 'french-embassy-gen-g-women-in-esports-showmatch',
    event: 'French Embassy x Gen.G Women in Esports Showmatch',
    date: '11 Dec 2026',
    year: 2026,
    role: 'Main Observer',
    description:
      'Main observer for the live broadcast of the French Embassy x Gen.G Women in Esports Showmatch, an online VALORANT showmatch run by Gen.G Academy and the French Embassy.',
    tech: ['VALORANT', 'Live Broadcast', 'Esports'],
    photos: [],
  },
  {
    slug: 'vct-2027-pacific-kickoff-oceania-open-qualifier',
    event: 'VCT 2027 Pacific Kickoff: Oceania Open Qualifier',
    date: '21 – 29 Nov 2026',
    year: 2026,
    role: 'Main Observer / Cinematic Observer / Graphics Operator',
    description:
      'Main and cinematic observer for the online playoffs, then graphics operator for the Grand Finals, for the live broadcast of the VCT 2027 Pacific Kickoff: Oceania Open Qualifier, a VALORANT qualifier run by Riot Games and Fortress Games.',
    tech: ['VALORANT', 'Live Broadcast', 'Esports', 'Graphics'],
    photos: [],
  },
  {
    slug: 'fortress-grassroots-sydney-lan-2',
    event: 'Fortress Grassroots Esports 2026: Sydney LAN 2',
    date: '12 – 13 Sep 2026',
    year: 2026,
    role: 'Cinematic Observer / Director',
    description:
      'Cinematic observer and director for the live broadcast of Fortress Grassroots Esports 2026: Sydney LAN 2, a VALORANT LAN run by Fortress Grassroots Esports at Fortress Sydney.',
    tech: ['VALORANT', 'Live Broadcast', 'Esports', 'LAN'],
    photos: [],
  },
  {
    slug: 'road-2-new-dawn',
    event: 'Road 2 New Dawn',
    date: '7 – 19 Sep 2026',
    year: 2026,
    role: 'Main Observer',
    description:
      'Main observer for the live broadcast of Road 2 New Dawn, an online VALORANT tournament run by Road 2 Tourneys.',
    tech: ['VALORANT', 'Live Broadcast', 'Esports'],
    photos: [],
  },
  {
    slug: 'ezmode-turbo-tuesday-3',
    event: 'Ezmode Turbo Tuesday 3',
    date: '1 Sep 2026',
    year: 2026,
    role: 'Main Observer',
    description:
      'Main observer for the live broadcast of Ezmode Turbo Tuesday 3, an online VALORANT tournament run by Ezmode.',
    tech: ['VALORANT', 'Live Broadcast', 'Esports'],
    photos: [],
  },
  {
    slug: 'waveoce-breakwater-open',
    event: 'WaveOCE Breakwater Open',
    date: '31 Aug – 4 Oct 2026',
    year: 2026,
    role: 'Main Observer / Cinematic Observer',
    description:
      'Main observer and cinematic observer for the live broadcast of WaveOCE Breakwater Open, an online VALORANT tournament run by WaveOCE.',
    tech: ['VALORANT', 'Live Broadcast', 'Esports'],
    photos: [],
  },
  {
    slug: 'ezmode-turbo-tuesday-2',
    event: 'Ezmode Turbo Tuesday 2',
    date: '25 Aug 2026',
    year: 2026,
    role: 'Main Observer',
    description:
      'Main observer for the live broadcast of Ezmode Turbo Tuesday 2, an online VALORANT tournament run by Ezmode.',
    tech: ['VALORANT', 'Live Broadcast', 'Esports'],
    photos: [],
  },
  {
    slug: 'oceanic-champions-league-2026',
    event: 'Oceanic Champions League 2026',
    date: '11 Jul – 23 Aug 2026',
    year: 2026,
    role: 'Producer / In-Game Director / Main Observer / Replay Operator',
    description:
      'Producer, in-game director, main observer, and replay operator for the live broadcast of Oceanic Champions League 2026 (Season 1), a 16-team grassroots League of Legends tournament for Oceania featuring Bo2 group stages and double-elimination Fearless Draft playoffs.',
    tech: ['League of Legends', 'vMix', 'Live Broadcast', 'Esports'],
    photos: [],
  },
  {
    slug: 'ezmode-turbo-tuesday-1',
    event: 'Ezmode Turbo Tuesday 1',
    date: '18 Aug 2026',
    year: 2026,
    role: 'Main Observer',
    description:
      'Main observer for the live broadcast of Ezmode Turbo Tuesday 1, an online VALORANT tournament run by Ezmode.',
    tech: ['VALORANT', 'Live Broadcast', 'Esports'],
    photos: [],
  },
  {
    slug: 'flash-oceania-classic-showmatch',
    event: 'FLASH Oceania: Oceanic League Classic Showmatch',
    date: 'Aug 2026',
    year: 2026,
    role: 'Game Observer / Technical Production Assistant',
    description:
      'Game observer and technical production assistant at Lowkii Studios (Sydney) for the live broadcast of the Oceanic League Classic Showmatch presented by FLASH Oceania, the Riot Games-partnered League of Legends pathway into the LCP run by REKT and lowkii.',
    tech: ['League of Legends', 'Live Broadcast', 'Esports', 'Studio'],
    photos: [],
  },
  {
    slug: 'txg-valorant-circuit-invitational',
    event: 'TXG Valorant Circuit: Invitational',
    date: '24 Jul – 2 Aug 2026',
    year: 2026,
    role: 'Main Observer',
    description:
      'Main observer for the live broadcast of TXG Valorant Circuit: Invitational, an online VALORANT tournament run by TXG.',
    tech: ['VALORANT', 'Live Broadcast', 'Esports'],
    photos: [],
  },
  {
    slug: 'road-2-invitational',
    event: 'Road 2 Invitational',
    date: '23 Jul – 1 Aug 2026',
    year: 2026,
    role: 'Main Observer',
    description:
      'Main observer for the live broadcast of Road 2 Invitational, an online VALORANT tournament run by Road 2 Tourneys.',
    tech: ['VALORANT', 'Live Broadcast', 'Esports'],
    photos: [],
  },
  {
    slug: 'waveoce-smash-con-sunday',
    event: 'WaveOCE Smash! Con 2026: Sunday',
    date: '12 Jul 2026',
    year: 2026,
    role: 'Main Observer',
    description:
      'Main observer for the live broadcast of WaveOCE Smash! Con 2026: Sunday, a VALORANT LAN run by WaveOCE at ICC Sydney.',
    tech: ['VALORANT', 'Live Broadcast', 'Esports', 'LAN'],
    photos: [],
  },
  {
    slug: 'waveoce-smash-con-saturday',
    event: 'WaveOCE Smash! Con 2026: Saturday',
    date: '11 Jul 2026',
    year: 2026,
    role: 'Main Observer',
    description:
      'Main observer for the live broadcast of WaveOCE Smash! Con 2026: Saturday, a VALORANT LAN run by WaveOCE at ICC Sydney.',
    tech: ['VALORANT', 'Live Broadcast', 'Esports', 'LAN'],
    photos: [],
  },
  {
    slug: 'fortress-grassroots-sydney-qualifier',
    event: 'Fortress Grassroots Esports 2026: Sydney Qualifier',
    date: '6 – 7 Jun 2026',
    year: 2026,
    role: 'Main Observer',
    description:
      'Main observer for the live broadcast of Fortress Grassroots Esports 2026: Sydney Qualifier, a VALORANT LAN run by Fortress Games at Fortress Sydney.',
    tech: ['VALORANT', 'Live Broadcast', 'Esports', 'LAN'],
    photos: [],
  },
  {
    slug: 'fortress-grassroots-melbourne-qualifier',
    event: 'Fortress Grassroots Esports 2026: Melbourne Qualifier',
    date: '6 – 7 Jun 2026',
    year: 2026,
    role: 'Main Observer',
    description:
      'Main observer for the live broadcast of Fortress Grassroots Esports 2026: Melbourne Qualifier, a VALORANT LAN run by Fortress Games at Fortress Melbourne.',
    tech: ['VALORANT', 'Live Broadcast', 'Esports', 'LAN'],
    photos: [],
  },
  {
    slug: 'waveoce-rising-tides-split-2',
    event: 'WaveOCE Rising Tides: Split 2',
    date: '12 – 31 May 2026',
    year: 2026,
    role: 'Main Observer',
    description:
      'Main observer for the live broadcast of WaveOCE Rising Tides: Split 2, an online VALORANT tournament run by WaveOCE.',
    tech: ['VALORANT', 'Live Broadcast', 'Esports'],
    photos: [],
  },
  {
    slug: 'fortress-grassroots-open-qualifier',
    event: 'Fortress Grassroots Esports 2026: Open Qualifier',
    date: '23 – 24 May 2026',
    year: 2026,
    role: 'Main Observer',
    description:
      'Main observer for the live broadcast of Fortress Grassroots Esports 2026: Open Qualifier, an online VALORANT tournament run by Fortress Games.',
    tech: ['VALORANT', 'Live Broadcast', 'Esports'],
    photos: [],
  },
  {
    slug: 'auec-unsw-showmatch',
    event: 'AUEC x UNSW Showmatch',
    date: '25 Apr 2026',
    year: 2026,
    role: 'POV Observer',
    description:
      'Assisted in live broadcast production for the AUEC x UNSW Showmatch, contributing across a range of production roles.',
    tech: ['Live Broadcast', 'Esports'],
    photos: [],
  },
  {
    slug: 'txg-april-circuit',
    event: 'TXG April Circuit',
    date: 'Apr 2026',
    year: 2026,
    role: 'Cinematic Observer',
    description:
      'Assisted in live broadcast production for the TXG April Circuit, contributing across a range of production roles.',
    tech: ['Live Broadcast', 'Esports'],
    photos: [],
  },
  {
    slug: 'road-2-opens-4',
    event: 'Road 2 Opens 4',
    date: 'Apr 2026',
    year: 2026,
    role: 'POV Observer',
    description:
      'Assisted in live broadcast production for Road 2 Opens 4, contributing across a range of production roles.',
    tech: ['Live Broadcast', 'Esports'],
    photos: [],
  },
  {
    slug: 'waveoce-rising-tides-split-1',
    event: 'WaveOCE Rising Tides: Split 1',
    date: 'Apr 2026',
    year: 2026,
    role: 'Producer / Tournament Referee / POV Observer / Cinematic Observer',
    description:
      'Assisted in live broadcast production for WaveOCE Rising Tides: Split 1, contributing across a range of production roles.',
    tech: ['OBS', 'Live Broadcast', 'Esports'],
    photos: [],
  },
  {
    slug: 'unsw-contenders-cup',
    event: 'UNSW Contenders Cup Term 1',
    date: 'Mar 2026',
    year: 2026,
    role: 'Producer / Replay Operator / POV Observer / Cinematic Observer',
    description:
      "Assisted in live broadcast production for the UNSW ESports Society's Contenders Cup, contributing across a range of production roles.",
    tech: ['vMix', 'Live Broadcast', 'Esports'],
    photos: [],
  },
  {
    slug: 'overwatch-casual-tournament',
    event: 'Overwatch Casual Tournament',
    date: '1 Mar 2026',
    year: 2026,
    role: 'POV Observer',
    description:
      'Assisted in live broadcast production for the Overwatch Casual Tournament, contributing across a range of production roles.',
    tech: ['vMix', 'Live Broadcast', 'Esports'],
    photos: [],
  },
  {
    slug: 'oceanic-prodigies-rebirth',
    event: 'Oceanic Prodigies RE:BIRTH',
    date: 'Feb – Mar 2026',
    year: 2026,
    role: 'Production Lead / Technical Director',
    description:
      'Directed end-to-end production for a large-scale esports event. Managed full broadcast infrastructure including audio routing, multi-camera systems, and OMT video feeds. Led a cross-functional team of camera operators, producers, observers, replay operators, stagehands, and audio technicians through in-person setup, rehearsals, and live execution. Designed signal flow diagrams and communication matrices; led equipment procurement, transport, setup, and teardown.',
    tech: ['vMix', 'Multi-Camera', 'Audio Routing', 'NDI', 'Signal Flow', 'Leadership'],
    photos: [],
  },
  {
    slug: 'unsw-intervarsity-esports',
    event: 'UNSW Intervarsity Academic Esports',
    date: 'Dec 2025 – Jan 2026',
    year: 2025,
    role: 'Technical Assistant',
    description:
      'Assisted in technical setup of a gaming arena and broadcast production using vMix for an international intervarsity academic esports event run by the Faculty of Arts, Design and Architecture at UNSW.',
    tech: ['vMix', 'Gaming Arena Setup', 'AV Setup', 'Broadcast'],
    photos: [],
  },
  {
    slug: 'oceanic-prodigies-ii',
    event: 'Oceanic Prodigies II',
    date: 'Jul 2025',
    year: 2025,
    role: 'Event Tech & Production Crew',
    description:
      "Supported live broadcast production for a large-scale esports tournament. Assisted with network patching, NDI distribution, and hardware setup. Configured production systems for stable video feed distribution across multiple endpoints. Also contributed to web infrastructure including domain integration and the Pick'Ems platform.",
    tech: ['NDI', 'Network Patching', 'Broadcast Infrastructure', 'Web Infra'],
    photos: [],
  },
  {
    slug: 'scones-conference',
    event: 'Scones Conference',
    date: 'Mar 2025',
    year: 2025,
    role: 'Producer / Technical Director',
    description:
      "Engineered the full recording and live-streaming rig for UNSW SecSoc's Scones security conference, saving the society $1,825 compared to outsourcing. Documented the entire setup for future use by the society.",
    tech: ['OBS', 'FFMPEG', 'NDI', 'Linux', 'Streaming'],
    photos: [],
  },
]

const projects = [
  {
    title: 'PCSoc Self-Hosted Infrastructure',
    description:
      'Migrated PCSoc from insecure password storage to a self-hosted Vaultwarden instance. Deployed and configured Snipe-IT to fully overhaul asset management for equipment valued at $100,000+. Maintained ongoing self-hosted infrastructure for internal operations.',
    tech: ['Docker', 'Vaultwarden', 'Snipe-IT', 'Linux', 'Self-Hosted'],
    github: null,
    demo: null,
  },
  {
    title: 'NFC Business Card',
    description:
      'Designed an NFC-enabled PCB business card and ran a beginner-friendly workshop teaching PCB design fundamentals to UNSW security society members.',
    tech: ['KiCad', 'NFC', 'PCB Design', 'Workshop'],
    github: null,
    demo: null,
  },
  {
    title: 'Personal Portfolio',
    description:
      'This site. Built with Next.js and React; dark/light theme, smooth transitions, a hidden CTF challenge, and a Konami code easter egg. You found this one.',
    tech: ['Next.js', 'React', 'CSS'],
    github: null,
    demo: 'https://maahirahmed.com',
  },
]

const skillGroups = [
  { category: 'Languages', skills: ['Python', 'C', 'JavaScript', 'TypeScript', 'Bash', 'SQL'] },
  { category: 'Web & Frameworks', skills: ['React', 'Next.js', 'Node.js', 'HTML', 'CSS'] },
  { category: 'Hardware & PCB', skills: ['KiCad', 'RP2040', 'NFC', 'PCB Design', 'Soldering'] },
  { category: 'DevOps & Infra', skills: ['Docker', 'Linux', 'Git', 'Vaultwarden', 'Snipe-IT', 'Self-Hosted'] },
  { category: 'Interests', skills: ['Cybersecurity', 'CTF', 'PCB Design', 'Rock Climbing', 'OzBargain'] },
]

const courses = [
  { code: 'COMP1511', name: 'Programming Fundamentals', grade: 80 },
  { code: 'COMP1521', name: 'Computer Systems Fundamentals', grade: 75 },
]

const aboutFacts = [
  { label: 'Location', value: 'Sydney, Australia' },
  { label: 'Degree', value: 'B. Computer Science, UNSW' },
  { label: 'Roles', value: 'Treasurer - SecSoc & PCSoc' },
  { label: 'Focus', value: 'Cybersecurity & AV Production' },
]

const educationFacts = [
  { label: 'Degree', value: 'B. Computer Science' },
  { label: 'University', value: 'UNSW Sydney' },
  { label: 'Started', value: 'February 2025' },
  { label: 'Focus', value: 'Cybersecurity & Systems' },
]

const productionSkills = [
  { category: 'Broadcast Software', skills: ['vMix', 'OBS', 'NDI', 'FFMPEG', 'Replay Systems'] },
  { category: 'Signal Chain', skills: ['Multi-Camera', 'Audio Routing', 'OMT Video Feeds', 'Signal Flow Design'] },
  { category: 'Networking', skills: ['Network Patching', 'NDI Distribution', 'Fibre Setup', 'Domain Integration'] },
  { category: 'Event Production', skills: ['Runsheet Creation', 'Production Meetings', 'Contingency Planning', 'Logistics'] },
  { category: 'Hardware & Setup', skills: ['AV Rigging', 'Equipment Transport', 'Inventory Management', 'Cabling'] },
]

const productionOrgs = [
  {
    org: 'Wave OCE',
    period: 'Aug 2026 – Present',
    roles: ['Technical Solutions Specialist'],
  },
  {
    org: 'UNSW ESports Society',
    period: 'Dec 2025 – Present',
    roles: ['Producer', 'Replay Operator', 'POV Observer', 'Cinematic Observer'],
  },
  {
    org: 'Oceanic Prodigies',
    period: 'Jul 2025 – Present',
    roles: ['Production Lead', 'Technical Director', 'Producer'],
  },
]

const logos = [
  { name: 'WaveOCE', img: '/logos/waveoce.webp', invert: true },
  { name: 'Oceanic Champions League', img: '/productions/logos/ocl-ascension-light.webp', imgDark: '/productions/logos/ocl-ascension-dark.webp' },
  { name: 'FLASH Oceania', img: '/productions/logos/flash-oceania-light.webp', imgDark: '/productions/logos/flash-oceania-dark.webp' },
  { name: 'VCT 2027 Pacific Kickoff: Oceania', img: '/productions/logos/vct-2027-kickoff-oceania-light.webp', imgDark: '/productions/logos/vct-2027-kickoff-oceania-dark.webp' },
  { name: 'Gen.G', img: '/productions/logos/geng.webp' },
  { name: 'Fortress Grassroots Esports', img: '/logos/fge.webp' },
  { name: 'EZmode', img: '/productions/logos/ezmode-light.webp', imgDark: '/productions/logos/ezmode-dark.webp' },
  { name: 'Oceanic Prodigies', img: '/productions/logos/oceanic-prodigies-dark.webp', invert: true },
  { name: 'Road 2', img: '/productions/logos/road-2-new-dawn.webp' },
  { name: 'TXG', img: '/logos/txg.webp' },
  { name: 'UNSW ESports Society', img: '/logos/unsw-esports.webp' },
  { name: 'AUEC', img: '/logos/auec-light.webp', imgDark: '/logos/auec-dark.webp' },
  { name: 'AEWT Sydney 2026', img: '/productions/logos/aewt-sydney-2026.webp' },
]

const positions = [
  {
    title: 'Vice President of Internals',
    body: "As VP Internals, I want to make joining SecSoc's committee easy and ensure things run smooth internally. Helping everyone internally work with each other cohesively is something I aspire to have throughout the entire year. I'll run meetings with proper agendas and minutes, keep the membership list, club papers and Arc forms up to date, and coordinate elections with the Returning Officer. This would also work well with my other role as Secretary in PC Society as both roles have similar responsibilities.",
  },
  {
    title: 'Vice President of Technicals',
    body: "As VP Technicals, I'd look after the infrastructure behind our events, internals and community. I already have a solid understanding of the current infrastructure in place, including all of the internal tools/programs, and am familiar with how to manage everything within Azure. Keeping systems secure, reliable and cheap to run is something I do both for 2 different societies as well as myself. I'd also ensure to document everything as I go, so the next person can carry on our infrastructure.",
  },
]

const photos = [
  { src: '/images/SecSocProjects2025.jpg', caption: 'Projects subcommittee, 2025' },
  { src: '/images/AV.jpg', caption: 'Running AV for SCONES' },
  { src: '/images/SecSoc2025.jpg', caption: 'SecSoc, 2025' },
]

const roles = [
  'Main Observer', 'Cinematic Observer', 'POV Observer', 'Freecam Operator', 'Replay Operator', 'GFX Operator',
  'Producer', 'Director', 'In-Game Director', 'Technical Director', 'Production Lead', 'Tournament Referee',
].map((name) => ({ name }))

// Tournament logos (files in public/productions/logos), by production slug
const L = (name) => `/productions/logos/${name}.webp`
const pair = (name) => [L(`${name}-light`), L(`${name}-dark`)]
const tournamentLogos = {
  'fortress-grassroots-sydney-lan-2': pair('fge'),
  'fortress-grassroots-sydney-qualifier': pair('fge'),
  'fortress-grassroots-melbourne-qualifier': pair('fge'),
  'fortress-grassroots-open-qualifier': pair('fge'),
  'road-2-new-dawn': [L('road-2-new-dawn')],
  'road-2-invitational': [L('road-2-invitational')],
  'road-2-opens-4': [L('road-2-open')],
  'ezmode-turbo-tuesday-1': pair('ezmode'),
  'ezmode-turbo-tuesday-2': pair('ezmode'),
  'ezmode-turbo-tuesday-3': pair('ezmode'),
  'txg-valorant-circuit-invitational': ['/logos/txg.webp'],
  'txg-april-circuit': ['/logos/txg.webp'],
  'wave-oce-smashcon': pair('wave-oce-2026'),
  'waveoce-smash-con-saturday': pair('wave-oce-2026'),
  'waveoce-smash-con-sunday': pair('wave-oce-2026'),
  'ocl-ascension': pair('ocl-ascension'),
  'oceanic-champions-league-2026': [L('ocl')],
  'flash-oceania-classic-showmatch': pair('flash-oceania'),
  'french-embassy-gen-g-women-in-esports-showmatch': [L('geng')],
  'vct-2027-pacific-kickoff-oceania-open-qualifier': pair('vct-2027-kickoff-oceania'),
  'waveoce-breakwater-open': pair('breakwater-open'),
  'waveoce-rising-tides-split-1': pair('rising-tides'),
  'waveoce-rising-tides-split-2': pair('rising-tides'),
  'oceanic-prodigies-rebirth': pair('oceanic-prodigies'),
  'oceanic-prodigies-ii': pair('oceanic-prodigies'),
  'unsw-intervarsity-esports': [L('aewt-sydney-2026')],
}
// Section text needs no seeding: src/lib/pages.js holds the defaults.

function positioned(rows, extra = {}) {
  return rows.map((row, index) => ({ ...row, ...extra, position: index }))
}

// Fills one list (a table, or one section of a shared table) only if it is empty
async function fill(model, rows, label, where = {}) {
  const existing = await prisma[model].count({ where })
  if (existing > 0) {
    console.log(`skip ${label}: ${existing} row(s) already present`)
    return
  }
  await prisma[model].createMany({ data: rows })
  console.log(`seeded ${label}: ${rows.length} row(s)`)
}

async function main() {
  await fill('timelineEntry', positioned(experience, { section: 'EXPERIENCE' }), 'experience', { section: 'EXPERIENCE' })
  await fill('timelineEntry', positioned(societies, { section: 'SOCIETY' }), 'societies', { section: 'SOCIETY' })
  await fill('timelineEntry', positioned(volunteering, { section: 'VOLUNTEERING' }), 'volunteering', { section: 'VOLUNTEERING' })
  await fill('fact', positioned(aboutFacts, { section: 'ABOUT' }), 'about facts', { section: 'ABOUT' })
  await fill('fact', positioned(educationFacts, { section: 'EDUCATION' }), 'education facts', { section: 'EDUCATION' })
  await fill('skillGroup', positioned(skillGroups, { section: 'HOME' }), 'skill groups', { section: 'HOME' })
  await fill('skillGroup', positioned(productionSkills, { section: 'PRODUCTION' }), 'production skills', { section: 'PRODUCTION' })
  const withLogos = productions.map((p) => {
    const [logo = null, logoDark = null] = tournamentLogos[p.slug] ?? []
    return { ...p, logo, logoDark }
  })
  await fill('production', positioned(withLogos), 'productions')
  await fill('productionOrg', positioned(productionOrgs), 'production organisations')
  await fill('logo', positioned(logos), 'logos')
  await fill('project', positioned(projects), 'projects')
  await fill('course', positioned(courses), 'courses')
  await fill('role', positioned(roles), 'role choices')
  await fill('position', positioned(positions), 'secsoc positions')
  await fill('photo', positioned(photos), 'secsoc photos')
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error)
    await prisma.$disconnect()
    process.exit(1)
  })
