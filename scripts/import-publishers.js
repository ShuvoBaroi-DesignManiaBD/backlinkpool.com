
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Try to load dotenv, otherwise fallback to manual parsing
try {
  require('dotenv').config({ path: '.env.local' });
} catch (e) {
  // Simple fallback parser for .env.local
  if (fs.existsSync('.env.local')) {
    const envConfig = fs.readFileSync('.env.local', 'utf8');
    envConfig.split('\n').forEach(line => {
      // Skip comments
      if (line.trim().startsWith('#')) return;
      const match = line.match(/^([^=]+)=(.*)$/);
      if (match) {
        const key = match[1].trim();
        let value = match[2].trim();
        // Remove quotes if present
        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
          value = value.slice(1, -1);
        }
        process.env[key] = value;
      }
    });
  }
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase URL or Key. Make sure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY) are set.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const jsonFilePath = 'c:\\Users\\shuvobaroi\\Downloads\\extract-data-2026-02-24.json';

async function importPublishers() {
  console.log(`Reading data from ${jsonFilePath}...`);
  
  try {
    const fileContent = fs.readFileSync(jsonFilePath, 'utf8');
    const data = JSON.parse(fileContent);
    
    if (!data.guest_post_publishers || !Array.isArray(data.guest_post_publishers)) {
      console.error('Invalid JSON format: guest_post_publishers array not found.');
      return;
    }

    const publishers = data.guest_post_publishers;
    console.log(`Found ${publishers.length} publishers to import.`);

    let successCount = 0;
    let errorCount = 0;

    for (const pub of publishers) {
      const publisherData = {
        seller_name: pub.seller_name,
        profile_url: pub.profile_url,
        package_features: pub.package_features || [],
        pricing_tiers: pub.pricing_tiers || [],
        star_rating: pub.star_rating || 0,
        total_reviews: pub.total_reviews || 0
      };

      // Check if already exists to avoid duplicates (optional, based on profile_url)
      const { data: existing } = await supabase
        .from('publishers')
        .select('id')
        .eq('profile_url', pub.profile_url)
        .single();

      if (existing) {
        console.log(`Skipping duplicate: ${pub.seller_name} (${pub.profile_url})`);
        continue;
      }

      const { error } = await supabase
        .from('publishers')
        .insert(publisherData);

      if (error) {
        console.error(`Error inserting ${pub.seller_name}:`, error.message);
        errorCount++;
      } else {
        console.log(`Imported: ${pub.seller_name}`);
        successCount++;
      }
    }

    console.log(`Import completed. Success: ${successCount}, Errors: ${errorCount}`);

  } catch (err) {
    console.error('Error reading or processing file:', err.message);
  }
}

importPublishers();
