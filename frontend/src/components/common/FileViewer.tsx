import React, { useState } from 'react';
import { X, Download, ZoomIn, ZoomOut, FileText, ExternalLink, ShieldCheck } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';

export interface FileViewerProps {
  isOpen: boolean;
  onClose: () => void;
  fileName: string;
  fileUrl: string;
  fileType?: 'pdf' | 'image' | 'other';
  fileSize?: string;
  verifiedStatus?: string;
}

export const FileViewer: React.FC<FileViewerProps> = ({
  isOpen,
  onClose,
  fileName,
  fileUrl,
  fileType = 'pdf',
  fileSize,
  verifiedStatus = 'ABDM Provider Verified',
}) => {
  const [zoom, setZoom] = useState<number>(100);

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 25, 200));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 25, 50));

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="4xl" showCloseButton={false}>
      <div className="flex flex-col h-[75vh]">
        {/* Top Control Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-borderLight flex-shrink-0">
          <div className="flex items-center gap-3 truncate">
            <div className="p-2 rounded-xl bg-blue-50 text-primary flex-shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="truncate">
              <h3 className="text-sm font-bold text-navy truncate">{fileName}</h3>
              <div className="flex items-center gap-2 text-[11px] text-textSecondary">
                {fileSize && <span>{fileSize}</span>}
                <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-100">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  <span>{verifiedStatus}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleZoomOut}
              className="p-1.5 rounded-lg border border-borderLight text-textSecondary hover:text-navy hover:bg-slate-50 transition-colors"
              title="Zoom Out"
              aria-label="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-navy min-w-[40px] text-center">{zoom}%</span>
            <button
              onClick={handleZoomIn}
              className="p-1.5 rounded-lg border border-borderLight text-textSecondary hover:text-navy hover:bg-slate-50 transition-colors"
              title="Zoom In"
              aria-label="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>

            <a
              href={fileUrl}
              download={fileName}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary text-white text-xs font-bold rounded-xl hover:bg-primary-dark transition-colors shadow-xs ml-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </a>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-textSecondary hover:text-navy hover:bg-slate-100 transition-colors ml-1"
              aria-label="Close Preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Viewport content */}
        <div className="flex-1 bg-slate-100/70 rounded-xl overflow-auto p-4 flex items-center justify-center my-3 border border-slate-200">
          <div
            style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
            className="transition-transform duration-150 max-w-full"
          >
            {fileType === 'image' ? (
              <img
                src={fileUrl}
                alt={fileName}
                className="max-h-[60vh] rounded-lg shadow-md border border-white"
              />
            ) : (
              <div className="bg-white p-8 sm:p-12 rounded-xl shadow-card border border-borderLight text-center max-w-lg space-y-4">
                <FileText className="w-16 h-16 text-primary mx-auto opacity-70" />
                <h4 className="font-extrabold text-navy text-base">{fileName}</h4>
                <p className="text-xs text-textSecondary leading-relaxed">
                  Decrypted document loaded securely from your sovereign Health Locker. Verified under AES-256 standard and ABDM framework.
                </p>
                <div className="pt-2">
                  <a
                    href={fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                  >
                    <span>Open in new window</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};
