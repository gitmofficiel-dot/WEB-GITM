import React, { lazy, Suspense } from 'react';

// Route page: lazy-loads the heavy editor (Quill) one level below App.jsx,
// so its vendor chunk is fetched only when an /editor/* route opens.
const SmartCourseBuilder = lazy(() => import('../components/dashboards/SmartCourseBuilder'));

export default function EditorCoursePage() {
  return (
    <Suspense fallback={<div className="p-6 text-center text-gray-500">Loading...</div>}>
      <SmartCourseBuilder standalone />
    </Suspense>
  );
}
