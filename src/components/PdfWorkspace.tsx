import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  FileText,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Camera,
  Scissors,
  Type,
  Copy,
  Check,
  X,
  Search,
  UploadCloud,
  ArrowLeft,
  Loader2,
  PenTool,
  Send,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  extractDriveFileId,
  fetchDriveFileBlobUrl,
} from '../services/googleDriveService';
import {
  addUploadedDocument,
  getFileBlobFromIdb,
  getSessionFileUrl,
  getUploadedDocuments,
  registerSessionFileUrl,
  UploadedDocumentRecord,
} from '../services/uploadedFilesStore';
import { SmartDocumentFrame } from './common/SmartDocumentFrame';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface PdfWorkspaceClipPayload {
  id: string;
  dataUrl: string;
  title: string;
  pageNumber: number;
  clipType: 'screenshot' | 'pen-boundary';
  extractedText?: string;
  width: number;
  height: number;
}

export interface PdfWorkspaceTextPayload {
  title: string;
  pageNumber: number;
  text: string;
}

export interface PdfWorkspaceProps {
  docId?: string;
  driveFileId?: string;
  srcUrl?: string;
  title?: string;
  zoom?: number;
  searchQuery?: string;
  compact?: boolean;
  onScreenshotToNote?: (payload: PdfWorkspaceClipPayload) => void;
  onPenClipToNote?: (payload: PdfWorkspaceClipPayload) => void;
  onExtractTextToNote?: (payload: PdfWorkspaceTextPayload) => void;
  onBack?: () => void;
  className?: string;
}

interface PositionedTextBox {
  str: string;
  left: number;
  top: number;
  width: number;
  height: number;
  fontSize: number;
}

interface PdfScrollPageProps {
  pdfDoc: pdfjsLib.PDFDocumentProxy;
  pageNumber: number;
  scale: number;
  defaultPageSize: { w: number; h: number };
  scrollRootRef: React.RefObject<HTMLDivElement | null>;
  isPenClipMode: boolean;
  activePenClipPage: number | null;
  penBoundaryPts: Array<[number, number]>;
  isDrawingBoundary: boolean;
  onBoundaryPointerDown: (
    pageNumber: number,
    canvas: HTMLCanvasElement | null,
    textBoxes: PositionedTextBox[],
    dims: { w: number; h: number },
    e: React.PointerEvent<SVGSVGElement>
  ) => void;
  onMouseUpSelection: () => void;
  registerPageRefs: (
    pageNumber: number,
    stage: HTMLDivElement | null,
    canvas: HTMLCanvasElement | null,
    textBoxes: PositionedTextBox[],
    dims: { w: number; h: number }
  ) => void;
}

const PdfScrollPage: React.FC<PdfScrollPageProps> = ({
  pdfDoc,
  pageNumber,
  scale,
  defaultPageSize,
  scrollRootRef,
  isPenClipMode,
  activePenClipPage,
  penBoundaryPts,
  isDrawingBoundary,
  onBoundaryPointerDown,
  onMouseUpSelection,
  registerPageRefs,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderTaskRef = useRef<pdfjsLib.RenderTask | null>(null);
  const textBoxesRef = useRef<PositionedTextBox[]>([]);

  const [isNearViewport, setIsNearViewport] = useState<boolean>(pageNumber <= 3);
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [dims, setDims] = useState<{ w: number; h: number }>(() => ({
    w: Math.round(defaultPageSize.w * scale),
    h: Math.round(defaultPageSize.h * scale),
  }));
  const [textBoxes, setTextBoxes] = useState<PositionedTextBox[]>([]);

  useEffect(() => {
    setDims((prev) => {
      if (prev.w > 0 && prev.h > 0) return prev;
      return {
        w: Math.round(defaultPageSize.w * scale),
        h: Math.round(defaultPageSize.h * scale),
      };
    });
  }, [defaultPageSize.w, defaultPageSize.h, scale]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsNearViewport(true);
          }
        }
      },
      {
        root: scrollRootRef.current || null,
        rootMargin: '800px 0px',
        threshold: 0.01,
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [scrollRootRef]);

  useEffect(() => {
    registerPageRefs(pageNumber, stageRef.current, canvasRef.current, textBoxesRef.current, dims);
  }, [pageNumber, dims, registerPageRefs]);

  useEffect(() => {
    if (!isNearViewport || !pdfDoc || !canvasRef.current) return;
    let cancelled = false;

    const renderThisPage = async () => {
      setIsRendering(true);
      try {
        if (renderTaskRef.current) {
          try {
            renderTaskRef.current.cancel();
          } catch {}
        }

        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled || !canvasRef.current) return;

        const viewport = page.getViewport({ scale });
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const wPx = Math.floor(viewport.width);
        const hPx = Math.floor(viewport.height);

        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${wPx}px`;
        canvas.style.height = `${hPx}px`;

        const nextDims = { w: wPx, h: hPx };
        setDims(nextDims);

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const task = page.render({
          canvasContext: ctx,
          canvas,
          viewport,
        });
        renderTaskRef.current = task;
        await task.promise;
        if (cancelled) return;

        const textContent = await page.getTextContent();
        if (cancelled) return;

        const boxes: PositionedTextBox[] = [];
        for (const item of textContent.items) {
          if (!('str' in item) || !item.str.trim()) continue;
          const tx = pdfjsLib.Util.transform(viewport.transform, item.transform);
          const fontHeight = Math.hypot(tx[2], tx[3]) || Math.abs(tx[0]) || 12;
          const itemWidth = Math.max(4, item.width * scale);
          boxes.push({
            str: item.str,
            left: tx[4],
            top: tx[5] - fontHeight * 0.85,
            width: itemWidth,
            height: fontHeight * 1.15,
            fontSize: fontHeight,
          });
        }
        textBoxesRef.current = boxes;
        setTextBoxes(boxes);
        registerPageRefs(pageNumber, stageRef.current, canvasRef.current, boxes, nextDims);
      } catch (err: any) {
        if (err?.name !== 'RenderingCancelledException' && !cancelled) {
          // ignore cancelled render errors
        }
      } finally {
        if (!cancelled) setIsRendering(false);
      }
    };

    void renderThisPage();
    return () => {
      cancelled = true;
    };
  }, [isNearViewport, pdfDoc, pageNumber, scale, registerPageRefs]);

  const showOverlayPts = activePenClipPage === pageNumber && penBoundaryPts.length >= 3;

  return (
    <div
      ref={stageRef}
      data-pdf-page={pageNumber}
      onMouseUp={isPenClipMode ? undefined : onMouseUpSelection}
      className={`relative shadow-2xl rounded-lg overflow-hidden bg-white shrink-0 ${
        isPenClipMode ? 'select-none touch-none' : 'select-text'
      }`}
      style={{
        width: `${Math.max(240, dims.w)}px`,
        height: `${Math.max(320, dims.h)}px`,
        touchAction: isPenClipMode ? 'none' : undefined,
      }}
    >
      <canvas ref={canvasRef} className="block" />

      <div className="pointer-events-none absolute top-2 right-2 z-10 px-2 py-0.5 rounded-full bg-black/55 text-[#f5ebd9] font-mono text-[10px] font-bold">
        Page {pageNumber}
      </div>

      {isRendering && (
        <div className="absolute inset-0 bg-black/10 flex items-center justify-center pointer-events-none">
          <Loader2 className="w-5 h-5 animate-spin text-[#A47C43]" />
        </div>
      )}

      {!isPenClipMode && textBoxes.length > 0 && (
        <div className="absolute inset-0 z-10 overflow-hidden" style={{ userSelect: 'text' }}>
          {textBoxes.map((tb, idx) => (
            <span
              key={idx}
              style={{
                position: 'absolute',
                left: `${tb.left}px`,
                top: `${tb.top}px`,
                width: `${tb.width}px`,
                height: `${tb.height}px`,
                fontSize: `${tb.fontSize}px`,
                lineHeight: 1,
                color: 'transparent',
                whiteSpace: 'pre',
                cursor: 'text',
              }}
            >
              {tb.str}
            </span>
          ))}
        </div>
      )}

      {(isPenClipMode || showOverlayPts) && dims.w > 0 && (
        <svg
          className="absolute inset-0 z-20 w-full h-full touch-none"
          viewBox={`0 0 ${dims.w} ${dims.h}`}
          style={{ cursor: isPenClipMode ? 'crosshair' : 'default' }}
          onPointerDown={(e) =>
            onBoundaryPointerDown(pageNumber, canvasRef.current, textBoxesRef.current, dims, e)
          }
        >
          {showOverlayPts && (
            <>
              <path
                d={`M0,0 H${dims.w} V${dims.h} H0 Z ${penBoundaryPts
                  .map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`)
                  .join(' ')} Z`}
                fill="rgba(18, 10, 4, 0.36)"
                fillRule="evenodd"
              />
              <path
                d={`${penBoundaryPts
                  .map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`)
                  .join(' ')}${isDrawingBoundary ? '' : ' Z'}`}
                fill="rgba(37, 99, 235, 0.12)"
                stroke="#2563EB"
                strokeWidth={2.4}
                strokeDasharray="6 4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}
        </svg>
      )}
    </div>
  );
};

export const PdfWorkspace: React.FC<PdfWorkspaceProps> = ({
  docId,
  driveFileId,
  srcUrl,
  title = 'PDF Study Document',
  zoom: externalZoom,
  searchQuery: externalSearchQuery = '',
  compact = false,
  onScreenshotToNote,
  onPenClipToNote,
  onExtractTextToNote,
  onBack,
  className = '',
}) => {
  const { user, driveAccount } = useAuth();

  const [resolvedUrl, setResolvedUrl] = useState<string | null>(null);
  const [localPdfTitle, setLocalPdfTitle] = useState<string>(title);
  const [isResolvingUrl, setIsResolvingUrl] = useState<boolean>(false);
  const [useIframeFallback, setUseIframeFallback] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNum, setPageNum] = useState<number>(1);
  const [pageInput, setPageInput] = useState<string>('1');
  const [scale, setScale] = useState<number>(externalZoom || 1.15);
  const [defaultPageSize, setDefaultPageSize] = useState<{ w: number; h: number }>({ w: 612, h: 792 });

  const [selectedDocText, setSelectedDocText] = useState<string>('');

  // Text Extraction Drawer
  const [isExtractOpen, setIsExtractOpen] = useState<boolean>(false);
  const [extractedPageText, setExtractedPageText] = useState<string>('');
  const [isExtractingText, setIsExtractingText] = useState<boolean>(false);

  // Search inside PDF
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>(externalSearchQuery);
  const [searchMatches, setSearchMatches] = useState<number[]>([]);
  const [searchMatchIdx, setSearchMatchIdx] = useState<number>(0);

  // Pen-Boundary Area Clipping State
  const [isPenClipMode, setIsPenClipMode] = useState<boolean>(false);
  const [activePenClipPage, setActivePenClipPage] = useState<number | null>(null);
  const [penBoundaryPts, setPenBoundaryPts] = useState<Array<[number, number]>>([]);
  const [isDrawingBoundary, setIsDrawingBoundary] = useState<boolean>(false);
  const [pendingClipPreview, setPendingClipPreview] = useState<PdfWorkspaceClipPayload | null>(null);

  // Recent PDFs when opened as standalone workspace without srcUrl
  const [recentPdfs, setRecentPdfs] = useState<UploadedDocumentRecord[]>(() =>
    getUploadedDocuments().filter((d) => d.ext === 'pdf' || d.mimeType === 'application/pdf').slice(0, 12)
  );
  const [toast, setToast] = useState<string | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const pageStageRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const pageCanvasRefs = useRef<Record<number, HTMLCanvasElement | null>>({});
  const pageTextBoxesRefs = useRef<Record<number, PositionedTextBox[]>>({});
  const pageDimsRefs = useRef<Record<number, { w: number; h: number }>>({});

  const flash = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  }, []);

  const registerPageRefs = useCallback(
    (
      pNo: number,
      stage: HTMLDivElement | null,
      canvas: HTMLCanvasElement | null,
      boxes: PositionedTextBox[],
      dims: { w: number; h: number }
    ) => {
      if (stage) pageStageRefs.current[pNo] = stage;
      if (canvas) pageCanvasRefs.current[pNo] = canvas;
      pageTextBoxesRefs.current[pNo] = boxes;
      pageDimsRefs.current[pNo] = dims;
    },
    []
  );

  useEffect(() => {
    setLocalPdfTitle(title);
  }, [title]);

  useEffect(() => {
    if (typeof externalZoom === 'number' && externalZoom > 0) {
      setScale(externalZoom);
    }
  }, [externalZoom]);

  useEffect(() => {
    if (externalSearchQuery !== undefined) {
      setSearchTerm(externalSearchQuery);
    }
  }, [externalSearchQuery]);

  const detectedDriveId = extractDriveFileId(driveFileId || srcUrl || '');

  // Resolve PDF binary / blob URL
  useEffect(() => {
    let cancelled = false;
    setUseIframeFallback(false);
    setLoadError(null);

    const resolve = async () => {
      if (docId) {
        const sess = getSessionFileUrl(docId);
        if (sess) {
          if (!cancelled) setResolvedUrl(sess);
          return;
        }
        setIsResolvingUrl(true);
        const idbUrl = await getFileBlobFromIdb(docId).catch(() => undefined);
        if (idbUrl) {
          if (!cancelled) {
            setResolvedUrl(idbUrl);
            setIsResolvingUrl(false);
          }
          return;
        }
      }

      if (srcUrl && (srcUrl.startsWith('blob:') || srcUrl.startsWith('data:') || srcUrl.startsWith('/'))) {
        if (!cancelled) {
          setResolvedUrl(srcUrl);
          setIsResolvingUrl(false);
        }
        return;
      }

      if (detectedDriveId) {
        setIsResolvingUrl(true);
        const blobUrl = await fetchDriveFileBlobUrl(detectedDriveId, user?.id).catch(() => null);
        if (!cancelled) {
          if (blobUrl) {
            setResolvedUrl(blobUrl);
            setUseIframeFallback(false);
          } else {
            setResolvedUrl(null);
            setUseIframeFallback(true);
          }
          setIsResolvingUrl(false);
        }
        return;
      }

      if (srcUrl) {
        if (!cancelled) {
          setResolvedUrl(srcUrl);
          setIsResolvingUrl(false);
        }
        return;
      }

      if (!cancelled) {
        setResolvedUrl(null);
        setIsResolvingUrl(false);
      }
    };

    void resolve();
    return () => {
      cancelled = true;
    };
  }, [docId, driveFileId, srcUrl, detectedDriveId, user?.id, driveAccount.connected]);

  // Load PDFDocumentProxy via pdfjs-dist
  useEffect(() => {
    if (!resolvedUrl) {
      setPdfDoc(null);
      setNumPages(0);
      return;
    }

    let cancelled = false;
    setLoadError(null);

    const loadDoc = async () => {
      try {
        const loadingTask = pdfjsLib.getDocument({ url: resolvedUrl });
        const doc = await loadingTask.promise;
        if (cancelled) {
          await doc.cleanup().catch(() => {});
          return;
        }
        try {
          const p1 = await doc.getPage(1);
          const vp1 = p1.getViewport({ scale: 1 });
          if (!cancelled && vp1.width > 0 && vp1.height > 0) {
            setDefaultPageSize({ w: vp1.width, h: vp1.height });
          }
        } catch {}
        pageStageRefs.current = {};
        pageCanvasRefs.current = {};
        pageTextBoxesRefs.current = {};
        pageDimsRefs.current = {};
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setPageNum(1);
        setPageInput('1');
      } catch (err: any) {
        if (!cancelled) {
          if (detectedDriveId || (srcUrl && /^https?:\/\//i.test(srcUrl))) {
            setUseIframeFallback(true);
          } else {
            setLoadError(err?.message || 'Unable to parse PDF file.');
          }
        }
      }
    };

    void loadDoc();
    return () => {
      cancelled = true;
    };
  }, [resolvedUrl, detectedDriveId, srcUrl]);

  const handleGoToPage = useCallback(
    (target: number) => {
      if (!numPages) return;
      const clamped = Math.max(1, Math.min(numPages, target));
      setPageNum(clamped);
      setPageInput(String(clamped));
      setPendingClipPreview(null);
      setPenBoundaryPts([]);
      const stageEl = pageStageRefs.current[clamped];
      if (stageEl) {
        stageEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [numPages]
  );

  // Sync current page number while user scrolls vertically
  const handleVerticalScroll = () => {
    const container = scrollContainerRef.current;
    if (!container || numPages <= 0) return;
    const containerRect = container.getBoundingClientRect();
    const targetY = containerRect.top + containerRect.height * 0.28;

    let closestPage = pageNum;
    let closestDist = Infinity;

    for (let p = 1; p <= numPages; p++) {
      const el = pageStageRefs.current[p];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.bottom < containerRect.top || r.top > containerRect.bottom) continue;
      const dist = Math.abs(r.top - targetY);
      if (dist < closestDist) {
        closestDist = dist;
        closestPage = p;
      }
    }

    if (closestPage !== pageNum) {
      setPageNum(closestPage);
      setPageInput(String(closestPage));
    }
  };

  // Search across PDF pages when searchTerm changes
  useEffect(() => {
    if (!pdfDoc || searchTerm.trim().length < 2) {
      setSearchMatches([]);
      setSearchMatchIdx(0);
      return;
    }
    let cancelled = false;
    const query = searchTerm.trim().toLowerCase();

    const runSearch = async () => {
      const matchedPages: number[] = [];
      const limit = Math.min(pdfDoc.numPages, 120);
      for (let p = 1; p <= limit; p++) {
        if (cancelled) return;
        const pg = await pdfDoc.getPage(p);
        const tc = await pg.getTextContent();
        const combined = tc.items
          .map((it) => ('str' in it ? it.str : ''))
          .join(' ')
          .toLowerCase();
        if (combined.includes(query)) {
          matchedPages.push(p);
        }
      }
      if (!cancelled) {
        setSearchMatches(matchedPages);
        setSearchMatchIdx(0);
        if (matchedPages.length > 0 && !matchedPages.includes(pageNum)) {
          handleGoToPage(matchedPages[0]);
        }
      }
    };

    void runSearch();
    return () => {
      cancelled = true;
    };
  }, [pdfDoc, searchTerm]);

  // Extract Text for Current Page or All Pages
  const handleExtractPageText = async (scope: 'page' | 'all' = 'page') => {
    if (!pdfDoc) return;
    setIsExtractOpen(true);
    setIsExtractingText(true);
    try {
      if (scope === 'page') {
        const pg = await pdfDoc.getPage(pageNum);
        const tc = await pg.getTextContent();
        const lines = tc.items
          .map((it) => ('str' in it ? it.str + (it.hasEOL ? '\n' : ' ') : ''))
          .join('')
          .replace(/[ \t]+\n/g, '\n')
          .replace(/\n{3,}/g, '\n\n')
          .trim();
        setExtractedPageText(
          lines ||
            'No selectable text detected on this page (scanned image PDF — use Pen Clip or Screenshot).'
        );
      } else {
        const chunks: string[] = [];
        const maxP = Math.min(pdfDoc.numPages, 40);
        for (let p = 1; p <= maxP; p++) {
          const pg = await pdfDoc.getPage(p);
          const tc = await pg.getTextContent();
          const txt = tc.items
            .map((it) => ('str' in it ? it.str + (it.hasEOL ? '\n' : ' ') : ''))
            .join('')
            .trim();
          if (txt) chunks.push(`--- Page ${p} ---\n${txt}`);
        }
        setExtractedPageText(chunks.join('\n\n') || 'No embedded text found in this PDF.');
      }
    } catch {
      setExtractedPageText('Unable to extract text from this PDF.');
    } finally {
      setIsExtractingText(false);
    }
  };

  // Full Page Canvas Screenshot -> Note
  const handleTakeScreenshot = () => {
    const canvas = pageCanvasRefs.current[pageNum];
    const dims = pageDimsRefs.current[pageNum] || { w: 720, h: 900 };
    if (!canvas) {
      flash('Scroll to a rendered PDF page first');
      return;
    }
    const dataUrl = canvas.toDataURL('image/png');
    const payload: PdfWorkspaceClipPayload = {
      id: `pdf-shot-${Date.now()}`,
      dataUrl,
      title: `${localPdfTitle} · Page ${pageNum}`,
      pageNumber: pageNum,
      clipType: 'screenshot',
      width: dims.w || 720,
      height: dims.h || 900,
    };

    if (onScreenshotToNote) {
      onScreenshotToNote(payload);
      flash(`Page ${pageNum} screenshot sent to Note`);
    } else {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${localPdfTitle.replace(/[^a-zA-Z0-9._-]+/g, '_')}_p${pageNum}.png`;
      a.click();
      flash(`Page ${pageNum} screenshot saved`);
    }
  };

  // Pen-Boundary Area Clipping Handlers for any page in vertical scroll
  const finalizePenBoundaryClip = (
    targetPage: number,
    canvas: HTMLCanvasElement | null,
    textBoxes: PositionedTextBox[],
    dims: { w: number; h: number },
    pts: Array<[number, number]>
  ) => {
    if (!canvas || pts.length < 4) {
      setPenBoundaryPts([]);
      return;
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const [x, y] of pts) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }

    const boxW = maxX - minX;
    const boxH = maxY - minY;
    if (boxW < 18 || boxH < 18) {
      setPenBoundaryPts([]);
      flash('Draw a larger pen boundary around the area to clip');
      return;
    }

    const dpr = canvas.width / Math.max(1, dims.w);
    const outW = Math.max(24, Math.round(boxW * dpr));
    const outH = Math.max(24, Math.round(boxH * dpr));

    const offscreen = document.createElement('canvas');
    offscreen.width = outW;
    offscreen.height = outH;
    const octx = offscreen.getContext('2d');
    if (!octx) return;

    octx.save();
    octx.beginPath();
    pts.forEach(([px, py], idx) => {
      const lx = (px - minX) * dpr;
      const ly = (py - minY) * dpr;
      if (idx === 0) octx.moveTo(lx, ly);
      else octx.lineTo(lx, ly);
    });
    octx.closePath();
    octx.clip();

    octx.fillStyle = '#ffffff';
    octx.fillRect(0, 0, outW, outH);
    octx.drawImage(
      canvas,
      minX * dpr,
      minY * dpr,
      boxW * dpr,
      boxH * dpr,
      0,
      0,
      outW,
      outH
    );
    octx.restore();

    octx.save();
    octx.beginPath();
    pts.forEach(([px, py], idx) => {
      const lx = (px - minX) * dpr;
      const ly = (py - minY) * dpr;
      if (idx === 0) octx.moveTo(lx, ly);
      else octx.lineTo(lx, ly);
    });
    octx.closePath();
    octx.strokeStyle = 'rgba(164, 124, 67, 0.75)';
    octx.lineWidth = Math.max(1.5, 1.5 * dpr);
    octx.stroke();
    octx.restore();

    const enclosedText = textBoxes
      .filter((tb) => {
        const cx = tb.left + tb.width / 2;
        const cy = tb.top + tb.height / 2;
        return cx >= minX - 6 && cx <= maxX + 6 && cy >= minY - 6 && cy <= maxY + 6;
      })
      .map((tb) => tb.str)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    const clipPayload: PdfWorkspaceClipPayload = {
      id: `pdf-penclip-${Date.now()}`,
      dataUrl: offscreen.toDataURL('image/png'),
      title: `${localPdfTitle} · Clipped Area (P.${targetPage})`,
      pageNumber: targetPage,
      clipType: 'pen-boundary',
      extractedText: enclosedText || undefined,
      width: Math.round(boxW),
      height: Math.round(boxH),
    };

    setPendingClipPreview(clipPayload);
  };

  const handleBoundaryPointerDown = (
    targetPage: number,
    canvas: HTMLCanvasElement | null,
    textBoxes: PositionedTextBox[],
    dims: { w: number; h: number },
    e: React.PointerEvent<SVGSVGElement>
  ) => {
    if (!isPenClipMode) return;
    e.preventDefault();
    e.stopPropagation();
    try {
      window.getSelection()?.removeAllRanges();
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {}
    const preventScroll = (ev: Event) => {
      ev.preventDefault();
    };
    window.addEventListener('touchmove', preventScroll, { passive: false });
    window.addEventListener('wheel', preventScroll, { passive: false });
    const cleanupScrollLock = () => {
      window.removeEventListener('touchmove', preventScroll);
      window.removeEventListener('wheel', preventScroll);
    };

    const svgEl = e.currentTarget;
    const toPt = (ev: PointerEvent | React.PointerEvent): [number, number] => {
      const rect = svgEl.getBoundingClientRect();
      return [
        Math.max(0, Math.min(dims.w, ev.clientX - rect.left)),
        Math.max(0, Math.min(dims.h, ev.clientY - rect.top)),
      ];
    };

    setPendingClipPreview(null);
    setActivePenClipPage(targetPage);
    setPageNum(targetPage);
    setPageInput(String(targetPage));
    const startPt = toPt(e);
    let collected: Array<[number, number]> = [startPt];
    setPenBoundaryPts(collected);
    setIsDrawingBoundary(true);

    const onMove = (ev: PointerEvent) => {
      ev.preventDefault();
      const pt = toPt(ev);
      const last = collected[collected.length - 1];
      if (!last || Math.hypot(pt[0] - last[0], pt[1] - last[1]) >= 3) {
        collected = [...collected, pt];
        setPenBoundaryPts(collected);
      }
    };
    const onUp = () => {
      cleanupScrollLock();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      setIsDrawingBoundary(false);
      finalizePenBoundaryClip(targetPage, canvas, textBoxes, dims, collected);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const handleSendPendingClip = (includeText = false) => {
    if (!pendingClipPreview) return;
    if (onPenClipToNote) {
      onPenClipToNote(pendingClipPreview);
      if (includeText && pendingClipPreview.extractedText && onExtractTextToNote) {
        onExtractTextToNote({
          title: localPdfTitle,
          pageNumber: pendingClipPreview.pageNumber,
          text: pendingClipPreview.extractedText,
        });
      }
      flash('Pen-clipped area added to Note');
    } else {
      const a = document.createElement('a');
      a.href = pendingClipPreview.dataUrl;
      a.download = `Clipped_P${pendingClipPreview.pageNumber}_${Date.now()}.png`;
      a.click();
      flash('Clipped area saved as PNG');
    }
    setPendingClipPreview(null);
    setPenBoundaryPts([]);
    setActivePenClipPage(null);
  };

  // Handle local PDF upload inside standalone PDF Workspace
  const handleLocalFilePick = (file: File) => {
    const blobUrl = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\.pdf$/i, '') || file.name;
    const rec = addUploadedDocument({
      title: cleanName,
      fileName: file.name,
      ext: 'pdf',
      mimeType: file.type || 'application/pdf',
      sizeBytes: file.size,
      subject: 'Pharmacology',
      source: 'read',
      folderId: 'folder-pdfs-files',
    });
    registerSessionFileUrl(rec.id, blobUrl, file);
    setRecentPdfs(getUploadedDocuments().filter((d) => d.ext === 'pdf').slice(0, 12));
    setLocalPdfTitle(cleanName);
    setUseIframeFallback(false);
    setResolvedUrl(blobUrl);
    flash(`Loaded "${cleanName}"`);
  };

  const handleMouseUpSelection = () => {
    if (isPenClipMode) return;
    const sel = window.getSelection()?.toString().trim() || '';
    setSelectedDocText(sel);
  };

  // Fallback to SmartDocumentFrame for non-CORS Drive web previews
  if (useIframeFallback) {
    return (
      <div className={`w-full h-full flex flex-col overflow-hidden ${className}`}>
        <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-1.5 border-b border-[var(--an-line,rgba(164,124,67,0.25))] bg-[var(--an-paper,#fbf5eb)] dark:bg-[#1a110b] text-xs">
          <span className="font-semibold truncate">{localPdfTitle}</span>
          <label className="px-2.5 py-1 rounded-lg bg-[#A47C43]/15 text-[#A47C43] hover:bg-[#A47C43]/25 font-semibold cursor-pointer flex items-center gap-1">
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Open Local PDF for Pen Clip</span>
            <input
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleLocalFilePick(f);
                e.target.value = '';
              }}
            />
          </label>
        </div>
        <div className="flex-1 min-h-0">
          <SmartDocumentFrame
            docId={docId}
            driveFileId={driveFileId}
            srcUrl={srcUrl}
            title={localPdfTitle}
            className="w-full h-full border-0"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full flex flex-col overflow-hidden bg-[#ece4d6] dark:bg-[#120c08] text-[#23160c] dark:text-[#efe4d4] relative ${className}`}
    >
      {/* PDF Workspace Toolbar */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-1.5 px-2.5 py-1.5 border-b border-[var(--an-line,rgba(164,124,67,0.28))] bg-[var(--an-paper,#fbf5eb)] dark:bg-[#1b120c]">
        <div className="flex items-center gap-1.5 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="px-2 py-1 rounded-lg border border-stone-300/60 dark:border-[#3d291b] hover:border-[#A47C43] text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          )}
          <FileText className="w-4 h-4 text-[#A47C43] shrink-0" />
          {!compact && (
            <span className="text-xs font-bold truncate max-w-[160px]" title={localPdfTitle}>
              {localPdfTitle}
            </span>
          )}

          {/* Page Navigation (scrolls smoothly in vertical mode) */}
          {numPages > 0 && (
            <div className="flex items-center gap-1 bg-black/5 dark:bg-white/5 px-1.5 py-0.5 rounded-lg border border-black/10 dark:border-white/10">
              <button
                type="button"
                disabled={pageNum <= 1}
                onClick={() => handleGoToPage(pageNum - 1)}
                className="p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                title="Jump to previous page"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <input
                type="text"
                inputMode="numeric"
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                onBlur={() => {
                  const n = parseInt(pageInput, 10);
                  if (Number.isFinite(n)) handleGoToPage(n);
                  else setPageInput(String(pageNum));
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const n = parseInt(pageInput, 10);
                    if (Number.isFinite(n)) handleGoToPage(n);
                  }
                }}
                aria-label="Page number"
                className="w-9 text-center text-[11px] font-mono font-bold bg-transparent outline-none"
              />
              <span className="text-[10.5px] font-mono opacity-65 pr-1">/ {numPages}</span>
              <button
                type="button"
                disabled={pageNum >= numPages}
                onClick={() => handleGoToPage(pageNum + 1)}
                className="p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                title="Jump to next page"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Zoom Controls */}
          {numPages > 0 && (
            <div className="flex items-center gap-0.5 bg-black/5 dark:bg-white/5 px-1 py-0.5 rounded-lg border border-black/10 dark:border-white/10">
              <button
                type="button"
                onClick={() => setScale((s) => Math.max(0.5, +(s - 0.15).toFixed(2)))}
                className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-3 h-3" />
              </button>
              <span className="text-[10px] font-mono px-1">{Math.round(scale * 100)}%</span>
              <button
                type="button"
                onClick={() => setScale((s) => Math.min(2.8, +(s + 0.15).toFixed(2)))}
                className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>

        {/* Study & Clipping Actions: Search, Extract Text, Screenshot, Pen-Boundary Area Clip */}
        <div className="flex flex-wrap items-center gap-1">
          {numPages > 0 && (
            <>
              <button
                type="button"
                onClick={() => setIsSearchOpen((v) => !v)}
                aria-pressed={isSearchOpen}
                className={`px-2 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                  isSearchOpen
                    ? 'border-[#A47C43] bg-[#A47C43]/15 text-[#A47C43]'
                    : 'border-stone-300/60 dark:border-[#3d291b] hover:border-[#A47C43]/60'
                }`}
                title="Search inside PDF"
              >
                <Search className="w-3.5 h-3.5" />
                {!compact && <span>Find</span>}
              </button>

              <button
                type="button"
                onClick={() => void handleExtractPageText('page')}
                aria-pressed={isExtractOpen}
                className={`px-2 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                  isExtractOpen
                    ? 'border-[#A47C43] bg-[#A47C43]/15 text-[#A47C43]'
                    : 'border-stone-300/60 dark:border-[#3d291b] hover:border-[#A47C43]/60'
                }`}
                title="Extract text from PDF page & send to Note"
              >
                <Type className="w-3.5 h-3.5 text-[#A47C43]" />
                <span>Extract Text</span>
              </button>

              <button
                type="button"
                onClick={handleTakeScreenshot}
                className="px-2 py-1 rounded-lg border border-stone-300/60 dark:border-[#3d291b] hover:border-[#A47C43] text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                title="Capture full PDF page screenshot to Note"
              >
                <Camera className="w-3.5 h-3.5 text-[#A47C43]" />
                <span>Screenshot</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPenClipMode((v) => !v);
                  setPendingClipPreview(null);
                  setPenBoundaryPts([]);
                  setActivePenClipPage(null);
                  setSelectedDocText('');
                }}
                aria-pressed={isPenClipMode}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all ${
                  isPenClipMode
                    ? 'border-[#A47C43] bg-[#A47C43] text-white shadow-sm'
                    : 'border-[#A47C43]/50 bg-[#A47C43]/12 text-[#8f5f2c] dark:text-amber-300 hover:bg-[#A47C43]/22'
                }`}
                title="Draw a pen boundary around any diagram or region on the PDF to clip to Note"
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>{isPenClipMode ? 'Pen Clip ON' : 'Pen Clip'}</span>
              </button>
            </>
          )}

          <label
            className="px-2 py-1 rounded-lg border border-stone-300/60 dark:border-[#3d291b] hover:border-[#A47C43] text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
            title="Open a local PDF file"
          >
            <UploadCloud className="w-3.5 h-3.5 text-[#A47C43]" />
            {!compact && <span>Open PDF</span>}
            <input
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleLocalFilePick(f);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </div>

      {/* Optional Search Strip */}
      {isSearchOpen && numPages > 0 && (
        <div className="shrink-0 flex items-center gap-2 px-3 py-1.5 border-b border-[var(--an-line,rgba(164,124,67,0.22))] bg-[var(--an-page,#fffaf3)] dark:bg-[#17100b] text-xs">
          <Search className="w-3.5 h-3.5 opacity-60" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search text across PDF pages..."
            className="flex-1 bg-transparent outline-none text-xs"
          />
          {searchTerm.trim().length >= 2 && (
            <div className="flex items-center gap-1.5 font-mono text-[10.5px]">
              <span className="opacity-75">
                {searchMatches.length > 0
                  ? `${searchMatchIdx + 1}/${searchMatches.length} pages`
                  : 'No matches'}
              </span>
              {searchMatches.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = (searchMatchIdx - 1 + searchMatches.length) % searchMatches.length;
                      setSearchMatchIdx(nextIdx);
                      handleGoToPage(searchMatches[nextIdx]);
                    }}
                    className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <ChevronLeft className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = (searchMatchIdx + 1) % searchMatches.length;
                      setSearchMatchIdx(nextIdx);
                      handleGoToPage(searchMatches[nextIdx]);
                    }}
                    className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            className="p-0.5 rounded opacity-60 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Pen Clip Mode Hint Banner */}
      {isPenClipMode && numPages > 0 && (
        <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-1 bg-[#A47C43]/15 border-b border-[#A47C43]/35 text-[11px] font-medium">
          <span className="flex items-center gap-1.5">
            <PenTool className="w-3.5 h-3.5 text-[#A47C43]" />
            <span>Draw a closed pen boundary around any diagram, table, or paragraph on the PDF to clip it into your note.</span>
          </span>
          <button
            type="button"
            onClick={() => {
              setIsPenClipMode(false);
              setPenBoundaryPts([]);
              setActivePenClipPage(null);
              setPendingClipPreview(null);
            }}
            className="px-2 py-0.5 rounded border border-[#A47C43]/40 text-[10.5px] font-bold cursor-pointer"
          >
            Done
          </button>
        </div>
      )}

      {/* Main Content Split: Continuous Vertical Scroll PDF Pages + Optional Extracted Text Drawer */}
      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        <div
          ref={scrollContainerRef}
          onScroll={handleVerticalScroll}
          className="flex-1 overflow-y-auto overflow-x-auto p-3 sm:p-5 flex flex-col items-center gap-5 custom-scrollbar"
        >
          {isResolvingUrl ? (
            <div className="my-auto flex flex-col items-center gap-2 text-xs opacity-75">
              <Loader2 className="w-6 h-6 animate-spin text-[#A47C43]" />
              <span>Loading PDF document...</span>
            </div>
          ) : loadError ? (
            <div className="my-auto max-w-md text-center p-6 rounded-2xl border border-[var(--an-line)] bg-[var(--an-paper)] dark:bg-[#1a110b] space-y-3">
              <p className="text-sm font-bold">Could not open PDF stream</p>
              <p className="text-xs opacity-75">{loadError}</p>
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#A47C43] text-white text-xs font-bold cursor-pointer">
                <UploadCloud className="w-4 h-4" />
                <span>Choose Local PDF</span>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleLocalFilePick(f);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          ) : !resolvedUrl ? (
            <div className="my-auto max-w-lg w-full p-6 rounded-2xl border border-dashed border-[#A47C43]/50 bg-[var(--an-paper,#fbf5eb)] dark:bg-[#1a110b] text-center space-y-4 shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-[#A47C43]/15 text-[#A47C43] mx-auto flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-bold">PDF Study Workspace</h2>
                <p className="text-xs opacity-75 mt-1">
                  Open any medical textbook or paper PDF for high-DPI continuous vertical scrolling, text extraction, full-page screenshots, and pen-boundary area clipping directly to your notes.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#A47C43] hover:bg-[#8e6834] text-white text-xs font-bold cursor-pointer shadow">
                <UploadCloud className="w-4 h-4" />
                <span>Open PDF from Device</span>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleLocalFilePick(f);
                    e.target.value = '';
                  }}
                />
              </label>

              {recentPdfs.length > 0 && (
                <div className="pt-3 border-t border-black/10 dark:border-white/10 text-left space-y-1.5">
                  <div className="text-[10px] font-mono uppercase tracking-wider opacity-65">
                    Recent Local PDFs
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {recentPdfs.map((rec) => (
                      <button
                        key={rec.id}
                        type="button"
                        onClick={async () => {
                          const url =
                            getSessionFileUrl(rec.id) || (await getFileBlobFromIdb(rec.id)) || rec.dataUrl;
                          if (url) {
                            setLocalPdfTitle(rec.title);
                            setResolvedUrl(url);
                          } else {
                            flash('Re-open this file from your device to view it');
                          }
                        }}
                        className="px-2.5 py-2 rounded-xl border border-stone-300/60 dark:border-[#3d291b] hover:border-[#A47C43] text-left text-xs font-medium truncate cursor-pointer"
                      >
                        {rec.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            pdfDoc &&
            numPages > 0 &&
            Array.from({ length: numPages }, (_, idx) => idx + 1).map((pNo) => (
              <PdfScrollPage
                key={`${resolvedUrl}-${pNo}`}
                pdfDoc={pdfDoc}
                pageNumber={pNo}
                scale={scale}
                defaultPageSize={defaultPageSize}
                scrollRootRef={scrollContainerRef}
                isPenClipMode={isPenClipMode}
                activePenClipPage={activePenClipPage}
                penBoundaryPts={penBoundaryPts}
                isDrawingBoundary={isDrawingBoundary}
                onBoundaryPointerDown={handleBoundaryPointerDown}
                onMouseUpSelection={handleMouseUpSelection}
                registerPageRefs={registerPageRefs}
              />
            ))
          )}
        </div>

        {/* Selected PDF Text Quick Clip Floating Pill */}
        {selectedDocText && !isPenClipMode && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#23160c] text-[#f5ebd9] shadow-2xl border border-[#A47C43]/50 text-xs">
            <span className="max-w-[180px] truncate opacity-80">"{selectedDocText}"</span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(selectedDocText);
                flash('Copied selected PDF text');
                setSelectedDocText('');
              }}
              className="px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </button>
            {onExtractTextToNote && (
              <button
                type="button"
                onClick={() => {
                  onExtractTextToNote({
                    title: localPdfTitle,
                    pageNumber: pageNum,
                    text: selectedDocText,
                  });
                  flash('Selected text clipped to Note');
                  setSelectedDocText('');
                }}
                className="px-2.5 py-0.5 rounded-full bg-[#A47C43] hover:bg-[#8e6834] text-white font-bold flex items-center gap-1 cursor-pointer"
              >
                <Send className="w-3 h-3" />
                <span>Clip Text to Note</span>
              </button>
            )}
          </div>
        )}

        {/* Pen-Boundary Clip Confirmation Bar */}
        {pendingClipPreview && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 w-[440px] max-w-[calc(100%-24px)] rounded-2xl border border-[#A47C43] bg-[var(--an-paper,#fffaf3)] dark:bg-[#1e140d] p-3 shadow-2xl flex items-center gap-3">
            <img
              src={pendingClipPreview.dataUrl}
              alt="Pen-clipped region"
              className="w-16 h-16 object-contain rounded-lg border border-black/15 bg-white shrink-0"
            />
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="text-xs font-bold truncate">
                Pen-Boundary Area Ready (P.{pendingClipPreview.pageNumber})
              </div>
              {pendingClipPreview.extractedText && (
                <p className="text-[10.5px] opacity-70 line-clamp-1">
                  Text inside boundary: {pendingClipPreview.extractedText}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSendPendingClip(false)}
                  className="px-2.5 py-1 rounded-lg bg-[#A47C43] hover:bg-[#8e6834] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3 h-3" />
                  <span>Clip to Note</span>
                </button>
                {pendingClipPreview.extractedText && onExtractTextToNote && (
                  <button
                    type="button"
                    onClick={() => handleSendPendingClip(true)}
                    className="px-2 py-1 rounded-lg border border-[#A47C43] text-[#8f5f2c] dark:text-amber-300 text-[11px] font-semibold cursor-pointer"
                  >
                    Clip + Text
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setPendingClipPreview(null);
                    setPenBoundaryPts([]);
                    setActivePenClipPage(null);
                  }}
                  className="px-2 py-1 rounded-lg border border-stone-300/60 dark:border-[#3d291b] text-[11px] cursor-pointer flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Redraw</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Collapsible Extracted Text Drawer */}
        {isExtractOpen && (
          <aside className="w-72 sm:w-80 shrink-0 border-l border-[var(--an-line,rgba(164,124,67,0.28))] bg-[var(--an-paper,#fbf5eb)] dark:bg-[#1a110b] flex flex-col overflow-hidden z-20">
            <div className="px-3 py-2 border-b border-[var(--an-line,rgba(164,124,67,0.25))] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <Type className="w-3.5 h-3.5 text-[#A47C43]" />
                <span>Extracted Text (P.{pageNum})</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => void handleExtractPageText('all')}
                  className="px-1.5 py-0.5 rounded border border-[var(--an-line)] text-[10px] font-semibold cursor-pointer hover:border-[#A47C43]"
                  title="Extract text from all pages (up to 40 pages)"
                >
                  All Pages
                </button>
                <button
                  type="button"
                  onClick={() => setIsExtractOpen(false)}
                  className="p-1 rounded opacity-70 hover:opacity-100 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 text-xs leading-relaxed whitespace-pre-wrap font-sans">
              {isExtractingText ? (
                <div className="flex items-center gap-2 opacity-75">
                  <Loader2 className="w-4 h-4 animate-spin text-[#A47C43]" />
                  <span>Extracting PDF text...</span>
                </div>
              ) : (
                extractedPageText
              )}
            </div>

            <div className="p-2.5 border-t border-[var(--an-line,rgba(164,124,67,0.25))] flex items-center gap-2">
              <button
                type="button"
                disabled={!extractedPageText || isExtractingText}
                onClick={() => {
                  navigator.clipboard.writeText(extractedPageText);
                  flash('Extracted text copied');
                }}
                className="px-2.5 py-1.5 rounded-lg border border-stone-300/70 dark:border-[#3d291b] text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-40"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </button>
              {onExtractTextToNote && (
                <button
                  type="button"
                  disabled={!extractedPageText || isExtractingText}
                  onClick={() => {
                    onExtractTextToNote({
                      title: localPdfTitle,
                      pageNumber: pageNum,
                      text: extractedPageText,
                    });
                    flash('Extracted text sent to Note');
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-[#A47C43] hover:bg-[#8e6834] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Text to Note</span>
                </button>
              )}
            </div>
          </aside>
        )}
      </div>

      {toast && (
        <div className="absolute top-12 right-3 z-40 px-3 py-1.5 rounded-xl bg-[#23160c] text-[#f5ebd9] text-xs font-semibold shadow-lg flex items-center gap-1.5">
          <Check className="w-3.5 h-3.5 text-amber-400" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};

export default PdfWorkspace;
