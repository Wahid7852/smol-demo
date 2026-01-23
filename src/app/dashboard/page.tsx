'use client';

import { useEffect, useState } from 'react';
import { Plus, LogOut, Ticket as TicketIcon, Clock, CheckCircle2, AlertCircle, Calendar, Loader2, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ThemeToggle } from '@/components/ThemeToggle';

interface Ticket {
  id: string;
  subject: string;
  body: string;
  status: string;
  recipient: string;
  createdAt: string;
}

export default function Dashboard() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const res = await fetch('/api/tickets');
      if (res.status === 401) {
        router.push('/');
        return;
      }
      const data = await res.json();
      
      if (Array.isArray(data)) {
        setTickets(data);
      } else {
        console.error('Expected array but got:', data);
        setTickets([]);
      }
    } catch (error) {
      console.error('Failed to fetch tickets', error);
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/');
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      OPEN: 'bg-green-100 text-green-700 border-green-200',
      CLOSED: 'bg-gray-100 text-gray-700 border-gray-200',
      IN_PROGRESS: 'bg-amber-100 text-amber-700 border-amber-200',
    };
    
    const icons = {
      OPEN: <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />,
      CLOSED: <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />,
      IN_PROGRESS: <Clock className="w-3.5 h-3.5 mr-1.5" />,
    };

    const style = styles[status as keyof typeof styles] || styles.CLOSED;
    const icon = icons[status as keyof typeof icons] || icons.CLOSED;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}>
        {icon}
        {status.replace('_', ' ')}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[var(--background)] pb-20 transition-colors duration-200">
      <nav className="bg-[var(--card-bg)] border-b border-[var(--card-border)] px-6 py-4 transition-colors duration-200">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
               <TicketIcon className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-[var(--foreground)] tracking-tight">Support Desk</span>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <button 
              onClick={handleLogout} 
              className="text-sm text-[var(--muted-text)] hover:text-[var(--foreground)] font-medium transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">Dashboard</h1>
            <p className="text-[var(--muted-text)] text-sm mt-1">Overview of your support tickets</p>
          </div>
          {!loading && tickets.length > 0 && (
            <Link href="/tickets/new">
              <button className="btn-primary flex items-center gap-2 relative overflow-hidden">
                <Plus size={18} /> 
                <span>Create Ticket</span>
              </button>
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="card-base p-6 flex flex-col">
                <span className="text-sm font-medium text-[var(--muted-text)] mb-2">Total Tickets</span>
                <span className="text-3xl font-bold text-[var(--foreground)]">{tickets.length}</span>
            </div>
             <div className="card-base p-6 flex flex-col">
                <span className="text-sm font-medium text-[var(--muted-text)] mb-2">Pending</span>
                <span className="text-3xl font-bold text-[var(--foreground)]">{tickets.filter(t => t.status === 'OPEN').length}</span>
            </div>
             <div className="card-base p-6 flex flex-col">
                <span className="text-sm font-medium text-[var(--muted-text)] mb-2">Resolved</span>
                <span className="text-3xl font-bold text-[var(--foreground)]">{tickets.filter(t => t.status === 'CLOSED').length}</span>
            </div>
        </div>

        {loading ? (
           <div className="flex flex-col items-center justify-center py-20 text-[var(--muted-text)]">
             <Loader2 className="w-8 h-8 animate-spin mb-3 text-indigo-600" />
             <p>Loading tickets...</p>
           </div>
        ) : tickets.length === 0 ? (
          <div className="card-base p-16 text-center">
            <div className="w-16 h-16 bg-gray-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <TicketIcon className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-[var(--foreground)] mb-1">No tickets found</h3>
            <p className="text-[var(--muted-text)] mb-6 max-w-sm mx-auto">Get started by creating a new ticket to track support requests.</p>
            <Link href="/tickets/new">
              <button className="btn-secondary inline-flex items-center gap-2 relative">
                <Plus size={16} />
                Create Ticket
              </button>
            </Link>
          </div>
        ) : (
          <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-lg shadow-sm overflow-hidden transition-colors duration-200">
             <table className="min-w-full divide-y divide-[var(--card-border)]">
                <thead className="bg-gray-50 dark:bg-slate-800/50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[var(--muted-text)] uppercase tracking-wider">Status</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[var(--muted-text)] uppercase tracking-wider">Subject</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[var(--muted-text)] uppercase tracking-wider">Recipient</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[var(--muted-text)] uppercase tracking-wider">Created</th>
                    <th scope="col" className="relative px-6 py-3">
                      <span className="sr-only">View</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-[var(--card-bg)] divide-y divide-[var(--card-border)]">
                  {tickets.map((ticket) => (
                    <tr 
                      key={ticket.id} 
                      onClick={() => router.push(`/tickets/${ticket.id}`)}
                      className="hover:bg-gray-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(ticket.status)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-[var(--foreground)]">{ticket.subject}</div>
                        <div className="text-sm text-[var(--muted-text)] truncate max-w-xs">{ticket.body}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--muted-text)]">
                        {ticket.recipient}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--muted-text)]">
                        {new Date(ticket.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <ArrowUpRight className="w-4 h-4 text-gray-400 inline-block" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
          </div>
        )}
      </main>
    </div>
  );
}
