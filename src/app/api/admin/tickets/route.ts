import { db } from '@/lib/firebase';
import { getSession } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Admin fetches ALL tickets, ordered by creation time
    const ticketsSnapshot = await db.collection('tickets')
      .orderBy('createdAt', 'desc')
      .get();

    const tickets = ticketsSnapshot.docs.map(doc => ({ 
      id: doc.id, 
      ...doc.data() 
    }));

    // Fetch user details for each ticket
    const userIds = Array.from(new Set(tickets.map((t: any) => t.userId).filter(Boolean)));
    
    const usersMap: Record<string, string> = {};
    if (userIds.length > 0) {
        // Optimization: Use 'in' query for batches of 10
        // Or simpler Promise.all for this demo scale
        await Promise.all(userIds.map(async (uid) => {
            const userDoc = await db.collection('users').doc(uid as string).get();
            if (userDoc.exists) {
                usersMap[uid as string] = userDoc.data()?.phoneNumber || 'Unknown';
            }
        }));
    }

    const enrichedTickets = tickets.map((t: any) => ({
        ...t,
        creator: usersMap[t.userId] || 'Unknown'
    }));
    
    return NextResponse.json(enrichedTickets);
  } catch (error) {
    console.error('Error fetching admin tickets:', error);
    return NextResponse.json({ error: 'Failed to fetch tickets' }, { status: 500 });
  }
}
