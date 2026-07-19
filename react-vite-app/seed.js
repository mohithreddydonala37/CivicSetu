import { createClient } from '@supabase/supabase-js';

// ⚠️  HARDCODE YOUR SUPABASE CREDENTIALS HERE
const SUPABASE_URL = 'https://wlbjdxalzpopajgxlarz.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_JgWQIZuYkZTc29_ic-0z2Q_fz_sPdNR';

// Initialize Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Ward Authority Map
const wardAuthorityMap = {
  'Ward 1': { name: 'Municipal Lighting Department - Central', email: 'lighting.central@nmc.civic.in' },
  'Ward 2': { name: 'Municipal Lighting Department - North', email: 'lighting.north@nmc.civic.in' },
  'Ward 3': { name: 'Road Maintenance Division - North', email: 'roads.north@nmc.civic.in' },
  'Ward 4': { name: 'Road Maintenance Division - East', email: 'roads.east@nmc.civic.in' },
  'Ward 5': { name: 'Drainage & Sewerage Board - Zone C', email: 'drainage.zoneC@nmc.civic.in' },
  'Ward 6': { name: 'Road Maintenance Division - South', email: 'roads.south@nmc.civic.in' },
  'Ward 7': { name: 'Waste Management & Environmental Health', email: 'waste.management@nmc.civic.in' },
  'Ward 8': { name: 'Municipal Lighting Department - West', email: 'lighting.west@nmc.civic.in' },
  'Ward 9': { name: 'Anti-Encroachment Cell - West', email: 'anti.encroach.west@nmc.civic.in' },
  'Ward 10': { name: 'Drainage & Sewerage Board - Zone B', email: 'drainage.zoneB@nmc.civic.in' },
  'Ward 11': { name: 'Road Maintenance Division - East', email: 'roads.east@nmc.civic.in' },
  'Ward 12': { name: 'Public Safety & Traffic Police - South', email: 'safety.south@police.civic.in' },
  'Ward 13': { name: 'Anti-Encroachment Cell - West', email: 'anti.encroach.west@nmc.civic.in' },
  'Ward 14': { name: 'Drainage & Sewerage Board - Zone A', email: 'drainage.zoneA@nmc.civic.in' },
  'Ward 15': { name: 'Waste Management & Environmental Health - Rural', email: 'waste.rural@nmc.civic.in' },
};

// Data constants
const categories = ['streetlight', 'drainage', 'road_damage', 'encroachment', 'unsafe_area', 'dumping'];
const severities = ['low', 'medium', 'high'];
const statuses = ['open', 'in_progress', 'resolved'];

// Category-appropriate Unsplash image URLs
const categoryImageMap = {
  streetlight: 'https://images.unsplash.com/photo-1503428593586-e225b39bddfe?w=400',
  drainage: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400',
  road_damage: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=400',
  dumping: 'https://images.unsplash.com/photo-1621451537084-482c73073a0f?w=400',
  unsafe_area: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=400',
  encroachment: 'https://images.unsplash.com/photo-1519452575417-564c1401ecc0?w=400',
};

// Description templates by category
const descriptionTemplates = {
  streetlight: [
    'Broken streetlight pole causing darkness at night on main road',
    'Non-functional streetlight fixture near residential area',
    'Multiple broken streetlights on commercial street affecting visibility',
    'Streetlight not illuminating intersection properly creating safety hazard',
    'Damaged streetlight causing complete darkness in the area',
  ],
  drainage: [
    'Blocked drainage causing water accumulation on footpath',
    'Overflowing drain system near residential building',
    'Stagnant water in blocked drainage creating health hazard',
    'Clogged drainage leading to waterlogging during rain',
    'Drainage overflow during rain creating dangerous situation',
  ],
  road_damage: [
    'Large pothole on main road causing vehicle damage',
    'Multiple cracks on road surface affecting traffic flow',
    'Damaged asphalt causing accidents and vehicle damage',
    'Pothole creating traffic congestion and safety issues',
    'Road surface completely broken requiring immediate repair',
  ],
  encroachment: [
    'Illegal vendor stall blocking pedestrian footpath',
    'Encroachment on public space by construction materials',
    'Unauthorized structure blocking public area access',
    'Temporary shops encroaching on sidewalk space',
    'Blocked public area due to illegal construction setup',
  ],
  unsafe_area: [
    'Poorly lit area with safety concerns for pedestrians',
    'Accident-prone intersection without proper signage',
    'Dark alley creating safety hazard for residents',
    'Unmaintained area with visibility and safety issues',
    'Safety hazard due to broken railings and barriers',
  ],
  dumping: [
    'Illegal waste dumping near residential area',
    'Garbage accumulation creating environmental hazard',
    'Unauthorized dumping site affecting surroundings',
    'Litter and waste materials scattered on road',
    'Hazardous waste disposal observed in public area',
  ],
};

// Hyderabad center coordinates
const HYDERABAD_CENTER = { lat: 17.385, lng: 78.4867 };
const COORDINATE_RANGE = 0.05;

// Helper functions
function randomInRange(min, max) {
  return Math.random() * (max - min) + min;
}

function getRandomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomWard() {
  return `Ward ${Math.floor(Math.random() * 15) + 1}`;
}

function getRandomCoordinates() {
  return {
    lat: randomInRange(
      HYDERABAD_CENTER.lat - COORDINATE_RANGE,
      HYDERABAD_CENTER.lat + COORDINATE_RANGE
    ),
    lng: randomInRange(
      HYDERABAD_CENTER.lng - COORDINATE_RANGE,
      HYDERABAD_CENTER.lng + COORDINATE_RANGE
    ),
  };
}

function getRandomTimestamp(category) {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const randomTime = new Date(
    randomInRange(thirtyDaysAgo.getTime(), now.getTime())
  );

  // For unsafe_area, concentrate at night (18:00-06:00)
  if (category === 'unsafe_area' && Math.random() > 0.3) {
    const hour = Math.floor(randomInRange(18, 24 + 6));
    const adjustedHour = hour > 23 ? hour - 24 : hour;
    randomTime.setHours(adjustedHour, Math.floor(Math.random() * 60), 0, 0);
  }

  return randomTime.toISOString();
}

function getDescriptionForCategory(category) {
  const templates = descriptionTemplates[category] || descriptionTemplates.dumping;
  return getRandomElement(templates);
}

function getDepartmentForWard(ward) {
  const wardData = wardAuthorityMap[ward] || wardAuthorityMap['Ward 1'];
  return wardData;
}

async function seedComplaints() {
  console.log('\n🌱 Starting Supabase seed script...\n');
  console.log(`📍 Supabase URL: ${SUPABASE_URL}`);
  console.log(`📊 Generating 40 fake complaints for Hyderabad\n`);

  // Check if credentials are hardcoded
  if (SUPABASE_URL.includes('YOUR_PROJECT') || SUPABASE_ANON_KEY.includes('YOUR_ANON_KEY')) {
    console.error('❌ Error: Please hardcode your Supabase credentials in seed.js');
    console.error('   1. Go to https://app.supabase.com');
    console.error('   2. Select your project and go to Settings → API');
    console.error('   3. Copy Project URL and Anon Public Key');
    console.error('   4. Replace the values at the top of seed.js');
    process.exit(1);
  }

  const complaints = [];

  // Generate 40 complaints
  for (let i = 0; i < 40; i++) {
    const category = getRandomElement(categories);
    const ward = getRandomWard();
    const department = getDepartmentForWard(ward);
    const coords = getRandomCoordinates();

    const complaint = {
      category,
      severity: getRandomElement(severities),
      description: getDescriptionForCategory(category),
      photo_url: categoryImageMap[category],
      lat: coords.lat,
      lng: coords.lng,
      ward,
      status: getRandomElement(statuses),
      department: department.name,
      department_email: department.email,
      created_at: getRandomTimestamp(category),
    };

    complaints.push(complaint);
  }

  console.log(`✅ Generated 40 complaints\n`);
  console.log('📤 Inserting into Supabase...\n');

  let successCount = 0;
  let errorCount = 0;

  for (let i = 0; i < complaints.length; i++) {
    const complaint = complaints[i];

    try {
      const { data, error } = await supabase
        .from('complaints')
        .insert([complaint])
        .select();

      if (error) {
        console.error(
          `❌ Row ${i + 1}/40: Error inserting ${complaint.category} - ${error.message}`
        );
        errorCount++;
      } else {
        successCount++;
        const insertedId = data?.[0]?.id ? String(data[0].id).substring(0, 8) : '?';
        console.log(
          `✅ Row ${i + 1}/40: ${complaint.category.padEnd(12)} | ${complaint.severity.padEnd(6)} | ${complaint.ward.padEnd(7)} | ID: ${insertedId}...`
        );
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error(`❌ Row ${i + 1}/40: Unexpected error - ${errorMessage}`);
      errorCount++;
    }

    // Small delay to avoid rate limiting
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  console.log('\n📊 ════════════════════════════════════════');
  console.log(`✅ Successfully inserted: ${successCount}/40`);
  console.log(`❌ Failed to insert: ${errorCount}/40`);
  console.log('✨ Seed script completed!\n');

  // Summary by category
  console.log('📈 Breakdown by category:');
  const categoryCount = {};
  complaints.forEach((c) => {
    categoryCount[c.category] = (categoryCount[c.category] || 0) + 1;
  });
  Object.entries(categoryCount)
    .sort()
    .forEach(([cat, count]) => {
      console.log(`   ${cat.padEnd(15)} : ${count} complaints`);
    });

  // Summary by status
  console.log('\n📊 Breakdown by status:');
  const statusCount = {};
  complaints.forEach((c) => {
    statusCount[c.status] = (statusCount[c.status] || 0) + 1;
  });
  Object.entries(statusCount)
    .sort()
    .forEach(([stat, count]) => {
      console.log(`   ${stat.padEnd(15)} : ${count} complaints`);
    });

  // Summary by severity
  console.log('\n⚠️  Breakdown by severity:');
  const severityCount = {};
  complaints.forEach((c) => {
    severityCount[c.severity] = (severityCount[c.severity] || 0) + 1;
  });
  Object.entries(severityCount)
    .sort()
    .forEach(([sev, count]) => {
      console.log(`   ${sev.padEnd(15)} : ${count} complaints`);
    });

  console.log('\n🎉 All done! Check your Supabase dashboard to see the data.\n');
}

// Run the script
seedComplaints().catch((err) => {
  console.error('❌ Fatal error:', err);
  process.exit(1);
});
