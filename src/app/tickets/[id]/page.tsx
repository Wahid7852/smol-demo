'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Clock, CheckCircle2, AlertCircle, Calendar, User, FileText, Trash2, Loader2, Edit2, Save, X } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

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
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  // Edit form state
  const [editForm, setEditForm] = useState({
    subject: '',
    recipient: '',
    body: '',
    status: ''
  });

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
      setEditForm({
        subject: data.subject,
        recipient: data.recipient,
        body: data.body,
        status: data.status
      });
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

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/tickets/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm)
      });

      if (res.ok) {
        setTicket({ ...ticket!, ...editForm });
        setIsEditing(false);
      } else {
        alert("Failed to update ticket");
      }
    } catch (error) {
      console.error(error);
      alert("Error updating ticket");
    } finally {
      setSaving(false);
    }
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
                    <div className="flex-1 mr-4">
                        <div className="flex items-center gap-3 mb-3 flex-wrap">
                            {isEditing ? (
                                <select
                                    value={editForm.status}
                                    onChange={(e) => setEditForm({...editForm, status: e.target.value})}
                                    className="px-3 py-1 rounded-full text-xs font-medium border bg-slate-900/50 border-slate-700 text-slate-300 focus:outline-none focus:border-indigo-500"
                                >
                                    <option value="OPEN">OPEN</option>
                                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                                    <option value="CLOSED">CLOSED</option>
                                </select>
                            ) : (
                                <span className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center ${getStatusColor(ticket.status)}`}>
                                    {getStatusIcon(ticket.status)}
                                    {ticket.status}
                                </span>
                            )}
                            <span className="text-sm text-slate-500 flex items-center gap-1">
                                <Calendar size={14} />
                                {new Date(ticket.createdAt).toLocaleString()}
                            </span>
                        </div>
                        
                        {isEditing ? (
                            <input
                                type="text"
                                value={editForm.subject}
                                onChange={(e) => setEditForm({...editForm, subject: e.target.value})}
                                className="w-full text-3xl font-bold bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 mb-2"
                            />
                        ) : (
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                                {ticket.subject}
                            </h1>
                        )}
                    </div>
                    
                    <div className="flex gap-2">
                        {isEditing ? (
                            <>
                                <button 
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="p-2 text-emerald-400 hover:text-emerald-300 transition-colors rounded-lg hover:bg-emerald-500/10 bg-slate-800/50"
                                    title="Save Changes"
                                >
                                    {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                                </button>
                                <button 
                                    onClick={() => { setIsEditing(false); setEditForm({...ticket!, body: ticket!.body, subject: ticket!.subject, recipient: ticket!.recipient, status: ticket!.status}); }}
                                    className="p-2 text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-slate-700/50 bg-slate-800/50"
                                    title="Cancel"
                                >
                                    <X size={20} />
                                </button>
                            </>
                        ) : (
                            <button 
                                onClick={() => setIsEditing(true)}
                                className="p-2 text-indigo-400 hover:text-indigo-300 transition-colors rounded-lg hover:bg-indigo-500/10 bg-slate-800/50"
                                title="Edit Ticket"
                            >
                                <Edit2 size={20} />
                            </button>
                        )}
                        <button 
                            onClick={handleDelete}
                            disabled={deleting}
                            className="p-2 text-red-400 hover:text-red-300 transition-colors rounded-lg hover:bg-red-500/10 bg-slate-800/50"
                            title="Delete Ticket"
                        >
                            {deleting ? <Loader2 size={20} className="animate-spin" /> : <Trash2 size={20} />}
                        </button>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800/50">
                        <div className="flex items-center gap-2 mb-2 text-xs font-medium text-slate-500 uppercase tracking-wider">
                            <User size={14} /> Recipient
                        </div>
                        {isEditing ? (
                            <input
                                type="text"
                                value={editForm.recipient}
                                onChange={(e) => setEditForm({...editForm, recipient: e.target.value})}
                                className="w-full text-lg font-medium bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-1 text-white focus:outline-none focus:border-indigo-500"
                            />
                        ) : (
                            <p className="text-lg text-white font-medium">{ticket.recipient}</p>
                        )}
                    </div>

                    <div className="p-6 bg-slate-900/50 rounded-xl border border-slate-800/50">
                         <div className="flex items-center gap-2 mb-4 text-xs font-medium text-slate-500 uppercase tracking-wider">
                            <FileText size={14} /> Description
                        </div>
                        {isEditing ? (
                            <textarea
                                value={editForm.body}
                                onChange={(e) => setEditForm({...editForm, body: e.target.value})}
                                rows={6}
                                className="w-full text-slate-300 bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-indigo-500 leading-relaxed"
                            />
                        ) : (
                            <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                                {ticket.body}
                            </p>
                        )}
                    </div>
                </div>
           </div>
        </motion.div>
      </div>
    </div>
  );
}