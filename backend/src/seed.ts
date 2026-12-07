import 'dotenv/config';
import bcrypt from 'bcrypt';
import supabase, { unwrap } from './utils/supabase';

async function clearTable(table: string) {
  unwrap(await supabase.from(table).delete().neq('id', ''));
}

async function main() {
  console.log('Seeding Supabase with ServeSphere communities, activities, volunteers, attendance, and certificates...');

  const adminPassword = await bcrypt.hash('Admin@12345', 10);
  const volPassword = await bcrypt.hash('Volunteer@12345', 10);

  // 1. Upsert Admins
  const admin = unwrap(
    await supabase
      .from('User')
      .upsert(
        {
          email: 'admin@servesphere.demo',
          passwordHash: adminPassword,
          name: 'Dr. Sarah Jenkins',
          organization: 'ServeSphere Foundation & Community Network',
          globalRole: 'ADMIN',
          city: 'Mumbai',
          phone: '+91 98201 11223',
          bio: 'Director of Civic Mobilization and Volunteer Accreditation at ServeSphere Foundation.'
        },
        { onConflict: 'email' }
      )
      .select()
      .single()
  );

  const admin2 = unwrap(
    await supabase
      .from('User')
      .upsert(
        {
          email: 'rohan.mehta@servesphere.demo',
          passwordHash: adminPassword,
          name: 'Rohan Mehta',
          organization: 'ServeSphere Regional Operations',
          globalRole: 'ADMIN',
          city: 'Pune',
          phone: '+91 98220 44556',
          bio: 'Regional Program Coordinator overseeing urban sustainability and disaster relief communities.'
        },
        { onConflict: 'email' }
      )
      .select()
      .single()
  );

  // 2. Demo Volunteers
  const volunteerSeeds = [
    {
      email: 'volunteer@servesphere.demo',
      name: 'Alex Rivera',
      city: 'Delhi',
      phone: '+91 98110 22334',
      organization: 'Delhi Youth Climate Collective',
      bio: 'Passionate about environmental sustainability, education outreach, and youth mentoring.',
      skills: ['Environmental Conservation', 'Teaching & Mentoring', 'Event Logistics'],
      interests: ['Climate Action', 'Youth Education', 'Food Security']
    },
    {
      email: 'priya.sharma@servesphere.demo',
      name: 'Priya Sharma',
      city: 'Bengaluru',
      phone: '+91 98450 33445',
      organization: 'Bengaluru First Responders',
      bio: 'Healthcare volunteer and certified emergency response coordinator.',
      skills: ['First Aid & CPR', 'Disaster Triage', 'Community Outreach'],
      interests: ['Healthcare & Relief', 'Senior Care', 'Digital Literacy']
    },
    {
      email: 'aarav.patel@servesphere.demo',
      name: 'Aarav Patel',
      city: 'Ahmedabad',
      phone: '+91 98250 55667',
      organization: 'Gujarat Civic Tech',
      bio: 'Full-stack engineer volunteering weekends to teach coding and build civic tools.',
      skills: ['Python & Web Dev', 'Teaching & Mentoring'],
      interests: ['Digital Literacy', 'Civic Tech', 'Youth Education']
    },
    {
      email: 'ananya.iyer@servesphere.demo',
      name: 'Ananya Iyer',
      city: 'Chennai',
      phone: '+91 98400 66778',
      organization: 'Marina Coastal Care',
      bio: 'Marine biology graduate leading weekend coastal cleanups and plastic audits.',
      skills: ['Environmental Conservation', 'Photography & Media'],
      interests: ['Climate Action', 'Animal Welfare']
    },
    {
      email: 'kabir.khan@servesphere.demo',
      name: 'Kabir Khan',
      city: 'Mumbai',
      phone: '+91 98210 77889',
      organization: 'Mumbai Zero Hunger',
      bio: 'Logistics lead coordinating surplus food rescue and community kitchen drives.',
      skills: ['Event Logistics', 'Community Outreach'],
      interests: ['Food Security', 'Senior Care']
    },
    {
      email: 'meera.nair@servesphere.demo',
      name: 'Meera Nair',
      city: 'Hyderabad',
      phone: '+91 98490 88990',
      organization: 'Deccan Paws Rescue',
      bio: 'Animal welfare advocate assisting with vaccination drives and foster care.',
      skills: ['Veterinary Care', 'Community Outreach'],
      interests: ['Animal Welfare', 'Climate Action']
    },
    {
      email: 'vikram.singh@servesphere.demo',
      name: 'Vikram Singh',
      city: 'Jaipur',
      phone: '+91 98290 99001',
      organization: 'Rajasthan Relief Squad',
      bio: 'Former NCC cadet trained in flood evacuation, triage, and emergency shelter setup.',
      skills: ['Disaster Triage', 'First Aid & CPR', 'Event Logistics'],
      interests: ['Healthcare & Relief', 'Civic Tech']
    },
    {
      email: 'sneha.das@servesphere.demo',
      name: 'Sneha Das',
      city: 'Kolkata',
      phone: '+91 98300 10203',
      organization: 'Bengal Inclusive Learning',
      bio: 'Special educator fluent in Indian Sign Language supporting accessible learning.',
      skills: ['Sign Language', 'Teaching & Mentoring'],
      interests: ['Youth Education', 'Digital Literacy', 'Senior Care']
    },
    {
      email: 'dev.kapoor@servesphere.demo',
      name: 'Dev Kapoor',
      city: 'Mumbai',
      phone: '+91 98190 20304',
      organization: 'Urban Forest Initiative',
      bio: 'Landscape architect designing Miyawaki mini-forests across urban neighborhoods.',
      skills: ['Environmental Conservation', 'Event Logistics'],
      interests: ['Climate Action', 'Civic Tech']
    },
    {
      email: 'tara.desai@servesphere.demo',
      name: 'Tara Desai',
      city: 'Pune',
      phone: '+91 98230 30405',
      organization: 'Pune Community Care',
      bio: 'Medical student volunteering at mobile health camps and blood donation drives.',
      skills: ['First Aid & CPR', 'Community Outreach'],
      interests: ['Healthcare & Relief', 'Food Security']
    }
  ];

  // Clear dependent tables in reverse dependency order
  await clearTable('Notification');
  await clearTable('Task');
  await clearTable('Certificate');
  await clearTable('Participation');
  await clearTable('Registration');
  await clearTable('ActivitySkill');
  await clearTable('ActivityInterest');
  await clearTable('ActivityRole');
  await clearTable('Activity');
  await clearTable('GroupMember');
  await clearTable('Group');
  await clearTable('UserSkill');
  await clearTable('UserInterest');

  const skillNames = [
    'First Aid & CPR',
    'Environmental Conservation',
    'Teaching & Mentoring',
    'Python & Web Dev',
    'Event Logistics',
    'Community Outreach',
    'Sign Language',
    'Photography & Media',
    'Veterinary Care',
    'Disaster Triage'
  ];
  const interestNames = [
    'Climate Action',
    'Youth Education',
    'Healthcare & Relief',
    'Animal Welfare',
    'Digital Literacy',
    'Senior Care',
    'Civic Tech',
    'Food Security'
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

    const uSkills = v.skills
      .map(sName => skillMap.get(sName))
      .filter((id): id is string => Boolean(id))
      .map(skillId => ({ userId: user.id, skillId }));
    if (uSkills.length) unwrap(await supabase.from('UserSkill').insert(uSkills));

    const uInterests = v.interests
      .map(iName => interestMap.get(iName))
      .filter((id): id is string => Boolean(id))
      .map(interestId => ({ userId: user.id, interestId }));
    if (uInterests.length) unwrap(await supabase.from('UserInterest').insert(uInterests));
  }

  const alex = users['volunteer@servesphere.demo'];
  const priya = users['priya.sharma@servesphere.demo'];
  const aarav = users['aarav.patel@servesphere.demo'];
  const ananya = users['ananya.iyer@servesphere.demo'];
  const kabir = users['kabir.khan@servesphere.demo'];
  const meera = users['meera.nair@servesphere.demo'];
  const vikram = users['vikram.singh@servesphere.demo'];
  const sneha = users['sneha.das@servesphere.demo'];
  const dev = users['dev.kapoor@servesphere.demo'];
  const tara = users['tara.desai@servesphere.demo'];

  // 3. Create 8 Communities
  const communitySpecs = [
    {
      key: 'eco',
      name: 'Eco-Action Corps Mumbai',
      description: 'Dedicated to urban afforestation, coastal cleanup, circular economy initiatives, and climate education across Maharashtra.',
      category: 'Environment',
      joinCode: 'ECO2026',
      isPrivate: false,
      creatorId: admin.id,
      members: [alex, ananya, dev, kabir, tara]
    },
    {
      key: 'redcross',
      name: 'Red Cross Emergency Response Chapter',
      description: 'First responders, medical relief camps, disaster triage drills, and emergency blood donation mobilization.',
      category: 'Healthcare',
      joinCode: 'RED2026',
      isPrivate: true,
      creatorId: admin.id,
      members: [priya, vikram, tara]
    },
    {
      key: 'tech',
      name: 'Tech for Good & Digital Literacy Hub',
      description: 'Bridging the educational gap by teaching computer programming, AI tools, and cyber safety to under-resourced schools.',
      category: 'Education',
      joinCode: 'TECH4G',
      isPrivate: false,
      creatorId: admin2.id,
      members: [alex, priya, aarav, sneha]
    },
    {
      key: 'paws',
      name: 'Paws & Claws Animal Rescue Network',
      description: 'Coordinating street animal vaccination drives, emergency rescues, shelter enrichment, and community adoption fairs.',
      category: 'Animal Welfare',
      joinCode: 'PAWS26',
      isPrivate: false,
      creatorId: admin.id,
      members: [meera, ananya, sneha, dev]
    },
    {
      key: 'food',
      name: 'Civic Food & Zero-Hunger Collective',
      description: 'Rescuing surplus event meals and distributing fresh, nutritious community kits to underserved neighborhoods.',
      category: 'Youth & Community',
      joinCode: 'FOOD26',
      isPrivate: false,
      creatorId: admin.id,
      members: [alex, kabir, tara, aarav]
    },
    {
      key: 'wave',
      name: 'Coastal Guardians & Marine Watch',
      description: 'Mangrove restoration, shoreline micro-plastic audits, and marine biodiversity monitoring.',
      category: 'Environment',
      joinCode: 'WAVE26',
      isPrivate: true,
      creatorId: admin2.id,
      members: [ananya, dev, meera]
    },
    {
      key: 'silver',
      name: 'SilverCare Senior Companionship Guild',
      description: 'Weekly home visits, digital banking literacy, and wellness check-ins for elderly citizens.',
      category: 'Healthcare',
      joinCode: 'CARE26',
      isPrivate: false,
      creatorId: admin.id,
      members: [priya, sneha, kabir, tara]
    },
    {
      key: 'relief',
      name: 'Rapid Flood & Disaster Relief Unit',
      description: 'Trained emergency readiness volunteers for monsoon flood response, supply airlifts, and relief camps.',
      category: 'Disaster Response',
      joinCode: 'RELIEF',
      isPrivate: true,
      creatorId: admin2.id,
      members: [vikram, priya, kabir]
    }
  ];

  const communities: Record<string, any> = {};
  for (const c of communitySpecs) {
    const created = unwrap(
      await supabase
        .from('Group')
        .insert({
          name: c.name,
          description: c.description,
          category: c.category,
          joinCode: c.joinCode,
          isPrivate: c.isPrivate,
          creatorId: c.creatorId
        })
        .select()
        .single()
    );
    communities[c.key] = created;

    const memberRows = [
      { groupId: created.id, userId: c.creatorId, role: 'ADMIN', status: 'ACTIVE' },
      ...c.members
        .filter(m => m.id !== c.creatorId)
        .map(m => ({ groupId: created.id, userId: m.id, role: 'MEMBER', status: 'ACTIVE' }))
    ];
    unwrap(await supabase.from('GroupMember').insert(memberRows));
  }

  const daysFromNow = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

  // 4. Create 14 Activities
  const activitySpecs = [
    {
      key: 'a1',
      title: 'Community Tree Plantation & Urban Foresting',
      description: 'Plant 1,000 native saplings in the local ecological park and build Miyawaki green pockets towards carbon neutrality.',
      category: 'Environment',
      date: daysFromNow(2),
      startTime: '08:30',
      endTime: '12:30',
      location: 'Central Biodiversity Park, Mumbai',
      capacity: 50,
      checkInCode: 'ECOTREE',
      objectives: 'Promote urban greenery, prevent soil erosion, engage youth in climate action.',
      requirements: 'Wear comfortable clothing and closed footwear. Gardening gloves and tools provided.',
      status: 'PUBLISHED',
      organizerId: admin.id,
      groupId: communities.eco.id,
      skills: ['Environmental Conservation', 'Event Logistics'],
      interests: ['Climate Action']
    },
    {
      key: 'a2',
      title: 'Rural Digital Literacy & Coding Camp',
      description: 'Teach basic computer operation, safe internet browsing, and block programming to underprivileged high school students.',
      category: 'Education',
      date: daysFromNow(8),
      startTime: '10:00',
      endTime: '15:00',
      location: 'Vivekananda Community Center, Pune',
      capacity: 25,
      checkInCode: 'CODE26',
      objectives: 'Bridge the rural-urban digital divide and introduce practical tech skills.',
      requirements: 'Basic proficiency in computer skills. Teaching materials provided.',
      status: 'PUBLISHED',
      organizerId: admin2.id,
      groupId: null,
      skills: ['Teaching & Mentoring', 'Python & Web Dev'],
      interests: ['Digital Literacy', 'Youth Education']
    },
    {
      key: 'a3',
      title: 'Disaster First-Aid & Triage Emergency Drill',
      description: 'Intensive simulation drill covering trauma triage, CPR certification standards, and mass casualty emergency response.',
      category: 'Healthcare',
      date: daysFromNow(6),
      startTime: '09:00',
      endTime: '16:00',
      location: 'Red Cross Trauma Training Center, Mumbai',
      capacity: 20,
      checkInCode: 'TRIAGE',
      objectives: 'Train certified first-response teams for disaster situations.',
      requirements: 'Exclusive to Red Cross Chapter members. Medical gloves & triage kit provided.',
      status: 'PUBLISHED',
      organizerId: admin.id,
      groupId: communities.redcross.id,
      skills: ['First Aid & CPR', 'Disaster Triage'],
      interests: ['Healthcare & Relief']
    },
    {
      key: 'a4',
      title: 'Coastal Cleanup & Marine Conservation Workshop',
      description: 'Collected over 450kg of ocean plastics and micro-waste along the shoreline, followed by waste segregation.',
      category: 'Environment',
      date: daysFromNow(-4),
      startTime: '07:00',
      endTime: '12:00',
      location: 'Versova Beachfront, Mumbai',
      capacity: 40,
      checkInCode: 'OCEAN4',
      objectives: 'Protect marine habitats, raise awareness regarding single-use plastics.',
      requirements: 'Volunteers collected waste and recorded micro-plastic survey metrics.',
      status: 'COMPLETED',
      organizerId: admin.id,
      groupId: communities.eco.id,
      skills: ['Environmental Conservation'],
      interests: ['Climate Action']
    },
    {
      key: 'a5',
      title: 'Weekend Surplus Food Rescue & Meal Drive',
      description: 'Collect, quality-check, and distribute 600 freshly packed warm meals across transit shelters and night schools.',
      category: 'Youth & Community',
      date: daysFromNow(4),
      startTime: '17:30',
      endTime: '21:00',
      location: 'Dadar Community Kitchen, Mumbai',
      capacity: 30,
      checkInCode: 'MEAL26',
      objectives: 'Eliminate edible food waste while delivering dignified nutrition.',
      requirements: 'Food-safe gloves and hairnets supplied on-site.',
      status: 'PUBLISHED',
      organizerId: admin.id,
      groupId: communities.food.id,
      skills: ['Event Logistics', 'Community Outreach'],
      interests: ['Food Security']
    },
    {
      key: 'a6',
      title: 'Python & AI Foundations Bootcamp for Teens',
      description: 'Hands-on weekend workshop introducing Python scripting and safe AI literacy to 60 government school students.',
      category: 'Education',
      date: daysFromNow(10),
      startTime: '09:30',
      endTime: '14:30',
      location: 'Koramangala Innovation Lab, Bengaluru',
      capacity: 35,
      checkInCode: 'PYAI26',
      objectives: 'Spark STEM careers and build logical problem-solving skills.',
      requirements: 'Bring a laptop if available; lab workstations are provided.',
      status: 'PUBLISHED',
      organizerId: admin2.id,
      groupId: communities.tech.id,
      skills: ['Python & Web Dev', 'Teaching & Mentoring'],
      interests: ['Digital Literacy', 'Civic Tech']
    },
    {
      key: 'a7',
      title: 'Neighborhood Animal Vaccination & Adoption Fair',
      description: 'Partner with certified vets to administer anti-rabies shots, microchip strays, and host pet adoptions.',
      category: 'Animal Welfare',
      date: daysFromNow(5),
      startTime: '08:00',
      endTime: '13:00',
      location: 'Jubilee Hills Park Pavilion, Hyderabad',
      capacity: 30,
      checkInCode: 'PAW206',
      objectives: 'Ensure humane street animal care and boost responsible pet adoption.',
      requirements: 'Comfortable handling dogs/cats or assisting with registration desk.',
      status: 'PUBLISHED',
      organizerId: admin.id,
      groupId: communities.paws.id,
      skills: ['Veterinary Care', 'Community Outreach'],
      interests: ['Animal Welfare']
    },
    {
      key: 'a8',
      title: 'Mobile Blood Donation & Health Screening Camp',
      description: 'Open community health check-up camp offering BP, glucose screening, and voluntary blood donation.',
      category: 'Healthcare',
      date: daysFromNow(12),
      startTime: '09:00',
      endTime: '15:00',
      location: 'Indira Nagar Civic Hall, Bengaluru',
      capacity: 45,
      checkInCode: 'BLOOD1',
      objectives: 'Support local blood banks and provide free preventive screenings.',
      requirements: 'Open to all registered volunteers for crowd & donor hospitality.',
      status: 'PUBLISHED',
      organizerId: admin.id,
      groupId: null,
      skills: ['First Aid & CPR', 'Community Outreach'],
      interests: ['Healthcare & Relief']
    },
    {
      key: 'a9',
      title: 'Senior Citizens Smartphone & Scam-Safety Clinic',
      description: 'One-on-one patient mentoring helping senior citizens use UPI safely, video-call family, and spot phishing.',
      category: 'Youth & Community',
      date: daysFromNow(7),
      startTime: '11:00',
      endTime: '14:00',
      location: 'Bandra Senior Citizens Club, Mumbai',
      capacity: 25,
      checkInCode: 'SILV26',
      objectives: 'Empower elderly residents with digital independence and fraud protection.',
      requirements: 'Patience and clear communication; bilingual volunteers welcome.',
      status: 'PUBLISHED',
      organizerId: admin.id,
      groupId: communities.silver.id,
      skills: ['Teaching & Mentoring', 'Community Outreach'],
      interests: ['Senior Care', 'Digital Literacy']
    },
    {
      key: 'a10',
      title: 'Inclusive Sign Language Storytelling Day',
      description: 'Interactive bilingual storytelling and art workshop designed for deaf and hard-of-hearing elementary students.',
      category: 'Education',
      date: daysFromNow(14),
      startTime: '10:30',
      endTime: '14:30',
      location: 'Salt Lake Cultural Center, Kolkata',
      capacity: 20,
      checkInCode: 'SIGN26',
      objectives: 'Foster inclusive arts education and community belonging.',
      requirements: 'Sign language knowledge helpful; orientation provided at 10:00.',
      status: 'PUBLISHED',
      organizerId: admin2.id,
      groupId: null,
      skills: ['Sign Language', 'Teaching & Mentoring'],
      interests: ['Youth Education']
    },
    {
      key: 'a11',
      title: 'Mangrove Sapling Nursery & Tidal Audit',
      description: 'Restore coastal mangrove buffers and log salinity/biodiversity measurements with marine researchers.',
      category: 'Environment',
      date: daysFromNow(16),
      startTime: '06:30',
      endTime: '11:00',
      location: 'Ennore Creek Sanctuary, Chennai',
      capacity: 25,
      checkInCode: 'MANG26',
      objectives: 'Strengthen natural flood barriers and coastal carbon sinks.',
      requirements: 'Exclusive to Coastal Guardians members; waders provided.',
      status: 'PUBLISHED',
      organizerId: admin2.id,
      groupId: communities.wave.id,
      skills: ['Environmental Conservation', 'Photography & Media'],
      interests: ['Climate Action']
    },
    {
      key: 'a12',
      title: 'Monsoon Flood Kit Packing & Shelter Logistics',
      description: 'Assemble 400 waterproof emergency relief kits with solar lanterns, ORS, dry rations, and first-aid pouches.',
      category: 'Disaster Response',
      date: daysFromNow(9),
      startTime: '09:00',
      endTime: '14:00',
      location: 'Jaipur Civil Defense Depot, Jaipur',
      capacity: 30,
      checkInCode: 'KIT400',
      objectives: 'Pre-position emergency supplies before peak monsoon season.',
      requirements: 'Exclusive to Rapid Relief Unit members.',
      status: 'PUBLISHED',
      organizerId: admin2.id,
      groupId: communities.relief.id,
      skills: ['Event Logistics', 'Disaster Triage'],
      interests: ['Healthcare & Relief']
    },
    {
      key: 'a13',
      title: 'Youth Career Mentorship & Resume Clinic',
      description: 'Guided first-generation college students on portfolio building, mock interviews, and scholarship essays.',
      category: 'Education',
      date: daysFromNow(-9),
      startTime: '10:00',
      endTime: '14:00',
      location: 'Connaught Place Youth Hub, Delhi',
      capacity: 35,
      checkInCode: 'CAREER',
      objectives: 'Accelerate career readiness for 120 undergraduate students.',
      requirements: 'Completed with 98% student satisfaction score.',
      status: 'COMPLETED',
      organizerId: admin2.id,
      groupId: communities.tech.id,
      skills: ['Teaching & Mentoring', 'Python & Web Dev'],
      interests: ['Youth Education', 'Digital Literacy']
    },
    {
      key: 'a14',
      title: 'Winter Blanket & Nutrition Kit Distribution',
      description: 'Distributed 350 thermal blankets and high-protein ration packs across railway shelter zones.',
      category: 'Youth & Community',
      date: daysFromNow(-16),
      startTime: '18:00',
      endTime: '22:00',
      location: 'Old Delhi Shelter Corridor, Delhi',
      capacity: 30,
      checkInCode: 'WARM16',
      objectives: 'Provide urgent cold-weather relief for unhoused families.',
      requirements: 'Completed outreach operation.',
      status: 'COMPLETED',
      organizerId: admin.id,
      groupId: communities.food.id,
      skills: ['Event Logistics', 'Community Outreach'],
      interests: ['Food Security']
    }
  ];

  const activities: Record<string, any> = {};
  for (const spec of activitySpecs) {
    const created = unwrap(
      await supabase
        .from('Activity')
        .insert({
          title: spec.title,
          description: spec.description,
          category: spec.category,
          date: spec.date,
          startTime: spec.startTime,
          endTime: spec.endTime,
          location: spec.location,
          capacity: spec.capacity,
          checkInCode: spec.checkInCode,
          objectives: spec.objectives,
          requirements: spec.requirements,
          status: spec.status,
          organizerId: spec.organizerId,
          groupId: spec.groupId
        })
        .select()
        .single()
    );
    activities[spec.key] = created;

    const aSkills = spec.skills
      .map(sName => skillMap.get(sName))
      .filter((id): id is string => Boolean(id))
      .map(skillId => ({ activityId: created.id, skillId }));
    if (aSkills.length) unwrap(await supabase.from('ActivitySkill').insert(aSkills));

    const aInterests = spec.interests
      .map(iName => interestMap.get(iName))
      .filter((id): id is string => Boolean(id))
      .map(interestId => ({ activityId: created.id, interestId }));
    if (aInterests.length) unwrap(await supabase.from('ActivityInterest').insert(aInterests));
  }

  // 5. Registrations
  const registrationsData = [
    { user: alex, activity: activities.a1, status: 'APPROVED' },
    { user: alex, activity: activities.a2, status: 'APPROVED' },
    { user: alex, activity: activities.a5, status: 'PENDING' },
    { user: alex, activity: activities.a4, status: 'COMPLETED' },
    { user: alex, activity: activities.a13, status: 'COMPLETED' },
    { user: alex, activity: activities.a14, status: 'COMPLETED' },
    { user: priya, activity: activities.a3, status: 'APPROVED' },
    { user: priya, activity: activities.a8, status: 'APPROVED' },
    { user: priya, activity: activities.a9, status: 'APPROVED' },
    { user: priya, activity: activities.a13, status: 'COMPLETED' },
    { user: aarav, activity: activities.a2, status: 'APPROVED' },
    { user: aarav, activity: activities.a6, status: 'APPROVED' },
    { user: aarav, activity: activities.a13, status: 'COMPLETED' },
    { user: ananya, activity: activities.a1, status: 'APPROVED' },
    { user: ananya, activity: activities.a4, status: 'COMPLETED' },
    { user: ananya, activity: activities.a11, status: 'APPROVED' },
    { user: kabir, activity: activities.a5, status: 'APPROVED' },
    { user: kabir, activity: activities.a14, status: 'COMPLETED' },
    { user: kabir, activity: activities.a8, status: 'PENDING' },
    { user: meera, activity: activities.a7, status: 'APPROVED' },
    { user: meera, activity: activities.a4, status: 'COMPLETED' },
    { user: vikram, activity: activities.a3, status: 'APPROVED' },
    { user: vikram, activity: activities.a12, status: 'APPROVED' },
    { user: sneha, activity: activities.a6, status: 'PENDING' },
    { user: sneha, activity: activities.a10, status: 'APPROVED' },
    { user: dev, activity: activities.a1, status: 'APPROVED' },
    { user: dev, activity: activities.a4, status: 'COMPLETED' },
    { user: tara, activity: activities.a5, status: 'PENDING' },
    { user: tara, activity: activities.a8, status: 'APPROVED' },
    { user: tara, activity: activities.a14, status: 'COMPLETED' }
  ];

  unwrap(
    await supabase
      .from('Registration')
      .insert(registrationsData.map(r => ({ userId: r.user.id, activityId: r.activity.id, status: r.status })))
  );

  // 6. Participations
  unwrap(
    await supabase.from('Participation').insert([
      {
        userId: alex.id,
        activityId: activities.a1.id,
        checkInTime: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
        status: 'CHECKED_IN',
        verificationMethod: 'PASSCODE'
      },
      {
        userId: dev.id,
        activityId: activities.a1.id,
        checkInTime: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        status: 'CHECKED_IN',
        verificationMethod: 'QR_CODE'
      }
    ])
  );

  const completedParticipations = [
    { key: 'pAlexA4', user: alex, activity: activities.a4, daysAgo: 4, hours: 5.0, method: 'QR_CODE' },
    { key: 'pAlexA13', user: alex, activity: activities.a13, daysAgo: 9, hours: 4.0, method: 'PASSCODE' },
    { key: 'pAlexA14', user: alex, activity: activities.a14, daysAgo: 16, hours: 4.5, method: 'QR_CODE' },
    { key: 'pPriyaA13', user: priya, activity: activities.a13, daysAgo: 9, hours: 4.0, method: 'QR_CODE' },
    { key: 'pAaravA13', user: aarav, activity: activities.a13, daysAgo: 9, hours: 4.0, method: 'PASSCODE' },
    { key: 'pAnanyaA4', user: ananya, activity: activities.a4, daysAgo: 4, hours: 5.5, method: 'QR_CODE' },
    { key: 'pKabirA14', user: kabir, activity: activities.a14, daysAgo: 16, hours: 4.0, method: 'PASSCODE' },
    { key: 'pMeeraA4', user: meera, activity: activities.a4, daysAgo: 4, hours: 5.0, method: 'QR_CODE' },
    { key: 'pDevA4', user: dev, activity: activities.a4, daysAgo: 4, hours: 5.0, method: 'QR_CODE' },
    { key: 'pTaraA14', user: tara, activity: activities.a14, daysAgo: 16, hours: 4.5, method: 'PASSCODE' }
  ];

  const participations: Record<string, any> = {};
  for (const cp of completedParticipations) {
    const start = new Date(Date.now() - cp.daysAgo * 24 * 3600000);
    const end = new Date(start.getTime() + cp.hours * 3600000);
    participations[cp.key] = unwrap(
      await supabase
        .from('Participation')
        .insert({
          userId: cp.user.id,
          activityId: cp.activity.id,
          checkInTime: start.toISOString(),
          checkOutTime: end.toISOString(),
          totalHours: cp.hours,
          status: 'COMPLETED',
          verificationMethod: cp.method
        })
        .select()
        .single()
    );
  }

  // 7. Certificates
  const certificateSpecs = [
    {
      certificateId: 'CERT-2026-ECO981',
      user: alex,
      activity: activities.a4,
      participation: participations.pAlexA4,
      status: 'ISSUED',
      hours: 5.0,
      notes: 'Outstanding leadership during shoreline micro-plastic waste collection.',
      feedback: 'Incredible experience working with fellow Eco-Action Corps members.',
      daysAgo: 3
    },
    {
      certificateId: 'CERT-2026-EDU412',
      user: alex,
      activity: activities.a13,
      participation: participations.pAlexA13,
      status: 'ISSUED',
      hours: 4.0,
      notes: 'Mentored 12 first-generation college students on technical resumes and interviews.',
      feedback: 'Rewarding mentorship afternoon.',
      daysAgo: 8
    },
    {
      certificateId: 'CERT-2026-FOD205',
      user: alex,
      activity: activities.a14,
      participation: participations.pAlexA14,
      status: 'ISSUED',
      hours: 4.5,
      notes: 'Coordinated winter blanket and nutrition distribution logistics.',
      feedback: 'Well-organized night drive with high community impact.',
      daysAgo: 15
    },
    {
      certificateId: 'CERT-2026-MED310',
      user: priya,
      activity: activities.a13,
      participation: participations.pPriyaA13,
      status: 'PENDING',
      hours: 4.0,
      notes: 'Awaiting admin credential approval for career mentorship clinic.',
      feedback: 'Smooth check-in and great student turnout.',
      daysAgo: 1
    },
    {
      certificateId: 'CERT-2026-DEV519',
      user: aarav,
      activity: activities.a13,
      participation: participations.pAaravA13,
      status: 'ISSUED',
      hours: 4.0,
      notes: 'Conducted live mock technical interviews for final-year students.',
      feedback: 'Happy to contribute to the Tech for Good Hub.',
      daysAgo: 7
    },
    {
      certificateId: 'CERT-2026-WAV774',
      user: ananya,
      activity: activities.a4,
      participation: participations.pAnanyaA4,
      status: 'ISSUED',
      hours: 5.5,
      notes: 'Led micro-plastic sampling protocol and volunteer briefing.',
      feedback: 'Great coastal turnout!',
      daysAgo: 3
    },
    {
      certificateId: 'CERT-2026-KBR612',
      user: kabir,
      activity: activities.a14,
      participation: participations.pKabirA14,
      status: 'PENDING',
      hours: 4.0,
      notes: 'Requested certificate for Winter Blanket & Nutrition Kit Distribution.',
      feedback: 'Proud to support our local shelters.',
      daysAgo: 2
    },
    {
      certificateId: 'CERT-2026-MRA840',
      user: meera,
      activity: activities.a4,
      participation: participations.pMeeraA4,
      status: 'PENDING',
      hours: 5.0,
      notes: 'Requested verification certificate for Versova Beach cleanup.',
      feedback: 'Teamwork made a huge visible difference.',
      daysAgo: 1
    }
  ];

  unwrap(
    await supabase.from('Certificate').insert(
      certificateSpecs.map(cert => ({
        certificateId: cert.certificateId,
        userId: cert.user.id,
        activityId: cert.activity.id,
        participationId: cert.participation.id,
        status: cert.status,
        hours: cert.hours,
        recipientName: cert.user.name,
        activityTitle: cert.activity.title,
        notes: cert.notes,
        feedback: cert.feedback,
        qrCodeUrl: `/verify/${cert.certificateId}`,
        issueDate: daysFromNow(-cert.daysAgo)
      }))
    )
  );

  // 8. Activity Tasks
  unwrap(
    await supabase.from('Task').insert([
      {
        activityId: activities.a1.id,
        title: 'Sapling Staging & Soil Prep',
        description: 'Unload native saplings and distribute compost bags across Sector B.',
        assignedToId: alex.id,
        priority: 'HIGH',
        status: 'IN_PROGRESS',
        estimatedHours: 2.0
      },
      {
        activityId: activities.a1.id,
        title: 'Volunteer Check-in & Hydration Station',
        description: 'Verify passcodes and keep refillable water dispensers stocked.',
        assignedToId: dev.id,
        priority: 'MEDIUM',
        status: 'DONE',
        estimatedHours: 1.5
      },
      {
        activityId: activities.a2.id,
        title: 'Prepare Scratch & Python Worksheets',
        description: 'Print 30 bilingual activity sheets and test lab Wi-Fi.',
        assignedToId: aarav.id,
        priority: 'HIGH',
        status: 'TODO',
        estimatedHours: 2.5
      },
      {
        activityId: activities.a5.id,
        title: 'Coordinate Insulated Meal Containers',
        description: 'Confirm pickup window with partner kitchens and route vans.',
        assignedToId: kabir.id,
        priority: 'HIGH',
        status: 'IN_PROGRESS',
        estimatedHours: 2.0
      }
    ])
  );

  // 9. Notifications
  unwrap(
    await supabase.from('Notification').insert([
      {
        userId: alex.id,
        title: 'Certificate Issued: Coastal Cleanup',
        message: 'Your official certificate CERT-2026-ECO981 (5.0 hrs) is ready to view and share.',
        link: '/my-certificates'
      },
      {
        userId: alex.id,
        title: 'Active Shift Running',
        message: 'You are checked in to Community Tree Plantation & Urban Foresting.',
        link: '/dashboard'
      },
      {
        userId: priya.id,
        title: 'Certificate Request Received',
        message: 'Your certificate request for Youth Career Mentorship is awaiting admin approval.',
        link: '/my-certificates'
      }
    ])
  );

  console.log('✅ Supabase database seeded successfully!');
  console.log(`   Users: ${volunteerSeeds.length + 2} (2 Admins, ${volunteerSeeds.length} Volunteers)`);
  console.log(`   Communities: ${communitySpecs.length}`);
  console.log(`   Activities: ${activitySpecs.length}`);
  console.log(`   Registrations: ${registrationsData.length}`);
  console.log(`   Certificates: ${certificateSpecs.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
