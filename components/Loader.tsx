
import React from 'react';

export const Loader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center text-center">
      <div className="w-16 h-16 border-4 border-t-4 border-t-indigo-500 border-slate-200 dark:border-slate-700 rounded-full animate-spin"></div>
      <p className="mt-4 text-lg font-semibold text-slate-600 dark:text-slate-300">Generating your image...</p>
      <p className="text-sm text-slate-500 dark:text-slate-400">This may take a moment.</p>
    </div>
  );
};
