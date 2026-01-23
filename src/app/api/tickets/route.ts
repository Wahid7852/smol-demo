import { db } from '@/lib/firebase';
import { getSession } from '@/lib/auth';
import { sendSms } from '@/lib/twilio';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const ticketsSnapshot = await db.collection('tickets')
      .where('userId', '==', session.userId)
      .get();

    const tickets = ticketsSnapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return NextResponse.json(tickets);
  } catch (error) {
    console.error('Error fetching tickets:', error);
    return NextResponse.json({ error: 'Failed to fetch tickets' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { subject, body, recipient } = await request.json();

    if (!subject || !body || !recipient) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const newTicket = {
      subject,
      body,
      recipient,
      userId: session.userId,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const docRef = await db.collection('tickets').add(newTicket);

    // Send SMS notification
    try {
        await sendSms(recipient, `New Ticket Created: ${subject}. ID: ${docRef.id}`);
    } catch (e) {
        console.error("Failed to send ticket SMS", e);
    }

    return NextResponse.json({ id: docRef.id, ...newTicket });
  } catch (error) {
    console.error('Error creating ticket:', error);
    return NextResponse.json({ error: 'Failed to create ticket' }, { status: 500 });
  }
}
