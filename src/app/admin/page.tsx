'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Trash2, Search, Filter, ArrowUpRight, CheckCircle2, Clock, AlertCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { ThemeToggle } from '@/components/ThemeToggle';

interface Ticket {
  id: string;
  subject: string;
  body: string;
  status: string;
  recipient: string;
  createdAt: string;
}

export default function AdminDashboard() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const res = await fetch('/api/tickets');
      if (res.status === 401) {
        // No auth for now, but keeping this check in case API changes
        // router.push('/'); 
        // return;
      }
      const data = await res.json();
      
      if (Array.isArray(data)) {
        setTickets(data);
      } else {
        setTickets([]);
      }
    } catch (error) {
      console.error('Failed to fetch tickets', error);
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if(!confirm("Admin: Are you sure you want to delete this ticket?")) return;
    
    try {
        const res = await fetch(`/api/tickets/${id}`, { method: 'DELETE' });
        if(res.ok) {
            setTickets(tickets.filter(t => t.id !== id));
        } else {
            alert("Failed to delete ticket");
        }
    } catch (e) {
        console.error(e);
        alert("Error deleting ticket");
    }
  }

  const filteredTickets = tickets.filter(ticket => 
    ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ticket.recipient.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ticket.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    const styles = {
      OPEN: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
      CLOSED: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
      IN_PROGRESS: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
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
      <nav className="bg-slate-900 border-b border-slate-800 px-6 py-4 transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-red-600 p-2 rounded-lg shadow-lg shadow-red-900/20">
               <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">Admin Portal</span>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link href="/dashboard" className="text-sm text-slate-400 hover:text-white font-medium transition-colors">
              Exit to App
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">Ticket Management</h1>
            <p className="text-[var(--muted-text)] text-sm mt-1">Full access control over all system tickets</p>
          </div>
        </div>

        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl shadow-sm p-4 mb-6 transition-colors duration-200">
            <div className="flex items-center gap-3">
                <Search className="w-5 h-5 text-[var(--muted-text)]" />
                <input 
                    type="text" 
                    placeholder="Search tickets by subject, recipient, or status..." 
                    className="flex-1 bg-transparent border-none outline-none text-[var(--foreground)] placeholder-[var(--muted-text)]"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
        </div>

        {loading ? (
           <div className="flex flex-col items-center justify-center py-20 text-[var(--muted-text)]">
             <Loader2 className="w-8 h-8 animate-spin mb-3 text-[var(--primary)]" />
             <p>Loading admin data...</p>
           </div>
        ) : (
          <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-lg shadow-sm overflow-hidden transition-colors duration-200">
             <table className="min-w-full divide-y divide-[var(--card-border)]">
                <thead className="bg-gray-50 dark:bg-slate-800/50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[var(--muted-text)] uppercase tracking-wider">ID</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[var(--muted-text)] uppercase tracking-wider">Status</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[var(--muted-text)] uppercase tracking-wider">Subject</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[var(--muted-text)] uppercase tracking-wider">Recipient</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[var(--muted-text)] uppercase tracking-wider">Created</th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-[var(--muted-text)] uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-[var(--card-bg)] divide-y divide-[var(--card-border)]">
                  {filteredTickets.length > 0 ? (
                      filteredTickets.map((ticket) => (
                        <tr 
                          key={ticket.id} 
                          onClick={() => router.push(`/tickets/${ticket.id}`)}
                          className="hover:bg-gray-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors group"
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-xs text-[var(--muted-text)] font-mono">
                            {ticket.id.substring(0, 8)}...
                          </td>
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
                            <button 
                                onClick={(e) => handleDelete(e, ticket.id)}
                                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                                title="Delete Ticket"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                  ) : (
                      <tr>
                          <td colSpan={6} className="px-6 py-10 text-center text-[var(--muted-text)]">
                              No tickets found matching your search.
                          </td>
                      </tr>
                  )}
                </tbody>
              </table>
          </div>
        )}
      </main>
    </div>
  );
}
