import React, { useCallback, useState } from 'react';
import { UploadCloud, X, Image as ImageIcon, FileVideo, FileText, Loader2 } from 'lucide-react';
import { useMediaUpload } from '../../hooks/useMediaUpload';

const MediaUploader = ({ onUploadSuccess, resourceType = 'auto', multiple = false, maxFiles = 10 }) => {
  const { uploadSingle, uploadMultiple, uploading, progress, error, uploadedUrls } = useMediaUpload();
  const [dragActive, setDragActive] = useState(false);
  const [localFiles, setLocalFiles] = useState([]);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  }, []);

  const handleChange = async (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const handleFiles = async (files) => {
    const filesToUpload = multiple ? files.slice(0, maxFiles) : [files[0]];
    setLocalFiles(filesToUpload);
    
    try {
      if (multiple) {
        const urls = await uploadMultiple(filesToUpload, resourceType);
        if (onUploadSuccess) onUploadSuccess(urls);
      } else {
        const url = await uploadSingle(filesToUpload[0], resourceType);
        if (onUploadSuccess) onUploadSuccess(url);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const removeFile = (index) => {
    const newFiles = [...localFiles];
    newFiles.splice(index, 1);
    setLocalFiles(newFiles);
    // Note: We don't delete from Cloudinary here to keep it simple, 
    // but in a real app we might want to clean up orphaned files.
  };

  return (
    <div className="w-full">
      <div 
        className={`relative border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center transition-all duration-300 ${
          dragActive 
            ? 'border-[#1D6FE0] bg-[#B4552D]/10' 
            : 'border-[#5B6B82]/30 hover:border-[#1D6FE0]/50 hover:bg-[#FFFFFF]/5'
        } ${uploading ? 'opacity-50 pointer-events-none' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input 
          type="file" 
          multiple={multiple} 
          onChange={handleChange} 
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          accept={resourceType === 'image' ? 'image/*' : resourceType === 'video' ? 'video/*' : '*/*'}
        />
        
        {uploading ? (
          <div className="flex flex-col items-center">
            <Loader2 className="w-12 h-12 text-[#1D6FE0] animate-spin mb-4" />
            <p className="text-sm text-[#7C8DA6]">Uploading... {progress}%</p>
            <div className="w-full max-w-xs h-2 bg-[#23405F] rounded-full mt-2 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-[#0F2A4A] to-[#0F2A4A] transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        ) : (
          <>
            <UploadCloud className="w-12 h-12 text-[#7C8DA6] mb-4" />
            <p className="text-lg font-semibold text-[#E2E8F0]">Drag & Drop files here</p>
            <p className="text-sm text-[#5B6B82] mt-2">or click to browse</p>
          </>
        )}
      </div>

      {error && (
        <p className="text-[#1D6FE0] text-sm mt-2">{error}</p>
      )}

      {/* Previews */}
      {uploadedUrls.length > 0 && (
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          {uploadedUrls.map((url, idx) => (
            <div key={idx} className="relative group rounded-lg overflow-hidden glass-card p-1">
              {url.match(/\.(jpeg|jpg|gif|png|webp)$/i) ? (
                <img src={url} alt="upload" className="w-full h-24 object-cover rounded" width={800} height={600} loading="lazy" decoding="async" />
              ) : url.match(/\.(mp4|webm|ogg)$/i) ? (
                <video src={url} className="w-full h-24 object-cover rounded" />
              ) : (
                <div className="w-full h-24 flex flex-col items-center justify-center bg-[#0B1B30]/20 rounded">
                  <FileText className="w-8 h-8 text-[#1D6FE0]" />
                  <span className="text-xs mt-1 truncate w-full text-center px-2">{localFiles[idx]?.name || 'Document'}</span>
                </div>
              )}
              <div className="absolute inset-0 bg-[#0B1B30]/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button 
                  onClick={(e) => {
                    e.preventDefault();
                    removeFile(idx);
                  }}
                  className="p-1 bg-[#B4552D] rounded-full text-[#FFF8EC] hover:bg-[#B4552D]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MediaUploader;
