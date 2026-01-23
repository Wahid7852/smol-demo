import { db } from '@/lib/firebase';
import { getSession } from '@/lib/auth';
import { NextResponse } from 'next/server';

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

    const updates: any = {
      updatedAt: new Date().toISOString()
    };
    
    if (subject !== undefined) updates.subject = subject;
    if (ticketBody !== undefined) updates.body = ticketBody;
    if (recipient !== undefined) updates.recipient = recipient;
    if (status !== undefined) updates.status = status;

    await docRef.update(updates);

    return NextResponse.json({ id, ...updates });
  } catch (error) {
    console.error('Error updating ticket:', error);
    return NextResponse.json({ error: 'Failed to update ticket' }, { status: 500 });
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
      await docRef.delete();
      return NextResponse.json({ success: true });
    } catch (error) {
      console.error('Error deleting ticket:', error);
      return NextResponse.json({ error: 'Failed to delete ticket' }, { status: 500 });
    }
  }
