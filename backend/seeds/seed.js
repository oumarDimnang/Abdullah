/**
 * Seed script — populates the DB with realistic data across all 4 sports.
 *
 * Run with:  node seeds/seed.js
 *
 * What it creates:
 *  - 1 admin user  + 1 moderator user (if they don't exist yet)
 *  - 4 tournaments  (one per sport, mix of statuses)
 *  - 16 teams       (4 per tournament)
 *  - 24 matches     (6 per tournament, mix of completed / live / upcoming)
 */

require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const Tournament = require("../models/Tournament");
const Team = require("../models/Team");
const Match = require("../models/Match");

/* ─── helpers ─────────────────────────────────────────────────────────── */
const daysFromNow = (n) => new Date(Date.now() + n * 86_400_000);
const daysAgo = (n) => new Date(Date.now() - n * 86_400_000);

/* Test image used for all teams & tournaments while seeding */
const TEST_IMAGE_URL =
  "https://upload.wikimedia.org/wikipedia/sco/thumb/4/47/FC_Barcelona_%28crest%29.svg/250px-FC_Barcelona_%28crest%29.svg.png?_=20170427233659";

/* ─── connect ──────────────────────────────────────────────────────────── */
async function connect() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅  MongoDB connected");
}

/* ─── seed staff users ─────────────────────────────────────────────────── */
async function seedUsers() {
  let admin = await User.findOne({ email: "admin@scorify.com" });
  if (!admin) {
    admin = await User.create({
      username: "admin",
      email: "admin@scorify.com",
      password: "admin123",
      role: "admin",
    });
    console.log("👤  Created admin  — admin@scorify.com / admin123");
  } else {
    console.log("👤  Admin already exists — skipping");
  }

  let mod = await User.findOne({ email: "mod@scorify.com" });
  if (!mod) {
    mod = await User.create({
      username: "moderator",
      email: "mod@scorify.com",
      password: "mod123",
      role: "moderator",
    });
    console.log("👤  Created moderator — mod@scorify.com / mod123");
  } else {
    console.log("👤  Moderator already exists — skipping");
  }

  return { admin, mod };
}

/* ─── main seed ────────────────────────────────────────────────────────── */
async function seed() {
  await connect();

  const { admin, mod } = await seedUsers();

  /* ── wipe existing seed data (tournaments cascade) ──────────────────── */
  await Match.deleteMany({});
  await Team.deleteMany({});
  await Tournament.deleteMany({});
  console.log("🗑   Cleared existing tournaments / teams / matches");

  /* ════════════════════════════════════════════════════════════════════════
     TOURNAMENTS
     ════════════════════════════════════════════════════════════════════════ */
  const tournamentDefs = [
    {
      name: "Premier Football League — Spring 2026",
      description:
        "The flagship 8-team round-robin football league for the spring season.",
      sport: "football",
      location: "Dakar National Stadium, Senegal",
      startDate: daysAgo(30),
      endDate: daysFromNow(30),
      status: "ongoing",
      maxTeams: 8,
      image_url: TEST_IMAGE_URL,
    },
    {
      name: "Elite Basketball Cup 2026",
      description:
        "A fast-paced knockout basketball tournament featuring the region's top clubs.",
      sport: "basketball",
      location: "Sports Arena, Abidjan",
      startDate: daysAgo(10),
      endDate: daysFromNow(20),
      status: "ongoing",
      maxTeams: 8,
      image_url: TEST_IMAGE_URL,
    },
    {
      name: "Volleyball Nations Championship",
      description:
        "Annual volleyball championship bringing together national teams.",
      sport: "volleyball",
      location: "Olympic Dome, Accra",
      startDate: daysFromNow(15),
      endDate: daysFromNow(45),
      status: "upcoming",
      maxTeams: 8,
      image_url: TEST_IMAGE_URL,
    },
    {
      name: "West Africa Padel Open",
      description:
        "Premiere padel event with doubles teams competing across three divisions.",
      sport: "padel",
      location: "Padel Club Lagos",
      startDate: daysAgo(60),
      endDate: daysAgo(5),
      status: "completed",
      maxTeams: 8,
      image_url: TEST_IMAGE_URL,
    },
  ];

  const tournaments = await Tournament.insertMany(
    tournamentDefs.map((t) => ({ ...t, createdBy: admin._id })),
  );
  console.log(`🏆  Created ${tournaments.length} tournaments`);

  const [tFootball, tBasketball, tVolleyball, tPadel] = tournaments;

  /* ════════════════════════════════════════════════════════════════════════
     TEAMS
     ════════════════════════════════════════════════════════════════════════ */

  /* -- Football teams ---------------------------------------------------- */
  const footballTeamDefs = [
    {
      name: "Dakar Lions FC",
      coachName: "Mamadou Diallo",
      roster: [
        { fullName: "Ibrahima Ndiaye", email: "i.ndiaye@dakarlions.sn" },
        { fullName: "Ousmane Ba", email: "o.ba@dakarlions.sn" },
        { fullName: "Cheikh Sy", email: "c.sy@dakarlions.sn" },
        { fullName: "Aliou Fall", email: "a.fall@dakarlions.sn" },
        { fullName: "Serigne Mbaye", email: "s.mbaye@dakarlions.sn" },
        { fullName: "Lamine Seck", email: "l.seck@dakarlions.sn" },
        { fullName: "Modou Gueye", email: "m.gueye@dakarlions.sn" },
        { fullName: "Pape Diop", email: "p.diop@dakarlions.sn" },
        { fullName: "El Hadji Sarr", email: "eh.sarr@dakarlions.sn" },
        { fullName: "Tidiane Toure", email: "t.toure@dakarlions.sn" },
        { fullName: "Babacar Diagne", email: "b.diagne@dakarlions.sn" },
      ],
    },
    {
      name: "Thiès Warriors",
      coachName: "Jean-Pierre Faye",
      roster: [
        { fullName: "Abdou Dieye", email: "a.dieye@thieswarriors.sn" },
        { fullName: "Moussa Cisse", email: "m.cisse@thieswarriors.sn" },
        { fullName: "Bocar Ly", email: "b.ly@thieswarriors.sn" },
        { fullName: "Souleymane Diouf", email: "s.diouf@thieswarriors.sn" },
        { fullName: "Issa Niang", email: "i.niang@thieswarriors.sn" },
        { fullName: "Momar Thiaw", email: "m.thiaw@thieswarriors.sn" },
        { fullName: "Baye Ndao", email: "b.ndao@thieswarriors.sn" },
        { fullName: "Cheikh Diatta", email: "c.diatta@thieswarriors.sn" },
        { fullName: "Demba Wague", email: "d.wague@thieswarriors.sn" },
        { fullName: "Seydou Faye", email: "se.faye@thieswarriors.sn" },
        { fullName: "Landing Badji", email: "l.badji@thieswarriors.sn" },
      ],
    },
    {
      name: "Saint-Louis Eagles",
      coachName: "Abdoulaye Sow",
      roster: [
        { fullName: "Boubacar Diallo", email: "b.diallo@sleagles.sn" },
        { fullName: "Khadim Ndiaye", email: "k.ndiaye@sleagles.sn" },
        { fullName: "Alpha Barry", email: "a.barry@sleagles.sn" },
        { fullName: "Amadou Balde", email: "a.balde@sleagles.sn" },
        { fullName: "Samba Dieng", email: "s.dieng@sleagles.sn" },
        { fullName: "Idrissa Gaye", email: "i.gaye@sleagles.sn" },
        { fullName: "Youssoupha Dione", email: "y.dione@sleagles.sn" },
        { fullName: "Pape Matar Sarr", email: "pm.sarr@sleagles.sn" },
        { fullName: "Nicolas Mendy", email: "n.mendy@sleagles.sn" },
        { fullName: "Oumar Dembele", email: "o.dembele@sleagles.sn" },
        { fullName: "Mamadou Lamine Ka", email: "ml.ka@sleagles.sn" },
      ],
    },
    {
      name: "Ziguinchor Stars",
      coachName: "Roger Tendeng",
      roster: [
        { fullName: "François Diatta", email: "f.diatta@zstars.sn" },
        { fullName: "Jean-Marc Badji", email: "jm.badji@zstars.sn" },
        { fullName: "Hervé Sambou", email: "h.sambou@zstars.sn" },
        { fullName: "Pascal Manga", email: "p.manga@zstars.sn" },
        { fullName: "Edmond Bodian", email: "e.bodian@zstars.sn" },
        { fullName: "Cyprien Diallo", email: "cy.diallo@zstars.sn" },
        { fullName: "Gérald Coly", email: "g.coly@zstars.sn" },
        { fullName: "Théodore Biagui", email: "t.biagui@zstars.sn" },
        { fullName: "Arsène Mendy", email: "ar.mendy@zstars.sn" },
        { fullName: "Narcisse Sagna", email: "n.sagna@zstars.sn" },
        { fullName: "Stéphane Tendeng", email: "st.tendeng@zstars.sn" },
      ],
    },
  ];

  /* -- Basketball teams -------------------------------------------------- */
  const basketballTeamDefs = [
    {
      name: "Abidjan Ballers",
      coachName: "Kofi Asante",
      roster: [
        { fullName: "Yaw Mensah", email: "y.mensah@abidjanballers.ci" },
        { fullName: "Kwame Osei", email: "k.osei@abidjanballers.ci" },
        {
          fullName: "Fiifi Acheampong",
          email: "f.acheampong@abidjanballers.ci",
        },
        { fullName: "Nana Boateng", email: "n.boateng@abidjanballers.ci" },
        { fullName: "Kojo Appiah", email: "k.appiah@abidjanballers.ci" },
        { fullName: "Akwasi Frimpong", email: "a.frimpong@abidjanballers.ci" },
        { fullName: "Ebo Quansah", email: "e.quansah@abidjanballers.ci" },
        { fullName: "Koomson Tetteh", email: "k.tetteh@abidjanballers.ci" },
        { fullName: "Paa Kwesi Aidoo", email: "p.aidoo@abidjanballers.ci" },
        { fullName: "Nyamekye Owusu", email: "n.owusu@abidjanballers.ci" },
        { fullName: "Yoofi Awuah", email: "y.awuah@abidjanballers.ci" },
        { fullName: "Bempah Antwi", email: "b.antwi@abidjanballers.ci" },
      ],
    },
    {
      name: "Bouaké Hoops",
      coachName: "Lamine Coulibaly",
      roster: [
        { fullName: "Sekou Bamba", email: "s.bamba@bouakehoops.ci" },
        { fullName: "Issouf Konaté", email: "i.konate@bouakehoops.ci" },
        { fullName: "Daouda Ouattara", email: "d.ouattara@bouakehoops.ci" },
        { fullName: "Drissa Touré", email: "d.toure@bouakehoops.ci" },
        { fullName: "Founké Diomandé", email: "f.diomande@bouakehoops.ci" },
        { fullName: "Abdoulaye Fofana", email: "a.fofana@bouakehoops.ci" },
        { fullName: "Siaka Traoré", email: "s.traore@bouakehoops.ci" },
        { fullName: "Mamadou Koné", email: "m.kone@bouakehoops.ci" },
        { fullName: "Noufou Diabaté", email: "n.diabate@bouakehoops.ci" },
        { fullName: "Lacina Soro", email: "l.soro@bouakehoops.ci" },
        { fullName: "Youssouf Kouyaté", email: "y.kouyate@bouakehoops.ci" },
        { fullName: "Adama Bakayoko", email: "a.bakayoko@bouakehoops.ci" },
      ],
    },
    {
      name: "Cocody Giants",
      coachName: "Henri Gnagbo",
      roster: [
        { fullName: "Blaise Tanoh", email: "b.tanoh@cocodygiants.ci" },
        { fullName: "Arsène Konan", email: "a.konan@cocodygiants.ci" },
        { fullName: "Thierry Yapi", email: "t.yapi@cocodygiants.ci" },
        { fullName: "Joël Ahoussou", email: "j.ahoussou@cocodygiants.ci" },
        { fullName: "Serge Gbagbo", email: "s.gbagbo@cocodygiants.ci" },
        { fullName: "Rodrigue Gnanzou", email: "r.gnanzou@cocodygiants.ci" },
        { fullName: "Patrice Ettien", email: "p.ettien@cocodygiants.ci" },
        { fullName: "Boris Niamké", email: "b.niamke@cocodygiants.ci" },
        { fullName: "Franck Kouakou", email: "f.kouakou@cocodygiants.ci" },
        { fullName: "Marcel Ahoutou", email: "m.ahoutou@cocodygiants.ci" },
        { fullName: "Ulrich Zran", email: "u.zran@cocodygiants.ci" },
        { fullName: "Arnaud Touré", email: "ar.toure@cocodygiants.ci" },
      ],
    },
    {
      name: "San Pedro Slammers",
      coachName: "Cheick Diallo",
      roster: [
        { fullName: "Ibrahim Kourouma", email: "i.kourouma@spslammers.ci" },
        { fullName: "Abou Kamara", email: "a.kamara@spslammers.ci" },
        { fullName: "Amara Koïvogui", email: "am.koivogui@spslammers.ci" },
        { fullName: "Seydou Keita", email: "se.keita@spslammers.ci" },
        { fullName: "Moussa Sylla", email: "m.sylla@spslammers.ci" },
        { fullName: "Sidy Coulibaly", email: "si.coulibaly@spslammers.ci" },
        { fullName: "Adoum Diaby", email: "a.diaby@spslammers.ci" },
        { fullName: "Lanfia Condé", email: "l.conde@spslammers.ci" },
        { fullName: "Moïse Zoumanigui", email: "mo.zoumanigui@spslammers.ci" },
        { fullName: "David Guilavogui", email: "d.guilavogui@spslammers.ci" },
        { fullName: "Emile Soropogui", email: "e.soropogui@spslammers.ci" },
        { fullName: "Oumar Doumbouya", email: "o.doumbouya@spslammers.ci" },
      ],
    },
  ];

  /* -- Volleyball teams -------------------------------------------------- */
  const volleyballTeamDefs = [
    {
      name: "Accra Spikes",
      coachName: "Ama Owusu",
      roster: [
        { fullName: "Koffi Asare", email: "k.asare@accraspikes.gh" },
        { fullName: "Nii Tetteh", email: "n.tetteh@accraspikes.gh" },
        { fullName: "Akosua Mensah", email: "a.mensah@accraspikes.gh" },
        { fullName: "Abena Quartey", email: "ab.quartey@accraspikes.gh" },
        { fullName: "Kweku Annan", email: "k.annan@accraspikes.gh" },
        { fullName: "Efua Turkson", email: "e.turkson@accraspikes.gh" },
        { fullName: "Yaw Darko", email: "y.darko@accraspikes.gh" },
        { fullName: "Adwoa Amponsah", email: "ad.amponsah@accraspikes.gh" },
        { fullName: "Kofi Quaye", email: "ko.quaye@accraspikes.gh" },
        { fullName: "Esi Asante", email: "e.asante@accraspikes.gh" },
        { fullName: "Nana Arko", email: "n.arko@accraspikes.gh" },
        { fullName: "Mawuena Fiagbe", email: "m.fiagbe@accraspikes.gh" },
      ],
    },
    {
      name: "Kumasi Net Crushers",
      coachName: "Prince Agyemang",
      roster: [
        { fullName: "Osei Bonsu", email: "o.bonsu@kncvb.gh" },
        { fullName: "Kwasi Opoku", email: "k.opoku@kncvb.gh" },
        { fullName: "Adjoa Gyamfi", email: "a.gyamfi@kncvb.gh" },
        { fullName: "Akua Boateng", email: "ak.boateng@kncvb.gh" },
        { fullName: "Samuel Adusei", email: "s.adusei@kncvb.gh" },
        { fullName: "Bright Ofori", email: "b.ofori@kncvb.gh" },
        { fullName: "Abigail Nsiah", email: "ab.nsiah@kncvb.gh" },
        { fullName: "Christiana Fosu", email: "c.fosu@kncvb.gh" },
        { fullName: "Emmanuel Acheampong", email: "e.acheampong@kncvb.gh" },
        { fullName: "Felicia Amo", email: "f.amo@kncvb.gh" },
        { fullName: "Grace Agyapong", email: "g.agyapong@kncvb.gh" },
        { fullName: "Harriet Asiedu", email: "h.asiedu@kncvb.gh" },
      ],
    },
    {
      name: "Tamale Blockers",
      coachName: "Mohammed Alhassan",
      roster: [
        { fullName: "Abdul-Aziz Sulemana", email: "a.sulemana@tamaleblock.gh" },
        { fullName: "Ibrahim Issahaku", email: "i.issahaku@tamaleblock.gh" },
        { fullName: "Fatima Alhassan", email: "f.alhassan@tamaleblock.gh" },
        { fullName: "Ramatu Mahama", email: "r.mahama@tamaleblock.gh" },
        { fullName: "Yakubu Iddrisu", email: "y.iddrisu@tamaleblock.gh" },
        { fullName: "Zuweira Damba", email: "z.damba@tamaleblock.gh" },
        { fullName: "Seidu Mubarik", email: "s.mubarik@tamaleblock.gh" },
        { fullName: "Amina Daari", email: "am.daari@tamaleblock.gh" },
        { fullName: "Fuseini Tampuli", email: "f.tampuli@tamaleblock.gh" },
        { fullName: "Huseina Yakubu", email: "h.yakubu@tamaleblock.gh" },
        { fullName: "Kassim Ziblim", email: "k.ziblim@tamaleblock.gh" },
        { fullName: "Latifa Ayamba", email: "l.ayamba@tamaleblock.gh" },
      ],
    },
    {
      name: "Cape Coast Aces",
      coachName: "Victoria Koomson",
      roster: [
        { fullName: "Sophia Andoh", email: "s.andoh@ccaces.gh" },
        { fullName: "David Entsie", email: "d.entsie@ccaces.gh" },
        { fullName: "Hannah Biney", email: "h.biney@ccaces.gh" },
        { fullName: "Josephine Fynn", email: "j.fynn@ccaces.gh" },
        { fullName: "Clement Hanson", email: "c.hanson@ccaces.gh" },
        { fullName: "Monica Pentsil", email: "m.pentsil@ccaces.gh" },
        { fullName: "Richmond Nyarko", email: "r.nyarko@ccaces.gh" },
        { fullName: "Patience Acquah", email: "p.acquah@ccaces.gh" },
        { fullName: "Stephen Ennin", email: "st.ennin@ccaces.gh" },
        { fullName: "Victoria Barimah", email: "v.barimah@ccaces.gh" },
        { fullName: "William Asante", email: "w.asante@ccaces.gh" },
        { fullName: "Yvonne Quaye", email: "y.quaye@ccaces.gh" },
      ],
    },
  ];

  /* -- Padel teams ------------------------------------------------------- */
  const padelTeamDefs = [
    {
      name: "Lagos Smash Duo",
      coachName: "Emeka Okonkwo",
      roster: [
        { fullName: "Chidi Nwosu", email: "c.nwosu@lagossmash.ng" },
        { fullName: "Tunde Adeyemi", email: "t.adeyemi@lagossmash.ng" },
      ],
    },
    {
      name: "Abuja Rallyers",
      coachName: "Ngozi Eze",
      roster: [
        { fullName: "Femi Okafor", email: "f.okafor@abujarallyers.ng" },
        { fullName: "Bola Adesanya", email: "b.adesanya@abujarallyers.ng" },
      ],
    },
    {
      name: "Port Harcourt Aces",
      coachName: "Uche Ikenna",
      roster: [
        { fullName: "Ekene Obi", email: "e.obi@phaces.ng" },
        { fullName: "Obinna Chukwu", email: "o.chukwu@phaces.ng" },
      ],
    },
    {
      name: "Kano Courtiers",
      coachName: "Musa Ibrahim",
      roster: [
        { fullName: "Aminu Bello", email: "a.bello@kanocourtiers.ng" },
        { fullName: "Usman Garba", email: "u.garba@kanocourtiers.ng" },
      ],
    },
  ];

  /* -- Insert all teams -------------------------------------------------- */
  const insertTeams = async (defs, tournament) => {
    return Team.insertMany(
      defs.map((d) => ({
        ...d,
        tournament: tournament._id,
        createdByModerator: mod._id,
        image_url: TEST_IMAGE_URL,
      })),
    );
  };

  const ftTeams = await insertTeams(footballTeamDefs, tFootball);
  const bbTeams = await insertTeams(basketballTeamDefs, tBasketball);
  const vbTeams = await insertTeams(volleyballTeamDefs, tVolleyball);
  const pdTeams = await insertTeams(padelTeamDefs, tPadel);

  console.log(
    `👕  Created ${ftTeams.length + bbTeams.length + vbTeams.length + pdTeams.length} teams`,
  );

  /* ════════════════════════════════════════════════════════════════════════
     MATCHES
     ════════════════════════════════════════════════════════════════════════ */
  const [ftA, ftB, ftC, ftD] = ftTeams;
  const [bbA, bbB, bbC, bbD] = bbTeams;
  const [vbA, vbB, vbC, vbD] = vbTeams;
  const [pdA, pdB, pdC, pdD] = pdTeams;

  const matchDefs = [
    /* ── Football (ongoing tournament) ─────────────────────────────────── */
    {
      tournament: tFootball._id,
      sport: "football",
      homeTeam: ftA._id,
      awayTeam: ftB._id,
      venue: "Léopold Sédar Senghor Stadium",
      scheduledAt: daysAgo(20),
      status: "completed",
      homeScore: 3,
      awayScore: 1,
      winnerTeam: ftA._id,
      scorers: [
        { playerName: "Ibrahima Ndiaye", team: ftA._id, points: 2 },
        { playerName: "Cheikh Sy", team: ftA._id, points: 1 },
        { playerName: "Moussa Cisse", team: ftB._id, points: 1 },
      ],
    },
    {
      tournament: tFootball._id,
      sport: "football",
      homeTeam: ftC._id,
      awayTeam: ftD._id,
      venue: "Stade Iba Mar Diop",
      scheduledAt: daysAgo(18),
      status: "completed",
      homeScore: 2,
      awayScore: 2,
      winnerTeam: null,
      scorers: [
        { playerName: "Boubacar Diallo", team: ftC._id, points: 1 },
        { playerName: "Samba Dieng", team: ftC._id, points: 1 },
        { playerName: "François Diatta", team: ftD._id, points: 1 },
        { playerName: "Jean-Marc Badji", team: ftD._id, points: 1 },
      ],
    },
    {
      tournament: tFootball._id,
      sport: "football",
      homeTeam: ftA._id,
      awayTeam: ftC._id,
      venue: "Léopold Sédar Senghor Stadium",
      scheduledAt: daysAgo(10),
      status: "completed",
      homeScore: 1,
      awayScore: 0,
      winnerTeam: ftA._id,
      scorers: [{ playerName: "Ousmane Ba", team: ftA._id, points: 1 }],
    },
    {
      tournament: tFootball._id,
      sport: "football",
      homeTeam: ftB._id,
      awayTeam: ftD._id,
      venue: "Stade Iba Mar Diop",
      scheduledAt: daysAgo(8),
      status: "completed",
      homeScore: 0,
      awayScore: 2,
      winnerTeam: ftD._id,
      scorers: [
        { playerName: "Hervé Sambou", team: ftD._id, points: 1 },
        { playerName: "Pascal Manga", team: ftD._id, points: 1 },
      ],
    },
    {
      tournament: tFootball._id,
      sport: "football",
      homeTeam: ftB._id,
      awayTeam: ftC._id,
      venue: "Léopold Sédar Senghor Stadium",
      scheduledAt: new Date(),
      status: "in_progress",
      homeScore: 1,
      awayScore: 1,
      winnerTeam: null,
      scorers: [
        { playerName: "Abdou Dieye", team: ftB._id, points: 1 },
        { playerName: "Khadim Ndiaye", team: ftC._id, points: 1 },
      ],
    },
    {
      tournament: tFootball._id,
      sport: "football",
      homeTeam: ftA._id,
      awayTeam: ftD._id,
      venue: "Léopold Sédar Senghor Stadium",
      scheduledAt: daysFromNow(7),
      status: "scheduled",
      homeScore: 0,
      awayScore: 0,
      winnerTeam: null,
      scorers: [],
    },

    /* ── Basketball (ongoing tournament) ───────────────────────────────── */
    {
      tournament: tBasketball._id,
      sport: "basketball",
      homeTeam: bbA._id,
      awayTeam: bbB._id,
      venue: "Sports Arena Abidjan — Court A",
      scheduledAt: daysAgo(8),
      status: "completed",
      homeScore: 87,
      awayScore: 73,
      winnerTeam: bbA._id,
      scorers: [
        { playerName: "Yaw Mensah", team: bbA._id, points: 24 },
        { playerName: "Kwame Osei", team: bbA._id, points: 18 },
        { playerName: "Fiifi Acheampong", team: bbA._id, points: 14 },
        { playerName: "Sekou Bamba", team: bbB._id, points: 22 },
        { playerName: "Issouf Konaté", team: bbB._id, points: 17 },
      ],
    },
    {
      tournament: tBasketball._id,
      sport: "basketball",
      homeTeam: bbC._id,
      awayTeam: bbD._id,
      venue: "Sports Arena Abidjan — Court B",
      scheduledAt: daysAgo(6),
      status: "completed",
      homeScore: 65,
      awayScore: 71,
      winnerTeam: bbD._id,
      scorers: [
        { playerName: "Blaise Tanoh", team: bbC._id, points: 19 },
        { playerName: "Arsène Konan", team: bbC._id, points: 16 },
        { playerName: "Ibrahim Kourouma", team: bbD._id, points: 25 },
        { playerName: "Abou Kamara", team: bbD._id, points: 20 },
      ],
    },
    {
      tournament: tBasketball._id,
      sport: "basketball",
      homeTeam: bbA._id,
      awayTeam: bbD._id,
      venue: "Sports Arena Abidjan — Court A",
      scheduledAt: daysAgo(2),
      status: "completed",
      homeScore: 92,
      awayScore: 88,
      winnerTeam: bbA._id,
      scorers: [
        { playerName: "Yaw Mensah", team: bbA._id, points: 30 },
        { playerName: "Nana Boateng", team: bbA._id, points: 21 },
        { playerName: "Ibrahim Kourouma", team: bbD._id, points: 28 },
        { playerName: "Seydou Keita", team: bbD._id, points: 19 },
      ],
    },
    {
      tournament: tBasketball._id,
      sport: "basketball",
      homeTeam: bbB._id,
      awayTeam: bbC._id,
      venue: "Sports Arena Abidjan — Court B",
      scheduledAt: daysAgo(1),
      status: "in_progress",
      homeScore: 54,
      awayScore: 49,
      winnerTeam: null,
      scorers: [
        { playerName: "Sekou Bamba", team: bbB._id, points: 18 },
        { playerName: "Daouda Ouattara", team: bbB._id, points: 14 },
        { playerName: "Thierry Yapi", team: bbC._id, points: 16 },
        { playerName: "Joël Ahoussou", team: bbC._id, points: 13 },
      ],
    },
    {
      tournament: tBasketball._id,
      sport: "basketball",
      homeTeam: bbA._id,
      awayTeam: bbC._id,
      venue: "Sports Arena Abidjan — Court A",
      scheduledAt: daysFromNow(5),
      status: "scheduled",
      homeScore: 0,
      awayScore: 0,
      winnerTeam: null,
      scorers: [],
    },
    {
      tournament: tBasketball._id,
      sport: "basketball",
      homeTeam: bbB._id,
      awayTeam: bbD._id,
      venue: "Sports Arena Abidjan — Court B",
      scheduledAt: daysFromNow(8),
      status: "scheduled",
      homeScore: 0,
      awayScore: 0,
      winnerTeam: null,
      scorers: [],
    },

    /* ── Volleyball (upcoming tournament) ──────────────────────────────── */
    {
      tournament: tVolleyball._id,
      sport: "volleyball",
      homeTeam: vbA._id,
      awayTeam: vbB._id,
      venue: "Olympic Dome — Hall 1",
      scheduledAt: daysFromNow(16),
      status: "scheduled",
      homeScore: 0,
      awayScore: 0,
      winnerTeam: null,
      scorers: [],
    },
    {
      tournament: tVolleyball._id,
      sport: "volleyball",
      homeTeam: vbC._id,
      awayTeam: vbD._id,
      venue: "Olympic Dome — Hall 2",
      scheduledAt: daysFromNow(16),
      status: "scheduled",
      homeScore: 0,
      awayScore: 0,
      winnerTeam: null,
      scorers: [],
    },
    {
      tournament: tVolleyball._id,
      sport: "volleyball",
      homeTeam: vbA._id,
      awayTeam: vbC._id,
      venue: "Olympic Dome — Hall 1",
      scheduledAt: daysFromNow(20),
      status: "scheduled",
      homeScore: 0,
      awayScore: 0,
      winnerTeam: null,
      scorers: [],
    },
    {
      tournament: tVolleyball._id,
      sport: "volleyball",
      homeTeam: vbB._id,
      awayTeam: vbD._id,
      venue: "Olympic Dome — Hall 2",
      scheduledAt: daysFromNow(20),
      status: "scheduled",
      homeScore: 0,
      awayScore: 0,
      winnerTeam: null,
      scorers: [],
    },
    {
      tournament: tVolleyball._id,
      sport: "volleyball",
      homeTeam: vbA._id,
      awayTeam: vbD._id,
      venue: "Olympic Dome — Hall 1",
      scheduledAt: daysFromNow(25),
      status: "scheduled",
      homeScore: 0,
      awayScore: 0,
      winnerTeam: null,
      scorers: [],
    },
    {
      tournament: tVolleyball._id,
      sport: "volleyball",
      homeTeam: vbB._id,
      awayTeam: vbC._id,
      venue: "Olympic Dome — Hall 2",
      scheduledAt: daysFromNow(25),
      status: "scheduled",
      homeScore: 0,
      awayScore: 0,
      winnerTeam: null,
      scorers: [],
    },

    /* ── Padel (completed tournament) ──────────────────────────────────── */
    {
      tournament: tPadel._id,
      sport: "padel",
      homeTeam: pdA._id,
      awayTeam: pdB._id,
      venue: "Padel Club Lagos — Court 1",
      scheduledAt: daysAgo(55),
      status: "completed",
      homeScore: 6,
      awayScore: 4,
      winnerTeam: pdA._id,
      scorers: [
        { playerName: "Chidi Nwosu", team: pdA._id, points: 4 },
        { playerName: "Tunde Adeyemi", team: pdA._id, points: 2 },
        { playerName: "Femi Okafor", team: pdB._id, points: 3 },
        { playerName: "Bola Adesanya", team: pdB._id, points: 1 },
      ],
    },
    {
      tournament: tPadel._id,
      sport: "padel",
      homeTeam: pdC._id,
      awayTeam: pdD._id,
      venue: "Padel Club Lagos — Court 2",
      scheduledAt: daysAgo(50),
      status: "completed",
      homeScore: 7,
      awayScore: 5,
      winnerTeam: pdC._id,
      scorers: [
        { playerName: "Ekene Obi", team: pdC._id, points: 4 },
        { playerName: "Obinna Chukwu", team: pdC._id, points: 3 },
        { playerName: "Aminu Bello", team: pdD._id, points: 3 },
        { playerName: "Usman Garba", team: pdD._id, points: 2 },
      ],
    },
    {
      tournament: tPadel._id,
      sport: "padel",
      homeTeam: pdA._id,
      awayTeam: pdC._id,
      venue: "Padel Club Lagos — Court 1",
      scheduledAt: daysAgo(40),
      status: "completed",
      homeScore: 5,
      awayScore: 6,
      winnerTeam: pdC._id,
      scorers: [
        { playerName: "Chidi Nwosu", team: pdA._id, points: 3 },
        { playerName: "Tunde Adeyemi", team: pdA._id, points: 2 },
        { playerName: "Ekene Obi", team: pdC._id, points: 4 },
        { playerName: "Obinna Chukwu", team: pdC._id, points: 2 },
      ],
    },
    {
      tournament: tPadel._id,
      sport: "padel",
      homeTeam: pdB._id,
      awayTeam: pdD._id,
      venue: "Padel Club Lagos — Court 2",
      scheduledAt: daysAgo(35),
      status: "completed",
      homeScore: 6,
      awayScore: 6,
      winnerTeam: null,
      scorers: [
        { playerName: "Femi Okafor", team: pdB._id, points: 3 },
        { playerName: "Bola Adesanya", team: pdB._id, points: 3 },
        { playerName: "Aminu Bello", team: pdD._id, points: 3 },
        { playerName: "Usman Garba", team: pdD._id, points: 3 },
      ],
    },
    {
      tournament: tPadel._id,
      sport: "padel",
      homeTeam: pdA._id,
      awayTeam: pdD._id,
      venue: "Padel Club Lagos — Court 1",
      scheduledAt: daysAgo(20),
      status: "completed",
      homeScore: 8,
      awayScore: 3,
      winnerTeam: pdA._id,
      scorers: [
        { playerName: "Chidi Nwosu", team: pdA._id, points: 5 },
        { playerName: "Tunde Adeyemi", team: pdA._id, points: 3 },
        { playerName: "Aminu Bello", team: pdD._id, points: 2 },
        { playerName: "Usman Garba", team: pdD._id, points: 1 },
      ],
    },
    {
      tournament: tPadel._id,
      sport: "padel",
      homeTeam: pdB._id,
      awayTeam: pdC._id,
      venue: "Padel Club Lagos — Court 2",
      scheduledAt: daysAgo(10),
      status: "completed",
      homeScore: 4,
      awayScore: 7,
      winnerTeam: pdC._id,
      scorers: [
        { playerName: "Femi Okafor", team: pdB._id, points: 2 },
        { playerName: "Bola Adesanya", team: pdB._id, points: 2 },
        { playerName: "Ekene Obi", team: pdC._id, points: 4 },
        { playerName: "Obinna Chukwu", team: pdC._id, points: 3 },
      ],
    },
  ];

  const matches = await Match.insertMany(
    matchDefs.map((m) => ({ ...m, updatedBy: mod._id })),
  );
  console.log(`⚽  Created ${matches.length} matches`);

  /* ─── summary ─────────────────────────────────────────────────────────── */
  const live = matches.filter((m) => m.status === "in_progress").length;
  const completed = matches.filter((m) => m.status === "completed").length;
  const scheduled = matches.filter((m) => m.status === "scheduled").length;

  console.log("\n═══════════════════════════════════════════");
  console.log("  SEED COMPLETE");
  console.log("═══════════════════════════════════════════");
  console.log(`  Tournaments : ${tournaments.length}`);
  console.log(
    `  Teams       : ${ftTeams.length + bbTeams.length + vbTeams.length + pdTeams.length}`,
  );
  console.log(
    `  Matches     : ${matches.length}  (live: ${live}, completed: ${completed}, scheduled: ${scheduled})`,
  );
  console.log("───────────────────────────────────────────");
  console.log("  Staff credentials:");
  console.log("  Admin     → admin@scorify.com  / admin123");
  console.log("  Moderator → mod@scorify.com    / mod123");
  console.log("═══════════════════════════════════════════\n");

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("❌  Seed failed:", err);
  mongoose.disconnect();
  process.exit(1);
});
