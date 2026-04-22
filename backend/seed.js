require('dotenv').config();
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seed() {
  console.log('Clearing existing data...');

  await prisma.aIRecommendation.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.registration.deleteMany();
  await prisma.task.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.event.deleteMany();
  await prisma.like.deleteMany();
  await prisma.portfolioItem.deleteMany();
  await prisma.asset.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.user.deleteMany();
  console.log('All tables cleared.');

  const passwordHash = await bcrypt.hash('password123', 10);

  // ---- USERS ----
  const admin = await prisma.user.create({ data: { email: 'admin@coswave.lk', password_hash: passwordHash, role: 'admin', created_at: new Date('2025-10-01') } });
  const sasha = await prisma.user.create({ data: { email: 'sasha@coswave.lk', password_hash: passwordHash, created_at: new Date('2025-11-01') } });
  const kaito = await prisma.user.create({ data: { email: 'kaito@coswave.lk', password_hash: passwordHash, created_at: new Date('2025-11-05') } });
  const nadia = await prisma.user.create({ data: { email: 'nadia@coswave.lk', password_hash: passwordHash, created_at: new Date('2025-11-10') } });
  const ravi = await prisma.user.create({ data: { email: 'ravi@coswave.lk', password_hash: passwordHash, created_at: new Date('2025-11-15') } });
  const luna = await prisma.user.create({ data: { email: 'luna@coswave.lk', password_hash: passwordHash, created_at: new Date('2025-11-20') } });
  console.log('Created 6 users (password: password123)');

  // ---- PROFILES ----
  await prisma.profile.createMany({
    data: [
      { user_id: admin.id, username: 'admin', display_name: 'CosWave Admin', bio: 'Platform administrator for the CosWave cosplay community.', skills: JSON.stringify(['management', 'event planning']), experience_level: 'expert', avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin', social_links: JSON.stringify({ instagram: '@coswave_admin' }) },
      { user_id: sasha.id, username: 'sasha_cos', display_name: 'Sasha Fernando', bio: 'Armor specialist and EVA foam enthusiast from Colombo. Building cosplay since 2019.', skills: JSON.stringify(['EVA foam', 'armor', 'thermoplastics', 'painting', 'weathering']), experience_level: 'advanced', avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sasha', social_links: JSON.stringify({ instagram: '@sasha_cosplay', youtube: 'SashaCosplayLK' }) },
      { user_id: kaito.id, username: 'kaito_craft', display_name: 'Kaito Perera', bio: 'Prop maker and 3D printing wizard. Bringing anime weapons to life one print at a time.', skills: JSON.stringify(['3D printing', 'prop making', 'electronics', 'LED', 'resin casting']), experience_level: 'advanced', avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=kaito', social_links: JSON.stringify({ instagram: '@kaito_crafts', twitter: '@kaitocrafts' }) },
      { user_id: nadia.id, username: 'nadia_stitch', display_name: 'Nadia Silva', bio: 'Fabric artist and seamstress. Specializing in historical and fantasy costumes.', skills: JSON.stringify(['sewing', 'fabric', 'corset', 'dress', 'embroidery']), experience_level: 'intermediate', avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=nadia', social_links: JSON.stringify({ instagram: '@nadia_stitches' }) },
      { user_id: ravi.id, username: 'ravi_fx', display_name: 'Ravi Jayasuriya', bio: 'SFX makeup artist and prosthetic sculptor. Horror and monster cosplay is my jam.', skills: JSON.stringify(['sfx', 'makeup', 'prosthetic', 'silicone', 'airbrushing']), experience_level: 'expert', avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ravi', social_links: JSON.stringify({ instagram: '@ravi_fx_art', deviantart: 'ravifx' }) },
      { user_id: luna.id, username: 'luna_lens', display_name: 'Luna Wickremasinghe', bio: 'Cosplay photographer and editor. Capturing the magic of Sri Lankan cosplayers.', skills: JSON.stringify(['photography', 'editing', 'lighting', 'posing direction']), experience_level: 'intermediate', avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=luna', social_links: JSON.stringify({ instagram: '@luna_lens_lk', website: 'lunalens.lk' }) },
    ],
  });
  console.log('Created 6 profiles');

  // ---- PORTFOLIO ITEMS ----
  await prisma.portfolioItem.createMany({
    data: [
      { user_id: sasha.id, title: 'Guts Berserker Armor Build', description: 'Full Berserker Armor from Berserk manga. 200+ hours of EVA foam crafting with custom LED eye effect.', category: 'costume', tags: JSON.stringify(['berserk', 'armor', 'EVA foam', 'anime', 'weathering']), images: JSON.stringify(['https://images.pexels.com/photos/29901417/pexels-photo-29901417.jpeg?auto=compress&cs=tinysrgb&w=800', 'https://images.pexels.com/photos/31971483/pexels-photo-31971483.jpeg?auto=compress&cs=tinysrgb&w=800']), created_at: new Date('2025-12-10') },
      { user_id: sasha.id, title: 'Mandalorian Helmet Replica', description: 'Screen-accurate Mandalorian helmet made from EVA foam and Worbla.', category: 'prop', tags: JSON.stringify(['mandalorian', 'helmet', 'star wars', 'EVA foam', 'Worbla']), images: JSON.stringify(['https://images.pexels.com/photos/33339383/pexels-photo-33339383.jpeg?auto=compress&cs=tinysrgb&w=800']), created_at: new Date('2025-12-20') },
      { user_id: kaito.id, title: 'Keyblade 3D Print - Oblivion', description: 'Full-scale Oblivion Keyblade from Kingdom Hearts. 3D printed in 12 sections.', category: 'prop', tags: JSON.stringify(['kingdom hearts', 'keyblade', '3D print', 'prop', 'painting']), images: JSON.stringify(['https://images.pexels.com/photos/20155733/pexels-photo-20155733.jpeg?auto=compress&cs=tinysrgb&w=800']), created_at: new Date('2025-12-05') },
      { user_id: kaito.id, title: 'Iron Man Arc Reactor with LEDs', description: 'Functional arc reactor prop with NeoPixel LEDs and Arduino-controlled pulsing effect.', category: 'prop', tags: JSON.stringify(['iron man', 'marvel', 'LED', 'electronics', '3D print']), images: JSON.stringify(['https://images.pexels.com/photos/31971471/pexels-photo-31971471.jpeg?auto=compress&cs=tinysrgb&w=800', 'https://images.pexels.com/photos/31840612/pexels-photo-31840612.jpeg?auto=compress&cs=tinysrgb&w=800']), created_at: new Date('2025-12-15') },
      { user_id: nadia.id, title: 'Zelda Princess Gown - TOTK', description: 'Princess Zelda ceremonial gown from Tears of the Kingdom. Hand-sewn with gold embroidery.', category: 'costume', tags: JSON.stringify(['zelda', 'nintendo', 'sewing', 'dress', 'fantasy']), images: JSON.stringify(['https://images.pexels.com/photos/15832900/pexels-photo-15832900.jpeg?auto=compress&cs=tinysrgb&w=800']), created_at: new Date('2025-12-08') },
      { user_id: nadia.id, title: 'Victorian Steampunk Corset Set', description: 'Custom steel-boned corset with matching bustle skirt. Brass gear accents.', category: 'costume', tags: JSON.stringify(['steampunk', 'corset', 'victorian', 'sewing', 'leather']), images: JSON.stringify(['https://images.pexels.com/photos/23991210/pexels-photo-23991210.jpeg?auto=compress&cs=tinysrgb&w=800', 'https://images.pexels.com/photos/15832902/pexels-photo-15832902.jpeg?auto=compress&cs=tinysrgb&w=800']), created_at: new Date('2025-12-18') },
      { user_id: ravi.id, title: 'Creature from the Black Lagoon SFX', description: 'Full head and shoulder prosthetic makeup. Silicone appliances sculpted and cast.', category: 'makeup', tags: JSON.stringify(['sfx', 'prosthetic', 'monster', 'horror', 'silicone']), images: JSON.stringify(['https://images.pexels.com/photos/13315507/pexels-photo-13315507.jpeg?auto=compress&cs=tinysrgb&w=800', 'https://images.pexels.com/photos/29266656/pexels-photo-29266656.jpeg?auto=compress&cs=tinysrgb&w=800']), created_at: new Date('2025-12-12') },
      { user_id: ravi.id, title: 'Demon Slayer Nezuko Transformation', description: 'Full body paint and prosthetic fangs for Nezuko demon form. Airbrush skin gradients.', category: 'makeup', tags: JSON.stringify(['demon slayer', 'anime', 'body paint', 'sfx', 'airbrush']), images: JSON.stringify(['https://images.pexels.com/photos/33339385/pexels-photo-33339385.jpeg?auto=compress&cs=tinysrgb&w=800']), created_at: new Date('2025-12-22') },
      { user_id: luna.id, title: 'Cosplay Beach Photoshoot - Genshin Impact', description: 'Golden hour photoshoot with 5 Genshin Impact cosplayers at Mount Lavinia beach.', category: 'photography', tags: JSON.stringify(['genshin impact', 'photography', 'beach', 'group', 'golden hour']), images: JSON.stringify(['https://images.pexels.com/photos/29901237/pexels-photo-29901237.jpeg?auto=compress&cs=tinysrgb&w=800', 'https://images.pexels.com/photos/33339376/pexels-photo-33339376.jpeg?auto=compress&cs=tinysrgb&w=800']), created_at: new Date('2025-12-14') },
      { user_id: luna.id, title: 'Studio Lighting Series - Dark Fantasy', description: 'Studio session showcasing dramatic single-light setups for dark fantasy cosplays.', category: 'photography', tags: JSON.stringify(['studio', 'photography', 'dark fantasy', 'lighting', 'portrait']), images: JSON.stringify(['https://images.pexels.com/photos/20866779/pexels-photo-20866779.jpeg?auto=compress&cs=tinysrgb&w=800', 'https://images.pexels.com/photos/69378/pexels-photo-69378.jpeg?auto=compress&cs=tinysrgb&w=800']), created_at: new Date('2025-12-25') },
      { user_id: sasha.id, title: 'Cyberpunk Samurai Mixed Build', description: 'Original design combining cyberpunk aesthetics with samurai armor. EVA foam base with EL wire.', category: 'mixed', tags: JSON.stringify(['cyberpunk', 'samurai', 'original design', 'LED', 'EVA foam']), images: JSON.stringify(['https://images.pexels.com/photos/31971483/pexels-photo-31971483.jpeg?auto=compress&cs=tinysrgb&w=800', 'https://images.pexels.com/photos/31971471/pexels-photo-31971471.jpeg?auto=compress&cs=tinysrgb&w=800']), created_at: new Date('2026-01-05') },
      { user_id: kaito.id, title: 'Dragon Horns with LED Glow', description: 'Lightweight resin-cast dragon horns with embedded LED strips. Battery powered.', category: 'prop', tags: JSON.stringify(['dragon', 'horns', 'LED', 'resin', 'fantasy']), images: JSON.stringify(['https://images.pexels.com/photos/31840612/pexels-photo-31840612.jpeg?auto=compress&cs=tinysrgb&w=800']), created_at: new Date('2026-01-10') },
    ],
  });
  console.log('Created 12 portfolio items');

  // ---- EVENTS ----
  const ev1 = await prisma.event.create({ data: { created_by: admin.id, title: 'CosWave Colombo Meetup 2026', description: 'The biggest cosplay gathering in Colombo! Contests, workshops, photo booths, and vendor stalls.', location: 'Nelum Pokuna Theatre, Colombo 07', cover_image: 'https://images.pexels.com/photos/1036936/pexels-photo-1036936.jpeg?auto=compress&cs=tinysrgb&w=1200', event_datetime: new Date('2026-04-20T09:00:00'), registration_deadline: new Date('2026-04-15T23:59:59') } });
  const ev2 = await prisma.event.create({ data: { created_by: admin.id, title: 'EVA Foam Workshop - Beginner Armor', description: 'Hands-on 4-hour workshop teaching EVA foam fundamentals. All materials provided.', location: 'MakerSpace Colombo, Bambalapitiya', cover_image: 'https://images.pexels.com/photos/3165335/pexels-photo-3165335.jpeg?auto=compress&cs=tinysrgb&w=1200', event_datetime: new Date('2026-05-10T10:00:00'), registration_deadline: new Date('2026-05-05T23:59:59') } });
  const ev3 = await prisma.event.create({ data: { created_by: admin.id, title: 'Cosplay Photography Masterclass', description: 'Learn cosplay photography techniques with Luna Wickremasinghe.', location: 'Independence Square, Colombo', cover_image: 'https://images.pexels.com/photos/2608517/pexels-photo-2608517.jpeg?auto=compress&cs=tinysrgb&w=1200', event_datetime: new Date('2026-06-01T14:00:00'), registration_deadline: new Date('2026-05-28T23:59:59') } });
  const ev4 = await prisma.event.create({ data: { created_by: admin.id, title: 'Comic Con Sri Lanka 2026', description: "Sri Lanka's premier pop culture convention. Cosplay competition with international judges.", location: 'BMICH, Colombo', cover_image: 'https://images.pexels.com/photos/1835712/pexels-photo-1835712.jpeg?auto=compress&cs=tinysrgb&w=1200', event_datetime: new Date('2026-07-15T09:00:00'), registration_deadline: new Date('2026-07-10T23:59:59') } });
  const ev5 = await prisma.event.create({ data: { created_by: admin.id, title: 'SFX Makeup Jam Session', description: 'Casual meetup for SFX makeup enthusiasts. Ravi Jayasuriya will demo silicone prosthetic application.', location: 'CosWave Community Space, Kandy', cover_image: 'https://images.pexels.com/photos/6976943/pexels-photo-6976943.jpeg?auto=compress&cs=tinysrgb&w=1200', event_datetime: new Date('2026-04-05T13:00:00'), registration_deadline: new Date('2026-04-02T23:59:59') } });
  console.log('Created 5 events');

  // ---- REGISTRATIONS ----
  await prisma.registration.createMany({
    data: [
      { event_id: ev1.id, user_id: sasha.id }, { event_id: ev1.id, user_id: kaito.id },
      { event_id: ev1.id, user_id: nadia.id }, { event_id: ev1.id, user_id: ravi.id },
      { event_id: ev1.id, user_id: luna.id },  { event_id: ev2.id, user_id: sasha.id },
      { event_id: ev2.id, user_id: nadia.id }, { event_id: ev3.id, user_id: luna.id },
      { event_id: ev3.id, user_id: kaito.id }, { event_id: ev4.id, user_id: sasha.id },
      { event_id: ev4.id, user_id: kaito.id }, { event_id: ev4.id, user_id: ravi.id },
      { event_id: ev5.id, user_id: ravi.id },  { event_id: ev5.id, user_id: nadia.id },
    ],
  });
  console.log('Created 14 event registrations');

  // ---- PROJECTS ----
  const proj0 = await prisma.project.create({ data: { owner_id: admin.id, title: 'CosWave Platform Launch 2026', description: 'Coordinating all platform features, community events, and social media for the official CosWave public launch.', deadline: new Date('2026-08-01'), visibility: 'public', cover_image: 'https://images.pexels.com/photos/1036936/pexels-photo-1036936.jpeg?auto=compress&cs=tinysrgb&w=800' } });
  const proj1 = await prisma.project.create({ data: { owner_id: sasha.id, title: 'Berserk Group Cosplay Build', description: 'Team project to build the full Band of the Hawk group cosplay for Comic Con 2026.', deadline: new Date('2026-07-01'), target_event_id: ev4.id, visibility: 'public', cover_image: 'https://images.pexels.com/photos/18039107/pexels-photo-18039107.jpeg?auto=compress&cs=tinysrgb&w=800' } });
  const proj2 = await prisma.project.create({ data: { owner_id: kaito.id, title: 'LED Prop Workshop Prep', description: 'Preparing demo props and materials list for the LED integration workshop at MakerSpace.', deadline: new Date('2026-05-01'), visibility: 'public', cover_image: 'https://images.pexels.com/photos/2085831/pexels-photo-2085831.jpeg?auto=compress&cs=tinysrgb&w=800' } });
  const proj3 = await prisma.project.create({ data: { owner_id: nadia.id, title: 'Fantasy Dress Collection', description: 'Creating a series of 5 original fantasy dress designs inspired by Sri Lankan traditional wear.', deadline: new Date('2026-06-15'), visibility: 'public', cover_image: 'https://images.pexels.com/photos/2014874/pexels-photo-2014874.jpeg?auto=compress&cs=tinysrgb&w=800' } });
  const proj4 = await prisma.project.create({ data: { owner_id: ravi.id, title: 'Monster Prosthetics Series', description: 'Sculpting and casting a series of 3 original monster prosthetic pieces for the SFX Jam.', deadline: new Date('2026-05-15'), target_event_id: ev5.id, visibility: 'public', cover_image: 'https://images.pexels.com/photos/5765768/pexels-photo-5765768.jpeg?auto=compress&cs=tinysrgb&w=800' } });
  const proj5 = await prisma.project.create({ data: { owner_id: luna.id, title: 'Cosplay Photo Lookbook 2026', description: 'Collaborative photography project shooting 10 cosplayers from the community for a digital lookbook.', deadline: new Date('2026-09-01'), visibility: 'public', cover_image: 'https://images.pexels.com/photos/2608517/pexels-photo-2608517.jpeg?auto=compress&cs=tinysrgb&w=800' } });
  console.log('Created 6 projects');

  // ---- PROJECT MEMBERS ----
  await prisma.projectMember.createMany({
    data: [
      // Admin's own project
      { project_id: proj0.id, user_id: admin.id, role: 'owner' },
      { project_id: proj0.id, user_id: sasha.id, role: 'member' },
      { project_id: proj0.id, user_id: luna.id,  role: 'member' },
      // Admin is viewer on Berserk project
      { project_id: proj1.id, user_id: admin.id,  role: 'viewer' },
      { project_id: proj1.id, user_id: sasha.id,  role: 'owner' },
      { project_id: proj1.id, user_id: kaito.id,  role: 'member' },
      { project_id: proj1.id, user_id: nadia.id,  role: 'member' },
      { project_id: proj1.id, user_id: ravi.id,   role: 'member' },
      // LED Workshop
      { project_id: proj2.id, user_id: kaito.id,  role: 'owner' },
      { project_id: proj2.id, user_id: sasha.id,  role: 'member' },
      // Fantasy Dress
      { project_id: proj3.id, user_id: nadia.id,  role: 'owner' },
      { project_id: proj3.id, user_id: luna.id,   role: 'member' },
      // Monster Prosthetics
      { project_id: proj4.id, user_id: ravi.id,   role: 'owner' },
      { project_id: proj4.id, user_id: sasha.id,  role: 'member' },
      // Lookbook
      { project_id: proj5.id, user_id: luna.id,   role: 'owner' },
      { project_id: proj5.id, user_id: kaito.id,  role: 'member' },
      { project_id: proj5.id, user_id: nadia.id,  role: 'member' },
    ],
  });
  console.log('Created 17 project members');

  // ---- TASKS ----
  // Admin project tasks
  await prisma.task.createMany({ data: [
    { project_id: proj0.id, title: 'Set up platform announcement page', status: 'done', due_date: new Date('2026-03-01'), assigned_to: admin.id, created_by: admin.id },
    { project_id: proj0.id, title: 'Create social media content calendar', status: 'done', due_date: new Date('2026-04-01'), assigned_to: luna.id, created_by: admin.id },
    { project_id: proj0.id, title: 'Onboard 10 featured creators for launch', status: 'in_progress', due_date: new Date('2026-06-01'), assigned_to: admin.id, created_by: admin.id },
    { project_id: proj0.id, title: 'Plan launch event at BMICH', status: 'in_progress', due_date: new Date('2026-07-01'), assigned_to: sasha.id, created_by: admin.id },
    { project_id: proj0.id, title: 'Finalize platform feature list', status: 'todo', due_date: new Date('2026-07-15'), assigned_to: admin.id, created_by: admin.id },
    { project_id: proj0.id, title: 'Press release and media outreach', status: 'todo', due_date: new Date('2026-07-20'), assigned_to: luna.id, created_by: admin.id },
  ]});
  // Berserk project tasks
  const t1 = await prisma.task.create({ data: { project_id: proj1.id, title: 'Draft Guts armor pattern pieces', status: 'done', due_date: new Date('2026-02-15'), assigned_to: sasha.id, created_by: sasha.id } });
  const t2 = await prisma.task.create({ data: { project_id: proj1.id, title: 'Source EVA foam and Worbla sheets', status: 'done', due_date: new Date('2026-02-20'), assigned_to: sasha.id, created_by: sasha.id } });
  const t3 = await prisma.task.create({ data: { project_id: proj1.id, title: '3D print Griffith helmet details', status: 'in_progress', due_date: new Date('2026-05-01'), assigned_to: kaito.id, created_by: sasha.id } });
  const t4 = await prisma.task.create({ data: { project_id: proj1.id, title: 'Sew Casca costume base layer', status: 'in_progress', due_date: new Date('2026-05-15'), assigned_to: nadia.id, created_by: sasha.id } });
  const t5 = await prisma.task.create({ data: { project_id: proj1.id, title: 'Sculpt Pippin helmet prosthetic', status: 'todo', due_date: new Date('2026-06-01'), assigned_to: ravi.id, created_by: sasha.id } });
  // LED Workshop tasks
  const t6 = await prisma.task.create({ data: { project_id: proj2.id, title: 'Build NeoPixel sword demo', status: 'done', due_date: new Date('2026-04-01'), assigned_to: kaito.id, created_by: kaito.id } });
  const t7 = await prisma.task.create({ data: { project_id: proj2.id, title: 'Build LED shield prop', status: 'in_progress', due_date: new Date('2026-04-20'), assigned_to: sasha.id, created_by: kaito.id } });
  await prisma.task.create({ data: { project_id: proj2.id, title: 'Prepare materials list and handout', status: 'todo', due_date: new Date('2026-04-28'), assigned_to: kaito.id, created_by: kaito.id } });
  // Fantasy Dress tasks
  const t8 = await prisma.task.create({ data: { project_id: proj3.id, title: 'Sketch all 5 dress designs', status: 'done', due_date: new Date('2026-02-28'), assigned_to: nadia.id, created_by: nadia.id } });
  const t9 = await prisma.task.create({ data: { project_id: proj3.id, title: 'Complete dress #1 - Lotus Maiden', status: 'done', due_date: new Date('2026-03-30'), assigned_to: nadia.id, created_by: nadia.id } });
  const t10 = await prisma.task.create({ data: { project_id: proj3.id, title: 'Complete dress #2 - Peacock Queen', status: 'in_progress', due_date: new Date('2026-05-10'), assigned_to: nadia.id, created_by: nadia.id } });
  await prisma.task.create({ data: { project_id: proj3.id, title: 'Photograph completed dresses', status: 'todo', due_date: new Date('2026-06-10'), assigned_to: luna.id, created_by: nadia.id } });
  // Monster Prosthetics tasks
  const t11 = await prisma.task.create({ data: { project_id: proj4.id, title: 'Sculpt creature #1 - Swamp Beast', status: 'done', due_date: new Date('2026-03-01'), assigned_to: ravi.id, created_by: ravi.id } });
  const t12 = await prisma.task.create({ data: { project_id: proj4.id, title: 'Cast silicone molds for creature #1', status: 'done', due_date: new Date('2026-03-20'), assigned_to: ravi.id, created_by: ravi.id } });
  const t13 = await prisma.task.create({ data: { project_id: proj4.id, title: 'Paint and detail foam base structure', status: 'in_progress', due_date: new Date('2026-04-25'), assigned_to: sasha.id, created_by: ravi.id } });
  await prisma.task.create({ data: { project_id: proj4.id, title: 'Sculpt creature #2 - Cave Troll', status: 'todo', due_date: new Date('2026-05-10'), assigned_to: ravi.id, created_by: ravi.id } });
  // Lookbook tasks
  await prisma.task.createMany({ data: [
    { project_id: proj5.id, title: 'Scout and confirm 10 cosplayer subjects', status: 'done', due_date: new Date('2026-04-15'), assigned_to: luna.id, created_by: luna.id },
    { project_id: proj5.id, title: 'Book studio for indoor shots', status: 'done', due_date: new Date('2026-04-20'), assigned_to: luna.id, created_by: luna.id },
    { project_id: proj5.id, title: 'Shoot outdoor locations - Galle Face', status: 'in_progress', due_date: new Date('2026-06-01'), assigned_to: luna.id, created_by: luna.id },
    { project_id: proj5.id, title: 'Post-process and edit all photos', status: 'in_progress', due_date: new Date('2026-07-01'), assigned_to: kaito.id, created_by: luna.id },
    { project_id: proj5.id, title: 'Design lookbook layout (PDF + web)', status: 'todo', due_date: new Date('2026-08-01'), assigned_to: nadia.id, created_by: luna.id },
    { project_id: proj5.id, title: 'Publish and distribute', status: 'todo', due_date: new Date('2026-09-01'), assigned_to: luna.id, created_by: luna.id },
  ]});
  console.log('Created tasks for all 6 projects');

  // ---- NOTIFICATIONS ----
  await prisma.notification.createMany({
    data: [
      { user_id: kaito.id, type: 'task_assigned', payload: JSON.stringify({ task_id: t3.id, project_id: proj1.id, message: 'You were assigned "3D print Griffith helmet details"' }), reference_id: t3.id, created_at: new Date('2026-02-10') },
      { user_id: nadia.id, type: 'task_assigned', payload: JSON.stringify({ task_id: t4.id, project_id: proj1.id, message: 'You were assigned "Sew Casca costume base layer"' }), reference_id: t4.id, created_at: new Date('2026-02-10') },
      { user_id: ravi.id, type: 'task_assigned', payload: JSON.stringify({ task_id: t5.id, project_id: proj1.id, message: 'You were assigned "Sculpt Pippin helmet prosthetic"' }), reference_id: t5.id, created_at: new Date('2026-02-10') },
      { user_id: kaito.id, type: 'invited', payload: JSON.stringify({ project_id: proj1.id, message: 'Sasha Fernando invited you to "Berserk Group Cosplay Build"' }), read_at: new Date('2026-02-11'), created_at: new Date('2026-02-05') },
      { user_id: nadia.id, type: 'invited', payload: JSON.stringify({ project_id: proj1.id, message: 'Sasha Fernando invited you to "Berserk Group Cosplay Build"' }), read_at: new Date('2026-02-06'), created_at: new Date('2026-02-05') },
      { user_id: sasha.id, type: 'event_deadline', payload: JSON.stringify({ event_id: ev5.id, message: 'SFX Makeup Jam Session registration closes in 3 days' }), reference_id: ev5.id, created_at: new Date('2026-03-08') },
      { user_id: ravi.id, type: 'project_deadline', payload: JSON.stringify({ project_id: proj4.id, message: 'Monster Prosthetics Series deadline is in 3 weeks' }), reference_id: proj4.id, created_at: new Date('2026-03-08') },
      { user_id: luna.id, type: 'task_assigned', payload: JSON.stringify({ task_id: t10.id, project_id: proj3.id, message: 'You were assigned "Photograph completed dresses"' }), reference_id: t10.id, created_at: new Date('2026-03-01') },
      { user_id: sasha.id, type: 'task_assigned', payload: JSON.stringify({ task_id: t13.id, project_id: proj4.id, message: 'You were assigned "Paint and detail foam base structure"' }), reference_id: t13.id, created_at: new Date('2026-03-05') },
    ],
  });
  console.log('Created 9 notifications');

  // ---- AI RECOMMENDATIONS ----
  await prisma.aIRecommendation.createMany({
    data: [
      {
        user_id: sasha.id,
        input_text: 'I want to build armor with LED eyes for my Berserk Guts cosplay',
        output: JSON.stringify([
          { rank: 1, category: 'material', name: 'EVA foam', explanation: 'Primary armor material. Score with knife, heat shape with heat gun at 300F.', score: 95 },
          { rank: 2, category: 'material', name: 'LED strips', explanation: 'NeoPixel strips for glowing eye effect.', score: 88 },
          { rank: 3, category: 'tool', name: 'Heat gun', explanation: 'Essential for shaping EVA foam curves.', score: 85 },
          { rank: 4, category: 'technique', name: 'Weathering', explanation: 'Apply dark wash into recesses, wipe excess.', score: 80 },
          { rank: 5, category: 'material', name: 'Worbla', explanation: 'Thermoplastic for fine details.', score: 75 },
        ]),
        created_at: new Date('2026-01-15'),
      },
      {
        user_id: nadia.id,
        input_text: 'How to make a fantasy corset with steel boning for my Zelda cosplay',
        output: JSON.stringify([
          { rank: 1, category: 'material', name: 'Coutil fabric', explanation: 'Strong, tightly woven fabric for corsetry.', score: 92 },
          { rank: 2, category: 'material', name: 'Steel boning', explanation: 'Flat steel bones provide structure.', score: 90 },
          { rank: 3, category: 'tool', name: 'Grommet setter', explanation: 'Essential for installing lacing grommets.', score: 85 },
          { rank: 4, category: 'technique', name: 'Sewing machine', explanation: 'Use heavy-duty needle and straight stitch.', score: 82 },
          { rank: 5, category: 'material', name: 'Grommets', explanation: 'Metal grommets for lacing.', score: 78 },
        ]),
        created_at: new Date('2026-02-01'),
      },
    ],
  });
  console.log('Created 2 AI recommendation records');

  // ---- SUMMARY ----
  console.log('\n--- Seed Complete ---');
  console.log('Login credentials (all users): password123');
  console.log('Admin account: admin@coswave.lk');
  console.log('User accounts: sasha@coswave.lk, kaito@coswave.lk, nadia@coswave.lk, ravi@coswave.lk, luna@coswave.lk');
  console.log('---');

  await prisma.$disconnect();
  process.exit(0);
}

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  await prisma.$disconnect();
  process.exit(1);
});
