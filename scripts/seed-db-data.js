
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase URL or Key');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Dummy Credentials
const credentials = {
  publisher: { email: 'publisher@backlinkmarket.test', password: 'password123' },
  client: { email: 'client@backlinkmarket.test', password: 'password123' },
  writer: { email: 'writer@backlinkmarket.test', password: 'password123' },
  admin: { email: 'admin@backlinkmarket.test', password: 'password123' },
};

// Mock Data (Subset for seeding)
const mockWebsites = [
  {
    url: "techblog.com/gadgets",
    name: "Tech Insights - Gadgets",
    niche: "Technology",
    country: "USA",
    language: "English",
    domain_authority: 45,
    spam_score: 2,
    price_per_link: 50,
    status: "Active",
  },
  {
    url: "travelguide.com/europe",
    name: "Travel Guide - Europe",
    niche: "Travel",
    country: "UK",
    language: "English",
    domain_authority: 52,
    spam_score: 1,
    price_per_link: 65,
    status: "Active",
  },
  // Add more as needed
];

const mockProjects = [
  {
    name: "Tech Blog SEO",
    domain: "techblog.example.com",
    description: "Improving domain authority for our tech blog",
    status: "Active",
    domain_authority: 32,
    spam_score: 1,
  },
  {
    name: "E-commerce Website",
    domain: "myshop.example.com",
    description: "Building backlinks for our online store",
    status: "Active",
    domain_authority: 41,
    spam_score: 2,
  }
];

// We need to link orders to websites and projects.
// Strategy: 
// 1. Create Websites (as Publisher) -> Store IDs
// 2. Create Projects (as Client) -> Store IDs
// 3. Create Orders (as Client) -> Link to Website IDs and Project IDs

async function seedData() {
  console.log('Starting data seed...');

  // 1. Login as Publisher
  const { data: pubAuth, error: pubError } = await supabase.auth.signInWithPassword(credentials.publisher);
  if (pubError) {
    console.error('Publisher login failed:', pubError.message);
    return;
  }
  const publisherId = pubAuth.user.id;
  console.log('Publisher logged in:', publisherId);

  // Insert Websites
  const websiteIds = [];
  for (const site of mockWebsites) {
    const { data, error } = await supabase
      .from('websites')
      .insert({ ...site, owner_id: publisherId })
      .select()
      .single();
    
    if (error) console.error('Error inserting website:', error.message);
    else {
      console.log('Inserted website:', data.name);
      websiteIds.push(data);
    }
  }

  // 2. Login as Client
  const { data: clientAuth, error: clientError } = await supabase.auth.signInWithPassword(credentials.client);
  if (clientError) {
    console.error('Client login failed:', clientError.message);
    return;
  }
  const clientId = clientAuth.user.id;
  console.log('Client logged in:', clientId);

  // Insert Projects
  const projectIds = [];
  for (const proj of mockProjects) {
    const { data, error } = await supabase
      .from('projects')
      .insert({ ...proj, owner_id: clientId })
      .select()
      .single();
    
    if (error) console.error('Error inserting project:', error.message);
    else {
      console.log('Inserted project:', data.name);
      projectIds.push(data);
    }
  }

  // 3. Insert Orders (as Client)
  // Create some dummy orders linking the first project to the first website
  if (websiteIds.length > 0 && projectIds.length > 0) {
    const orders = [
      {
        client_id: clientId,
        publisher_id: publisherId, // We know this from earlier
        website_id: websiteIds[0].id,
        project_id: projectIds[0].id,
        status: 'Processing',
        price: 50,
        target_url: 'https://techblog.example.com/post-1',
        anchor_text: 'best gadgets',
      },
      {
        client_id: clientId,
        publisher_id: publisherId,
        website_id: websiteIds[0].id,
        project_id: projectIds[0].id,
        status: 'Published',
        price: 50,
        target_url: 'https://techblog.example.com/post-2',
        anchor_text: 'tech reviews',
        publisher_url: 'https://techblog.com/gadgets/review-1',
        content_status: 'Published'
      }
    ];

    for (const order of orders) {
      const { data, error } = await supabase
        .from('orders')
        .insert(order)
        .select()
        .single();
      
      if (error) console.error('Error inserting order:', error.message);
      else console.log('Inserted order:', data.id);
    }
  }

  console.log('Data seeding completed.');
}

seedData();
