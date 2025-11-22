/**
 * OCR Service - Modular OCR abstraction layer
 * Supports multiple OCR engines (Tesseract, SuryaOCR, etc.)
 * Can be easily extended with new engines
 */

/**
 * OCR Result structure
 */
export class OCRResult {
  constructor(text, confidence, engine, metadata = {}) {
    this.text = text;
    this.confidence = confidence; // 0-100
    this.engine = engine;
    this.metadata = metadata; // line-level data, regions, etc.
  }
}

/**
 * Tesseract OCR Engine
 */
class TesseractOCREngine {
  constructor() {
    this.name = 'tesseract';
    this.worker = null;
  }

  async initialize() {
    if (!this.worker) {
      const { createWorker } = await import('tesseract.js');
      this.worker = await createWorker('eng');
    }
    return this.worker;
  }

  // Helper method to convert File/Blob to data URL (cloneable string for Web Workers)
  async fileToDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        resolve(e.target.result); // Returns data URL string like "data:image/png;base64,..."
      };
      
      reader.onerror = (error) => {
        reject(new Error(`Failed to read file: ${error.message || 'Unknown error'}`));
      };
      
      reader.readAsDataURL(file);
    });
  }

  async recognize(file, options = {}) {
    try {
      const worker = await this.initialize();
      
      // Convert File to data URL string - this is cloneable for Web Workers
      let imageSource;
      try {
        imageSource = await this.fileToDataURL(file);
      } catch (conversionError) {
        console.error('Error converting file to data URL:', conversionError);
        throw new Error(`Failed to prepare image for OCR: ${conversionError.message}`);
      }
      
      // Try with different Tesseract parameters for better results
      const tesseractOptions = {
        logger: (m) => {
          if (options.verbose) {
            console.log('Tesseract:', m);
          }
        },
      };

      const { data } = await worker.recognize(imageSource, 'eng', tesseractOptions);
      
      // Check if we got valid data
      if (!data) {
        throw new Error('Tesseract returned no data');
      }

      const extractedText = (data.text || '').trim();
      
      // Warn if no text was extracted
      if (!extractedText) {
        console.warn('Tesseract extracted no text from image. Possible reasons:');
        console.warn('1. The image contains no text');
        console.warn('2. The image quality is too poor (blurry, low resolution)');
        console.warn('3. The text language is not supported (currently using English)');
        console.warn('4. The text is too small or has poor contrast');
        console.warn('5. The image format might not be fully supported');
      }
      
      // Safely calculate average confidence
      const words = data.words || [];
      const avgConfidence = words.length > 0
        ? words.reduce((sum, word) => sum + (word.confidence || 0), 0) / words.length
        : 0;

      // Log confidence for debugging
      if (options.verbose) {
        console.log(`OCR Confidence: ${avgConfidence.toFixed(2)}%`);
        console.log(`Words detected: ${words.length}`);
        console.log(`Text length: ${extractedText.length}`);
      }

      return new OCRResult(
        extractedText,
        avgConfidence,
        'tesseract',
        {
          words: words,
          lines: data.lines || [],
          paragraphs: data.paragraphs || [],
        }
      );
    } catch (error) {
      console.error('Tesseract recognition error:', error);
      console.error('Error details:', {
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
      });
      throw new Error(`OCR failed: ${error.message}`);
    }
  }

  async recognizeWithConfidence(file) {
    const worker = await this.initialize();
    
    // Convert File to data URL string for Web Worker compatibility
    let imageSource;
    try {
      imageSource = await this.fileToDataURL(file);
    } catch (error) {
      console.error('Error converting file for OCR:', error);
      throw new Error(`Failed to convert image for OCR: ${error.message}`);
    }
    
    const { data } = await worker.recognize(imageSource);
    
    // Safely extract line-level results with confidence
    const dataLines = data.lines || [];
    const lines = dataLines.map(line => {
      const lineWords = line.words || [];
      const lineConfidence = lineWords.length > 0
        ? lineWords.reduce((sum, w) => sum + (w.confidence || 0), 0) / lineWords.length
        : 0;
      
      return {
        text: (line.text || '').trim(),
        confidence: lineConfidence,
        bbox: line.bbox || {},
      };
    });

    return {
      fullText: (data.text || '').trim(),
      lines: lines,
      averageConfidence: lines.length > 0
        ? lines.reduce((sum, l) => sum + l.confidence, 0) / lines.length
        : 0,
    };
  }

  async terminate() {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
    }
  }
}

/**
 * SuryaOCR Engine (for future implementation)
 * This will likely need to run on a backend API
 */
class SuryaOCREngine {
  constructor(apiUrl = null) {
    this.name = 'surya';
    this.apiUrl = apiUrl || import.meta.env.VITE_SURYA_API_URL;
  }

  async recognize(file) {
    if (!this.apiUrl) {
      throw new Error('SuryaOCR API URL not configured. Set VITE_SURYA_API_URL in .env');
    }

    // Convert file to base64
    const base64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    // Call SuryaOCR API (you'll need to implement this endpoint)
    const response = await fetch(`${this.apiUrl}/ocr`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image: base64,
        mimeType: file.type,
      }),
    });

    if (!response.ok) {
      throw new Error(`SuryaOCR API error: ${response.statusText}`);
    }

    const data = await response.json();
    
    return new OCRResult(
      data.text || '',
      data.confidence || 0,
      'surya',
      {
        layout: data.layout,
        regions: data.regions,
        lines: data.lines,
      }
    );
  }

  async recognizeWithConfidence(file) {
    const result = await this.recognize(file);
    
    // SuryaOCR should return line-level data with confidence
    return {
      fullText: result.text,
      lines: result.metadata.lines || [],
      averageConfidence: result.confidence,
    };
  }
}

/**
 * OCR Service - Main interface
 */
class OCRService {
  constructor() {
    this.engines = {
      tesseract: new TesseractOCREngine(),
      surya: null, // Will be initialized when needed
    };
    this.defaultEngine = 'tesseract';
    this.fallbackEngine = 'tesseract';
  }

  /**
   * Enable SuryaOCR (call this when you're ready to use it)
   */
  enableSuryaOCR(apiUrl = null) {
    this.engines.surya = new SuryaOCREngine(apiUrl);
  }

  /**
   * Set default OCR engine
   */
  setDefaultEngine(engineName) {
    if (!this.engines[engineName]) {
      throw new Error(`OCR engine "${engineName}" not available`);
    }
    this.defaultEngine = engineName;
  }

  /**
   * Simple OCR - just extract text
   */
  async extractText(file, options = {}, engine = null) {
    const engineName = engine || this.defaultEngine;
    const ocrEngine = this.engines[engineName];
    
    if (!ocrEngine) {
      throw new Error(`OCR engine "${engineName}" not available`);
    }

    try {
      const result = await ocrEngine.recognize(file, options);
      return result.text;
    } catch (error) {
      // Fallback to default engine if specified engine fails
      if (engineName !== this.fallbackEngine && this.engines[this.fallbackEngine]) {
        console.warn(`OCR engine "${engineName}" failed, falling back to "${this.fallbackEngine}"`, error);
        return this.extractText(file, options, this.fallbackEngine);
      }
      throw error;
    }
  }

  /**
   * OCR with confidence scoring (for LLM correction pipeline)
   */
  async extractTextWithConfidence(file, engine = null, confidenceThreshold = 60) {
    const engineName = engine || this.defaultEngine;
    const ocrEngine = this.engines[engineName];
    
    if (!ocrEngine) {
      throw new Error(`OCR engine "${engineName}" not available`);
    }

    try {
      const result = await ocrEngine.recognizeWithConfidence(file);
      
      // Separate high and low confidence lines
      const highConfidenceLines = result.lines.filter(l => l.confidence >= confidenceThreshold);
      const lowConfidenceLines = result.lines.filter(l => l.confidence < confidenceThreshold);

      return {
        fullText: result.fullText,
        highConfidenceText: highConfidenceLines.map(l => l.text).join('\n'),
        lowConfidenceText: lowConfidenceLines.map(l => l.text).join('\n'),
        lowConfidenceLines: lowConfidenceLines,
        averageConfidence: result.averageConfidence,
        needsLLMCorrection: lowConfidenceLines.length > 0,
      };
    } catch (error) {
      if (engineName !== this.fallbackEngine && this.engines[this.fallbackEngine]) {
        console.warn(`OCR engine "${engineName}" failed, falling back to "${this.fallbackEngine}"`, error);
        return this.extractTextWithConfidence(file, this.fallbackEngine, confidenceThreshold);
      }
      throw error;
    }
  }

  /**
   * Multi-engine OCR (try multiple engines and combine results)
   */
  async extractTextMultiEngine(file, engines = ['surya', 'tesseract']) {
    const results = [];
    
    for (const engineName of engines) {
      if (!this.engines[engineName]) continue;
      
      try {
        const result = await this.engines[engineName].recognize(file);
        results.push(result);
      } catch (error) {
        console.warn(`OCR engine "${engineName}" failed:`, error);
      }
    }

    if (results.length === 0) {
      throw new Error('All OCR engines failed');
    }

    // Return the result with highest confidence
    const bestResult = results.reduce((best, current) => 
      current.confidence > best.confidence ? current : best
    );

    return bestResult;
  }

  /**
   * Cleanup resources
   */
  async cleanup() {
    if (this.engines.tesseract) {
      await this.engines.tesseract.terminate();
    }
  }
}

// Export singleton instance
export default new OCRService();

