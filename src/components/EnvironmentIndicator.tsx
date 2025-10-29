'use client';

import { useState } from 'react';
import { config, environmentMeta } from '@/config/environment';
import { Info } from 'lucide-react';

export function EnvironmentIndicator() {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div
        className={`${environmentMeta.color} text-white rounded-lg shadow-lg transition-all duration-200 cursor-pointer`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2 p-2">
          <Info className="w-4 h-4" />
          <span className="text-sm font-medium">{environmentMeta.label}</span>
        </div>

        {isExpanded && (
          <div className="p-2 pt-0 text-xs border-t border-white/20">
            <span className="opacity-90">API: {config.api.url}</span>
          </div>
        )}
      </div>
    </div>
  );
}
