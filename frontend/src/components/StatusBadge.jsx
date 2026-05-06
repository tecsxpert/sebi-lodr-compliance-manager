import React from 'react';
import { clsx } from 'clsx';
import { CheckCircle2, Clock, AlertCircle } from 'lucide-react';

const StatusBadge = ({ status }) => {
  const config = {
    COMPLIANT: {
      style: 'bg-gold-light text-[#92750a] border-gold',
      icon: CheckCircle2
    },
    PENDING: {
      style: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: Clock
    },
    IN_PROGRESS: {
      style: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: Clock
    },
    NON_COMPLIANT: {
      style: 'bg-red-50 text-red-700 border-red-200',
      icon: AlertCircle
    },
    OVERDUE: {
      style: 'bg-red-50 text-red-700 border-red-200',
      icon: AlertCircle
    }
  };

  const current = config[status] || config.PENDING;
  const Icon = current.icon;

  return (
    <span className={clsx(
      'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold border uppercase tracking-widest transition-all duration-300',
      current.style
    )}>
      <Icon size={12} />
      {status.replace('_', ' ')}
    </span>
  );
};

export default StatusBadge;
