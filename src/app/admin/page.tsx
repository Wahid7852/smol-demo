'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Trash2, Search, Filter, ArrowUpRight, CheckCircle2, Clock, AlertCircle, Loader2, Edit2, X, Save } from 'lucide-react';
import Link from 'next/link';
import { ThemeToggle } from '@/components/ThemeToggle';

interface Ticket {
  id: string;
  subject: string;
  body: string;
  status: string;
  recipient: string;
  createdAt: string;
  creator?: string;
}

export default function AdminDashboard() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const router = useRouter();

  // ... fetchTickets ...

  const handleEditClick = (e: React.MouseEvent, ticket: Ticket) => {
    e.stopPropagation();
    setEditingTicket(ticket);
    setIsEditModalOpen(true);
  };

  const handleUpdateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTicket) return;

    setUpdateLoading(true);
    try {
      const res = await fetch(`/api/admin/tickets/${editingTicket.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: editingTicket.status,
          subject: editingTicket.subject,
          body: editingTicket.body,
          recipient: editingTicket.recipient
        })
      });

      if (res.ok) {
        setTickets(tickets.map(t => t.id === editingTicket.id ? { ...t, ...editingTicket } : t));
        setIsEditModalOpen(false);
        setEditingTicket(null);
      } else {
        alert('Failed to update ticket');
      }
    } catch (error) {
      console.error('Error updating ticket:', error);
      alert('Error updating ticket');
    } finally {
      setUpdateLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const res = await fetch('/api/admin/tickets');
      if (res.status === 401) {
        router.push('/');
        return;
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
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[var(--muted-text)] uppercase tracking-wider">Created By</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[var(--muted-text)] uppercase tracking-wider">Date</th>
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
                            {ticket.creator || 'Unknown'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--muted-text)]">
                            {new Date(ticket.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                    onClick={(e) => handleEditClick(e, ticket)}
                                    className="p-1.5 text-blue-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition-colors"
                                    title="Edit Ticket"
                                >
                                    <Edit2 className="w-4 h-4" />
                                </button>
                                <button 
                                    onClick={(e) => handleDelete(e, ticket.id)}
                                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                                    title="Delete Ticket"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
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

        {/* Edit Modal */}
        {isEditModalOpen && editingTicket && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--card-border)]">
                <h2 className="text-lg font-semibold text-[var(--foreground)]">Edit Ticket</h2>
                <button 
                  onClick={() => setIsEditModalOpen(false)}
                  className="text-[var(--muted-text)] hover:text-[var(--foreground)] transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              
              <form onSubmit={handleUpdateTicket} className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-[var(--muted-text)]">Status</label>
                  <select
                    value={editingTicket.status}
                    onChange={(e) => setEditingTicket({...editingTicket, status: e.target.value})}
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-lg text-[var(--foreground)] focus:ring-2 focus:ring-[var(--primary)] outline-none"
                  >
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-[var(--muted-text)]">Subject</label>
                  <input
                    type="text"
                    value={editingTicket.subject}
                    onChange={(e) => setEditingTicket({...editingTicket, subject: e.target.value})}
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-lg text-[var(--foreground)] focus:ring-2 focus:ring-[var(--primary)] outline-none"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-[var(--muted-text)]">Recipient</label>
                  <input
                    type="text"
                    value={editingTicket.recipient}
                    onChange={(e) => setEditingTicket({...editingTicket, recipient: e.target.value})}
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-lg text-[var(--foreground)] focus:ring-2 focus:ring-[var(--primary)] outline-none"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-[var(--muted-text)]">Description</label>
                  <textarea
                    value={editingTicket.body}
                    onChange={(e) => setEditingTicket({...editingTicket, body: e.target.value})}
                    rows={4}
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--card-border)] rounded-lg text-[var(--foreground)] focus:ring-2 focus:ring-[var(--primary)] outline-none resize-none"
                    required
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="px-4 py-2 text-sm font-medium text-[var(--muted-text)] hover:text-[var(--foreground)] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={updateLoading}
                    className="px-4 py-2 text-sm font-medium text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-lg transition-colors flex items-center gap-2"
                  >
                    {updateLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
