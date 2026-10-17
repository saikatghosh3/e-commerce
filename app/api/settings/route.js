import connectDB from '@/lib/db';
import SiteSetting from '@/models/SiteSetting';
import { invalidateSettings } from '@/lib/cache';
import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';

export async function GET() {
  try {
    await connectDB();
    let settings = await SiteSetting.findOne();
    if (!settings) {
      settings = await SiteSetting.create({});
    }
    return NextResponse.json({ success: true, settings });
  } catch (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const auth = requireAdmin(request);
    if (!auth.ok) {
      return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
    }

    await connectDB();
    const body = await request.json();

    let settings = await SiteSetting.findOne();
    if (!settings) {
      settings = new SiteSetting();
    }

    const allowedFields = [
      'siteName', 'siteNameEnglish', 'logo', 'logoLetter', 'logoLetterEnglish',
      'tagline', 'description', 'email', 'phone', 'phoneEnglish',
      'address', 'addressEnglish',
      'facebook', 'twitter', 'instagram', 'linkedin', 'youtube', 'whatsapp',
      'copyright', 'footerTagline', 'favicon',
      'heroSlides', 'heroSideImage',
    ];

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        settings[field] = body[field];
      }
    }

    await settings.save();
    invalidateSettings();

    return NextResponse.json({ success: true, settings });
  } catch (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
