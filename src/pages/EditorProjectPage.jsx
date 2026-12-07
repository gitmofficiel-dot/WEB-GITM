import React, { lazy, Suspense } from 'react';

// Route page: lazy-loads the heavy editor (Quill) one level below App.jsx,
// so its vendor chunk is fetched only when an /editor/* route opens.
const SmartProjectBuilder = lazy(() => import('../components/dashboards/SmartProjectBuilder'));

export default function EditorProjectPage() {
  return (
    <Suspense fallback={<div className="p-6 text-center text-[#5B6B82]">Loading...</div>}>
      <SmartProjectBuilder standalone />
    </Suspense>
  );
}
