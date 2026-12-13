import React from 'react';
import EmbedRenderer from './EmbedRenderer';
import DOMPurify from 'dompurify';

const RichContentRenderer = ({ content, mediaUrls = [] }) => {
  if (!content && (!mediaUrls || mediaUrls.length === 0)) return null;

  return (
    <div className="rich-content prose prose-invert max-w-none">
      {content && (
        <div 
          className="text-[#A9BCD4] leading-relaxed"
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }} 
        />
      )}
      
      {mediaUrls && mediaUrls.length > 0 && (
        <div className="mt-8 space-y-6">
          {mediaUrls.map((url, idx) => {
            // Determine if it's an embed, image, or video based on URL
            if (url.includes('youtube.com') || url.includes('youtu.be') || url.includes('facebook.com/')) {
              return <EmbedRenderer key={idx} url={url} />;
            }
            
            if (url.match(/\.(jpeg|jpg|gif|png|webp)(\?.*)?$/i) || url.includes('image/upload')) {
              return (
                <img 
                  key={idx} 
                  src={url} 
                  alt={`Media ${idx + 1}`} 
                  className="w-full rounded-xl shadow-lg border border-[#FFFFFF]/10" width={800} height={600} loading="lazy" decoding="async" />
              );
            }
            
            if (url.match(/\.(mp4|webm|ogg)(\?.*)?$/i) || url.includes('video/upload')) {
              return (
                <video 
                  key={idx} 
                  src={url} 
                  controls 
                  className="w-full rounded-xl shadow-lg border border-[#FFFFFF]/10" 
                />
              );
            }
            
            // Fallback to link
            return (
              <a 
                key={idx}
                href={url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="block p-4 bg-[#FFFFFF]/5 border border-[#1D6FE0]/30 rounded-lg text-[#9C7A1E] hover:bg-[#B4552D]/10 transition-colors"
              >
                View Attachment
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RichContentRenderer;
