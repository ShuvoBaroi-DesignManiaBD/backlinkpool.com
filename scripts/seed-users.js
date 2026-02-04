const {
  createClient
} = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase URL or Key');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const users = [{
    email: 'publisher@backlinkmarket.test',
    password: 'password123',
    options: {
      data: {
        full_name: 'Demo Publisher',
        username: 'publisher',
        role: 'publisher',
      },
    },
  },
  {
    email: 'client@backlinkmarket.test',
    password: 'password123',
    options: {
      data: {
        full_name: 'Demo Client',
        username: 'client',
        role: 'client',
      },
    },
  },
  {
    email: 'writer@backlinkmarket.test',
    password: 'password123',
    options: {
      data: {
        full_name: 'Demo Writer',
        username: 'writer',
        role: 'writer',
      },
    },
  },
  {
    email: 'admin@backlinkmarket.test',
    password: 'password123',
    options: {
      data: {
        full_name: 'Demo Admin',
        username: 'admin',
        role: 'admin',
      },
    },
  },
];

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function seedUsers() {
  console.log('Seeding users...');
  for (const user of users) {
    console.log(`Creating user: ${user.email}`);
    const {
      data,
      error
    } = await supabase.auth.signUp(user);

    if (error) {
      console.log(`Error creating ${user.email}:`, error.message);
    } else {
      console.log(`Created ${user.email} successfully.`);
      if (data.session) {
        console.log(`User ${user.email} logged in (auto-confirmed or no confirmation required).`);
      } else if (data.user && !data.user.confirmed_at) {
        console.log(`User ${user.email} created but requires email confirmation.`);
      }
    }

    // Add a delay to avoid rate limits
    console.log('Waiting 5 seconds before next user...');
    await delay(5000);
  }
  console.log('Done seeding users.');
}

seedUsers();