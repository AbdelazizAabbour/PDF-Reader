import React, { useState, useCallback, useRef, useEffect } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import Header from './components/Header';
import UploadSection from './components/UploadSection';
import PDFContent from './components/PDFContent';
import Footer from './components/Footer';
import './App.css';

// Set PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

function App() {
  const [pdfFile, setPdfFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [extractedText, setExtractedText] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);
  const [pdfInfo, setPdfInfo] = useState(null);
  const contentRef = useRef(null);

  const extractTextFromPDF = useCallback(async (file) => {
    setIsLoading(true);
    setError(null);
    setExtractedText([]);
    setProgress(0);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      
      setPdfInfo({
        numPages: pdf.numPages,
        fileName: file.name,
        fileSize: (file.size / 1024).toFixed(2)
      });

      const pages = [];
      
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        
        // Process text items into structured content
        const pageText = textContent.items
          .map(item => item.str)
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();

        // Try to detect paragraphs and structure
        const paragraphs = pageText.split(/(?:\.\s{2,}|\n\n)/).filter(p => p.trim());
        
        pages.push({
          pageNumber: i,
          content: pageText,
          paragraphs: paragraphs.length > 0 ? paragraphs : [pageText]
        });

        setProgress(Math.round((i / pdf.numPages) * 100));
      }

      setExtractedText(pages);
      
      // Scroll to content after extraction
      setTimeout(() => {
        contentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 300);

    } catch (err) {
      console.error('Error extracting PDF:', err);
      setError('Failed to extract text from PDF. Please make sure the file is a valid PDF document.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleFileUpload = useCallback((file) => {
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
      setFileName(file.name);
      extractTextFromPDF(file);
    } else {
      setError('Please upload a valid PDF file.');
    }
  }, [extractTextFromPDF]);

  const handleDownloadText = useCallback(() => {
    if (extractedText.length === 0) return;

    const textContent = extractedText
      .map(page => `--- Page ${page.pageNumber} ---\n\n${page.content}`)
      .join('\n\n\n');

    const blob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${fileName.replace('.pdf', '')}_extracted.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [extractedText, fileName]);

  const handleReset = useCallback(() => {
    setPdfFile(null);
    setFileName('');
    setExtractedText([]);
    setError(null);
    setProgress(0);
    setPdfInfo(null);
  }, []);

  return (
    <div className="app">
      <Header />
      
      <main className="main-content">
        <UploadSection 
          onFileUpload={handleFileUpload}
          isLoading={isLoading}
          progress={progress}
          fileName={fileName}
          hasContent={extractedText.length > 0}
          onReset={handleReset}
        />

        {error && (
          <div className="error-message slide-up">
            <span className="error-icon">⚠</span>
            <p>{error}</p>
            <button onClick={() => setError(null)} className="error-close">×</button>
          </div>
        )}

        <div ref={contentRef}>
          {extractedText.length > 0 && (
            <PDFContent 
              pages={extractedText}
              pdfInfo={pdfInfo}
              onDownload={handleDownloadText}
            />
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default App;
