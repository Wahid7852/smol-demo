'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Send, Type, User, FileText, Loader2, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function NewTicket() {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [recipient, setRecipient] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const router = useRouter();

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (subject.trim().length < 3) newErrors.subject = 'Subject must be at least 3 characters';
    if (recipient.trim().length < 2) newErrors.recipient = 'Recipient must be at least 2 characters';
    if (body.trim().length < 10) newErrors.body = 'Description must be at least 10 characters';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    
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
    <div className="min-h-screen bg-[var(--background)] p-6 flex items-center justify-center transition-colors duration-200">
      <div className="w-full max-w-2xl">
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
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-[var(--foreground)]">Create New Ticket</h1>
                <p className="text-[var(--muted-text)] mt-1">Raise a new support request. The recipient will be notified immediately.</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label htmlFor="subject" className="block text-sm font-medium text-[var(--foreground)]">
                    Subject
                </label>
                <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                        <Type size={18} />
                    </div>
                    <input
                        id="subject"
                        type="text"
                        value={subject}
                        onChange={(e) => {
                            setSubject(e.target.value);
                            if (errors.subject) setErrors({...errors, subject: ''});
                        }}
                        className={`input-field pl-10 ${errors.subject ? 'border-red-500 focus:ring-red-500' : ''}`}
                        placeholder="Brief summary of the issue"
                        required
                    />
                </div>
                {errors.subject && (
                    <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle size={12} /> {errors.subject}
                    </p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="recipient" className="block text-sm font-medium text-[var(--foreground)]">
                    Recipient
                </label>
                <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                        <User size={18} />
                    </div>
                    <input
                        id="recipient"
                        type="text"
                        value={recipient}
                        onChange={(e) => {
                            setRecipient(e.target.value);
                            if (errors.recipient) setErrors({...errors, recipient: ''});
                        }}
                        className={`input-field pl-10 ${errors.recipient ? 'border-red-500 focus:ring-red-500' : ''}`}
                        placeholder="Who is this for?"
                        required
                    />
                </div>
                {errors.recipient && (
                    <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle size={12} /> {errors.recipient}
                    </p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="body" className="block text-sm font-medium text-[var(--foreground)]">
                    Description
                </label>
                <div className="relative">
                    <div className="absolute left-3 top-3 pointer-events-none text-gray-400">
                        <FileText size={18} />
                    </div>
                    <textarea
                        id="body"
                        value={body}
                        onChange={(e) => {
                            setBody(e.target.value);
                            if (errors.body) setErrors({...errors, body: ''});
                        }}
                        rows={4}
                        className={`input-field pl-10 py-3 min-h-[120px] ${errors.body ? 'border-red-500 focus:ring-red-500' : ''}`}
                        placeholder="Detailed description of the problem..."
                        required
                    />
                </div>
                {errors.body && (
                    <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle size={12} /> {errors.body}
                    </p>
                )}
              </div>

              <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary"
                  >
                    {loading ? <Loader2 className="animate-spin w-5 h-5" /> : (
                        <span className="flex items-center gap-2">
                            <Send size={18} />
                            Submit Ticket
                        </span>
                    )}
                  </button>
              </div>
            </form>
        </div>
      </div>
    </div>
  );
}
