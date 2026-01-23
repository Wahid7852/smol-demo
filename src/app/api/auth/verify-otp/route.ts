import { db } from '@/lib/firebase';
import { login } from '@/lib/auth';
import { checkVerificationToken } from '@/lib/twilio';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { phoneNumber, code } = await request.json();

    if (!phoneNumber || !code) {
      return NextResponse.json({ error: 'Phone number and code are required' }, { status: 400 });
    }

    // Verify OTP via Twilio Verify
    const isValid = await checkVerificationToken(phoneNumber, code);

    if (!isValid) {
      return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 400 });
    }

    // OTP valid, find or create user
    const usersSnapshot = await db.collection('users').where('phoneNumber', '==', phoneNumber).limit(1).get();
    
    let userId;
    
    if (usersSnapshot.empty) {
      const newUserRef = await db.collection('users').add({
        phoneNumber,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      userId = newUserRef.id;
    } else {
      userId = usersSnapshot.docs[0].id;
    }

    // Create session
    await login(userId);

    return NextResponse.json({ message: 'Login successful' });
  } catch (error) {
    console.error('Error verifying OTP:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
