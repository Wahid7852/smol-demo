'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Clock, CheckCircle2, AlertCircle, Calendar, User, FileText, Trash2, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

interface Ticket {
  id: string;
  subject: string;
  body: string;
  status: string;
  recipient: string;
  createdAt: string;
}

export default function TicketDetail({ params }: { params: { id: string } }) {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchTicket();
  }, [params.id]);

  const fetchTicket = async () => {
    try {
      const res = await fetch(`/api/tickets/${params.id}`);
      if (res.status === 401) {
        router.push('/');
        return;
      }
      if (!res.ok) throw new Error('Failed to fetch ticket');
      const data = await res.json();
      setTicket(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
      if(!confirm("Are you sure you want to delete this ticket?")) return;
      
      setDeleting(true);
      try {
          const res = await fetch(`/api/tickets/${params.id}`, { method: 'DELETE' });
          if(res.ok) {
              router.push('/dashboard');
          } else {
              alert("Failed to delete ticket");
          }
      } catch (e) {
          console.error(e);
          alert("Error deleting ticket");
      } finally {
          setDeleting(false);
      }
  }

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
      case 'OPEN': return <CheckCircle2 className="w-4 h-4 mr-2" />;
      case 'CLOSED': return <CheckCircle2 className="w-4 h-4 mr-2" />;
      case 'IN_PROGRESS': return <Clock className="w-4 h-4 mr-2" />;
      default: return <AlertCircle className="w-4 h-4 mr-2" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-slate-400 gap-4">
        <p>Ticket not found</p>
        <Link href="/dashboard" className="text-indigo-400 hover:text-indigo-300">Back to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 flex items-center justify-center">
      <div className="w-full max-w-3xl">
        <Link 
          href="/dashboard" 
          className="inline-flex items-center text-slate-400 hover:text-white mb-8 transition-colors group"
        >
          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center mr-3 group-hover:bg-indigo-600 transition-colors">
            <ArrowLeft size={16} />
          </div>
          <span className="font-medium">Back to Dashboard</span>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass p-8 md:p-10 rounded-3xl relative overflow-hidden"
        >
           <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
           
           <div className="relative z-10">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <div className="flex items-center gap-3 mb-3">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center ${getStatusColor(ticket.status)}`}>
                                {getStatusIcon(ticket.status)}
                                {ticket.status}
                            </span>
                            <span className="text-sm text-slate-500 flex items-center gap-1">
                                <Calendar size={14} />
                                {new Date(ticket.createdAt).toLocaleString()}
                            </span>
                        </div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                            {ticket.subject}
                        </h1>
                    </div>
                    
                    <button 
                        onClick={handleDelete}
                        disabled={deleting}
                        className="p-2 text-slate-400 hover:text-red-400 transition-colors rounded-lg hover:bg-red-500/10"
                        title="Delete Ticket"
                    >
                        {deleting ? <Loader2 size={20} className="animate-spin" /> : <Trash2 size={20} />}
                    </button>
                </div>

                <div className="space-y-6">
                    <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800/50">
                        <div className="flex items-center gap-2 mb-2 text-xs font-medium text-slate-500 uppercase tracking-wider">
                            <User size={14} /> Recipient
                        </div>
                        <p className="text-lg text-white font-medium">{ticket.recipient}</p>
                    </div>

                    <div className="p-6 bg-slate-900/50 rounded-xl border border-slate-800/50">
                         <div className="flex items-center gap-2 mb-4 text-xs font-medium text-slate-500 uppercase tracking-wider">
                            <FileText size={14} /> Description
                        </div>
                        <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                            {ticket.body}
                        </p>
                    </div>
                </div>
           </div>
        </motion.div>
      </div>
    </div>
  );
}