import React, { useState } from 'react';
import { Download, FileText, Table } from 'lucide-react';
import * as XLSX from 'xlsx';

interface DownloadButtonsProps {
  csvFilename: string;
  getCsvData: () => Array<Record<string, any>>;
  pdfTitle?: string;
  onDownload?: (format: 'csv' | 'xlsx' | 'pdf') => void;
  className?: string;
}

export const DownloadButtons: React.FC<DownloadButtonsProps> = ({
  csvFilename,
  getCsvData,
  pdfTitle = 'Export',
  onDownload,
  className = ''
}) => {
  const [isLoading, setIsLoading] = useState<string | null>(null);

  const downloadCSV = async () => {
    setIsLoading('csv');
    try {
      const data = getCsvData();
      if (data.length === 0) {
        alert('No data to export');
        return;
      }

      const headers = Object.keys(data[0]);
      const csvContent = [
        headers.join(','),
        ...data.map(row => 
          headers.map(header => {
            const value = row[header];
            return typeof value === 'string' && value.includes(',') 
              ? `"${value}"` 
              : value;
          }).join(',')
        )
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', csvFilename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      onDownload?.('csv');
    } catch (error) {
      console.error('CSV export failed:', error);
      alert('Export failed. Please try again.');
    } finally {
      setIsLoading(null);
    }
  };

  const downloadXLSX = async () => {
    setIsLoading('xlsx');
    try {
      const data = getCsvData();
      if (data.length === 0) {
        alert('No data to export');
        return;
      }

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(wb, ws, 'Export');
      
      const filename = csvFilename.replace('.csv', '.xlsx');
      XLSX.writeFile(wb, filename);
      
      onDownload?.('xlsx');
    } catch (error) {
      console.error('XLSX export failed:', error);
      alert('Export failed. Please try again.');
    } finally {
      setIsLoading(null);
    }
  };

  const downloadPDF = async () => {
    setIsLoading('pdf');
    try {
      // For now, show a message that PDF export is coming soon
      alert('PDF export coming soon! Use CSV or Excel for now.');
      onDownload?.('pdf');
    } catch (error) {
      console.error('PDF export failed:', error);
      alert('Export failed. Please try again.');
    } finally {
      setIsLoading(null);
    }
  };

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <button
        onClick={downloadCSV}
        disabled={isLoading === 'csv'}
        className="flex items-center space-x-2 px-3 py-2 text-sm bg-green-100 text-green-800 rounded-lg hover:bg-green-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        title="Download CSV"
      >
        <Table size={16} />
        <span>CSV</span>
        {isLoading === 'csv' && (
          <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
        )}
      </button>

      <button
        onClick={downloadXLSX}
        disabled={isLoading === 'xlsx'}
        className="flex items-center space-x-2 px-3 py-2 text-sm bg-blue-100 text-blue-800 rounded-lg hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        title="Download Excel"
      >
        <FileText size={16} />
        <span>Excel</span>
        {isLoading === 'xlsx' && (
          <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        )}
      </button>

      <button
        onClick={downloadPDF}
        disabled={isLoading === 'pdf'}
        className="flex items-center space-x-2 px-3 py-2 text-sm bg-red-100 text-red-800 rounded-lg hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        title="Download PDF"
      >
        <Download size={16} />
        <span>PDF</span>
        {isLoading === 'pdf' && (
          <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        )}
      </button>
    </div>
  );
};

export default DownloadButtons;