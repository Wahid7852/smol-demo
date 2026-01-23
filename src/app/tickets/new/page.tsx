'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Send, Type, User, FileText, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function NewTicket() {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [recipient, setRecipient] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, body, recipient }),
      });

      if (res.ok) {
        router.push('/dashboard');
      } else {
        alert('Failed to create ticket');
      }
    } catch (error) {
      console.error(error);
      alert('Error creating ticket');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-6 flex items-center justify-center">
      <div className="w-full max-w-2xl">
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
            <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">Create New Ticket</h1>
            <p className="text-slate-400 mb-8">Raise a new support request. The recipient will be notified immediately.</p>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="relative group">
                <Type className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors z-10" />
                <input
                  id="subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="peer w-full bg-slate-950/50 border border-slate-700 rounded-xl pl-12 pr-4 pt-6 pb-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all text-white placeholder-transparent"
                  placeholder="Subject"
                  required
                />
                <label 
                  htmlFor="subject"
                  className="absolute left-12 top-2 text-xs text-slate-400 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-500 peer-placeholder-shown:top-3.5 peer-focus:top-2 peer-focus:text-xs peer-focus:text-indigo-400 cursor-text pointer-events-none"
                >
                  Subject
                </label>
              </div>

              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors z-10" />
                <input
                  id="recipient"
                  type="text"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  className="peer w-full bg-slate-950/50 border border-slate-700 rounded-xl pl-12 pr-4 pt-6 pb-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all text-white placeholder-transparent"
                  placeholder="Recipient"
                  required
                />
                <label 
                  htmlFor="recipient"
                  className="absolute left-12 top-2 text-xs text-slate-400 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-500 peer-placeholder-shown:top-3.5 peer-focus:top-2 peer-focus:text-xs peer-focus:text-indigo-400 cursor-text pointer-events-none"
                >
                  Recipient
                </label>
              </div>

              <div className="relative group">
                <FileText className="absolute left-4 top-6 w-5 h-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors z-10" />
                <textarea
                  id="body"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="peer w-full bg-slate-950/50 border border-slate-700 rounded-xl pl-12 pr-4 pt-8 pb-4 h-40 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all text-white placeholder-transparent"
                  placeholder="Description"
                  required
                />
                <label 
                  htmlFor="body"
                  className="absolute left-12 top-2 text-xs text-slate-400 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-500 peer-placeholder-shown:top-6 peer-focus:top-2 peer-focus:text-xs peer-focus:text-indigo-400 cursor-text pointer-events-none"
                >
                  Description
                </label>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary flex items-center justify-center gap-2 group"
                >
                  {loading ? <Loader2 className="animate-spin" /> : (
                    <>
                      <Send size={18} className="group-hover:-translate-y-1 group-hover:translate-x-1 transition-transform" /> 
                      Create Ticket
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
