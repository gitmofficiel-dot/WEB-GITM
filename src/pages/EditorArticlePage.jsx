import React, { lazy, Suspense } from 'react';
import { useParams } from 'react-router-dom';

// Route page: lazy-loads the heavy editor (Quill) one level below App.jsx,
// so its vendor chunk is fetched only when an /editor/* route opens.
const SmartArticleEditor = lazy(() => import('../components/dashboards/SmartArticleEditor'));

export default function EditorArticlePage() {
  const { id } = useParams();
  return (
    <Suspense fallback={<div className="p-6 text-center text-[#5B6B82]">Loading...</div>}>
      {/* Key by article id (or 'new') so editor state never leaks between articles */}
      <SmartArticleEditor key={id || 'new'} standalone />
    </Suspense>
  );
}
