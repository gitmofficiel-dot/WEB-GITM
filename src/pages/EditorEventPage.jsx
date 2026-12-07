import React, { lazy, Suspense } from 'react';

// Route page: lazy-loads the heavy editor (Quill) one level below App.jsx,
// so its vendor chunk is fetched only when an /editor/* route opens.
const SmartEventEditor = lazy(() => import('../components/dashboards/SmartEventEditor'));

export default function EditorEventPage() {
  return (
    <Suspense fallback={<div className="p-6 text-center text-[#5B6B82]">Loading...</div>}>
      <SmartEventEditor standalone />
    </Suspense>
  );
}
