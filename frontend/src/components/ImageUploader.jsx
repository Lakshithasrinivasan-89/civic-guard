import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, X } from 'lucide-react';

export default function ImageUploader({ onImageSelect }) {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
      onImageSelect(file);
    } else {
      alert("Please select a valid image file (PNG, JPG, JPEG).");
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  const removeImage = (e) => {
    e.stopPropagation();
    setPreview(null);
    onImageSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept="image/*"
        onChange={handleChange}
      />

      {preview ? (
        <div className="relative group w-full h-64 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/50 flex items-center justify-center">
          <img
            src={preview}
            alt="Civic Issue Preview"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <button
              type="button"
              onClick={triggerFileInput}
              className="px-4 py-2 bg-indigo-600/90 text-white rounded-lg text-sm font-medium hover:bg-indigo-500 transition-colors mr-2 shadow-lg"
            >
              Replace Image
            </button>
          </div>
          <button
            type="button"
            onClick={removeImage}
            className="absolute top-3 right-3 p-2 bg-slate-950/80 hover:bg-rose-600 text-slate-200 hover:text-white rounded-full transition-all duration-200 shadow-md border border-slate-800"
            title="Remove Image"
          >
            <X size={18} />
          </button>
        </div>
      ) : (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={triggerFileInput}
          className={`w-full h-64 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-6 cursor-pointer transition-all duration-300 ${
            dragActive 
              ? "border-indigo-500 bg-indigo-500/5 shadow-indigo-500/10 shadow-inner" 
              : "border-slate-800 hover:border-slate-700 bg-slate-900/10 hover:bg-slate-900/25"
          }`}
        >
          <div className="p-4 bg-slate-900/80 rounded-full border border-slate-800 text-indigo-400 mb-4 transition-transform group-hover:scale-110 shadow-md">
            <UploadCloud size={28} className="animate-pulse" />
          </div>
          <p className="text-slate-200 font-medium text-center">
            Drag & drop issue image, or <span className="text-indigo-400 hover:underline">browse</span>
          </p>
          <p className="text-slate-500 text-xs mt-2 text-center">
            Supports JPEG, PNG, JPG (Max 10MB)
          </p>
        </div>
      )}
    </div>
  );
}
