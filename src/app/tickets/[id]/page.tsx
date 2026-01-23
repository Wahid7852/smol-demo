'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Clock, CheckCircle2, Calendar, User, FileText, Trash2, Loader2 } from 'lucide-react';
import Link from 'next/link';

interface Ticket {
  id: string;
  subject: string;
  body: string;
  status: string;
  recipient: string;
  createdAt: string;
}

export default function TicketDetail() {
  const params = useParams();
  const id = params?.id as string;
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (id) fetchTicket();
  }, [id]);

  const fetchTicket = async () => {
    try {
      const res = await fetch(`/api/tickets/${id}`);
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
          const res = await fetch(`/api/tickets/${id}`, { method: 'DELETE' });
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[var(--muted-text)] bg-[var(--background)] transition-colors duration-200">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-[var(--muted-text)] gap-4 bg-[var(--background)] transition-colors duration-200">
        <p>Ticket not found</p>
        <Link href="/dashboard" className="text-[var(--primary)] hover:text-[var(--primary-hover)] font-medium">Back to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] p-6 flex items-center justify-center transition-colors duration-200">
      <div className="w-full max-w-3xl">
        <Link 
          href="/dashboard" 
          className="inline-flex items-center text-[var(--muted-text)] hover:text-[var(--foreground)] mb-6 transition-colors group"
        >
          <div className="w-8 h-8 rounded-full bg-[var(--card-bg)] border border-[var(--card-border)] flex items-center justify-center mr-3 group-hover:border-[var(--muted-text)] transition-colors">
            <ArrowLeft size={16} />
          </div>
          <span className="font-medium">Back to Dashboard</span>
        </Link>

        <div className="card-base p-8 md:p-10">
            <div className="flex justify-between items-start mb-8">
                <div className="flex-1 mr-4">
                    <div className="flex items-center gap-3 mb-4 flex-wrap">
                        {getStatusBadge(ticket.status)}
                        <span className="text-sm text-[var(--muted-text)] flex items-center gap-1">
                            <Calendar size={14} />
                            {new Date(ticket.createdAt).toLocaleString()}
                        </span>
                    </div>
                    
                    <h1 className="text-2xl font-bold text-[var(--foreground)]">
                        {ticket.subject}
                    </h1>
                </div>
                
                <div className="flex gap-2">
                    <button 
                        onClick={handleDelete}
                        disabled={deleting}
                        className="p-2 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 bg-[var(--card-bg)] border border-[var(--card-border)]"
                        title="Delete Ticket"
                    >
                        {deleting ? <Loader2 size={20} className="animate-spin" /> : <Trash2 size={20} />}
                    </button>
                </div>
            </div>

            <div className="space-y-6">
                <div className="p-5 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-100 dark:border-slate-700/50">
                    <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-[var(--muted-text)] uppercase tracking-wider">
                        <User size={14} /> Recipient
                    </div>
                    <p className="text-base text-[var(--foreground)] font-medium">{ticket.recipient}</p>
                </div>

                <div className="p-6 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-100 dark:border-slate-700/50">
                        <div className="flex items-center gap-2 mb-4 text-xs font-semibold text-[var(--muted-text)] uppercase tracking-wider">
                        <FileText size={14} /> Description
                    </div>
                    <p className="text-[var(--foreground)] leading-relaxed whitespace-pre-wrap">
                        {ticket.body}
                    </p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}