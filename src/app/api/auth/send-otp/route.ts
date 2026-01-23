import { db } from '@/lib/firebase';
import { sendVerificationToken } from '@/lib/twilio';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { phoneNumber } = await request.json();

    if (!phoneNumber) {
      return NextResponse.json({ error: 'Phone number is required' }, { status: 400 });
    }

    // Send via Twilio Verify
    const success = await sendVerificationToken(phoneNumber);

    if (!success) {
         return NextResponse.json({ 
             message: 'Failed to send OTP via Twilio Verify', 
             success: false
         }, { status: 500 });
    }

    return NextResponse.json({ message: 'OTP sent successfully', success: true });
  } catch (error) {
    console.error('Error sending OTP:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
