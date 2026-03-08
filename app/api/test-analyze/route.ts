import { NextResponse } from 'next/server';
import { analyzeDomain } from '@/app/actions/analyze-domain';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const domain = searchParams.get('domain') || 'ahrefs.com';
    
    console.log(`Testing analyzeDomain for ${domain}...`);
    const result = await analyzeDomain(domain);
    
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error in test-analyze:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
