import { db } from '@/lib/firebase';
import { getSession } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const docRef = db.collection('tickets').doc(params.id);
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
    { params }: { params: { id: string } }
  ) {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  
    try {
      const docRef = db.collection('tickets').doc(params.id);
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