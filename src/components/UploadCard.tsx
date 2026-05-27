import React, { useRef, useState } from 'react';
import { UploadCloud, CheckCircle, Loader2 } from 'lucide-react';
import { parseExcelFile } from '../utils';

interface UploadCardProps {
  title: string;
  description: string;
  onUpload: (names: string[]) => void;
  count: number;
}

export function UploadCard({ title, description, onUpload, count }: UploadCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      setIsUploading(true);
      const names = await parseExcelFile(file);
      if (names && names.length > 0) {
         onUpload(names);
      } else {
         alert('File trống hoặc không đúng định dạng!');
      }
    } catch (err) {
       console.error("Lỗi đọc file excel", err);
       alert('Đã xảy ra lỗi khi đọc file!');
    } finally {
       setIsUploading(false);
       if(fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl p-6 flex flex-col items-center text-center bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
       <UploadCloud className="w-12 h-12 text-emerald-500 mb-4" strokeWidth={1.5} />
       <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-100 mb-1">{title}</h3>
       <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{description}</p>
       
       <button 
          onClick={() => fileInputRef.current?.click()}
          className="bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 shadow-sm px-4 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition-all flex items-center gap-2"
        >
          Chọn mốc tệp
       </button>
       <input 
         type="file" 
         accept=".xlsx, .xls"
         ref={fileInputRef}
         className="hidden"
         onChange={handleFileChange}
       />

       {count > 0 && (
          <div className="mt-4 flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 font-medium">
             <CheckCircle className="w-4 h-4" />
             Đã tải {count} giáo viên
          </div>
       )}
    </div>
  );
}
