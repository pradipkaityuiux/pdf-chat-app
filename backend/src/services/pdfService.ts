import fs from 'fs';

export async function extractTextFromPDF(filePath: string): Promise<string> {
  try {
    console.log('=== PDF EXTRACTION START ===');
    console.log('File path:', filePath);
    console.log('File exists:', fs.existsSync(filePath));
    
    if (!fs.existsSync(filePath)) {
      throw new Error(`File does not exist: ${filePath}`);
    }
    
    // Use dynamic import for pdf-parse to handle CommonJS compatibility
    const pdfParse = require('pdf-parse');
    console.log('pdf-parse function type:', typeof pdfParse);
    
    const dataBuffer = fs.readFileSync(filePath);
    console.log('PDF buffer size:', dataBuffer.length);
    console.log('Buffer first 10 bytes:', dataBuffer.subarray(0, 10));
    
    // Check if it's a valid PDF
    const pdfHeader = dataBuffer.subarray(0, 4).toString();
    console.log('PDF header:', pdfHeader);
    
    if (pdfHeader !== '%PDF') {
      throw new Error(`Invalid PDF file: header is '${pdfHeader}' instead of '%PDF'`);
    }
    
    console.log('Calling pdf-parse...');
    const data = await pdfParse(dataBuffer);
    console.log('PDF parsing successful');
    console.log('Extracted text length:', data.text.length);
    console.log('Text preview:', data.text.substring(0, 200));
    
    console.log('=== PDF EXTRACTION END ===');
    return data.text;
  } catch (error) {
    console.error('=== PDF EXTRACTION ERROR ===');
    console.error('Error extracting text from PDF:', error);
    console.error('Error type:', typeof error);
    console.error('Error constructor:', error?.constructor?.name);
    console.error('Error stack:', (error as Error).stack);
    console.error('===============================');
    throw new Error(`Failed to extract text from PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
