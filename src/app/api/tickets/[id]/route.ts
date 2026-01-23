import { db } from '@/lib/firebase';
import { getSession } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await props.params;

  try {
    const docRef = db.collection('tickets').doc(id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
    }

    const ticket = { id: doc.id, ...doc.data() } as any;

    if (ticket.userId !== session.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(ticket);
  } catch (error) {
    console.error('Error fetching ticket:', error);
    return NextResponse.json({ error: 'Failed to fetch ticket' }, { status: 500 });
  }
}

export async function DELETE(
    request: Request,
    props: { params: Promise<{ id: string }> }
  ) {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await props.params;
  
    try {
      const docRef = db.collection('tickets').doc(id);
      const doc = await docRef.get();
  
      if (!doc.exists) {
        return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
      }
  
      const ticket = { id: doc.id, ...doc.data() } as any;
  
      if (ticket.userId !== session.userId) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      
      await docRef.delete();
  
      return NextResponse.json({ success: true });
    } catch (error) {
      console.error('Error deleting ticket:', error);
      return NextResponse.json({ error: 'Failed to delete ticket' }, { status: 500 });
    }
  }

export async function PATCH(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await props.params;

  try {
    const body = await request.json();
    const { subject, body: ticketBody, recipient, status } = body;
    
    const docRef = db.collection('tickets').doc(id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
    }

    const ticket = { id: doc.id, ...doc.data() } as any;

    if (ticket.userId !== session.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const updates: any = {};
    if (subject !== undefined) updates.subject = subject;
    if (ticketBody !== undefined) updates.body = ticketBody;
    if (recipient !== undefined) updates.recipient = recipient;
    if (status !== undefined) updates.status = status;
    
    updates.updatedAt = new Date().toISOString();

    await docRef.update(updates);

    return NextResponse.json({ success: true, ...updates });
  } catch (error) {
    console.error('Error updating ticket:', error);
    return NextResponse.json({ error: 'Failed to update ticket' }, { status: 500 });
  }
}