require('dotenv').config();
const connectDB     = require('./config/db');
const User          = require('./models/User');
const Ticket        = require('./models/Ticket');
const Vote          = require('./models/Vote');
const Zone          = require('./models/Zone');
const Incident      = require('./models/Incident');
const Petition      = require('./models/Petition');
const Notification  = require('./models/Notification');
const AuditLog      = require('./models/AuditLog');
const { getDeadline } = require('./services/slaService');

// ── Helpers ───────────────────────────────────────────────────────────────────
function daysAgo(n) { const d = new Date(); d.setDate(d.getDate() - n); return d; }

// ── Demo users ────────────────────────────────────────────────────────────────
const DEMO_USERS = [
  { name: 'Super Admin',      email: 'admin@college.edu',     collegeId: 'ADMIN001',    password: 'Admin@1234',     role: 'admin' },
  { name: 'Content Moderator',email: 'mod@college.edu',       collegeId: 'MOD001',      password: 'Mod@1234',       role: 'moderator' },
  { name: 'Hostel Warden',    email: 'warden@college.edu',    collegeId: 'STAFF001',    password: 'Warden@1234',    role: 'authority', assignedCategories: ['Hostel', 'Safety'] },
  { name: 'IT Department',    email: 'it@college.edu',        collegeId: 'STAFF002',    password: 'IT@12345',       role: 'authority', assignedCategories: ['WiFi'] },
  { name: 'Mess Contractor',  email: 'mess@college.edu',      collegeId: 'STAFF003',    password: 'Mess@1234',      role: 'authority', assignedCategories: ['Mess'] },
  { name: 'Transport Office', email: 'transport@college.edu', collegeId: 'STAFF004',    password: 'Transport@1234', role: 'authority', assignedCategories: ['Transport'] },
  { name: 'Academic Office',  email: 'academics@college.edu', collegeId: 'STAFF005',    password: 'Academics@1234', role: 'authority', assignedCategories: ['Academics', 'Other'] },
  { name: 'Navdeesh Singh',   email: 'navdeesh@student.edu',  collegeId: '2024CSE0001', password: 'Student@1234',   role: 'student' },
  { name: 'Priya Sharma',     email: 'priya@student.edu',     collegeId: '2024CSE0002', password: 'Student@1234',   role: 'student' },
  { name: 'Arjun Mehta',      email: 'arjun@student.edu',     collegeId: '2024CSE0003', password: 'Student@1234',   role: 'student' },
];

// ── Demo zones ────────────────────────────────────────────────────────────────
// No mapX/mapY — admin places zones interactively on the CCTV map page.
const DEMO_ZONES = [
  { name: 'Main Gate',      cameraCount: 4, coveragePercentage: 95, svgColor: '#10b981', wardName: 'Main Entrance' },
  { name: 'Hostel Block A', cameraCount: 3, coveragePercentage: 70, svgColor: '#7c3aed', wardName: 'Alpha Block' },
  { name: 'Hostel Block B', cameraCount: 2, coveragePercentage: 60, svgColor: '#8b5cf6', wardName: 'Beta Block' },
  { name: 'Canteen',        cameraCount: 2, coveragePercentage: 80, svgColor: '#f59e0b', wardName: 'Canteen Area' },
  { name: 'Library',        cameraCount: 5, coveragePercentage: 90, svgColor: '#22d3ee', wardName: 'Library Block' },
  { name: 'Parking Lot',    cameraCount: 1, coveragePercentage: 40, svgColor: '#ef4444', wardName: 'Gate 2 Area',
    blindSpots: [{ description: 'North-east corner near cycle stand has no camera coverage' }] },
  { name: 'Academic Block', cameraCount: 6, coveragePercentage: 85, svgColor: '#22d3ee', wardName: 'Academic Block' },
  { name: 'Sports Ground',  cameraCount: 0, coveragePercentage: 5,  svgColor: '#64748b', wardName: 'Sports Arena' },
];

// ── Demo tickets ──────────────────────────────────────────────────────────────
const DEMO_TICKETS = [
  { title:'WiFi dead in Hostel D Block rooms 204-212 — 3 days',              category:'WiFi',      description:'Complete WiFi outage affecting rooms 204-212 of Hostel D Block for three consecutive days. Students cannot submit assignments or join online lectures. Tested and confirmed 0 Mbps. IT helpdesk raised a verbal complaint on Day 1 but no update since.', upvoteCount:47, escalationLevel:'grievance', wardName:'Hostel D Block',    priorityLevel:'critical', status:'open',        createdAt:daysAgo(3)  },
  { title:'Internet speed below 1 Mbps every evening 6–11 pm',              category:'WiFi',      description:'Peak-hour WiFi degradation is consistent and measurable. Speed test screenshots attached. Affects all students trying to study in the evening, the only free period most have. Alpha Block, all floors.', upvoteCount:28, escalationLevel:'dean',      wardName:'Alpha Block',       priorityLevel:'high',     status:'in_progress', createdAt:daysAgo(7)  },
  { title:'4 street lights near Gate 3 path non-functional — 12 days',       category:'Safety',    description:'Four consecutive street lights on the footpath from Gate 3 to Hostel B are completely dark. Students returning from library after 9 PM walk in complete darkness. Three near-miss fall incidents reported informally. Emergency repair needed.',                     upvoteCount:34, escalationLevel:'grievance', wardName:'Gate 3 Area',       priorityLevel:'critical', status:'open',        createdAt:daysAgo(12) },
  { title:'Stones and plastic found in dal — 3 separate incidents',           category:'Mess',      description:'Foreign objects found in food: stones in dal on April 12 and 15, a plastic wrapper fragment in rice on April 21. Photographic evidence submitted. Multiple verbal complaints to mess supervisor received no response. Health hazard.',                               upvoteCount:52, escalationLevel:'grievance', wardName:'Main Mess',         priorityLevel:'critical', status:'open',        createdAt:daysAgo(9)  },
  { title:'Mess breakfast not available before 8 AM — clashes with lectures', category:'Mess',      description:'Mess opens at 8:00 AM but dozens of students have 8 AM classes. They must choose between eating and attending class. Requesting opening at 7:30 AM or a grab-and-go counter for early risers.',                                                                     upvoteCount:19, escalationLevel:'trending',  wardName:'Main Mess',         priorityLevel:'medium',   status:'open',        createdAt:daysAgo(5)  },
  { title:'No hot water in Beta Block floor 2 — entire floor affected',       category:'Hostel',    description:'Complete hot water failure on floor 2, Beta Block since April 18. April morning cold-water showers are causing illness — two students already visited the clinic with colds. Plumber visited on Day 2 but reported "no parts available".',                            upvoteCount:15, escalationLevel:'trending',  wardName:'Beta Block',        priorityLevel:'high',     status:'in_progress', createdAt:daysAgo(8)  },
  { title:'Bathroom exhaust fans broken — foul smell reaching rooms',         category:'Hostel',    description:'All four exhaust fans in the common bathroom on floor 3, Alpha Block stopped working 10 days ago. Odour is spreading into adjacent rooms and the corridor. Students cannot sleep with windows closed.',                                                               upvoteCount:8,  escalationLevel:'none',      wardName:'Alpha Block',       priorityLevel:'medium',   status:'open',        createdAt:daysAgo(10) },
  { title:'Library AC set to 16°C — too cold to study for extended periods',  category:'Academics', description:'Library air conditioning has been running at extreme cold settings for two weeks. Students cannot sit for more than 30–40 minutes. Multiple complaints to the librarian received no action. Affects all students preparing for end-semester exams.',                  upvoteCount:22, escalationLevel:'dean',      wardName:'Library Block',     priorityLevel:'high',     status:'in_progress', createdAt:daysAgo(14) },
  { title:'Projector in LH-204 broken — 180 students affected daily',         category:'Academics', description:'The ceiling-mounted projector in Lecture Hall 204 has not worked for 6 days. Faculty are using the whiteboard, which is not visible beyond row 5. Approximately 180 students per day across multiple batches cannot see lecture content.',                            upvoteCount:11, escalationLevel:'none',      wardName:'Academic Block',    priorityLevel:'medium',   status:'resolved',    createdAt:daysAgo(15), resolvedAt:daysAgo(2)  },
  { title:'Bus Route 4 skipping Hostel C stop — 60+ students stranded',       category:'Transport', description:'Bus Route 4 has skipped the Hostel C designated stop for five consecutive days. The driver claims "schedule pressure" but no official notice was given. Over 60 students are either missing first lectures or paying for auto-rickshaws.',                             upvoteCount:31, escalationLevel:'grievance', wardName:'Hostel C Area',     priorityLevel:'high',     status:'open',        createdAt:daysAgo(5)  },
  { title:'Campus bus AC not working — 38°C heat in vehicles',                category:'Transport', description:'All three campus shuttle buses have non-functional air conditioning. April temperatures have reached 38°C. Students are arriving at class sweaty and dehydrated. Driver confirmed this was reported to garage 2 weeks ago but not repaired.',                           upvoteCount:14, escalationLevel:'trending',  wardName:'Main Campus',       priorityLevel:'high',     status:'in_progress', createdAt:daysAgo(4)  },
  { title:'Elevator in Academic Block C non-functional — 10 days',            category:'Academics', description:'The only elevator in Academic Block C has been out of service since April 14. Students and faculty with mobility impairments must climb to floors 4–6. One faculty member with a leg injury has had to cancel two lectures as a result.',                              upvoteCount:12, escalationLevel:'trending',  wardName:'Academic Block',    priorityLevel:'high',     status:'open',        createdAt:daysAgo(11) },
  { title:'Water cooler near room 408 dispensing warm, discoloured water',    category:'Other',     description:'The water cooler on the 4th floor corridor of Academic Block has been dispensing warm water with a yellowish tinge for over a week. The filter appears to need replacement. Students are buying bottled water daily as a result.',                                     upvoteCount:7,  escalationLevel:'none',      wardName:'Academic Block',    priorityLevel:'low',      status:'open',        createdAt:daysAgo(6)  },
  { title:'Construction noise begins at 6 AM — sleep disruption near Alpha',  category:'Safety',    description:'Heavy construction (jackhammering, concrete mixers) begins at 6 AM adjacent to Alpha Block. Students who study until 2 AM are getting under 4 hours of sleep. Noise ordinance should restrict work to post-8 AM near residential areas.',                          upvoteCount:9,  escalationLevel:'none',      wardName:'Alpha Block',       priorityLevel:'medium',   status:'open',        createdAt:daysAgo(3)  },
  { title:'Sports ground floodlights off after 7 PM',                         category:'Safety',    description:'Floodlights in the main sports arena stop working after 7 PM. Evening is the only time available for working students. Without lights, the ground is unused. Several students have tripped in the dark.',                                                              upvoteCount:16, escalationLevel:'trending',  wardName:'Sports Arena',      priorityLevel:'medium',   status:'open',        createdAt:daysAgo(7)  },
  { title:'Mess menu not updated for 3 weeks — dietary planning impossible',   category:'Mess',      description:'The weekly mess menu has not been posted on the notice board or the official WhatsApp group for three weeks. Students with allergies or dietary restrictions cannot plan their meals and have been served incompatible food on multiple occasions.',                    upvoteCount:5,  escalationLevel:'none',      wardName:'Main Mess',         priorityLevel:'low',      status:'in_progress', createdAt:daysAgo(20) },
  { title:'Exam Hall 3 chairs broken — discomfort during 3-hour papers',      category:'Academics', description:'Fifteen chairs in Examination Hall 3 have broken armrests or wobbly legs. During mid-semester exams this creates significant physical discomfort over three-hour sessions. Photographic evidence documented.',                                                          upvoteCount:6,  escalationLevel:'none',      wardName:'Exam Block',        priorityLevel:'medium',   status:'open',        createdAt:daysAgo(18) },
  { title:'Printer in Computer Lab 3 jams every 10 prints',                   category:'Academics', description:'The HP LaserJet in Lab 3 paper-jams every 8–10 prints, requiring manual clearing that takes 5–10 minutes. During submission deadlines this queue creates serious delays for students trying to print reports.',                                                       upvoteCount:4,  escalationLevel:'none',      wardName:'Computer Lab',      priorityLevel:'low',      status:'resolved',    createdAt:daysAgo(22), resolvedAt:daysAgo(5) },
  { title:'Parking near Gate 2 blocked by unauthorized vehicles',              category:'Transport', description:'Reserved student parking spaces near Gate 2 are regularly occupied by unregistered vehicles. Students park on the road as a result, creating a safety hazard for pedestrians at the gate.',                                                                            upvoteCount:8,  escalationLevel:'none',      wardName:'Gate 2 Area',       priorityLevel:'low',      status:'open',        createdAt:daysAgo(16) },
  { title:'Hostel D Block common room TV remote missing — 3 weeks',            category:'Hostel',    description:'The remote for the common room TV in Hostel D Block has been missing for three weeks. A replacement was requested from the warden office but never delivered. The TV is now inaccessible.',                                                                           upvoteCount:3,  escalationLevel:'none',      wardName:'Hostel D Block',    priorityLevel:'low',      status:'resolved',    createdAt:daysAgo(25), resolvedAt:daysAgo(10) },
  { title:'Canteen overcharging for items — no price list displayed',          category:'Mess',      description:'The campus canteen is charging inconsistent prices for standard items (tea: ₹10–₹25 depending on staff, samosa: ₹15–₹30). No price list is displayed. Students suspect deliberate overcharging.',                                                                   upvoteCount:13, escalationLevel:'trending',  wardName:'Canteen Area',      priorityLevel:'medium',   status:'open',        createdAt:daysAgo(2)  },
  { title:'No seating under shade near main building entrance',                category:'Other',     description:'Students waiting between lectures near the main building entrance have no shaded seating. In 38°C heat, students sit on ground or in direct sun. Simple benches with a roof overhang would solve this.',                                                               upvoteCount:11, escalationLevel:'none',      wardName:'Main Building',     priorityLevel:'low',      status:'open',        createdAt:daysAgo(1)  },
  { title:'Lab attendance portal crashes every Monday morning',                category:'Academics', description:'The attendance portal consistently crashes or shows 502 errors on Monday mornings between 9–11 AM, coinciding with peak lab check-in time. Students cannot mark attendance and are being marked absent despite being present.',                                        upvoteCount:25, escalationLevel:'dean',      wardName:'Computer Lab',      priorityLevel:'high',     status:'open',        createdAt:daysAgo(1)  },
  { title:'Security camera near Girls Hostel entrance not working',            category:'Safety',    description:'The CCTV camera at the main entrance of Girls Hostel has been visibly damaged (cracked housing, angled downward) for over 2 weeks. This is a security gap. Students reported this to security desk but no repair has been made.',                                    upvoteCount:18, escalationLevel:'dean',      wardName:'Girls Hostel',      priorityLevel:'critical', status:'open',        createdAt:daysAgo(2)  },
];

// ── Demo petitions ────────────────────────────────────────────────────────────
const DEMO_PETITIONS = [
  { title: 'Extend library hours to midnight during exam season',             category: 'Academics', description: 'During exams and submission periods students need library access beyond 10 PM. Infrastructure is already in place — only evening staffing needs scheduling. Other universities in the region already offer this. Requesting a 4-week pilot starting the week before end-semester exams.', signatureCount: 43, status: 'active' },
  { title: 'Install water purifiers on every hostel floor',                   category: 'Hostel',    description: 'Currently there is one water cooler per hostel building shared across 8 floors. Upper-floor students walk 3–4 floors for clean drinking water. Installing one unit per floor (8 units per building × 4 buildings = 32 units) at ₹4,500 each would cost ₹1.44 lakh total — less than 1 month of canteen revenue.', signatureCount: 67, status: 'active' },
  { title: 'Free sanitary products in all hostel and campus washrooms',        category: 'Hostel',    description: 'Menstrual products should be treated as a public health necessity, not a luxury. Requesting dispensers with free basic products in all campus and hostel washrooms. Cost can be recovered through a small student welfare fund levy or corporate CSR partnership.', signatureCount: 89, status: 'active' },
  { title: 'Dedicated silent study zone open 24/7 in Academic Block',         category: 'Academics', description: 'A dedicated 24/7 silent study room in Academic Block would serve students who work night shifts, have peak productivity after midnight, or simply cannot concentrate in shared hostel rooms. One room (capacity: 30 seats) with keycard access for registered students is all that is required.', signatureCount: 31, status: 'active' },
];

// ── Demo incidents ────────────────────────────────────────────────────────────
const DEMO_INCIDENTS = [
  { title: 'Laptop theft — Library 2nd floor, Table 12 (14 Apr)',              incidentType: 'theft',      location: 'Library — 2nd floor, Table 12',               wardName: 'Library Block',  priorityLevel: 'high',     status: 'investigating', description: 'Student reports Dell Inspiron 15 (serial DEL-2024-7892) stolen between 3:30 PM–4:00 PM from Table 12, 2nd floor. Student left desk for approximately 30 minutes to use washroom. Bag and charger also missing.', createdAt: daysAgo(12) },
  { title: 'Altercation near Gate 2 — late evening (20 Apr)',                  incidentType: 'safety',     location: 'Gate 2 — pedestrian entrance',                wardName: 'Gate 2 Area',    priorityLevel: 'critical', status: 'investigating', description: 'Security guard reports a verbal altercation between two groups of students escalating to physical contact near Gate 2 at approximately 10:45 PM. Two students sustained minor injuries. Police not called but medical attention provided at campus clinic.', createdAt: daysAgo(6) },
  { title: 'Unidentified individual in Girls Hostel stairwell (22 Apr 2 AM)', incidentType: 'safety',     location: 'Girls Hostel — stairwell between floors 2–3',  wardName: 'Girls Hostel',   priorityLevel: 'critical', status: 'reported',      description: 'Resident student reports seeing an unidentified male individual on the stairwell of Girls Hostel at approximately 2:00 AM. Individual left when confronted. Access log review requested. CCTV footage from hostel entrance camera required.', createdAt: daysAgo(4) },
  { title: 'Water pipe burst — Academic Block B basement (18 Apr)',            incidentType: 'vandalism',  location: 'Academic Block B — basement maintenance area', wardName: 'Academic Block', priorityLevel: 'high',     status: 'resolved',      description: 'A 2-inch water supply pipe burst in the basement of Academic Block B causing significant flooding. Lower ground floor labs evacuated. Water supply cut off to Block B for 4 hours. Repair completed by maintenance team.', createdAt: daysAgo(8), resolvedAt: daysAgo(7) },
  { title: 'Motorcycle collision at campus entrance — 1 injured (25 Apr)',     incidentType: 'safety',     location: 'Main Entrance — speed breaker zone',           wardName: 'Main Entrance',  priorityLevel: 'critical', status: 'investigating', description: 'A campus visitor on a motorcycle collided with a bicycle ridden by a student near the speed breaker at the main campus entrance. Student sustained a fractured wrist and was taken to the hospital. CCTV footage from main gate camera requested.', createdAt: daysAgo(1) },
];

// ── Seed runner ───────────────────────────────────────────────────────────────
const seed = async () => {
  await connectDB();

  // 1. Wipe all collections
  await Promise.all([
    User.deleteMany({}),
    Ticket.deleteMany({}),
    Vote.deleteMany({}),
    Zone.deleteMany({}),
    Incident.deleteMany({}),
    Petition.deleteMany({}),
    Notification.deleteMany({}),
    AuditLog.deleteMany({}),
  ]);
  console.log('[seed] collections cleared');

  // 2. Create users (pre-save hook hashes passwords)
  for (const u of DEMO_USERS) await User.create(u);
  const users      = await User.find({});
  const students   = users.filter(u => u.role === 'student');
  const authorities= users.filter(u => u.role === 'authority');
  console.log(`[seed] users       — ${users.length} inserted`);

  const getAuth = (cat) => authorities.find(a => a.assignedCategories?.includes(cat));

  // 3. Create zones
  for (const z of DEMO_ZONES) await Zone.create(z);
  const zones = await Zone.find({}, 'name');
  console.log(`[seed] zones       — ${zones.length} inserted`);

  // 4. Create tickets
  const createdTickets = [];
  for (const t of DEMO_TICKETS) {
    const auth = getAuth(t.category);
    const ticket = await Ticket.create({
      ...t,
      createdBy:   students[0]._id,
      assignedTo:  auth?._id,
      slaDeadline: getDeadline(t.category),
    });
    createdTickets.push(ticket);
  }
  console.log(`[seed] tickets     — ${createdTickets.length} inserted`);

  // 5. Create some votes (students[1] and students[2] voting on tickets they didn't file)
  const votableTickets = createdTickets.slice(0, 8);
  for (const ticket of votableTickets.slice(0, 5)) {
    await Vote.create({ ticket: ticket._id, user: students[1]._id });
  }
  for (const ticket of votableTickets.slice(2, 7)) {
    await Vote.create({ ticket: ticket._id, user: students[2]._id });
  }
  console.log('[seed] votes       — sample votes inserted');

  // 6. Create petitions
  for (const p of DEMO_PETITIONS) {
    await Petition.create({
      ...p,
      createdBy: students[Math.floor(Math.random() * students.length)]._id,
    });
  }
  console.log(`[seed] petitions   — ${DEMO_PETITIONS.length} inserted`);

  // 7. Create incidents
  for (const inc of DEMO_INCIDENTS) {
    await Incident.create({
      ...inc,
      reportedBy:      students[0]._id,
      footageRequests: zones.slice(0, 3).map(z => ({
        zone:      z.name,
        timeRange: '2026-04-24 14:00 – 15:00',
        status:    'pending',
      })),
    });
  }
  console.log(`[seed] incidents   — ${DEMO_INCIDENTS.length} inserted`);

  // 8. Create notifications for student users
  const wifiTicket  = createdTickets.find(t => t.category === 'WiFi' && t.escalationLevel === 'dean');
  const messTicket  = createdTickets.find(t => t.upvoteCount === 52);
  const safetyTicket= createdTickets.find(t => t.wardName === 'Girls Hostel');

  await Notification.create([
    {
      user:  students[0]._id,
      type:  'escalation',
      title: 'Your complaint escalated to Dean level',
      body:  'Internet speed drops complaint has reached 28 upvotes and escalated to Dean level for review.',
      link:  wifiTicket ? `/tickets/${wifiTicket._id}` : '/tickets',
      read:  false,
    },
    {
      user:  students[0]._id,
      type:  'ticket_update',
      title: 'Status update: Projector in LH-204 resolved',
      body:  'Academic Office has marked the projector complaint as resolved. Please verify and confirm.',
      link:  `/tickets/${createdTickets.find(t => t.title.includes('Projector'))?._id || ''}`,
      read:  false,
    },
    {
      user:  students[0]._id,
      type:  'sla_breach',
      title: 'SLA breached — street lights complaint',
      body:  'Your complaint about street lights near Gate 3 has exceeded the SLA deadline and has been auto-escalated.',
      link:  '/tickets',
      read:  true,
    },
    {
      user:  students[1]._id,
      type:  'escalation',
      title: 'Petition milestone: 50+ signatures',
      body:  'The petition "Install water purifiers on every hostel floor" has crossed 67 signatures.',
      link:  '/petitions',
      read:  false,
    },
    {
      user:  students[1]._id,
      type:  'comment',
      title: 'New comment on your upvoted complaint',
      body:  'IT Department has commented on the WiFi speed complaint you upvoted.',
      link:  wifiTicket ? `/tickets/${wifiTicket._id}` : '/tickets',
      read:  false,
    },
    {
      user:  students[1]._id,
      type:  'resolution',
      title: 'Complaint resolved: Printer in Computer Lab 3',
      body:  'The printer jam complaint has been resolved. The printer has been serviced and is now operational.',
      link:  '/tickets',
      read:  true,
    },
    {
      user:  students[2]._id,
      type:  'escalation',
      title: 'Critical: Girls Hostel CCTV complaint escalated',
      body:  'Your security camera complaint has been escalated to Dean level due to safety concerns.',
      link:  safetyTicket ? `/tickets/${safetyTicket._id}` : '/tickets',
      read:  false,
    },
    {
      user:  students[2]._id,
      type:  'assignment',
      title: 'Complaint assigned to authority',
      body:  'Your complaint about stones in dal has been assigned to the Mess Contractor for resolution.',
      link:  messTicket ? `/tickets/${messTicket._id}` : '/tickets',
      read:  false,
    },
    {
      user:  students[2]._id,
      type:  'system',
      title: 'Welcome to Resolve',
      body:  'Your account is active. You can file complaints, sign petitions, and report incidents.',
      link:  '/tickets/create',
      read:  true,
    },
    {
      user:  students[0]._id,
      type:  'sla_breach',
      title: 'Multiple SLA breaches flagged this week',
      body:  '3 complaints in your ward have exceeded their resolution deadlines. Grievance committee has been notified.',
      link:  '/dashboard',
      read:  false,
    },
  ]);
  console.log('[seed] notifications — 10 inserted');

  // 9. Create audit log entries
  await AuditLog.create([
    {
      actorName: 'System',
      actorRole: 'system',
      action:    'ticket.escalated',
      entity:    'Ticket',
      detail:    'Auto-escalated to grievance level at 52 upvotes — stones in dal complaint',
      meta:      { upvoteCount: 52, previousLevel: 'dean', newLevel: 'grievance' },
    },
    {
      actorName: 'IT Department',
      actorRole: 'authority',
      action:    'ticket.status_changed',
      entity:    'Ticket',
      detail:    'Status changed from open to in_progress — WiFi speed issue',
      meta:      { from: 'open', to: 'in_progress' },
    },
    {
      actorName: 'Academic Office',
      actorRole: 'authority',
      action:    'ticket.resolved',
      entity:    'Ticket',
      detail:    'Projector in LH-204 repaired and tested — resolved after 6 days',
      meta:      { resolutionTimeHours: 144 },
    },
    {
      actorName: 'Super Admin',
      actorRole: 'admin',
      action:    'user.suspended',
      entity:    'User',
      detail:    'No action taken — all users active',
      meta:      {},
    },
    {
      actorName: 'System',
      actorRole: 'system',
      action:    'sla.breach_detected',
      entity:    'Ticket',
      detail:    'SLA breach detected for street lights near Gate 3 — 12 days elapsed with no resolution',
      meta:      { daysElapsed: 12, category: 'Safety' },
    },
  ]);
  console.log('[seed] audit logs  — 5 inserted');

  console.log('[seed] done ✓');
  process.exit(0);
};

seed().catch((err) => { console.error('[seed] failed:', err.message); process.exit(1); });
