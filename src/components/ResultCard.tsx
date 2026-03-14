import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Building2, User, Briefcase, Globe, Linkedin, Mail, Copy, Check, AlertCircle } from 'lucide-react';
import { CeoData } from '../lib/gemini';

interface ResultCardProps {
  data: CeoData;
}

export function ResultCard({ data }: ResultCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    if (data.email) {
      navigator.clipboard.writeText(data.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (data.error) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl mx-auto mt-8 p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl flex items-start space-x-4"
      >
        <AlertCircle className="w-6 h-6 text-red-500 dark:text-red-400 flex-shrink-0 mt-1" />
        <div>
          <h3 className="text-lg font-semibold text-red-800 dark:text-red-300">Search Failed</h3>
          <p className="text-red-600 dark:text-red-400 mt-1">{data.error}</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-2xl mx-auto mt-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl overflow-hidden"
    >
      <div className="p-8">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
            <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{data.companyName}</h2>
            <div className="flex items-center text-slate-500 dark:text-slate-400 mt-1">
              <Briefcase className="w-4 h-4 mr-1.5" />
              <span className="text-sm font-medium">{data.industry}</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-6 border border-slate-100 dark:border-slate-800">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Chief Executive Officer</p>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{data.ceoFullName}</h3>
              <p className="text-slate-500 dark:text-slate-400">First Name: {data.ceoFirstName}</p>
            </div>
            <div className="w-16 h-16 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center flex-shrink-0">
              <User className="w-8 h-8 text-slate-400 dark:text-slate-500" />
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data.website && (
              <a
                href={data.website.startsWith('http') ? data.website : `https://${data.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-blue-500 dark:hover:border-blue-400 transition-colors group"
              >
                <Globe className="w-5 h-5 text-slate-400 group-hover:text-blue-500 mr-3" />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">Website</span>
              </a>
            )}
            
            {data.linkedin && (
              <a
                href={data.linkedin.startsWith('http') ? data.linkedin : `https://${data.linkedin}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-blue-500 dark:hover:border-blue-400 transition-colors group"
              >
                <Linkedin className="w-5 h-5 text-slate-400 group-hover:text-blue-500 mr-3" />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">LinkedIn Profile</span>
              </a>
            )}

            {data.email && (
              <button
                onClick={handleCopyEmail}
                className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-blue-500 dark:hover:border-blue-400 transition-colors group sm:col-span-2"
              >
                <div className="flex items-center overflow-hidden">
                  <Mail className="w-5 h-5 text-slate-400 group-hover:text-blue-500 mr-3 flex-shrink-0" />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">{data.email}</span>
                </div>
                {copied ? (
                  <Check className="w-4 h-4 text-green-500 flex-shrink-0 ml-2" />
                ) : (
                  <Copy className="w-4 h-4 text-slate-400 group-hover:text-blue-500 flex-shrink-0 ml-2" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
