'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, LogOut, Ticket as TicketIcon, Clock, CheckCircle2, AlertCircle, Calendar, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'CLOSED': return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
      case 'IN_PROGRESS': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default: return 'bg-slate-500/10 text-slate-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'OPEN': return <CheckCircle2 className="w-3 h-3 mr-1" />;
      case 'CLOSED': return <CheckCircle2 className="w-3 h-3 mr-1" />; // Or Lock
      case 'IN_PROGRESS': return <Clock className="w-3 h-3 mr-1" />;
      default: return <AlertCircle className="w-3 h-3 mr-1" />;
    }
  };

  return (
    <div className="min-h-screen p-6 pb-20">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              Dashboard
            </h1>
            <p className="text-slate-400 mt-1">Manage your support tickets and requests</p>
          </div>
          
          <div className="flex items-center gap-4 w-full md:w-auto">
             <Link href="/tickets/new" className="flex-1 md:flex-none">
                <button className="btn-primary flex items-center justify-center gap-2 px-6">
                    <Plus size={18} /> 
                    <span>New Ticket</span>
                </button>
             </Link>
             <button 
                onClick={handleLogout} 
                className="glass hover:bg-slate-800/50 text-slate-300 px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-all hover:text-white"
             >
                <LogOut size={18} /> 
             </button>
          </div>
        </header>

        {/* Stats Row (Optional placeholder for "pro" look) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="glass p-6 rounded-2xl flex items-center gap-4">
                <div className="p-3 bg-emerald-500/20 rounded-xl text-emerald-400">
                    <TicketIcon size={24} />
                </div>
                <div>
                    <p className="text-slate-400 text-sm">Total Tickets</p>
                    <p className="text-2xl font-bold text-white">{tickets.length}</p>
                </div>
            </div>
             <div className="glass p-6 rounded-2xl flex items-center gap-4">
                <div className="p-3 bg-blue-500/20 rounded-xl text-blue-400">
                    <Clock size={24} />
                </div>
                <div>
                    <p className="text-slate-400 text-sm">Pending</p>
                    <p className="text-2xl font-bold text-white">{tickets.filter(t => t.status === 'OPEN').length}</p>
                </div>
            </div>
             <div className="glass p-6 rounded-2xl flex items-center gap-4">
                <div className="p-3 bg-purple-500/20 rounded-xl text-purple-400">
                    <CheckCircle2 size={24} />
                </div>
                <div>
                    <p className="text-slate-400 text-sm">Resolved</p>
                    <p className="text-2xl font-bold text-white">{tickets.filter(t => t.status === 'CLOSED').length}</p>
                </div>
            </div>
        </div>

        {/* Content */}
        {loading ? (
           <div className="flex flex-col items-center justify-center py-20 text-slate-400">
             <Loader2 className="w-10 h-10 animate-spin mb-4 text-indigo-500" />
             <p>Loading tickets...</p>
           </div>
        ) : tickets.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass p-12 rounded-3xl text-center border-dashed border-2 border-slate-700/50"
          >
            <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
                <TicketIcon size={40} className="text-slate-500" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">No tickets yet</h3>
            <p className="text-slate-400 mb-8 max-w-md mx-auto">Get started by creating a new support ticket. It will be sent to your recipient via SMS immediately.</p>
            <Link href="/tickets/new">
              <button className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition-colors font-medium">
                Create Ticket
              </button>
            </Link>
          </motion.div>
        ) : (
          <div className="grid gap-4">
            {tickets.map((ticket, index) => (
              <motion.div
                key={ticket.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => router.push(`/tickets/${ticket.id}`)}
                className="glass-card p-6 rounded-2xl group cursor-pointer hover:border-indigo-500/30 transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                  <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center ${getStatusColor(ticket.status)}`}>
                            {getStatusIcon(ticket.status)}
                            {ticket.status}
                        </span>
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                            <Calendar size={12} />
                            {new Date(ticket.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="text-xl font-semibold text-white group-hover:text-indigo-400 transition-colors">
                        {ticket.subject}
                      </h3>
                  </div>
                </div>
                
                <p className="text-slate-400 mb-6 line-clamp-2 text-sm leading-relaxed">
                    {ticket.body}
                </p>
                
                <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-xs font-bold text-indigo-400">
                            {ticket.recipient.charAt(0)}
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xs text-slate-500">Recipient</span>
                            <span className="text-sm text-slate-300 font-medium">{ticket.recipient}</span>
                        </div>
                    </div>
                    <button className="text-xs text-indigo-400 hover:text-indigo-300 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                        View Details →
                    </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
