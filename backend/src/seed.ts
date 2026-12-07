import 'dotenv/config';
import bcrypt from 'bcrypt';
import supabase, { unwrap } from './utils/supabase';

async function clearTable(table: string) {
  unwrap(await supabase.from(table).delete().neq('id', ''));
}

async function main() {
  console.log('Seeding Supabase with expanded ServeSphere dataset...');

  const adminPassword = await bcrypt.hash('Admin@12345', 10);
  const volPassword = await bcrypt.hash('Volunteer@12345', 10);

  // 1. Admins (3)
  const adminSpecs = [
    {
      email: 'admin@servesphere.demo',
      name: 'Dr. Sarah Jenkins',
      organization: 'ServeSphere Foundation & Community Network',
      city: 'Mumbai',
      phone: '+91 98201 11223',
      bio: 'Director of Civic Mobilization and Volunteer Accreditation at ServeSphere Foundation.'
    },
    {
      email: 'rohan.mehta@servesphere.demo',
      name: 'Rohan Mehta',
      organization: 'ServeSphere Regional Operations',
      city: 'Pune',
      phone: '+91 98220 44556',
      bio: 'Regional Program Coordinator overseeing urban sustainability and disaster relief communities.'
    },
    {
      email: 'kavita.rao@servesphere.demo',
      name: 'Kavita Rao',
      organization: 'ServeSphere South Hub',
      city: 'Bengaluru',
      phone: '+91 98451 66770',
      bio: 'Head of Education & Clean Energy Partnerships across South India.'
    }
  ];

  const admins: any[] = [];
  for (const a of adminSpecs) {
    admins.push(
      unwrap(
        await supabase
          .from('User')
          .upsert(
            { ...a, passwordHash: adminPassword, globalRole: 'ADMIN', updatedAt: new Date().toISOString() },
            { onConflict: 'email' }
          )
          .select()
          .single()
      )
    );
  }
  const [admin, admin2, admin3] = admins;

  // 2. Volunteers (19)
  const volunteerSeeds = [
    { email: 'volunteer@servesphere.demo', name: 'Alex Rivera', city: 'Delhi', phone: '+91 98110 22334', organization: 'Delhi Youth Climate Collective', bio: 'Passionate about environmental sustainability, education outreach, and youth mentoring.', skills: ['Environmental Conservation', 'Teaching & Mentoring', 'Event Logistics'], interests: ['Climate Action', 'Youth Education', 'Food Security'] },
    { email: 'priya.sharma@servesphere.demo', name: 'Priya Sharma', city: 'Bengaluru', phone: '+91 98450 33445', organization: 'Bengaluru First Responders', bio: 'Healthcare volunteer and certified emergency response coordinator.', skills: ['First Aid & CPR', 'Disaster Triage', 'Community Outreach'], interests: ['Healthcare & Relief', 'Senior Care', 'Digital Literacy'] },
    { email: 'aarav.patel@servesphere.demo', name: 'Aarav Patel', city: 'Ahmedabad', phone: '+91 98250 55667', organization: 'Gujarat Civic Tech', bio: 'Full-stack engineer volunteering weekends to teach coding and build civic tools.', skills: ['Python & Web Dev', 'Teaching & Mentoring'], interests: ['Digital Literacy', 'Civic Tech', 'Youth Education'] },
    { email: 'ananya.iyer@servesphere.demo', name: 'Ananya Iyer', city: 'Chennai', phone: '+91 98400 66778', organization: 'Marina Coastal Care', bio: 'Marine biology graduate leading weekend coastal cleanups and plastic audits.', skills: ['Environmental Conservation', 'Photography & Media', 'Water Testing'], interests: ['Climate Action', 'Animal Welfare', 'Clean Water'] },
    { email: 'kabir.khan@servesphere.demo', name: 'Kabir Khan', city: 'Mumbai', phone: '+91 98210 77889', organization: 'Mumbai Zero Hunger', bio: 'Logistics lead coordinating surplus food rescue and community kitchen drives.', skills: ['Event Logistics', 'Community Outreach'], interests: ['Food Security', 'Senior Care'] },
    { email: 'meera.nair@servesphere.demo', name: 'Meera Nair', city: 'Hyderabad', phone: '+91 98490 88990', organization: 'Deccan Paws Rescue', bio: 'Animal welfare advocate assisting with vaccination drives and foster care.', skills: ['Veterinary Care', 'Community Outreach'], interests: ['Animal Welfare', 'Climate Action'] },
    { email: 'vikram.singh@servesphere.demo', name: 'Vikram Singh', city: 'Jaipur', phone: '+91 98290 99001', organization: 'Rajasthan Relief Squad', bio: 'Former NCC cadet trained in flood evacuation, triage, and emergency shelter setup.', skills: ['Disaster Triage', 'First Aid & CPR', 'Event Logistics'], interests: ['Healthcare & Relief', 'Civic Tech'] },
    { email: 'sneha.das@servesphere.demo', name: 'Sneha Das', city: 'Kolkata', phone: '+91 98300 10203', organization: 'Bengal Inclusive Learning', bio: 'Special educator fluent in Indian Sign Language supporting accessible learning.', skills: ['Sign Language', 'Teaching & Mentoring'], interests: ['Youth Education', 'Digital Literacy', 'Senior Care'] },
    { email: 'dev.kapoor@servesphere.demo', name: 'Dev Kapoor', city: 'Mumbai', phone: '+91 98190 20304', organization: 'Urban Forest Initiative', bio: 'Landscape architect designing Miyawaki mini-forests across urban neighborhoods.', skills: ['Environmental Conservation', 'Event Logistics'], interests: ['Climate Action', 'Urban Farming'] },
    { email: 'tara.desai@servesphere.demo', name: 'Tara Desai', city: 'Pune', phone: '+91 98230 30405', organization: 'Pune Community Care', bio: 'Medical student volunteering at mobile health camps and blood donation drives.', skills: ['First Aid & CPR', 'Community Outreach'], interests: ['Healthcare & Relief', 'Food Security'] },
    { email: 'ishaan.verma@servesphere.demo', name: 'Ishaan Verma', city: 'Lucknow', phone: '+91 98390 40506', organization: 'Awadh Solar Guild', bio: 'Electrical engineer helping rural schools install micro-solar backup systems.', skills: ['Solar & Clean Energy', 'Teaching & Mentoring'], interests: ['Climate Action', 'Civic Tech'] },
    { email: 'nisha.kulkarni@servesphere.demo', name: 'Nisha Kulkarni', city: 'Pune', phone: '+91 98221 50607', organization: 'Sahyadri Watershed Trust', bio: 'Hydrologist mapping urban lake health and organizing citizen water testing.', skills: ['Water Testing', 'Environmental Conservation'], interests: ['Clean Water', 'Climate Action'] },
    { email: 'rohit.menon@servesphere.demo', name: 'Rohit Menon', city: 'Kochi', phone: '+91 98470 60708', organization: 'Malabar Emergency Network', bio: 'Amateur radio operator supporting coastal storm preparedness drills.', skills: ['Disaster Triage', 'Event Logistics'], interests: ['Healthcare & Relief', 'Clean Water'] },
    { email: 'divya.joshi@servesphere.demo', name: 'Divya Joshi', city: 'Chandigarh', phone: '+91 98140 70809', organization: 'TriCity STEM Mentors', bio: 'Data analyst mentoring high school girls in coding and scholarship prep.', skills: ['Python & Web Dev', 'Public Speaking'], interests: ['Women Empowerment', 'Digital Literacy'] },
    { email: 'arjun.bose@servesphere.demo', name: 'Arjun Bose', city: 'Kolkata', phone: '+91 98311 80910', organization: 'Hooghly Urban Farms', bio: 'Rooftop gardening enthusiast teaching composting and urban food growing.', skills: ['Environmental Conservation', 'Public Speaking'], interests: ['Urban Farming', 'Food Security'] },
    { email: 'zoya.merchant@servesphere.demo', name: 'Zoya Merchant', city: 'Mumbai', phone: '+91 98204 91011', organization: 'MindBridge Youth Peer Line', bio: 'Psychology postgraduate facilitating youth mental wellness circles.', skills: ['Community Outreach', 'Public Speaking'], interests: ['Mental Health', 'Youth Education'] },
    { email: 'kiran.reddy@servesphere.demo', name: 'Kiran Reddy', city: 'Hyderabad', phone: '+91 98480 12131', organization: 'Telangana Lake Watch', bio: 'Photographer documenting ecological restoration and civic cleanups.', skills: ['Photography & Media', 'Water Testing'], interests: ['Clean Water', 'Climate Action'] },
    { email: 'pooja.malhotra@servesphere.demo', name: 'Pooja Malhotra', city: 'Delhi', phone: '+91 98115 14151', organization: 'Capital Literacy Drive', bio: 'Nonprofit coordinator writing community grants and organizing book drives.', skills: ['Grant Writing', 'Teaching & Mentoring'], interests: ['Women Empowerment', 'Youth Education'] },
    { email: 'siddharth.rao@servesphere.demo', name: 'Siddharth Rao', city: 'Bengaluru', phone: '+91 98455 16171', organization: 'Namma Green Grid', bio: 'Clean-tech volunteer conducting energy audits for community clinics.', skills: ['Solar & Clean Energy', 'Python & Web Dev'], interests: ['Climate Action', 'Civic Tech'] }
  ];

  // Clear dependent tables in reverse dependency order
  for (const t of [
    'Reminder', 'Notification', 'Task', 'Certificate', 'Participation',
    'Registration', 'ActivitySkill', 'ActivityInterest', 'ActivityRole',
    'Activity', 'GroupMember', 'Group', 'UserSkill', 'UserInterest'
  ]) {
    await clearTable(t);
  }

  const skillNames = [
    'First Aid & CPR', 'Environmental Conservation', 'Teaching & Mentoring', 'Python & Web Dev',
    'Event Logistics', 'Community Outreach', 'Sign Language', 'Photography & Media',
    'Veterinary Care', 'Disaster Triage', 'Solar & Clean Energy', 'Water Testing',
    'Public Speaking', 'Grant Writing'
  ];
  const interestNames = [
    'Climate Action', 'Youth Education', 'Healthcare & Relief', 'Animal Welfare',
    'Digital Literacy', 'Senior Care', 'Civic Tech', 'Food Security',
    'Urban Farming', 'Mental Health', 'Women Empowerment', 'Clean Water'
  ];

  const skillRows = unwrap(
    await supabase.from('Skill').upsert(skillNames.map(name => ({ name })), { onConflict: 'name' }).select()
  ) || [];
  const skillMap = new Map<string, string>(skillRows.map((s: any) => [s.name, s.id]));

  const interestRows = unwrap(
    await supabase.from('Interest').upsert(interestNames.map(name => ({ name })), { onConflict: 'name' }).select()
  ) || [];
  const interestMap = new Map<string, string>(interestRows.map((i: any) => [i.name, i.id]));

  const users: Record<string, any> = {};
  for (const v of volunteerSeeds) {
    const user = unwrap(
      await supabase
        .from('User')
        .upsert(
          {
            email: v.email,
            passwordHash: volPassword,
            name: v.name,
            city: v.city,
            phone: v.phone,
            organization: v.organization,
            bio: v.bio,
            globalRole: 'VOLUNTEER',
            updatedAt: new Date().toISOString()
          },
          { onConflict: 'email' }
        )
        .select()
        .single()
    );
    users[v.email] = user;

    const uSkills = v.skills.map(s => skillMap.get(s)).filter((id): id is string => Boolean(id)).map(skillId => ({ userId: user.id, skillId }));
    if (uSkills.length) unwrap(await supabase.from('UserSkill').insert(uSkills));

    const uInterests = v.interests.map(i => interestMap.get(i)).filter((id): id is string => Boolean(id)).map(interestId => ({ userId: user.id, interestId }));
    if (uInterests.length) unwrap(await supabase.from('UserInterest').insert(uInterests));
  }

  const u = (email: string) => users[email];
  const alex = u('volunteer@servesphere.demo');
  const priya = u('priya.sharma@servesphere.demo');
  const aarav = u('aarav.patel@servesphere.demo');
  const ananya = u('ananya.iyer@servesphere.demo');
  const kabir = u('kabir.khan@servesphere.demo');
  const meera = u('meera.nair@servesphere.demo');
  const vikram = u('vikram.singh@servesphere.demo');
  const sneha = u('sneha.das@servesphere.demo');
  const dev = u('dev.kapoor@servesphere.demo');
  const tara = u('tara.desai@servesphere.demo');
  const ishaan = u('ishaan.verma@servesphere.demo');
  const nisha = u('nisha.kulkarni@servesphere.demo');
  const rohit = u('rohit.menon@servesphere.demo');
  const divya = u('divya.joshi@servesphere.demo');
  const arjun = u('arjun.bose@servesphere.demo');
  const zoya = u('zoya.merchant@servesphere.demo');
  const kiran = u('kiran.reddy@servesphere.demo');
  const pooja = u('pooja.malhotra@servesphere.demo');
  const siddharth = u('siddharth.rao@servesphere.demo');

  // 3. Create 12 Communities
  const communitySpecs = [
    { key: 'eco', name: 'Eco-Action Corps Mumbai', description: 'Urban afforestation, coastal cleanup, circular economy initiatives, and climate education.', category: 'Environment', joinCode: 'ECO2026', isPrivate: false, creatorId: admin.id, members: [alex, ananya, dev, kabir, tara, arjun, nisha] },
    { key: 'redcross', name: 'Red Cross Emergency Response Chapter', description: 'First responders, medical relief camps, disaster triage drills, and blood donation drives.', category: 'Healthcare', joinCode: 'RED2026', isPrivate: true, creatorId: admin.id, members: [priya, vikram, tara, rohit] },
    { key: 'tech', name: 'Tech for Good & Digital Literacy Hub', description: 'Teaching computer programming, AI tools, and cyber safety to under-resourced schools.', category: 'Education', joinCode: 'TECH4G', isPrivate: false, creatorId: admin2.id, members: [alex, priya, aarav, sneha, divya, siddharth] },
    { key: 'paws', name: 'Paws & Claws Animal Rescue Network', description: 'Street animal vaccination drives, emergency rescues, and community adoption fairs.', category: 'Animal Welfare', joinCode: 'PAWS26', isPrivate: false, creatorId: admin.id, members: [meera, ananya, sneha, dev, kiran] },
    { key: 'food', name: 'Civic Food & Zero-Hunger Collective', description: 'Rescuing surplus event meals and distributing fresh community nutrition kits.', category: 'Youth & Community', joinCode: 'FOOD26', isPrivate: false, creatorId: admin.id, members: [alex, kabir, tara, aarav, arjun, pooja] },
    { key: 'wave', name: 'Coastal Guardians & Marine Watch', description: 'Mangrove restoration, shoreline micro-plastic audits, and marine biodiversity monitoring.', category: 'Environment', joinCode: 'WAVE26', isPrivate: true, creatorId: admin2.id, members: [ananya, dev, meera, kiran, rohit] },
    { key: 'silver', name: 'SilverCare Senior Companionship Guild', description: 'Weekly home visits, digital banking literacy, and wellness check-ins for elderly citizens.', category: 'Healthcare', joinCode: 'CARE26', isPrivate: false, creatorId: admin.id, members: [priya, sneha, kabir, tara, zoya] },
    { key: 'relief', name: 'Rapid Flood & Disaster Relief Unit', description: 'Emergency readiness volunteers for monsoon flood response, supply airlifts, and relief camps.', category: 'Disaster Response', joinCode: 'RELIEF', isPrivate: true, creatorId: admin2.id, members: [vikram, priya, kabir, rohit] },
    { key: 'solar', name: 'Solar & Clean Energy Advocates', description: 'Installing micro-solar lighting for rural learning centers and running energy audits.', category: 'Environment', joinCode: 'SOLAR2', isPrivate: false, creatorId: admin3.id, members: [ishaan, siddharth, aarav, dev, alex] },
    { key: 'mind', name: 'Youth Mental Health & Peer Support', description: 'Safe peer-listening circles, stress resilience workshops, and campus wellness drives.', category: 'Youth & Community', joinCode: 'MIND26', isPrivate: false, creatorId: admin3.id, members: [zoya, sneha, pooja, tara, divya] },
    { key: 'lake', name: 'Clean Lakes & Watershed Alliance', description: 'Citizen water-quality testing, invasive weed removal, and urban lake restoration.', category: 'Environment', joinCode: 'LAKE26', isPrivate: false, creatorId: admin2.id, members: [nisha, kiran, ananya, arjun, alex] },
    { key: 'stem', name: 'Women in STEM & Craft Collective', description: 'Mentoring young women in coding, financial independence, and digital micro-entrepreneurship.', category: 'Education', joinCode: 'STEM26', isPrivate: true, creatorId: admin3.id, members: [divya, pooja, priya, sneha, zoya] }
  ];

  const communities: Record<string, any> = {};
  for (const c of communitySpecs) {
    const created = unwrap(
      await supabase
        .from('Group')
        .insert({ name: c.name, description: c.description, category: c.category, joinCode: c.joinCode, isPrivate: c.isPrivate, creatorId: c.creatorId })
        .select()
        .single()
    );
    communities[c.key] = created;

    const memberRows = [
      { groupId: created.id, userId: c.creatorId, role: 'ADMIN', status: 'ACTIVE' },
      ...c.members.filter(m => m.id !== c.creatorId).map(m => ({ groupId: created.id, userId: m.id, role: 'MEMBER', status: 'ACTIVE' }))
    ];
    unwrap(await supabase.from('GroupMember').insert(memberRows));
  }

  const daysFromNow = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

  // 4. Create 24 Activities (16 PUBLISHED, 8 COMPLETED)
  const activitySpecs = [
    { key: 'a1', title: 'Community Tree Plantation & Urban Foresting', description: 'Plant 1,000 native saplings in the local ecological park and build Miyawaki green pockets towards carbon neutrality.', category: 'Environment', date: daysFromNow(2), startTime: '08:30', endTime: '12:30', location: 'Central Biodiversity Park, Mumbai', capacity: 50, checkInCode: 'ECOTREE', objectives: 'Promote urban greenery, prevent soil erosion, engage youth in climate action.', requirements: 'Closed footwear required. Gloves and tools provided.', status: 'PUBLISHED', organizerId: admin.id, groupId: communities.eco.id, skills: ['Environmental Conservation', 'Event Logistics'], interests: ['Climate Action'] },
    { key: 'a2', title: 'Rural Digital Literacy & Coding Camp', description: 'Teach basic computer operation, safe internet browsing, and block programming to high school students.', category: 'Education', date: daysFromNow(8), startTime: '10:00', endTime: '15:00', location: 'Vivekananda Community Center, Pune', capacity: 25, checkInCode: 'CODE26', objectives: 'Bridge the rural-urban digital divide and introduce practical tech skills.', requirements: 'Basic proficiency in computer skills.', status: 'PUBLISHED', organizerId: admin2.id, groupId: null, skills: ['Teaching & Mentoring', 'Python & Web Dev'], interests: ['Digital Literacy', 'Youth Education'] },
    { key: 'a3', title: 'Disaster First-Aid & Triage Emergency Drill', description: 'Simulation drill covering trauma triage, CPR certification standards, and mass casualty response.', category: 'Healthcare', date: daysFromNow(6), startTime: '09:00', endTime: '16:00', location: 'Red Cross Trauma Training Center, Mumbai', capacity: 20, checkInCode: 'TRIAGE', objectives: 'Train certified first-response teams for disaster situations.', requirements: 'Exclusive to Red Cross Chapter members.', status: 'PUBLISHED', organizerId: admin.id, groupId: communities.redcross.id, skills: ['First Aid & CPR', 'Disaster Triage'], interests: ['Healthcare & Relief'] },
    { key: 'a4', title: 'Coastal Cleanup & Marine Conservation Workshop', description: 'Collected over 450kg of ocean plastics and micro-waste along the shoreline, followed by waste segregation.', category: 'Environment', date: daysFromNow(-4), startTime: '07:00', endTime: '12:00', location: 'Versova Beachfront, Mumbai', capacity: 40, checkInCode: 'OCEAN4', objectives: 'Protect marine habitats and raise awareness regarding single-use plastics.', requirements: 'Completed coastal drive.', status: 'COMPLETED', organizerId: admin.id, groupId: communities.eco.id, skills: ['Environmental Conservation'], interests: ['Climate Action'] },
    { key: 'a5', title: 'Weekend Surplus Food Rescue & Meal Drive', description: 'Collect, quality-check, and distribute 600 freshly packed warm meals across transit shelters and night schools.', category: 'Youth & Community', date: daysFromNow(4), startTime: '17:30', endTime: '21:00', location: 'Dadar Community Kitchen, Mumbai', capacity: 30, checkInCode: 'MEAL26', objectives: 'Eliminate edible food waste while delivering dignified nutrition.', requirements: 'Food-safe gloves and hairnets supplied on-site.', status: 'PUBLISHED', organizerId: admin.id, groupId: communities.food.id, skills: ['Event Logistics', 'Community Outreach'], interests: ['Food Security'] },
    { key: 'a6', title: 'Python & AI Foundations Bootcamp for Teens', description: 'Hands-on weekend workshop introducing Python scripting and safe AI literacy to 60 government school students.', category: 'Education', date: daysFromNow(10), startTime: '09:30', endTime: '14:30', location: 'Koramangala Innovation Lab, Bengaluru', capacity: 35, checkInCode: 'PYAI26', objectives: 'Spark STEM careers and build logical problem-solving skills.', requirements: 'Lab workstations provided.', status: 'PUBLISHED', organizerId: admin2.id, groupId: communities.tech.id, skills: ['Python & Web Dev', 'Teaching & Mentoring'], interests: ['Digital Literacy', 'Civic Tech'] },
    { key: 'a7', title: 'Neighborhood Animal Vaccination & Adoption Fair', description: 'Partner with certified vets to administer anti-rabies shots, microchip strays, and host pet adoptions.', category: 'Animal Welfare', date: daysFromNow(5), startTime: '08:00', endTime: '13:00', location: 'Jubilee Hills Park Pavilion, Hyderabad', capacity: 30, checkInCode: 'PAW206', objectives: 'Ensure humane street animal care and boost responsible adoption.', requirements: 'Registration desk and animal handling support.', status: 'PUBLISHED', organizerId: admin.id, groupId: communities.paws.id, skills: ['Veterinary Care', 'Community Outreach'], interests: ['Animal Welfare'] },
    { key: 'a8', title: 'Mobile Blood Donation & Health Screening Camp', description: 'Open community health check-up camp offering BP, glucose screening, and voluntary blood donation.', category: 'Healthcare', date: daysFromNow(12), startTime: '09:00', endTime: '15:00', location: 'Indira Nagar Civic Hall, Bengaluru', capacity: 45, checkInCode: 'BLOOD1', objectives: 'Support local blood banks and provide free preventive screenings.', requirements: 'Open to all registered volunteers.', status: 'PUBLISHED', organizerId: admin.id, groupId: null, skills: ['First Aid & CPR', 'Community Outreach'], interests: ['Healthcare & Relief'] },
    { key: 'a9', title: 'Senior Citizens Smartphone & Scam-Safety Clinic', description: 'One-on-one mentoring helping senior citizens use UPI safely, video-call family, and spot phishing.', category: 'Youth & Community', date: daysFromNow(7), startTime: '11:00', endTime: '14:00', location: 'Bandra Senior Citizens Club, Mumbai', capacity: 25, checkInCode: 'SILV26', objectives: 'Empower elderly residents with digital independence.', requirements: 'Bilingual volunteers welcome.', status: 'PUBLISHED', organizerId: admin.id, groupId: communities.silver.id, skills: ['Teaching & Mentoring', 'Community Outreach'], interests: ['Senior Care', 'Digital Literacy'] },
    { key: 'a10', title: 'Inclusive Sign Language Storytelling Day', description: 'Interactive bilingual storytelling and art workshop designed for deaf and hard-of-hearing elementary students.', category: 'Education', date: daysFromNow(14), startTime: '10:30', endTime: '14:30', location: 'Salt Lake Cultural Center, Kolkata', capacity: 20, checkInCode: 'SIGN26', objectives: 'Foster inclusive arts education and community belonging.', requirements: 'Orientation provided at 10:00.', status: 'PUBLISHED', organizerId: admin2.id, groupId: null, skills: ['Sign Language', 'Teaching & Mentoring'], interests: ['Youth Education'] },
    { key: 'a11', title: 'Mangrove Sapling Nursery & Tidal Audit', description: 'Restore coastal mangrove buffers and log salinity/biodiversity measurements with marine researchers.', category: 'Environment', date: daysFromNow(16), startTime: '06:30', endTime: '11:00', location: 'Ennore Creek Sanctuary, Chennai', capacity: 25, checkInCode: 'MANG26', objectives: 'Strengthen natural flood barriers and coastal carbon sinks.', requirements: 'Exclusive to Coastal Guardians members.', status: 'PUBLISHED', organizerId: admin2.id, groupId: communities.wave.id, skills: ['Environmental Conservation', 'Water Testing'], interests: ['Climate Action', 'Clean Water'] },
    { key: 'a12', title: 'Monsoon Flood Kit Packing & Shelter Logistics', description: 'Assemble 400 waterproof emergency relief kits with solar lanterns, ORS, dry rations, and first-aid pouches.', category: 'Disaster Response', date: daysFromNow(9), startTime: '09:00', endTime: '14:00', location: 'Jaipur Civil Defense Depot, Jaipur', capacity: 30, checkInCode: 'KIT400', objectives: 'Pre-position emergency supplies before monsoon season.', requirements: 'Exclusive to Rapid Relief Unit members.', status: 'PUBLISHED', organizerId: admin2.id, groupId: communities.relief.id, skills: ['Event Logistics', 'Disaster Triage'], interests: ['Healthcare & Relief'] },
    { key: 'a13', title: 'Youth Career Mentorship & Resume Clinic', description: 'Guided first-generation college students on portfolio building, mock interviews, and scholarship essays.', category: 'Education', date: daysFromNow(-9), startTime: '10:00', endTime: '14:00', location: 'Connaught Place Youth Hub, Delhi', capacity: 35, checkInCode: 'CAREER', objectives: 'Accelerate career readiness for 120 undergraduate students.', requirements: 'Completed with 98% satisfaction.', status: 'COMPLETED', organizerId: admin2.id, groupId: communities.tech.id, skills: ['Teaching & Mentoring', 'Python & Web Dev'], interests: ['Youth Education', 'Digital Literacy'] },
    { key: 'a14', title: 'Winter Blanket & Nutrition Kit Distribution', description: 'Distributed 350 thermal blankets and high-protein ration packs across railway shelter zones.', category: 'Youth & Community', date: daysFromNow(-16), startTime: '18:00', endTime: '22:00', location: 'Old Delhi Shelter Corridor, Delhi', capacity: 30, checkInCode: 'WARM16', objectives: 'Provide urgent cold-weather relief for unhoused families.', requirements: 'Completed outreach operation.', status: 'COMPLETED', organizerId: admin.id, groupId: communities.food.id, skills: ['Event Logistics', 'Community Outreach'], interests: ['Food Security'] },
    { key: 'a15', title: 'Solar Micro-Grid Setup for Village Library', description: 'Install 2kW solar panels, charge controllers, and LED study lamps for an off-grid rural reading room.', category: 'Environment', date: daysFromNow(11), startTime: '08:00', endTime: '14:00', location: 'Barabanki Rural Library, Lucknow', capacity: 18, checkInCode: 'SOLR26', objectives: 'Provide reliable clean evening study lighting for 180 students.', requirements: 'Safety orientation at arrival.', status: 'PUBLISHED', organizerId: admin3.id, groupId: communities.solar.id, skills: ['Solar & Clean Energy', 'Event Logistics'], interests: ['Climate Action', 'Youth Education'] },
    { key: 'a16', title: 'Urban Lake Water Testing & Cleanup Drive', description: 'Collect dissolved-oxygen and pH samples around Bellandur perimeter and clear plastic shoreline debris.', category: 'Environment', date: daysFromNow(13), startTime: '07:00', endTime: '11:30', location: 'Agara Lake Eco-Trail, Bengaluru', capacity: 40, checkInCode: 'LAKE26', objectives: 'Publish open citizen water-quality scorecard.', requirements: 'Test kits supplied on-site.', status: 'PUBLISHED', organizerId: admin2.id, groupId: communities.lake.id, skills: ['Water Testing', 'Environmental Conservation'], interests: ['Clean Water', 'Climate Action'] },
    { key: 'a17', title: 'Girls in Tech Coding & Career Workshop', description: 'Full-day hands-on HTML/CSS, Python, and career AMA workshop for 90 high-school girls.', category: 'Education', date: daysFromNow(18), startTime: '09:30', endTime: '15:30', location: 'Sector 17 Tech Auditorium, Chandigarh', capacity: 30, checkInCode: 'GIRL26', objectives: 'Increase female representation in STEM college tracks.', requirements: 'Exclusive to Women in STEM Collective.', status: 'PUBLISHED', organizerId: admin3.id, groupId: communities.stem.id, skills: ['Python & Web Dev', 'Public Speaking'], interests: ['Women Empowerment', 'Digital Literacy'] },
    { key: 'a18', title: 'Campus Stress Resilience & Peer Listening Fair', description: 'Host guided mindfulness booths, peer support sign-ups, and mental health resource distribution.', category: 'Youth & Community', date: daysFromNow(15), startTime: '11:00', endTime: '16:00', location: 'St. Xavier Courtyard, Mumbai', capacity: 25, checkInCode: 'CALM26', objectives: 'Destigmatize youth mental health conversations.', requirements: 'Brief orientation for peer listeners.', status: 'PUBLISHED', organizerId: admin3.id, groupId: communities.mind.id, skills: ['Public Speaking', 'Community Outreach'], interests: ['Mental Health', 'Youth Education'] },
    { key: 'a19', title: 'Rooftop Composting & Urban Kitchen Garden Lab', description: 'Build raised vegetable beds and zero-odor Bokashi compost bins for a community shelter.', category: 'Environment', date: daysFromNow(20), startTime: '08:30', endTime: '13:00', location: 'New Town Community Terrace, Kolkata', capacity: 25, checkInCode: 'GROW26', objectives: 'Produce fresh organic greens for shelter kitchens.', requirements: 'Gardening gloves provided.', status: 'PUBLISHED', organizerId: admin.id, groupId: null, skills: ['Environmental Conservation', 'Public Speaking'], interests: ['Urban Farming', 'Food Security'] },
    { key: 'a20', title: 'Cyber Safety & UPI Fraud Prevention Seminar', description: 'Public awareness drive teaching families and small shopkeepers two-factor authentication and phishing checks.', category: 'Education', date: daysFromNow(22), startTime: '10:00', endTime: '13:30', location: 'Navrangpura Town Hall, Ahmedabad', capacity: 50, checkInCode: 'SAFE26', objectives: 'Protect 300+ residents against online financial scams.', requirements: 'Open to all volunteers.', status: 'PUBLISHED', organizerId: admin2.id, groupId: null, skills: ['Teaching & Mentoring', 'Public Speaking'], interests: ['Digital Literacy', 'Civic Tech'] },
    { key: 'a21', title: 'Pashan Lake Silt & Invasive Weed Removal', description: 'Cleared 600kg of water hyacinth and logged 24 water quality checkpoints across 4 lakeside zones.', category: 'Environment', date: daysFromNow(-6), startTime: '06:45', endTime: '11:15', location: 'Pashan Lake Bird Sanctuary, Pune', capacity: 35, checkInCode: 'PASHAN', objectives: 'Restore native aquatic oxygen levels.', requirements: 'Completed ecological cleanup.', status: 'COMPLETED', organizerId: admin2.id, groupId: communities.lake.id, skills: ['Water Testing', 'Environmental Conservation'], interests: ['Clean Water'] },
    { key: 'a22', title: 'Community Health Clinic Solar Backup Retrofit', description: 'Installed battery-backed solar inverter ensuring uninterrupted vaccine refrigeration for 3 rural wards.', category: 'Healthcare', date: daysFromNow(-12), startTime: '09:00', endTime: '15:00', location: 'Kanakapura Primary Health Center, Bengaluru', capacity: 16, checkInCode: 'SUNMED', objectives: 'Guarantee 24/7 cold-chain reliability.', requirements: 'Completed technical retrofit.', status: 'COMPLETED', organizerId: admin3.id, groupId: communities.solar.id, skills: ['Solar & Clean Energy', 'Event Logistics'], interests: ['Healthcare & Relief', 'Climate Action'] },
    { key: 'a23', title: 'Stray Dog Rabies Vaccination & Tagging Marathon', description: 'Vaccinated and ear-tagged 140 neighborhood dogs across 6 wards with local veterinary teams.', category: 'Animal Welfare', date: daysFromNow(-20), startTime: '07:30', endTime: '12:30', location: 'Banjara Hills Vet Camp, Hyderabad', capacity: 30, checkInCode: 'PAWS20', objectives: 'Create rabies-free safe neighborhood zones.', requirements: 'Completed vaccination marathon.', status: 'COMPLETED', organizerId: admin.id, groupId: communities.paws.id, skills: ['Veterinary Care', 'Community Outreach'], interests: ['Animal Welfare'] },
    { key: 'a24', title: 'NGO Grant Writing & Impact Storytelling Summit', description: 'Trained 18 grassroots nonprofits on impact metrics, grant budgeting, and donor reporting.', category: 'Education', date: daysFromNow(-26), startTime: '10:00', endTime: '16:00', location: 'India Habitat Center Annex, Delhi', capacity: 30, checkInCode: 'GRANT1', objectives: 'Unlock institutional funding for local community chapters.', requirements: 'Completed summit.', status: 'COMPLETED', organizerId: admin3.id, groupId: null, skills: ['Grant Writing', 'Public Speaking'], interests: ['Women Empowerment', 'Youth Education'] },
    { key: 'a25', title: 'Cyclone Preparedness & Amateur Radio Drill', description: 'Tested emergency VHF relays, coastal evacuation checklists, and portable medical kits.', category: 'Disaster Response', date: daysFromNow(-31), startTime: '08:00', endTime: '13:30', location: 'Fort Kochi Maritime Hall, Kochi', capacity: 25, checkInCode: 'KOCHI1', objectives: 'Cut coastal emergency response coordination time by 40%.', requirements: 'Completed readiness drill.', status: 'COMPLETED', organizerId: admin2.id, groupId: communities.relief.id, skills: ['Disaster Triage', 'First Aid & CPR'], interests: ['Healthcare & Relief'] }
  ];

  const activities: Record<string, any> = {};
  for (const spec of activitySpecs) {
    const created = unwrap(
      await supabase
        .from('Activity')
        .insert({
          title: spec.title, description: spec.description, category: spec.category, date: spec.date,
          startTime: spec.startTime, endTime: spec.endTime, location: spec.location, capacity: spec.capacity,
          checkInCode: spec.checkInCode, objectives: spec.objectives, requirements: spec.requirements,
          status: spec.status, organizerId: spec.organizerId, groupId: spec.groupId
        })
        .select()
        .single()
    );
    activities[spec.key] = created;

    const aSkills = spec.skills.map(s => skillMap.get(s)).filter((id): id is string => Boolean(id)).map(skillId => ({ activityId: created.id, skillId }));
    if (aSkills.length) unwrap(await supabase.from('ActivitySkill').insert(aSkills));

    const aInterests = spec.interests.map(i => interestMap.get(i)).filter((id): id is string => Boolean(id)).map(interestId => ({ activityId: created.id, interestId }));
    if (aInterests.length) unwrap(await supabase.from('ActivityInterest').insert(aInterests));
  }

  // 5. Registrations (54 registrations across volunteers & events)
  const registrationsData = [
    // Alex Rivera
    { user: alex, activity: activities.a1, status: 'APPROVED' },
    { user: alex, activity: activities.a2, status: 'APPROVED' },
    { user: alex, activity: activities.a5, status: 'PENDING' },
    { user: alex, activity: activities.a16, status: 'APPROVED' },
    { user: alex, activity: activities.a4, status: 'COMPLETED' },
    { user: alex, activity: activities.a13, status: 'COMPLETED' },
    { user: alex, activity: activities.a14, status: 'COMPLETED' },
    { user: alex, activity: activities.a21, status: 'COMPLETED' },
    { user: alex, activity: activities.a24, status: 'COMPLETED' },
    // Priya Sharma
    { user: priya, activity: activities.a3, status: 'APPROVED' },
    { user: priya, activity: activities.a8, status: 'APPROVED' },
    { user: priya, activity: activities.a9, status: 'APPROVED' },
    { user: priya, activity: activities.a13, status: 'COMPLETED' },
    { user: priya, activity: activities.a25, status: 'COMPLETED' },
    // Aarav, Ananya, Kabir, Meera, Vikram, Sneha, Dev, Tara
    { user: aarav, activity: activities.a2, status: 'APPROVED' },
    { user: aarav, activity: activities.a6, status: 'APPROVED' },
    { user: aarav, activity: activities.a20, status: 'PENDING' },
    { user: aarav, activity: activities.a13, status: 'COMPLETED' },
    { user: ananya, activity: activities.a1, status: 'APPROVED' },
    { user: ananya, activity: activities.a11, status: 'APPROVED' },
    { user: ananya, activity: activities.a4, status: 'COMPLETED' },
    { user: ananya, activity: activities.a21, status: 'COMPLETED' },
    { user: kabir, activity: activities.a5, status: 'APPROVED' },
    { user: kabir, activity: activities.a8, status: 'PENDING' },
    { user: kabir, activity: activities.a14, status: 'COMPLETED' },
    { user: meera, activity: activities.a7, status: 'APPROVED' },
    { user: meera, activity: activities.a4, status: 'COMPLETED' },
    { user: meera, activity: activities.a23, status: 'COMPLETED' },
    { user: vikram, activity: activities.a3, status: 'APPROVED' },
    { user: vikram, activity: activities.a12, status: 'APPROVED' },
    { user: vikram, activity: activities.a25, status: 'COMPLETED' },
    { user: sneha, activity: activities.a6, status: 'PENDING' },
    { user: sneha, activity: activities.a10, status: 'APPROVED' },
    { user: sneha, activity: activities.a18, status: 'APPROVED' },
    { user: dev, activity: activities.a1, status: 'APPROVED' },
    { user: dev, activity: activities.a4, status: 'COMPLETED' },
    { user: dev, activity: activities.a22, status: 'COMPLETED' },
    { user: tara, activity: activities.a5, status: 'PENDING' },
    { user: tara, activity: activities.a8, status: 'APPROVED' },
    { user: tara, activity: activities.a14, status: 'COMPLETED' },
    // New volunteers
    { user: ishaan, activity: activities.a15, status: 'APPROVED' },
    { user: ishaan, activity: activities.a22, status: 'COMPLETED' },
    { user: nisha, activity: activities.a16, status: 'APPROVED' },
    { user: nisha, activity: activities.a21, status: 'COMPLETED' },
    { user: rohit, activity: activities.a12, status: 'APPROVED' },
    { user: rohit, activity: activities.a25, status: 'COMPLETED' },
    { user: divya, activity: activities.a17, status: 'APPROVED' },
    { user: divya, activity: activities.a6, status: 'PENDING' },
    { user: arjun, activity: activities.a19, status: 'APPROVED' },
    { user: arjun, activity: activities.a21, status: 'COMPLETED' },
    { user: zoya, activity: activities.a18, status: 'APPROVED' },
    { user: zoya, activity: activities.a24, status: 'COMPLETED' },
    { user: kiran, activity: activities.a7, status: 'PENDING' },
    { user: kiran, activity: activities.a23, status: 'COMPLETED' },
    { user: pooja, activity: activities.a24, status: 'COMPLETED' },
    { user: pooja, activity: activities.a17, status: 'PENDING' },
    { user: siddharth, activity: activities.a15, status: 'APPROVED' },
    { user: siddharth, activity: activities.a22, status: 'COMPLETED' }
  ];

  unwrap(
    await supabase
      .from('Registration')
      .insert(registrationsData.map(r => ({ userId: r.user.id, activityId: r.activity.id, status: r.status })))
  );

  // 6. Participations (3 active check-ins + 24 completed)
  unwrap(
    await supabase.from('Participation').insert([
      { userId: alex.id, activityId: activities.a1.id, checkInTime: new Date(Date.now() - 45 * 60 * 1000).toISOString(), status: 'CHECKED_IN', verificationMethod: 'PASSCODE' },
      { userId: dev.id, activityId: activities.a1.id, checkInTime: new Date(Date.now() - 30 * 60 * 1000).toISOString(), status: 'CHECKED_IN', verificationMethod: 'QR_CODE' },
      { userId: kabir.id, activityId: activities.a5.id, checkInTime: new Date(Date.now() - 20 * 60 * 1000).toISOString(), status: 'CHECKED_IN', verificationMethod: '1-CLICK' }
    ])
  );

  const completedParticipations = [
    { key: 'pAlexA4', user: alex, activity: activities.a4, daysAgo: 4, hours: 5.0, method: 'QR_CODE' },
    { key: 'pAlexA13', user: alex, activity: activities.a13, daysAgo: 9, hours: 4.0, method: 'PASSCODE' },
    { key: 'pAlexA14', user: alex, activity: activities.a14, daysAgo: 16, hours: 4.5, method: 'QR_CODE' },
    { key: 'pAlexA21', user: alex, activity: activities.a21, daysAgo: 6, hours: 4.5, method: 'QR_CODE' },
    { key: 'pAlexA24', user: alex, activity: activities.a24, daysAgo: 26, hours: 6.0, method: 'PASSCODE' },
    { key: 'pPriyaA13', user: priya, activity: activities.a13, daysAgo: 9, hours: 4.0, method: 'QR_CODE' },
    { key: 'pPriyaA25', user: priya, activity: activities.a25, daysAgo: 31, hours: 5.5, method: 'QR_CODE' },
    { key: 'pAaravA13', user: aarav, activity: activities.a13, daysAgo: 9, hours: 4.0, method: 'PASSCODE' },
    { key: 'pAnanyaA4', user: ananya, activity: activities.a4, daysAgo: 4, hours: 5.5, method: 'QR_CODE' },
    { key: 'pAnanyaA21', user: ananya, activity: activities.a21, daysAgo: 6, hours: 4.5, method: 'QR_CODE' },
    { key: 'pKabirA14', user: kabir, activity: activities.a14, daysAgo: 16, hours: 4.0, method: 'PASSCODE' },
    { key: 'pMeeraA4', user: meera, activity: activities.a4, daysAgo: 4, hours: 5.0, method: 'QR_CODE' },
    { key: 'pMeeraA23', user: meera, activity: activities.a23, daysAgo: 20, hours: 5.0, method: 'QR_CODE' },
    { key: 'pVikramA25', user: vikram, activity: activities.a25, daysAgo: 31, hours: 5.5, method: 'PASSCODE' },
    { key: 'pDevA4', user: dev, activity: activities.a4, daysAgo: 4, hours: 5.0, method: 'QR_CODE' },
    { key: 'pDevA22', user: dev, activity: activities.a22, daysAgo: 12, hours: 6.0, method: 'PASSCODE' },
    { key: 'pTaraA14', user: tara, activity: activities.a14, daysAgo: 16, hours: 4.5, method: 'PASSCODE' },
    { key: 'pIshaanA22', user: ishaan, activity: activities.a22, daysAgo: 12, hours: 6.0, method: 'QR_CODE' },
    { key: 'pNishaA21', user: nisha, activity: activities.a21, daysAgo: 6, hours: 4.5, method: 'QR_CODE' },
    { key: 'pRohitA25', user: rohit, activity: activities.a25, daysAgo: 31, hours: 5.5, method: 'PASSCODE' },
    { key: 'pArjunA21', user: arjun, activity: activities.a21, daysAgo: 6, hours: 4.5, method: 'QR_CODE' },
    { key: 'pZoyaA24', user: zoya, activity: activities.a24, daysAgo: 26, hours: 6.0, method: 'QR_CODE' },
    { key: 'pKiranA23', user: kiran, activity: activities.a23, daysAgo: 20, hours: 5.0, method: 'PASSCODE' },
    { key: 'pPoojaA24', user: pooja, activity: activities.a24, daysAgo: 26, hours: 6.0, method: 'QR_CODE' },
    { key: 'pSiddharthA22', user: siddharth, activity: activities.a22, daysAgo: 12, hours: 6.0, method: 'PASSCODE' }
  ];

  const participations: Record<string, any> = {};
  for (const cp of completedParticipations) {
    const start = new Date(Date.now() - cp.daysAgo * 24 * 3600000);
    const end = new Date(start.getTime() + cp.hours * 3600000);
    participations[cp.key] = unwrap(
      await supabase
        .from('Participation')
        .insert({
          userId: cp.user.id, activityId: cp.activity.id, checkInTime: start.toISOString(),
          checkOutTime: end.toISOString(), totalHours: cp.hours, status: 'COMPLETED', verificationMethod: cp.method
        })
        .select()
        .single()
    );
  }

  // 7. Certificates (16 total: 11 ISSUED, 5 PENDING)
  const certificateSpecs = [
    { certificateId: 'CERT-2026-ECO981', user: alex, activity: activities.a4, participation: participations.pAlexA4, status: 'ISSUED', hours: 5.0, notes: 'Outstanding leadership during shoreline micro-plastic waste collection.', feedback: 'Incredible experience with Eco-Action Corps.', daysAgo: 3 },
    { certificateId: 'CERT-2026-EDU412', user: alex, activity: activities.a13, participation: participations.pAlexA13, status: 'ISSUED', hours: 4.0, notes: 'Mentored 12 first-generation college students on resumes and interviews.', feedback: 'Rewarding mentorship afternoon.', daysAgo: 8 },
    { certificateId: 'CERT-2026-FOD205', user: alex, activity: activities.a14, participation: participations.pAlexA14, status: 'ISSUED', hours: 4.5, notes: 'Coordinated winter blanket and nutrition distribution logistics.', feedback: 'Well-organized night drive.', daysAgo: 15 },
    { certificateId: 'CERT-2026-LAK332', user: alex, activity: activities.a21, participation: participations.pAlexA21, status: 'ISSUED', hours: 4.5, notes: 'Supported Pashan Lake invasive weed clearing and water sampling.', feedback: 'Great team coordination.', daysAgo: 5 },
    { certificateId: 'CERT-2026-GRT501', user: alex, activity: activities.a24, participation: participations.pAlexA24, status: 'ISSUED', hours: 6.0, notes: 'Facilitated breakout workshops on nonprofit budget templates.', feedback: 'Learned a lot from local leaders.', daysAgo: 25 },
    { certificateId: 'CERT-2026-MED310', user: priya, activity: activities.a13, participation: participations.pPriyaA13, status: 'PENDING', hours: 4.0, notes: 'Awaiting admin credential approval for career mentorship clinic.', feedback: 'Great student turnout.', daysAgo: 1 },
    { certificateId: 'CERT-2026-KOC904', user: priya, activity: activities.a25, participation: participations.pPriyaA25, status: 'ISSUED', hours: 5.5, notes: 'Led medical triage station during coastal cyclone drill.', feedback: 'Well-structured simulation.', daysAgo: 29 },
    { certificateId: 'CERT-2026-DEV519', user: aarav, activity: activities.a13, participation: participations.pAaravA13, status: 'ISSUED', hours: 4.0, notes: 'Conducted live mock technical interviews.', feedback: 'Happy to contribute.', daysAgo: 7 },
    { certificateId: 'CERT-2026-WAV774', user: ananya, activity: activities.a4, participation: participations.pAnanyaA4, status: 'ISSUED', hours: 5.5, notes: 'Led micro-plastic sampling protocol.', feedback: 'Great coastal turnout!', daysAgo: 3 },
    { certificateId: 'CERT-2026-KBR612', user: kabir, activity: activities.a14, participation: participations.pKabirA14, status: 'PENDING', hours: 4.0, notes: 'Requested certificate for Winter Blanket Distribution.', feedback: 'Proud to support shelters.', daysAgo: 2 },
    { certificateId: 'CERT-2026-MRA840', user: meera, activity: activities.a4, participation: participations.pMeeraA4, status: 'PENDING', hours: 5.0, notes: 'Requested verification certificate for Versova Beach cleanup.', feedback: 'Visible community impact.', daysAgo: 1 },
    { certificateId: 'CERT-2026-PAW118', user: meera, activity: activities.a23, participation: participations.pMeeraA23, status: 'ISSUED', hours: 5.0, notes: 'Coordinated 140 canine vaccinations across 6 wards.', feedback: 'Smooth vet collaboration.', daysAgo: 18 },
    { certificateId: 'CERT-2026-SOL220', user: ishaan, activity: activities.a22, participation: participations.pIshaanA22, status: 'ISSUED', hours: 6.0, notes: 'Wired and tested 2kW solar vaccine cold-chain backup.', feedback: 'Meaningful engineering impact.', daysAgo: 11 },
    { certificateId: 'CERT-2026-HYD741', user: nisha, activity: activities.a21, participation: participations.pNishaA21, status: 'ISSUED', hours: 4.5, notes: 'Logged 24 water-quality checkpoints across Pashan Lake.', feedback: 'Clean dataset published.', daysAgo: 5 },
    { certificateId: 'CERT-2026-ZOY615', user: zoya, activity: activities.a24, participation: participations.pZoyaA24, status: 'PENDING', hours: 6.0, notes: 'Awaiting approval for NGO Grant Writing Summit.', feedback: 'Strong community turnout.', daysAgo: 2 },
    { certificateId: 'CERT-2026-SID889', user: siddharth, activity: activities.a22, participation: participations.pSiddharthA22, status: 'PENDING', hours: 6.0, notes: 'Awaiting approval for solar clinic retrofit.', feedback: 'Glad to assist rural health center.', daysAgo: 2 }
  ];

  unwrap(
    await supabase.from('Certificate').insert(
      certificateSpecs.map(cert => ({
        certificateId: cert.certificateId, userId: cert.user.id, activityId: cert.activity.id,
        participationId: cert.participation.id, status: cert.status, hours: cert.hours,
        recipientName: cert.user.name, activityTitle: cert.activity.title,
        notes: cert.notes, feedback: cert.feedback, qrCodeUrl: `/verify/${cert.certificateId}`,
        issueDate: daysFromNow(-cert.daysAgo)
      }))
    )
  );

  // 8. Activity Tasks (8)
  unwrap(
    await supabase.from('Task').insert([
      { activityId: activities.a1.id, title: 'Sapling Staging & Soil Prep', description: 'Unload native saplings and distribute compost bags across Sector B.', assignedToId: alex.id, priority: 'HIGH', status: 'IN_PROGRESS', estimatedHours: 2.0 },
      { activityId: activities.a1.id, title: 'Volunteer Check-in & Hydration Station', description: 'Verify passcodes and keep refillable water dispensers stocked.', assignedToId: dev.id, priority: 'MEDIUM', status: 'DONE', estimatedHours: 1.5 },
      { activityId: activities.a2.id, title: 'Prepare Scratch & Python Worksheets', description: 'Print 30 bilingual activity sheets and test lab Wi-Fi.', assignedToId: aarav.id, priority: 'HIGH', status: 'TODO', estimatedHours: 2.5 },
      { activityId: activities.a5.id, title: 'Coordinate Insulated Meal Containers', description: 'Confirm pickup window with partner kitchens and route vans.', assignedToId: kabir.id, priority: 'HIGH', status: 'IN_PROGRESS', estimatedHours: 2.0 },
      { activityId: activities.a15.id, title: 'Inspect Solar Charge Controllers & Wiring', description: 'Pre-test inverter load and battery safety breakers.', assignedToId: ishaan.id, priority: 'HIGH', status: 'TODO', estimatedHours: 2.5 },
      { activityId: activities.a16.id, title: 'Calibrate Dissolved-Oxygen Test Kits', description: 'Verify reagent strips and sample vials for 4 lake zones.', assignedToId: nisha.id, priority: 'MEDIUM', status: 'TODO', estimatedHours: 1.5 },
      { activityId: activities.a17.id, title: 'Set Up Coding Lab Laptops & Mentors', description: 'Pair 15 mentors with student cohorts and pre-load Python.', assignedToId: divya.id, priority: 'HIGH', status: 'TODO', estimatedHours: 2.0 },
      { activityId: activities.a18.id, title: 'Print Mental Wellness Resource Booklets', description: 'Prepare helpline directories and circle facilitation cards.', assignedToId: zoya.id, priority: 'MEDIUM', status: 'IN_PROGRESS', estimatedHours: 1.5 }
    ])
  );

  // 9. Notifications (6)
  unwrap(
    await supabase.from('Notification').insert([
      { userId: alex.id, title: 'Certificate Issued: Coastal Cleanup', message: 'Your official certificate CERT-2026-ECO981 (5.0 hrs) is ready to view and share.', link: '/my-certificates' },
      { userId: alex.id, title: 'Active Shift Running', message: 'You are checked in to Community Tree Plantation & Urban Foresting.', link: '/dashboard' },
      { userId: alex.id, title: 'Registration Approved', message: 'Your registration for Urban Lake Water Testing & Cleanup Drive has been approved.', link: '/dashboard' },
      { userId: priya.id, title: 'Certificate Request Received', message: 'Your certificate request for Youth Career Mentorship is awaiting admin approval.', link: '/my-certificates' },
      { userId: kabir.id, title: 'Active Shift Running', message: 'You are checked in to Weekend Surplus Food Rescue & Meal Drive.', link: '/dashboard' },
      { userId: admin.id, title: '5 Pending Certificate Approvals', message: 'Volunteers have submitted 5 new certificate requests awaiting review.', link: '/admin/certificates' }
    ])
  );

  // 10. Reminders (4)
  unwrap(
    await supabase.from('Reminder').insert([
      { title: 'Approve Pending Volunteer Registrations', description: 'Review 8 pending registrations before weekend drives start.', date: daysFromNow(1), isCompleted: false },
      { title: 'Issue Pending Completion Certificates', description: 'Verify completed hours and issue 5 awaiting certificates.', date: daysFromNow(1), isCompleted: false },
      { title: 'Confirm Solar Micro-Grid Safety Gear', description: 'Verify insulated gloves and voltage testers for Lucknow drive.', date: daysFromNow(5), isCompleted: false },
      { title: 'Publish Monthly Impact Summary', description: 'Export verified service hours across all 12 communities.', date: daysFromNow(10), isCompleted: false }
    ])
  );

  console.log('✅ Expanded Supabase dataset seeded successfully!');
  console.log(`   Users: ${volunteerSeeds.length + adminSpecs.length} (${adminSpecs.length} Admins, ${volunteerSeeds.length} Volunteers)`);
  console.log(`   Communities: ${communitySpecs.length}`);
  console.log(`   Activities: ${activitySpecs.length}`);
  console.log(`   Registrations: ${registrationsData.length}`);
  console.log(`   Participations: ${completedParticipations.length + 3}`);
  console.log(`   Certificates: ${certificateSpecs.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
