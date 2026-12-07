import React, { useState, useEffect, useRef, useCallback } from 'react';
import './readStudio.css';
import { SubjectCourse, MedicalBook, BookPage, SnippetScreenshot } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import {
  DRIVE_APP_FOLDER_NAME,
  extractDriveFileId,
  uploadPdfToPersonalDrive,
} from '../../services/googleDriveService';
import {
  addUploadedDocument,
  getFileBlobFromIdb,
  getSessionFileUrl,
  getUploadedDocuments,
  readFileAsDataUrl,
  registerSessionFileUrl,
  touchUploadedDocument,
  UploadedDocumentRecord,
} from '../../services/uploadedFilesStore';
import {
  PdfWorkspace,
  PdfWorkspaceClipPayload,
  PdfWorkspaceTextPayload,
} from '../PdfWorkspace';
import {
  BookOpen,
  BookOpenText,
  Paperclip,
  Columns2,
  FileText,
  UploadCloud,
  ExternalLink,
  Plus,
  X,
  Search,
  Bookmark,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Type,
  Copy,
  Check,
  RotateCcw,
  Layers,
  HardDrive,
  AlertCircle,
  RefreshCw,
  Download,
  Cloud,
} from 'lucide-react';
import { saveFileToAch1evDeviceFolder } from '../../utils/deviceStorage';
import { CloudDriveSaveModal, CloudDriveTargetFile } from '../common/CloudDriveSaveModal';

// Attached Document Interface
export interface AttachedDoc {
  id: string;
  title: string;
  type: 'book' | 'pdf' | 'web' | 'diagram';
  authorOrSource?: string;
  subject?: SubjectCourse;
  pages: BookPage[];
  currentPage: number;
  fileSize?: string;
  webUrl?: string;
  imageUrl?: string;
  summary?: string;
  pdfUrl?: string;
  driveFileId?: string;
  storageProvider?: 'google_drive' | 'local';
}

const getEmptyMainBook = (subject: SubjectCourse): MedicalBook => ({
  id: `empty-${subject}`,
  title: 'No Book Loaded',
  subject,
  author: 'Personal Study Desk',
  edition: 'Upload a document (PDF, Word, EPUB) or select from Shelf',
  coverColor: '#7c4521',
  bookmarks: [],
  pages: [],
});

interface DriveListedPdf {
  id: string;
  name: string;
  size?: string;
  mimeType?: string;
  webViewLink?: string;
}

interface ReadStudioViewProps {
  currentSubject: SubjectCourse;
  books?: MedicalBook[];
  onAddBook?: (book: MedicalBook) => void;
  onSnipToNote?: (snippet: SnippetScreenshot) => void;
  onOpenStudio?: () => void;
  onNavigateToShelf?: () => void;
  isDarkMode?: boolean;
}

export const ReadStudioView: React.FC<ReadStudioViewProps> = ({
  currentSubject,
  books = [],
  onAddBook,
  onSnipToNote,
  onOpenStudio,
  onNavigateToShelf,
  isDarkMode = false,
}) => {
  const { driveAccount, getValidDriveAccessToken, connectGoogleDrive, disconnectGoogleDrive } = useAuth();
  const [driveUploadPct, setDriveUploadPct] = useState<number | null>(null);
  const [driveUploadErr, setDriveUploadErr] = useState<string | null>(null);
  const [uploadTargetMode, setUploadTargetMode] = useState<'drive' | 'local'>('local');
  const [drivePickerFiles, setDrivePickerFiles] = useState<DriveListedPdf[]>([]);
  const [isLoadingDriveFiles, setIsLoadingDriveFiles] = useState<boolean>(false);
  const [hasLoadedDriveList, setHasLoadedDriveList] = useState<boolean>(false);
  const [cloudSaveTarget, setCloudSaveTarget] = useState<CloudDriveTargetFile | null>(null);
  // 1. Initial State: Open pending book from Favourites / Read Desk if queued, otherwise clean Study Desk
  const consumePendingReadBook = (): MedicalBook | null => {
    try {
      const raw = localStorage.getItem('medden_pending_read_book_v1');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      localStorage.removeItem('medden_pending_read_book_v1');
      if (parsed && parsed.title) {
        return {
          id: parsed.id || `read-${Date.now()}`,
          title: parsed.title,
          subject: parsed.subject || currentSubject,
          author: parsed.author || 'Personal Study Desk',
          edition: parsed.edition || (parsed.pdfFileUrl || parsed.driveFileId ? 'Document / PDF' : 'Reader View'),
          coverColor: parsed.coverColor || '#7c4521',
          bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [1],
          pdfFileUrl: parsed.pdfFileUrl,
          driveFileId: parsed.driveFileId,
          storageProvider: parsed.storageProvider,
          pages:
            Array.isArray(parsed.pages) && parsed.pages.length > 0
              ? parsed.pages
              : [
                  {
                    pageNumber: 1,
                    title: parsed.title,
                    keyTopic: parsed.subject || 'Personal Reading',
                    summaryPearl: parsed.summaryPearl || '',
                    contentHtml:
                      parsed.contentHtml ||
                      `<p><strong>${String(parsed.title)}</strong>${parsed.author ? ` — ${String(parsed.author)}` : ''}${parsed.edition ? ` (${String(parsed.edition)})` : ''}.</p><p>Opened in Reader View.</p>`,
                  },
                ],
        };
      }
    } catch {}
    return null;
  };

  const initialPendingRef = useRef<MedicalBook | null>(consumePendingReadBook());
  const defaultMainBook =
    initialPendingRef.current ||
    books.find((b) => b.subject === currentSubject) ||
    books[0] ||
    getEmptyMainBook(currentSubject);
  const [mainBook, setMainBook] = useState<MedicalBook>(defaultMainBook);
  const [mainPageNum, setMainPageNum] = useState<number>(() => {
    const savedPage = (initialPendingRef.current as (MedicalBook & { savedPageNum?: number }) | null)?.savedPageNum;
    return typeof savedPage === 'number' && savedPage >= 1 ? savedPage : 1;
  });
  const [isBookClosed, setIsBookClosed] = useState<boolean>(!initialPendingRef.current);

  // Persist last opened book so Leisure break alarm can return straight back to it
  useEffect(() => {
    if (isBookClosed || !mainBook || !mainBook.id || mainBook.id.startsWith('empty-')) return;
    try {
      const payload = {
        id: mainBook.id,
        title: mainBook.title,
        subject: mainBook.subject,
        author: mainBook.author,
        edition: mainBook.edition,
        coverColor: mainBook.coverColor,
        bookmarks: mainBook.bookmarks,
        pdfFileUrl: mainBook.pdfFileUrl,
        driveFileId: mainBook.driveFileId,
        storageProvider: mainBook.storageProvider,
        pages: Array.isArray(mainBook.pages) ? mainBook.pages.slice(0, 60) : [],
        savedPageNum: mainPageNum,
        updatedAt: Date.now(),
      };
      localStorage.setItem('achiev_last_read_book_v1', JSON.stringify(payload));
    } catch {}
  }, [mainBook, mainPageNum, isBookClosed]);

  // Attached documents list (initially empty)
  const [attachedDocs, setAttachedDocs] = useState<AttachedDoc[]>([]);
  const [recentUploadedDocs, setRecentUploadedDocs] = useState<UploadedDocumentRecord[]>(() =>
    getUploadedDocuments().slice(0, 20)
  );

  useEffect(() => {
    const syncUploaded = () => setRecentUploadedDocs(getUploadedDocuments().slice(0, 20));
    window.addEventListener('achiev_uploaded_files_changed', syncUploaded);
    window.addEventListener('achiev_recent_files_changed', syncUploaded);
    window.addEventListener('storage', syncUploaded);
    return () => {
      window.removeEventListener('achiev_uploaded_files_changed', syncUploaded);
      window.removeEventListener('achiev_recent_files_changed', syncUploaded);
      window.removeEventListener('storage', syncUploaded);
    };
  }, []);

  // Active tab: 'main' or attachedDoc id
  const [activeTab, setActiveTab] = useState<string>('main');

  // View mode: 'single' (focused reader) or 'split' (side-by-side dual reader)
  const [isSplitView, setIsSplitView] = useState<boolean>(false);

  // Split View Resizing Joystick State (Windows Folder Style)
  const [splitPercent, setSplitPercent] = useState<number>(50);
  const [isDraggingSplitter, setIsDraggingSplitter] = useState<boolean>(false);
  const stageRef = useRef<HTMLElement | null>(null);

  const handleSplitterPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    setIsDraggingSplitter(true);
    const stage = stageRef.current;
    if (!stage) return;
    const stageRect = stage.getBoundingClientRect();

    const onPointerMove = (moveEvent: PointerEvent) => {
      const offsetX = moveEvent.clientX - stageRect.left;
      const newPct = Math.max(15, Math.min(85, (offsetX / stageRect.width) * 100));
      setSplitPercent(Math.round(newPct));
    };

    const onPointerUp = () => {
      setIsDraggingSplitter(false);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  // Synchronized scroll toggle for split view
  const [isSyncScroll, setIsSyncScroll] = useState<boolean>(false);

  // Reading Theme: 'paper' (warm white), 'sepia' (book cream), 'dark' (coal dark burnt wood)
  const [themeMode, setThemeMode] = useState<'paper' | 'sepia' | 'dark'>(() => (isDarkMode ? 'dark' : 'paper'));

  // Sync reader dark/paper mode when global Dark Mode toggles
  useEffect(() => {
    setThemeMode(isDarkMode ? 'dark' : 'paper');
  }, [isDarkMode]);
  // Font color mode: 'default', 'white', 'sepia'
  const [fontColorMode, setFontColorMode] = useState<'default' | 'white' | 'sepia'>('default');

  // Font Size
  const [fontSize, setFontSize] = useState<'font-normal' | 'font-large' | 'font-xlarge'>('font-normal');

  // Attach Modal Open State
  const [isAttachModalOpen, setIsAttachModalOpen] = useState<boolean>(false);

  const loadDrivePdfFiles = useCallback(async (forceConnect = false) => {
    setDriveUploadErr(null);
    setIsLoadingDriveFiles(true);
    try {
      let token = await getValidDriveAccessToken().catch(() => '');
      if (!token && forceConnect) {
        await connectGoogleDrive();
        token = await getValidDriveAccessToken();
      }
      if (!token) {
        setIsLoadingDriveFiles(false);
        return;
      }
      const q = encodeURIComponent("trashed = false and mimeType = 'application/pdf'");
      const res = await fetch(
        `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,size,mimeType,webViewLink)&pageSize=30&orderBy=modifiedTime desc`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.status === 401) {
        await disconnectGoogleDrive().catch(() => {});
        throw new Error('Google Drive session expired. Please click Connect Drive to re-authorize.');
      }
      if (!res.ok) {
        throw new Error('Could not load PDFs from Google Drive.');
      }
      const data = await res.json();
      setDrivePickerFiles(Array.isArray(data?.files) ? data.files : []);
      setHasLoadedDriveList(true);
    } catch (err: any) {
      setDriveUploadErr(err?.message || 'Unable to load files from Google Drive.');
    } finally {
      setIsLoadingDriveFiles(false);
    }
  }, [connectGoogleDrive, disconnectGoogleDrive, getValidDriveAccessToken]);

  useEffect(() => {
    if (isAttachModalOpen && uploadTargetMode === 'drive' && driveAccount.connected && !hasLoadedDriveList) {
      void loadDrivePdfFiles(false);
    }
  }, [isAttachModalOpen, uploadTargetMode, driveAccount.connected, hasLoadedDriveList, loadDrivePdfFiles]);

  // In-book search state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);

  // Single Page vs Book/Double Page Toggle (per user instruction)
  const [isDoublePage, setIsDoublePage] = useState<boolean>(false);

  // Retractable TOC / Index / Bookmarks Drawer State
  const [isTOCDrawerOpen, setIsTOCDrawerOpen] = useState<boolean>(false);
  const [tocDrawerTab, setTocDrawerTab] = useState<'toc' | 'index' | 'bookmarks'>('toc');
  const [bookmarkedPages, setBookmarkedPages] = useState<number[]>(() => {
    return [1];
  });

  const handleToggleBookmark = (pageNum: number) => {
    setBookmarkedPages((prev) =>
      prev.includes(pageNum) ? prev.filter((p) => p !== pageNum) : [...prev, pageNum]
    );
  };

  // Floating text selection
  const [selectedText, setSelectedText] = useState<string>('');
  const [selectionPos, setSelectionPos] = useState<{ x: number; y: number } | null>(null);
  const [copyToast, setCopyToast] = useState<string | null>(null);

  // Ref for dual & continuous vertical scrolling
  const mainScrollContainerRef = useRef<HTMLDivElement | null>(null);
  const leftPaneRef = useRef<HTMLDivElement | null>(null);
  const rightPaneRef = useRef<HTMLDivElement | null>(null);
  const isScrollingRef = useRef<boolean>(false);

  const scrollToMainPage = useCallback((targetPageNum: number) => {
    setMainPageNum(targetPageNum);
    setTimeout(() => {
      const el = document.querySelector(`[data-rs-main-page="${targetPageNum}"]`) as HTMLElement | null;
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 30);
  }, []);

  const syncVisibleMainPageFromScroll = useCallback((container: HTMLElement) => {
    const blocks = Array.from(container.querySelectorAll('[data-rs-main-page]')) as HTMLElement[];
    if (blocks.length === 0) return;
    const containerTop = container.getBoundingClientRect().top;
    let activeNum = Number(blocks[0].getAttribute('data-rs-main-page') || 1);
    for (const blk of blocks) {
      const rect = blk.getBoundingClientRect();
      if (rect.top - containerTop <= container.clientHeight * 0.35) {
        const parsed = Number(blk.getAttribute('data-rs-main-page'));
        if (!Number.isNaN(parsed) && parsed > 0) activeNum = parsed;
      }
    }
    setMainPageNum((prev) => (prev === activeNum ? prev : activeNum));
  }, []);

  // Sync main book from user's library books when subject or books change (unless a requested book is open)
  useEffect(() => {
    const queued = consumePendingReadBook();
    if (queued) {
      initialPendingRef.current = queued;
      setMainBook(queued);
      setMainPageNum(1);
      setIsBookClosed(false);
      setActiveTab('main');
      return;
    }
    if (initialPendingRef.current) return;
    const newMain =
      books.find((b) => b.subject === currentSubject) || books[0] || getEmptyMainBook(currentSubject);
    setMainBook(newMain);
    setMainPageNum(1);
  }, [currentSubject, books]);

  // Open an uploaded document record directly in Read Studio
  const handleOpenUploadedDocInRead = useCallback((doc: UploadedDocumentRecord) => {
    touchUploadedDocument(doc.id);
    setRecentUploadedDocs(getUploadedDocuments().slice(0, 20));
    const existing = attachedDocs.find((d) => d.id === doc.id);
    if (existing) {
      setActiveTab(existing.id);
      setIsAttachModalOpen(false);
      return;
    }

    const mediaUrl = getSessionFileUrl(doc.id) || doc.dataUrl || doc.pdfFileUrl;
    const isPdf = doc.ext.toLowerCase() === 'pdf' || doc.mimeType === 'application/pdf';
    const isImg = doc.mimeType.startsWith('image/') || ['png', 'jpg', 'jpeg', 'webp'].includes(doc.ext.toLowerCase());
    if (!mediaUrl && doc.id) {
      void getFileBlobFromIdb(doc.id).then((hydrated) => {
        if (hydrated) {
          setAttachedDocs((prev) =>
            prev.map((d) =>
              d.id === doc.id
                ? {
                    ...d,
                    pdfUrl: isPdf ? hydrated : d.pdfUrl,
                    imageUrl: isImg ? hydrated : d.imageUrl,
                  }
                : d
            )
          );
        }
      });
    }

    let htmlParts = '';
    if (doc.extractedTables && doc.extractedTables.length > 0) {
      htmlParts += doc.extractedTables
        .map((tbl) => {
          const ths = tbl.headers.map((h) => `<th style="border:1px solid rgba(164,124,67,0.35);padding:6px 10px;text-align:left;background:rgba(164,124,67,0.12);">${h}</th>`).join('');
          const trs = tbl.rows
            .map((row) => `<tr>${tbl.headers.map((_, ci) => `<td style="border:1px solid rgba(164,124,67,0.25);padding:6px 10px;">${row[ci] || '—'}</td>`).join('')}</tr>`)
            .join('');
          return `<h4 style="margin:14px 0 6px;font-weight:700;">${tbl.title}</h4><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:13px;"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`;
        })
        .join('');
    }
    if (doc.extractedText) {
      const escaped = doc.extractedText.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      htmlParts += `<pre style="white-space:pre-wrap;font-family:inherit;line-height:1.7;margin-top:12px;">${escaped}</pre>`;
    }
    if (!htmlParts && !isPdf && !isImg) {
      htmlParts = `<p><strong>${doc.fileName}</strong> (${doc.ext.toUpperCase()} · ${doc.sizeLabel}) loaded in Read Studio.</p>`;
    }

    const openedDoc: AttachedDoc = {
      id: doc.id,
      title: doc.title || doc.fileName,
      type: isPdf ? 'pdf' : isImg ? 'diagram' : 'book',
      authorOrSource: `${doc.ext.toUpperCase()} · ${doc.sizeLabel}`,
      subject: currentSubject,
      fileSize: doc.sizeLabel,
      pdfUrl: isPdf ? mediaUrl : undefined,
      imageUrl: isImg ? mediaUrl : undefined,
      driveFileId: doc.driveFileId,
      storageProvider: doc.driveFileId ? 'google_drive' : 'local',
      currentPage: 1,
      pages: [
        {
          pageNumber: 1,
          title: doc.fileName,
          keyTopic: `${doc.ext.toUpperCase()} Document`,
          summaryPearl: `${doc.extractedTables?.length || 0} table(s) · ${doc.sizeLabel}`,
          contentHtml: htmlParts || `<p>${doc.fileName}</p>`,
        },
      ],
    };

    setAttachedDocs((prev) => [...prev, openedDoc]);
    setActiveTab(openedDoc.id);
    setIsAttachModalOpen(false);
  }, [attachedDocs, currentSubject]);

  // Listen for direct open requests from Favourites, Library, or Read Desk folders
  useEffect(() => {
    const checkPendingUploaded = () => {
      try {
        const pendingDocId = localStorage.getItem('achiev_pending_uploaded_doc_id_v1');
        if (pendingDocId) {
          localStorage.removeItem('achiev_pending_uploaded_doc_id_v1');
          const match = getUploadedDocuments().find((d) => d.id === pendingDocId);
          if (match) handleOpenUploadedDocInRead(match);
        }
      } catch {}
    };
    checkPendingUploaded();

    const onOpenBook = () => {
      const queued = consumePendingReadBook();
      if (queued) {
        initialPendingRef.current = queued;
        setMainBook(queued);
        setMainPageNum(1);
        setIsBookClosed(false);
        setActiveTab('main');
      }
    };
    window.addEventListener('medden_open_book_in_reader', onOpenBook);
    window.addEventListener('achiev_open_uploaded_doc_in_read', checkPendingUploaded);
    return () => {
      window.removeEventListener('medden_open_book_in_reader', onOpenBook);
      window.removeEventListener('achiev_open_uploaded_doc_in_read', checkPendingUploaded);
    };
  }, [handleOpenUploadedDocInRead]);

  // Active primary book page
  const currentMainPage =
    mainBook.pages.find((p) => p.pageNumber === mainPageNum) ||
    mainBook.pages[0] || {
      pageNumber: 1,
      title: mainBook.title,
      keyTopic: 'Personal Reading',
      summaryPearl: '',
      contentHtml:
        '<p class="text-stone-500">No book content loaded yet. Upload a PDF or select a book from your Shelf to start reading.</p>',
    };

  const mainBookPages = mainBook.pages.length > 0 ? mainBook.pages : [currentMainPage];

  // Active attached document (for tabbed view or right split pane)
  const currentAttachedDoc: AttachedDoc | undefined = attachedDocs.find(
    (d) => d.id === (activeTab !== 'main' ? activeTab : attachedDocs[0]?.id)
  ) || attachedDocs[0];

  const currentAttachedPage =
    currentAttachedDoc?.pages?.find((p) => p.pageNumber === currentAttachedDoc.currentPage) ||
    currentAttachedDoc?.pages?.[0];

  // Attach a companion medical textbook
  const handleAttachBook = (book: MedicalBook) => {
    // Check if already attached
    if (attachedDocs.some((d) => d.id === book.id)) {
      setActiveTab(book.id);
      setIsAttachModalOpen(false);
      return;
    }

    const newDoc: AttachedDoc = {
      id: book.id,
      title: book.title,
      type: book.pdfFileUrl || book.driveFileId ? 'pdf' : 'book',
      authorOrSource: book.author,
      subject: book.subject,
      pages: book.pages,
      currentPage: 1,
      pdfUrl: book.pdfFileUrl,
      driveFileId: book.driveFileId,
      storageProvider: book.storageProvider === 'google_drive' ? 'google_drive' : undefined,
      fileSize: book.fileSizeBytes
        ? `${(book.fileSizeBytes / (1024 * 1024)).toFixed(2)} MB`
        : undefined,
    };

    setAttachedDocs([...attachedDocs, newDoc]);
    setActiveTab(newDoc.id);
    setIsAttachModalOpen(false);
  };

  // Real File Upload Handler: Personal Google Drive Offload or Local Object URL Preview
  const handleRealPdfFileSelect = async (file: File) => {
    setDriveUploadErr(null);
    const sizeLabel = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;

    const ext = file.name.split('.').pop()?.toLowerCase() || 'file';
    const isPdf = ext === 'pdf' || file.type === 'application/pdf';
    const isImg = file.type.startsWith('image/') || ext === 'png' || ext === 'jpg' || ext === 'jpeg' || ext === 'webp';
    const isTextReadable = ext === 'txt' || ext === 'md' || ext === 'csv' || ext === 'rtf';

    if (uploadTargetMode === 'local') {
      const localUrl = URL.createObjectURL(file);
      let dataUrl = '';
      try {
        dataUrl = await readFileAsDataUrl(file);
      } catch {}
      const base64Data = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';

      let rawText = '';
      if (isTextReadable) {
        try {
          rawText = await file.text();
        } catch {}
      }

      let extractedTables: any[] = [];
      let extractedText = rawText;

      if (!isPdf && !isImg) {
        try {
          const scanRes = await fetch('/api/gemini/scan-document', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              filename: file.name,
              mimeType: file.type,
              base64Data,
              extractedText: rawText,
            }),
          });
          if (scanRes.ok) {
            const scanned = await scanRes.json();
            if (Array.isArray(scanned.tables)) extractedTables = scanned.tables;
            if (scanned.extractedText) extractedText = scanned.extractedText;
          }
        } catch {}
      }

      let renderedHtml = '';
      if (extractedTables.length > 0) {
        renderedHtml += extractedTables
          .map((tbl: any) => {
            const ths = tbl.headers.map((h: string) => `<th style="border:1px solid rgba(164,124,67,0.35);padding:6px 10px;text-align:left;background:rgba(164,124,67,0.12);">${h}</th>`).join('');
            const trs = tbl.rows
              .map((row: string[]) => `<tr>${tbl.headers.map((_: any, ci: number) => `<td style="border:1px solid rgba(164,124,67,0.25);padding:6px 10px;">${row[ci] || '—'}</td>`).join('')}</tr>`)
              .join('');
            return `<h4 style="margin:12px 0 6px;font-weight:700;">${tbl.title}</h4><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:13px;"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`;
          })
          .join('');
      }
      if (extractedText) {
        const escaped = extractedText
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
        renderedHtml += `<pre style="white-space:pre-wrap;font-family:inherit;line-height:1.7;margin-top:10px;">${escaped}</pre>`;
      } else if (!isPdf && !isImg) {
        const formatLabel = ext ? ext.toUpperCase() : 'DOCUMENT';
        renderedHtml = `
          <div style="padding:20px;border-radius:16px;border:1px solid rgba(164,124,67,0.35);background:rgba(164,124,67,0.08);">
            <p style="margin:0 0 8px;font-weight:700;font-size:15px;">${file.name}</p>
            <p style="margin:0 0 14px;font-size:13px;opacity:0.8;">Format: <strong>${formatLabel}</strong> · Size: ${sizeLabel}. Ready for reference in Read Studio.</p>
            <a href="${localUrl}" download="${file.name}" style="display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:10px;background:#8a5a2b;color:#fff;font-size:12px;font-weight:600;text-decoration:none;">Open / Download ${formatLabel} File</a>
          </div>`;
      }

      const savedRecord = addUploadedDocument({
        title: file.name.replace(/\.[^.]+$/, '') || file.name,
        fileName: file.name,
        ext,
        mimeType: file.type || 'application/octet-stream',
        sizeBytes: file.size,
        source: 'read',
        subject: currentSubject,
        folderId: 'folder-pdfs-files',
        extractedText,
        extractedTables,
        dataUrl,
      });
      registerSessionFileUrl(savedRecord.id, localUrl, file);
      setRecentUploadedDocs(getUploadedDocuments().slice(0, 20));

      const newDoc: AttachedDoc = {
        id: savedRecord.id,
        title: file.name,
        type: isPdf ? 'pdf' : isImg ? 'diagram' : 'book',
        authorOrSource: `Local Document · ${sizeLabel}`,
        fileSize: sizeLabel,
        pdfUrl: isPdf ? localUrl : undefined,
        imageUrl: isImg ? localUrl : undefined,
        webUrl: !isPdf && !isImg ? localUrl : undefined,
        storageProvider: 'local',
        summary: isPdf
          ? 'Loaded locally in browser memory for this session.'
          : `${(ext || 'Document').toUpperCase()} file loaded in Read Studio (${sizeLabel}).`,
        currentPage: 1,
        pages: [
          {
            pageNumber: 1,
            title: file.name,
            keyTopic: isPdf ? 'Local PDF Document' : `Local ${(ext || 'Document').toUpperCase()} Document`,
            summaryPearl: isPdf
              ? 'Previewing directly from local browser memory.'
              : 'Uploaded document ready for study and side-by-side reference.',
            contentHtml: renderedHtml,
          },
        ],
      };
      setAttachedDocs((prev) => [...prev, newDoc]);
      setActiveTab(newDoc.id);
      setIsAttachModalOpen(false);
      return;
    }

    // Offload document directly to user's personal Google Drive
    setDriveUploadPct(1);
    try {
      const accessToken = await getValidDriveAccessToken();
      const uploaded = await uploadPdfToPersonalDrive(file, accessToken, {
        folderId: driveAccount.folderId,
        makeAnyoneReader: true,
        onProgress: (pct) => setDriveUploadPct(pct),
      });

      const docTitle = file.name.replace(/\.(pdf|docx?|epub|txt|rtf|odt)$/i, '');
      const newBook: MedicalBook = {
        id: `book-drive-${Date.now()}`,
        title: docTitle,
        subject: currentSubject,
        author: 'Personal Google Drive Vault',
        edition: sizeLabel,
        coverColor: '#7c4521',
        pdfFileUrl: uploaded.webViewLink,
        driveFileId: uploaded.driveFileId,
        driveFolderId: uploaded.driveFolderId,
        fileSizeBytes: uploaded.fileSizeBytes,
        mimeType: uploaded.mimeType,
        storageProvider: 'google_drive',
        isUserUploaded: true,
        bookmarks: [1],
        pages: [
          {
            pageNumber: 1,
            title: `${docTitle} · Hosted on Personal Google Drive`,
            keyTopic: `${currentSubject} · ${sizeLabel}`,
            summaryPearl: `Offloaded to "${DRIVE_APP_FOLDER_NAME}" in personal Google Drive; metadata synced via Supabase.`,
            contentHtml: `<p><strong>${docTitle}</strong> is stored in your personal Google Drive vault (${uploaded.driveFileId}).</p>`,
          },
        ],
        updatedAt: new Date().toISOString(),
      };
      onAddBook?.(newBook);

      const newDoc: AttachedDoc = {
        id: newBook.id,
        title: docTitle,
        type: 'pdf',
        authorOrSource: `Google Drive Vault · ${sizeLabel}`,
        subject: currentSubject,
        fileSize: sizeLabel,
        pdfUrl: uploaded.webViewLink,
        driveFileId: uploaded.driveFileId,
        storageProvider: 'google_drive',
        summary: `Stored in your personal Google Drive ("${DRIVE_APP_FOLDER_NAME}") and synced to Supabase.`,
        currentPage: 1,
        pages: newBook.pages,
      };
      setAttachedDocs((prev) => [...prev, newDoc]);
      setActiveTab(newDoc.id);
      setDriveUploadPct(null);
      setIsAttachModalOpen(false);
    } catch (err: any) {
      if (err?.status === 401) {
        await disconnectGoogleDrive().catch(() => {});
      }
      setDriveUploadPct(null);
      setDriveUploadErr(err?.message || 'Google Drive upload failed.');
    }
  };

  // Attach a Google Drive file directly into reader
  const handleAttachDriveFile = (file: DriveListedPdf) => {
    const existing = attachedDocs.find((d) => d.driveFileId === file.id || d.id === file.id);
    if (existing) {
      setActiveTab(existing.id);
      setIsAttachModalOpen(false);
      return;
    }
    const sizeBytes = file.size ? Number(file.size) : 0;
    const sizeLabel = sizeBytes > 0 ? `${(sizeBytes / (1024 * 1024)).toFixed(2)} MB` : 'Google Drive PDF';
    const docTitle = file.name.replace(/\.pdf$/i, '');
    const newDoc: AttachedDoc = {
      id: `drive-${file.id}`,
      title: docTitle,
      type: 'pdf',
      authorOrSource: `Google Drive · ${sizeLabel}`,
      subject: currentSubject,
      fileSize: sizeLabel,
      pdfUrl: file.webViewLink || `https://drive.google.com/file/d/${file.id}/view`,
      driveFileId: file.id,
      storageProvider: 'google_drive',
      summary: `Opened from your personal Google Drive.`,
      currentPage: 1,
      pages: [
        {
          pageNumber: 1,
          title: docTitle,
          keyTopic: `${currentSubject} · Google Drive`,
          summaryPearl: '',
          contentHtml: `<p><strong>${docTitle}</strong> loaded from your Google Drive.</p>`,
        },
      ],
    };
    setAttachedDocs((prev) => [...prev, newDoc]);
    setActiveTab(newDoc.id);
    setIsAttachModalOpen(false);
  };

  // Detach / Close an attached document
  const handleDetachDoc = (docId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = attachedDocs.filter((d) => d.id !== docId);
    setAttachedDocs(updated);
    if (activeTab === docId) {
      setActiveTab('main');
    }
    if (updated.length === 0) {
      setIsSplitView(false);
    }
  };

  // Synchronized scroll handler
  const handleScrollLeft = () => {
    if (!isSyncScroll || isScrollingRef.current || !leftPaneRef.current || !rightPaneRef.current) return;
    isScrollingRef.current = true;
    const l = leftPaneRef.current;
    const r = rightPaneRef.current;
    const ratio = l.scrollTop / (l.scrollHeight - l.clientHeight || 1);
    r.scrollTop = ratio * (r.scrollHeight - r.clientHeight || 1);
    setTimeout(() => {
      isScrollingRef.current = false;
    }, 50);
  };

  const handleScrollRight = () => {
    if (!isSyncScroll || isScrollingRef.current || !leftPaneRef.current || !rightPaneRef.current) return;
    isScrollingRef.current = true;
    const l = leftPaneRef.current;
    const r = rightPaneRef.current;
    const ratio = r.scrollTop / (r.scrollHeight - r.clientHeight || 1);
    l.scrollTop = ratio * (l.scrollHeight - l.clientHeight || 1);
    setTimeout(() => {
      isScrollingRef.current = false;
    }, 50);
  };

  // Handle Text Selection for Snip / Copy
  const handleMouseUp = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) {
      setSelectedText('');
      setSelectionPos(null);
      return;
    }

    const text = sel.toString().trim();
    if (text.length > 5) {
      setSelectedText(text);
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      setSelectionPos({
        x: rect.left + rect.width / 2,
        y: rect.top,
      });
    } else {
      setSelectedText('');
      setSelectionPos(null);
    }
  };

  // Copy selected quote
  const handleCopyQuote = () => {
    if (!selectedText) return;
    navigator.clipboard.writeText(selectedText);
    setCopyToast('Quote copied to clipboard!');
    setTimeout(() => setCopyToast(null), 2500);
    setSelectedText('');
    setSelectionPos(null);
  };

  // Snip quote directly to active note
  const handleSnipQuoteToNote = () => {
    if (!selectedText) return;
    const snippet: SnippetScreenshot = {
      id: `snip-${Date.now()}`,
      dataUrl: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=400&q=80',
      sourceBookTitle: activeTab === 'main' ? mainBook.title : currentAttachedDoc?.title || 'Attached Document',
      pageNumber: activeTab === 'main' ? mainPageNum : currentAttachedDoc?.currentPage || 1,
      timestamp: new Date().toLocaleTimeString(),
    };
    if (onSnipToNote) {
      onSnipToNote(snippet);
    }
    setCopyToast('Snippet clipped to your Active Note!');
    setTimeout(() => setCopyToast(null), 2500);
    setSelectedText('');
    setSelectionPos(null);
  };

  const handlePdfClipToNote = useCallback(
    (payload: PdfWorkspaceClipPayload) => {
      const snippet: SnippetScreenshot = {
        id: payload.id || `pdf-clip-${Date.now()}`,
        dataUrl: payload.dataUrl,
        sourceBookTitle: `${payload.title} · Page ${payload.pageNumber} (${payload.clipType === 'pen-boundary' ? 'Pen Clip' : 'Screenshot'})`,
        pageNumber: payload.pageNumber,
        timestamp: new Date().toLocaleTimeString(),
        caption: payload.extractedText || undefined,
      };
      if (onSnipToNote) {
        onSnipToNote(snippet);
      }
      setCopyToast(
        payload.clipType === 'pen-boundary'
          ? 'Pen-boundary clip sent to Active Note!'
          : 'PDF screenshot sent to Active Note!'
      );
      setTimeout(() => setCopyToast(null), 2800);
    },
    [onSnipToNote]
  );

  const handlePdfTextToNote = useCallback(
    (payload: PdfWorkspaceTextPayload) => {
      const snippet: SnippetScreenshot = {
        id: `pdf-text-${Date.now()}`,
        dataUrl: '',
        sourceBookTitle: `${payload.title} · Page ${payload.pageNumber}`,
        pageNumber: payload.pageNumber,
        timestamp: new Date().toLocaleTimeString(),
        caption: payload.text,
      };
      if (onSnipToNote) {
        onSnipToNote(snippet);
      } else {
        navigator.clipboard?.writeText(payload.text).catch(() => {});
      }
      setCopyToast('Extracted PDF text sent to Active Note!');
      setTimeout(() => setCopyToast(null), 2800);
    },
    [onSnipToNote]
  );

  const buildActiveDocPayload = async (
    target?: { title: string; pdfUrl?: string; driveFileId?: string; docId?: string; html?: string }
  ): Promise<CloudDriveTargetFile> => {
    const title = target?.title || (activeTab === 'main' ? mainBook.title : currentAttachedDoc?.title || 'Study Document');
    const safeBase = title.replace(/[^a-zA-Z0-9._-]+/g, '_');
    const url = target?.pdfUrl || (activeTab === 'main' ? mainBook.pdfFileUrl : currentAttachedDoc?.pdfUrl);
    if (url && !url.includes('drive.google.com')) {
      return {
        title,
        fileName: `${safeBase}.pdf`,
        mimeType: 'application/pdf',
        sourceUrl: url,
      };
    }
    if (target?.docId) {
      const idbUrl = await getFileBlobFromIdb(target.docId).catch(() => undefined);
      if (idbUrl) {
        return {
          title,
          fileName: `${safeBase}.pdf`,
          mimeType: 'application/pdf',
          sourceUrl: idbUrl,
        };
      }
    }
    const htmlBody =
      target?.html ||
      (activeTab === 'main'
        ? mainBook.pages.map((p) => `<h2>${p.title}</h2>${p.contentHtml || ''}`).join('\n')
        : (currentAttachedDoc?.pages || []).map((p) => `<h2>${p.title}</h2>${p.contentHtml || ''}`).join('\n')) ||
      `<p>${title}</p>`;
    const docHtml = `<!doctype html><html><head><meta charset="utf-8"/><title>${title}</title><style>body{font-family:Urbanist,sans-serif;max-width:820px;margin:40px auto;line-height:1.6;color:#222;}</style></head><body><h1>${title}</h1>${htmlBody}</body></html>`;
    const blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
    return {
      title,
      fileName: `${safeBase}.html`,
      mimeType: 'text/html',
      blob,
    };
  };

  const handleSaveDocToDevice = async (target?: {
    title: string;
    pdfUrl?: string;
    driveFileId?: string;
    docId?: string;
    html?: string;
  }) => {
    try {
      const payload = await buildActiveDocPayload(target);
      const sourceOrBlob = payload.blob || payload.sourceUrl || '';
      const res = await saveFileToAch1evDeviceFolder(payload.fileName, sourceOrBlob, {
        promptFolderIfMissing: true,
        mimeType: payload.mimeType,
      });
      setCopyToast(`Saved "${res.fileName}" to ${res.destinationLabel}`);
      setTimeout(() => setCopyToast(null), 3200);
    } catch (err: any) {
      setCopyToast(err?.message || 'Unable to save document to device.');
      setTimeout(() => setCopyToast(null), 3200);
    }
  };

  const handleOpenCloudDriveSave = async (target?: {
    title: string;
    pdfUrl?: string;
    driveFileId?: string;
    docId?: string;
    html?: string;
  }) => {
    const payload = await buildActiveDocPayload(target);
    setCloudSaveTarget(payload);
  };

  // Watermark study desk view when main book is closed per user request
  const renderBlankDeskView = () => (
    <div className="themed-workspace-surface relative flex-1 flex flex-col items-center justify-center p-8 bg-transparent overflow-hidden select-none min-h-[480px]">
      {/* Watermark Illustration: Cute child studying at a desk with lamp & books */}
      <div className="absolute inset-0 flex items-center justify-center opacity-15 dark:opacity-10 pointer-events-none">
        <svg
          viewBox="0 0 400 400"
          className="w-[360px] h-[360px] max-w-full text-amber-900 dark:text-amber-100 fill-current"
        >
          {/* Desk Table */}
          <path d="M40 280 L360 280 L360 300 L340 300 L340 370 L320 370 L320 300 L80 300 L80 370 L60 370 L60 300 L40 300 Z" opacity="0.6" />
          {/* Head & hair */}
          <circle cx="200" cy="150" r="38" />
          <path d="M190 112 Q200 95 215 110 Q225 100 230 115" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round" />
          {/* Glasses */}
          <circle cx="188" cy="152" r="8" fill="none" stroke="currentColor" strokeWidth="3" />
          <circle cx="212" cy="152" r="8" fill="none" stroke="currentColor" strokeWidth="3" />
          <path d="M196 152 L204 152" stroke="currentColor" strokeWidth="3" />
          {/* Child Body leaning forward over desk */}
          <path d="M168 190 Q200 185 232 190 L248 260 L152 260 Z" />
          {/* Arms holding pencil on desk */}
          <path d="M160 215 Q180 250 205 255 Q195 240 180 210" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
          <path d="M240 215 Q220 250 205 255" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
          {/* Cute Desk Study Lamp */}
          <path d="M100 280 L120 280 L120 270 Q120 210 110 170 Q110 130 140 110" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
          <path d="M130 100 L160 120 L135 135 Z" />
          <polygon points="145,125 180,265 240,265" fill="currentColor" opacity="0.1" />
          {/* Open Book on Desk */}
          <path d="M170 262 Q200 258 200 270 Q200 258 230 262 L225 278 Q200 274 200 280 Q200 274 175 278 Z" />
          {/* Stack of books */}
          <rect x="290" y="245" width="55" height="10" rx="2" />
          <rect x="285" y="257" width="60" height="10" rx="2" />
          <rect x="280" y="269" width="68" height="11" rx="2" />
        </svg>
      </div>

      {/* Direct Background Printed Recent Files List (No window format) */}
      <div className="relative z-10 max-w-4xl w-full mx-auto p-4 sm:p-6 space-y-4 bg-transparent">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-300/60 dark:border-stone-700/60">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#8f5f2c] dark:text-amber-300" />
            <h2 className="font-serif font-bold text-base sm:text-lg text-stone-900 dark:text-[#efe4d4]">
              Recent Files
            </h2>
            <span className="text-xs font-mono text-stone-500 dark:text-stone-400">
              ({recentUploadedDocs.length} {recentUploadedDocs.length === 1 ? 'document' : 'documents'})
            </span>
          </div>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Open from Shelf or upload a file using the top ribbon.
          </p>
        </div>

        {recentUploadedDocs.length === 0 ? (
          <div className="py-12 text-center text-xs text-stone-500 dark:text-stone-400">
            No recent files opened yet. Click <strong className="text-stone-800 dark:text-stone-200">Shelf</strong> or <strong className="text-stone-800 dark:text-stone-200">Upload Document</strong> in the top ribbon to begin.
          </div>
        ) : (
          <div className="divide-y divide-stone-300/40 dark:divide-stone-700/40 max-h-[60vh] overflow-y-auto custom-scrollbar pr-1">
            {recentUploadedDocs.slice(0, 20).map((doc) => (
              <div
                key={doc.id}
                className="py-2.5 px-2 flex items-center justify-between gap-3 hover:bg-stone-500/10 dark:hover:bg-white/5 transition-colors group cursor-pointer"
                onClick={() => handleOpenUploadedDocInRead(doc)}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-8 h-8 rounded-lg bg-[#8f5f2c]/15 text-[#8f5f2c] dark:text-amber-300 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-stone-900 dark:text-stone-100 truncate group-hover:text-[#8f5f2c] dark:group-hover:text-amber-300 transition-colors">
                      {doc.fileName}
                    </p>
                    <p className="text-[10.5px] font-mono text-stone-500 dark:text-stone-400 truncate">
                      {doc.ext.toUpperCase()} · {doc.sizeLabel} · {doc.source || 'Library'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => handleOpenUploadedDocInRead(doc)}
                    className="px-2.5 py-1 rounded-lg bg-[#8f5f2c] hover:bg-[#784e20] text-white text-[11px] font-semibold cursor-pointer shadow-2xs"
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void handleSaveDocToDevice({
                        title: doc.fileName,
                        pdfUrl: doc.pdfFileUrl || doc.dataUrl || getSessionFileUrl(doc.id),
                        driveFileId: doc.driveFileId,
                        docId: doc.id,
                      })
                    }
                    className="px-2 py-1 rounded-lg bg-stone-100 dark:bg-stone-800/80 hover:bg-stone-200 text-stone-700 dark:text-stone-200 text-[10.5px] font-semibold flex items-center gap-1 cursor-pointer"
                    title="Save to Device"
                  >
                    <Download className="w-3 h-3 text-[#A47C43]" />
                    <span className="hidden sm:inline">Device</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void handleOpenCloudDriveSave({
                        title: doc.fileName,
                        pdfUrl: doc.pdfFileUrl || doc.dataUrl || getSessionFileUrl(doc.id),
                        driveFileId: doc.driveFileId,
                        docId: doc.id,
                      })
                    }
                    className="px-2 py-1 rounded-lg bg-stone-100 dark:bg-stone-800/80 hover:bg-stone-200 text-stone-700 dark:text-stone-200 text-[10.5px] font-semibold flex items-center gap-1 cursor-pointer"
                    title="Upload to Drive / Cloud"
                  >
                    <Cloud className="w-3 h-3 text-[#A47C43]" />
                    <span className="hidden sm:inline">Drive</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className={`read-studio-root theme-${themeMode} font-mode-${fontColorMode}`}>
      {/* Top Bar with Compact Left Action Buttons + Document Tabs */}
      <header className="read-top-bar">
        {/* Left: Compact Choose Book + Upload Document Banner + Document Tabs */}
        <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (onNavigateToShelf) {
                  onNavigateToShelf();
                } else {
                  setUploadTargetMode('local');
                  setIsAttachModalOpen(true);
                }
              }}
              className="themed-accent-btn px-2.5 py-1 rounded-lg bg-[#775734] hover:bg-[#5f442a] text-white font-semibold text-[11px] shadow-2xs transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
              title="Choose a Book from Shelf"
            >
              <BookOpen className="w-3 h-3 shrink-0" />
              <span>Shelf Book</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setUploadTargetMode('local');
                setIsAttachModalOpen(true);
              }}
              className="themed-soft-pill px-2.5 py-1 rounded-lg bg-[#efe7d8] dark:bg-[#2a1d14] text-[#2a1d14] dark:text-[#f5eadc] border border-[#b8975a]/40 dark:border-[#4b3322] font-semibold text-[11px] hover:bg-[#e5dac6] dark:hover:bg-[#38271b] transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
              title="Upload Document (PDF, Word, Excel, CSV, Text)"
            >
              <UploadCloud className="w-3 h-3 shrink-0 text-[#8f5f2c] dark:text-amber-400" />
              <span>Upload</span>
            </button>
          </div>

          <div className="read-tabs-list custom-scrollbar" style={{ maxWidth: '100%' }}>
          {/* Main Book Tab (Shown only when main textbook is open; no Study Desk label) */}
          {!isBookClosed && (
            <button
              type="button"
              className={`read-tab-item is-main ${activeTab === 'main' ? 'active' : ''}`}
              onClick={() => setActiveTab('main')}
              title={`Primary Course Textbook: ${mainBook.title}`}
            >
              <BookOpen className="w-3.5 h-3.5 text-[#A47C43] dark:text-amber-400" />
              <span className="truncate max-w-[180px]">{mainBook.title}</span>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 bg-[#A47C43]/15 text-[#784d22] dark:text-amber-300 rounded">
                Main
              </span>
            </button>
          )}

          {/* Attached Documents Tabs */}
          {attachedDocs.map((doc) => {
            const isActive = activeTab === doc.id;
            return (
              <div
                key={doc.id}
                role="button"
                tabIndex={0}
                className={`read-tab-item ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(doc.id)}
                title={`Attached Document: ${doc.title}`}
              >
                {doc.type === 'book' ? (
                  <BookOpenText className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                ) : doc.type === 'pdf' ? (
                  <FileText className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                ) : doc.type === 'web' ? (
                  <ExternalLink className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                ) : (
                  <Layers className="w-3.5 h-3.5 text-[#7f1d1d] dark:text-[#c94a4f]" />
                )}
                <span className="truncate max-w-[160px]">{doc.title}</span>
                <span
                  role="button"
                  tabIndex={0}
                  className="read-tab-close"
                  onClick={(e) => handleDetachDoc(doc.id, e)}
                  title="Detach document"
                >
                  <X className="w-3 h-3" />
                </span>
              </div>
            );
          })}
          </div>
        </div>

        {/* Right: Reading Comfort Controls & Dual Split View Toggle */}
        <div className="read-controls-cluster">
          {/* Retractable TOC, Index & Bookmarks Drawer Toggle */}
          <button
            type="button"
            className={`read-icon-btn ${isTOCDrawerOpen ? 'active' : ''}`}
            onClick={() => setIsTOCDrawerOpen(!isTOCDrawerOpen)}
            title="Table of Contents, Clinical Index & Bookmarks"
          >
            <Bookmark className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </button>

          {/* Single Page vs Book / Double Page Spread Toggle */}
          <button
            type="button"
            className={`read-icon-btn ${isDoublePage ? 'active' : ''}`}
            onClick={() => setIsDoublePage(!isDoublePage)}
            title={isDoublePage ? 'Double Page Spread Active (Click for Single Page)' : 'Single Page Active (Click for Book / Double Page)'}
          >
            <BookOpen className="w-4 h-4" />
          </button>

          {/* Dual Split View Toggle (Enabled when at least 1 document is attached) */}
          <button
            type="button"
            className={`read-icon-btn ${isSplitView ? 'active' : ''}`}
            onClick={() => {
              if (attachedDocs.length === 0) {
                setIsAttachModalOpen(true);
              } else {
                setIsSplitView(!isSplitView);
              }
            }}
            title={
              attachedDocs.length === 0
                ? 'Attach a book or document first to read side-by-side'
                : isSplitView
                ? 'Switch to single tab mode'
                : 'Dual View: Read Main Book & Attached Doc side-by-side'
            }
          >
            <Columns2 className="w-4 h-4" />
          </button>

          {/* Direct 1-Click Reading Theme Pills (Day, Sepia, Night) */}
          <div className="flex items-center gap-1 bg-stone-100 dark:bg-[#221811] p-0.5 rounded-lg border border-stone-200 dark:border-[#382518]">
            <button
              type="button"
              onClick={() => setThemeMode('paper')}
              className={`px-2 py-1 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                themeMode === 'paper' ? 'bg-white text-stone-900 shadow-2xs font-bold' : 'text-stone-500 hover:text-stone-800'
              }`}
              title="Day White Mode"
            >
              Day
            </button>
            <button
              type="button"
              onClick={() => setThemeMode('sepia')}
              className={`px-2 py-1 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                themeMode === 'sepia' ? 'bg-[#f4ede0] text-[#78350f] shadow-2xs font-bold' : 'text-stone-500 hover:text-stone-800'
              }`}
              title="Sepia Warm Mode"
            >
              Sepia
            </button>
            <button
              type="button"
              onClick={() => setThemeMode('dark')}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-all cursor-pointer ${
                themeMode === 'dark' ? 'bg-[#1a120d] text-white shadow-2xs font-semibold' : 'text-stone-500 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
              }`}
              title="Night Dark Mode"
            >
              Night
            </button>
          </div>

          {/* Font Color Options (White, Sepia, Default) */}
          <div className="flex items-center gap-1 bg-stone-100 dark:bg-[#221811] p-0.5 rounded-lg border border-stone-200 dark:border-[#382518]">
            <button
              type="button"
              onClick={() => setFontColorMode('default')}
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                fontColorMode === 'default' ? 'bg-white dark:bg-[#382518] text-stone-900 dark:text-[#efe4d4] shadow-2xs' : 'text-stone-400 hover:text-stone-600'
              }`}
              title="Default Theme Ink"
            >
              Ink
            </button>
            <button
              type="button"
              onClick={() => setFontColorMode('white')}
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer text-white bg-[#1c130e] border border-[#382518] ${
                fontColorMode === 'white' ? 'ring-1 ring-amber-400 shadow-2xs' : 'opacity-70 hover:opacity-100'
              }`}
              title="White Font Color"
            >
              White
            </button>
            <button
              type="button"
              onClick={() => setFontColorMode('sepia')}
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer text-[#8c532b] bg-[#fdf8f0] border border-[#d9c0a3] ${
                fontColorMode === 'sepia' ? 'ring-1 ring-[#8c532b] shadow-2xs' : 'opacity-70 hover:opacity-100'
              }`}
              title="Sepia Font Color"
            >
              Sepia
            </button>
          </div>

          {/* Font Size Toggle */}
          <button
            type="button"
            className="read-icon-btn"
            onClick={() => {
              if (fontSize === 'font-normal') setFontSize('font-large');
              else if (fontSize === 'font-large') setFontSize('font-xlarge');
              else setFontSize('font-normal');
            }}
            title="Adjust reading font size"
          >
            <Type className="w-4 h-4" />
          </button>

          {/* Save to Device & Upload to Drive */}
          {!isBookClosed && (
            <>
              <button
                type="button"
                className="read-icon-btn"
                onClick={() => void handleSaveDocToDevice()}
                title="Save PDF / Document to Device (Ach1ev/Documents)"
              >
                <Download className="w-4 h-4 text-[#A47C43] dark:text-amber-400" />
              </button>
              <button
                type="button"
                className="read-icon-btn"
                onClick={() => void handleOpenCloudDriveSave()}
                title="Upload to Google Drive or open Cloud Drive website"
              >
                <Cloud className="w-4 h-4 text-[#A47C43] dark:text-amber-400" />
              </button>
            </>
          )}

          {/* Jump to Create Note */}
          {onOpenStudio && (
            <button
              type="button"
              className="read-icon-btn"
              onClick={onOpenStudio}
              title="Open Create Note with current book context"
            >
              <Sparkles className="w-4 h-4 text-[#A47C43] dark:text-amber-400" />
            </button>
          )}
        </div>
      </header>

      {/* Main Reading Stage */}
      <main className={`read-desk-stage ${isDraggingSplitter ? 'is-resizing' : ''}`} ref={stageRef as any} onMouseUp={handleMouseUp}>
        {/* Floating Text Selection Popup */}
        {selectedText && selectionPos && (
          <div
            className="read-selection-menu"
            style={{
              left: `${selectionPos.x}px`,
              top: `${selectionPos.y}px`,
            }}
          >
            <button type="button" className="read-sel-btn primary" onClick={handleSnipQuoteToNote}>
              <Plus className="w-3.5 h-3.5" />
              <span>Add to Note</span>
            </button>
            <button type="button" className="read-sel-btn" onClick={handleCopyQuote}>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Quote</span>
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* DUAL VIEW (SIDE-BY-SIDE): MAIN BOOK (LEFT) + ATTACHED DOC (RIGHT)         */}
        {/* ========================================================================= */}
        {isSplitView && currentAttachedDoc ? (
          <>
            {/* Left Pane: Main Course Textbook (Continuous Vertical Scroll) */}
            <section
              className="read-pane"
              aria-label="Main Course Textbook"
              style={{ width: `${splitPercent}%`, flex: 'none' }}
            >
              <div className="read-pane-header">
                <div className="flex items-center gap-2">
                  <span className="doc-badge">
                    <BookOpen className="w-3 h-3 text-[#A47C43]" />
                    <span>MAIN BOOK · {mainBook.subject}</span>
                  </span>
                  <span className="truncate font-serif text-xs font-bold text-stone-800 dark:text-stone-200">
                    {isBookClosed ? 'No Book Open' : mainBook.title}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {!isBookClosed ? (
                    <>
                      <span className="text-[10px] font-mono">
                        Ch {mainPageNum} / {mainBookPages.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsBookClosed(true)}
                        className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-200/50 dark:hover:bg-stone-800 transition-colors cursor-pointer"
                        title="Close main book"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsBookClosed(false)}
                      className="text-xs text-amber-700 dark:text-amber-400 hover:underline font-bold"
                    >
                      Reopen
                    </button>
                  )}
                </div>
              </div>

              {isBookClosed ? (
                renderBlankDeskView()
              ) : (
                <>
                  {/* Main Book Content Body — All Pages Vertically Scrollable */}
                  <div
                    ref={leftPaneRef}
                    onScroll={(e) => {
                      syncVisibleMainPageFromScroll(e.currentTarget);
                      handleScrollLeft();
                    }}
                    className={`read-pane-content ${fontSize} space-y-6`}
                  >
                    {(mainBook.driveFileId || mainBook.pdfFileUrl) && (
                      <div className="rounded-xl overflow-hidden border border-stone-200 dark:border-[#382518] h-[76vh] flex flex-col">
                        <PdfWorkspace
                          docId={mainBook.id}
                          driveFileId={mainBook.driveFileId}
                          srcUrl={mainBook.pdfFileUrl}
                          title={mainBook.title}
                          onScreenshotToNote={handlePdfClipToNote}
                          onPenClipToNote={handlePdfClipToNote}
                          onExtractTextToNote={handlePdfTextToNote}
                          className="w-full h-full"
                        />
                      </div>
                    )}
                    {mainBookPages.map((pg) => (
                      <article
                        key={`split-main-pg-${pg.pageNumber}`}
                        data-rs-main-page={pg.pageNumber}
                        className="read-article-container"
                      >
                        <div className="read-book-meta-header">
                          <div className="flex items-center justify-between gap-2">
                            <p className="read-book-kicker">{pg.keyTopic}</p>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-mono text-stone-400">Page {pg.pageNumber}</span>
                              <button
                                type="button"
                                onClick={() => handleToggleBookmark(pg.pageNumber)}
                                className={`p-1 rounded transition-colors ${
                                  bookmarkedPages.includes(pg.pageNumber)
                                    ? 'text-amber-500 fill-amber-500'
                                    : 'text-stone-400 hover:text-stone-600'
                                }`}
                                title={bookmarkedPages.includes(pg.pageNumber) ? 'Remove Bookmark' : `Bookmark Page ${pg.pageNumber}`}
                              >
                                <Bookmark className={`w-4 h-4 ${bookmarkedPages.includes(pg.pageNumber) ? 'fill-current' : ''}`} />
                              </button>
                            </div>
                          </div>
                          <h1 className="read-book-headline">{pg.title}</h1>
                          <p className="read-book-byline">
                            Author: {mainBook.author} · {mainBook.edition}
                          </p>
                        </div>

                        {pg.summaryPearl && (
                          <div className="my-5 p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-950 dark:text-amber-100 text-sm">
                            <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider mb-1 text-amber-700 dark:text-amber-400">
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Core High-Yield Pearl</span>
                            </div>
                            <p>{pg.summaryPearl}</p>
                          </div>
                        )}

                        {pg.contentHtml && (
                          <div
                            className="read-prose-body leading-relaxed"
                            dangerouslySetInnerHTML={{ __html: pg.contentHtml }}
                          />
                        )}
                      </article>
                    ))}
                  </div>

                  {/* Chapter Footer Scroll Navigation */}
                  <div className="read-pane-footer">
                    <button
                      type="button"
                      disabled={mainPageNum <= 1}
                      onClick={() => scrollToMainPage(Math.max(1, mainPageNum - 1))}
                      className="read-icon-btn disabled:opacity-30"
                      title="Scroll to Previous Chapter"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="font-mono text-xs text-stone-500">
                      Chapter {mainPageNum} of {mainBookPages.length} (Vertical Scroll)
                    </span>
                    <button
                      type="button"
                      disabled={mainPageNum >= mainBookPages.length}
                      onClick={() => scrollToMainPage(Math.min(mainBookPages.length, mainPageNum + 1))}
                      className="read-icon-btn disabled:opacity-30"
                      title="Scroll to Next Chapter"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}
            </section>

            {/* Windows Folder Style Mouse Cursor Resize Joystick */}
            <div
              className={`read-splitter-track ${isDraggingSplitter ? 'is-dragging' : ''}`}
              onPointerDown={handleSplitterPointerDown}
              onDoubleClick={() => setSplitPercent(50)}
              title="Drag to resize split windows (Double-click to reset 50/50)"
            >
              <div className="read-splitter-line" />
              <div className="read-splitter-joystick" role="separator" aria-orientation="vertical">
                <div className="read-joystick-grip">
                  <span className="grip-dot" />
                  <span className="grip-dot" />
                  <span className="grip-dot" />
                </div>
                {isDraggingSplitter && (
                  <div className="read-joystick-tooltip">
                    {splitPercent}% | {100 - splitPercent}%
                  </div>
                )}
              </div>
            </div>

            {/* Right Pane: Attached Secondary Book, PDF, Web Link or Diagram */}
            <section
              className="read-pane"
              aria-label="Attached Document"
              style={{ width: `${100 - splitPercent}%`, flex: 'none' }}
            >
              <div className="read-pane-header">
                <div className="flex items-center gap-2 truncate">
                  <span className="doc-badge">
                    <Paperclip className="w-3 h-3 text-sky-600" />
                    <span>ATTACHED · {currentAttachedDoc.type.toUpperCase()}</span>
                  </span>
                  <span className="truncate font-serif text-xs font-bold text-stone-800 dark:text-stone-200">
                    {currentAttachedDoc.title}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {/* Sync scroll toggle */}
                  <button
                    type="button"
                    onClick={() => setIsSyncScroll(!isSyncScroll)}
                    className={`read-icon-btn ${isSyncScroll ? 'active' : ''}`}
                    title={isSyncScroll ? 'Disable Synchronized Scrolling' : 'Enable Synchronized Scrolling'}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>

                  {/* Close / Detach */}
                  <button
                    type="button"
                    onClick={() => handleDetachDoc(currentAttachedDoc.id)}
                    className="read-icon-btn text-[#7f1d1d] dark:text-[#a93338] hover:text-[#96282c]"
                    title="Detach this reference document"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Attached Doc Content Body (Continuous Vertical Scroll across all attached pages) */}
              <div
                ref={rightPaneRef}
                onScroll={handleScrollRight}
                className={`read-pane-content ${fontSize} space-y-6`}
              >
                {(currentAttachedDoc.driveFileId || extractDriveFileId(currentAttachedDoc.pdfUrl) || currentAttachedDoc.pdfUrl) && (
                  <div className="rounded-xl overflow-hidden border border-stone-200 dark:border-[#382518] h-[76vh] flex flex-col">
                    <PdfWorkspace
                      docId={currentAttachedDoc.id}
                      driveFileId={currentAttachedDoc.driveFileId}
                      srcUrl={currentAttachedDoc.pdfUrl}
                      title={currentAttachedDoc.title}
                      onScreenshotToNote={handlePdfClipToNote}
                      onPenClipToNote={handlePdfClipToNote}
                      onExtractTextToNote={handlePdfTextToNote}
                      className="w-full h-full"
                    />
                  </div>
                )}

                {(currentAttachedDoc.pages && currentAttachedDoc.pages.length > 0
                  ? currentAttachedDoc.pages
                  : currentAttachedPage
                    ? [currentAttachedPage]
                    : []
                ).map((attPg, attIdx) => (
                  <article
                    key={`att-split-${currentAttachedDoc.id}-${attPg.pageNumber || attIdx}`}
                    className="read-article-container"
                  >
                    <div className="read-book-meta-header">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <p className="read-book-kicker text-sky-600">
                          {currentAttachedDoc.authorOrSource || 'Attached Clinical Reference'} · Page {attPg.pageNumber || attIdx + 1}
                        </p>
                        {attIdx === 0 && (currentAttachedDoc.pdfUrl || currentAttachedDoc.driveFileId) && (
                          <div className="flex items-center gap-2">
                            {currentAttachedDoc.storageProvider === 'google_drive' && (
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35 font-semibold">
                                Google Drive
                              </span>
                            )}
                            {currentAttachedDoc.pdfUrl && (
                              <a
                                href={currentAttachedDoc.pdfUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 hover:underline flex items-center gap-1"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Open Original</span>
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                      <h1 className="read-book-headline">
                        {attPg.title || currentAttachedDoc.title}
                      </h1>
                      {attIdx === 0 && currentAttachedDoc.summary && (
                        <p className="read-book-byline text-stone-500 italic">
                          {currentAttachedDoc.summary}
                        </p>
                      )}
                    </div>

                    {attPg.contentHtml && (
                      <div
                        className="read-prose-body leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: attPg.contentHtml }}
                      />
                    )}
                  </article>
                ))}
              </div>

              {/* Attached Doc Footer */}
              <div className="read-pane-footer">
                <span className="font-mono text-xs text-stone-500">
                  {currentAttachedDoc.authorOrSource || 'Attached Reference'}
                </span>
                <button
                  type="button"
                  className="read-attach-btn"
                  style={{ padding: '4px 10px', fontSize: '11px' }}
                  onClick={() => {
                    setUploadTargetMode('local');
                    setIsAttachModalOpen(true);
                  }}
                >
                  <UploadCloud className="w-3 h-3" />
                  <span>Upload Document</span>
                </button>
              </div>
            </section>
          </>
        ) : (
          /* ========================================================================= */
          /* SINGLE FOCUSED TAB VIEW: CONTINUOUS VERTICAL SCROLL                       */
          /* ========================================================================= */
          <section className="read-pane w-full" aria-label="Reading View">
            {activeTab === 'main' && isBookClosed ? (
              renderBlankDeskView()
            ) : isDoublePage && activeTab === 'main' ? (
              /* BOOK / DOUBLE PAGE SPREAD VIEW — ALL SPREADS VERTICALLY SCROLLABLE */
              <div
                ref={mainScrollContainerRef}
                onScroll={(e) => syncVisibleMainPageFromScroll(e.currentTarget)}
                className={`read-pane-content ${fontSize} flex flex-col gap-6 overflow-y-auto`}
              >
                {(mainBook.driveFileId || mainBook.pdfFileUrl) && (
                  <div className="my-2 rounded-xl overflow-hidden border border-stone-200 dark:border-[#382518] min-h-[76vh] flex flex-col shrink-0">
                    <PdfWorkspace
                      docId={mainBook.id}
                      driveFileId={mainBook.driveFileId}
                      srcUrl={mainBook.pdfFileUrl}
                      title={mainBook.title}
                      onScreenshotToNote={handlePdfClipToNote}
                      onPenClipToNote={handlePdfClipToNote}
                      onExtractTextToNote={handlePdfTextToNote}
                      className="w-full h-full"
                    />
                  </div>
                )}

                {Array.from({ length: Math.ceil(mainBookPages.length / 2) }).map((_, spreadIdx) => {
                  const leftPg = mainBookPages[spreadIdx * 2];
                  const rightPg = mainBookPages[spreadIdx * 2 + 1];
                  return (
                    <div
                      key={`rs-spread-${spreadIdx}`}
                      className="flex flex-col md:flex-row gap-0 shrink-0 rounded-2xl overflow-hidden border"
                      style={{ borderColor: 'var(--rs-border)' }}
                    >
                      {/* Left Page */}
                      {leftPg && (
                        <div
                          data-rs-main-page={leftPg.pageNumber}
                          className="flex-1 p-6 md:p-8 border-b md:border-b-0 md:border-r relative"
                          style={{
                            backgroundColor: 'color-mix(in srgb, var(--rs-surface) 74%, transparent)',
                            backdropFilter: 'blur(10px)',
                            borderColor: 'var(--rs-border)',
                          }}
                        >
                          <div className="absolute top-3 right-4 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleBookmark(leftPg.pageNumber)}
                              className={`p-1 rounded transition-colors ${
                                bookmarkedPages.includes(leftPg.pageNumber)
                                  ? 'text-amber-500 fill-amber-500'
                                  : 'text-stone-400 hover:text-stone-600'
                              }`}
                              title={bookmarkedPages.includes(leftPg.pageNumber) ? 'Remove Bookmark' : `Bookmark Page ${leftPg.pageNumber}`}
                            >
                              <Bookmark className={`w-4 h-4 ${bookmarkedPages.includes(leftPg.pageNumber) ? 'fill-current' : ''}`} />
                            </button>
                            <span className="text-[10px] font-mono text-stone-400">P. {leftPg.pageNumber}</span>
                          </div>

                          <article className="read-article-container w-full max-w-none">
                            <div className="read-book-meta-header">
                              <p className="read-book-kicker">{leftPg.keyTopic}</p>
                              <h1 className="read-book-headline">{leftPg.title}</h1>
                              <p className="read-book-byline">
                                {mainBook.author} · {mainBook.edition}
                              </p>
                            </div>

                            {leftPg.summaryPearl && (
                              <div className="my-4 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-950 dark:text-amber-100 text-xs">
                                <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider mb-1 text-amber-700 dark:text-amber-400">
                                  <Sparkles className="w-3 h-3" />
                                  <span>Core Pearl</span>
                                </div>
                                <p>{leftPg.summaryPearl}</p>
                              </div>
                            )}

                            <div
                              className="read-prose-body leading-relaxed text-sm"
                              dangerouslySetInnerHTML={{ __html: leftPg.contentHtml }}
                            />
                          </article>
                        </div>
                      )}

                      {/* Center Book Gutter Shadow */}
                      <div className="hidden md:block w-3 bg-gradient-to-r from-stone-300/40 via-stone-400/20 to-stone-300/40 dark:from-black/50 dark:via-black/20 dark:to-black/50 shrink-0 pointer-events-none" />

                      {/* Right Page */}
                      <div
                        data-rs-main-page={rightPg ? rightPg.pageNumber : undefined}
                        className="flex-1 p-6 md:p-8 relative"
                        style={{
                          backgroundColor: 'color-mix(in srgb, var(--rs-surface) 74%, transparent)',
                          backdropFilter: 'blur(10px)',
                        }}
                      >
                        {rightPg ? (
                          <>
                            <div className="absolute top-3 right-4 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleBookmark(rightPg.pageNumber)}
                                className={`p-1 rounded transition-colors ${
                                  bookmarkedPages.includes(rightPg.pageNumber)
                                    ? 'text-amber-500 fill-amber-500'
                                    : 'text-stone-400 hover:text-stone-600'
                                }`}
                                title={bookmarkedPages.includes(rightPg.pageNumber) ? 'Remove Bookmark' : `Bookmark Page ${rightPg.pageNumber}`}
                              >
                                <Bookmark className={`w-4 h-4 ${bookmarkedPages.includes(rightPg.pageNumber) ? 'fill-current' : ''}`} />
                              </button>
                              <span className="text-[10px] font-mono text-stone-400">P. {rightPg.pageNumber}</span>
                            </div>

                            <article className="read-article-container w-full max-w-none">
                              <div className="read-book-meta-header">
                                <p className="read-book-kicker">{rightPg.keyTopic}</p>
                                <h1 className="read-book-headline">{rightPg.title}</h1>
                              </div>

                              {rightPg.summaryPearl && (
                                <div className="my-4 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-950 dark:text-amber-100 text-xs">
                                  <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider mb-1 text-amber-700 dark:text-amber-400">
                                    <Sparkles className="w-3 h-3" />
                                    <span>Clinical Takeaway</span>
                                  </div>
                                  <p>{rightPg.summaryPearl}</p>
                                </div>
                              )}

                              <div
                                className="read-prose-body leading-relaxed text-sm"
                                dangerouslySetInnerHTML={{ __html: rightPg.contentHtml }}
                              />
                            </article>
                          </>
                        ) : (
                          <div className="h-full flex flex-col items-center justify-center p-8 text-center text-stone-400">
                            <BookOpen className="w-8 h-8 mb-2 opacity-30" />
                            <p className="text-xs font-mono">End of Textbook Section</p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                ref={mainScrollContainerRef}
                onScroll={(e) => {
                  if (activeTab === 'main') syncVisibleMainPageFromScroll(e.currentTarget);
                }}
                className={`read-pane-content ${fontSize} space-y-6`}
              >
                {activeTab === 'main' ? (
                  <>
                    {(mainBook.driveFileId || mainBook.pdfFileUrl) && (
                      <div className="my-2 rounded-xl overflow-hidden border border-stone-200 dark:border-[#382518] h-[78vh] flex flex-col">
                        <PdfWorkspace
                          docId={mainBook.id}
                          driveFileId={mainBook.driveFileId}
                          srcUrl={mainBook.pdfFileUrl}
                          title={mainBook.title}
                          onScreenshotToNote={handlePdfClipToNote}
                          onPenClipToNote={handlePdfClipToNote}
                          onExtractTextToNote={handlePdfTextToNote}
                          className="w-full h-full"
                        />
                      </div>
                    )}
                    {mainBookPages.map((pg) => (
                      <article
                        key={`main-pg-${pg.pageNumber}`}
                        data-rs-main-page={pg.pageNumber}
                        className="read-article-container"
                      >
                        <div className="read-book-meta-header">
                          <div className="flex items-center justify-between gap-2">
                            <p className="read-book-kicker">{pg.keyTopic}</p>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-mono text-stone-400">Page {pg.pageNumber}</span>
                              <button
                                type="button"
                                onClick={() => handleToggleBookmark(pg.pageNumber)}
                                className={`p-1 rounded transition-colors ${
                                  bookmarkedPages.includes(pg.pageNumber)
                                    ? 'text-amber-500 fill-amber-500'
                                    : 'text-stone-400 hover:text-stone-600'
                                }`}
                                title={bookmarkedPages.includes(pg.pageNumber) ? 'Remove Bookmark' : `Bookmark Page ${pg.pageNumber}`}
                              >
                                <Bookmark className={`w-4 h-4 ${bookmarkedPages.includes(pg.pageNumber) ? 'fill-current' : ''}`} />
                              </button>
                            </div>
                          </div>
                          <h1 className="read-book-headline">{pg.title}</h1>
                          <p className="read-book-byline">
                            {mainBook.author} · {mainBook.edition}
                          </p>
                        </div>

                        {pg.summaryPearl && (
                          <div className="my-5 p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-950 dark:text-amber-100 text-sm">
                            <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider mb-1 text-amber-700 dark:text-amber-400">
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Core High-Yield Pearl</span>
                            </div>
                            <p>{pg.summaryPearl}</p>
                          </div>
                        )}

                        {pg.contentHtml && (
                          <div
                            className="read-prose-body leading-relaxed"
                            dangerouslySetInnerHTML={{ __html: pg.contentHtml }}
                          />
                        )}
                      </article>
                    ))}
                  </>
                ) : (
                  currentAttachedDoc && (
                    <>
                      {(currentAttachedDoc.driveFileId || currentAttachedDoc.pdfUrl) && (
                        <div className="my-2 rounded-xl overflow-hidden border border-stone-200 dark:border-[#382518] h-[78vh] flex flex-col">
                          <PdfWorkspace
                            docId={currentAttachedDoc.id}
                            driveFileId={currentAttachedDoc.driveFileId}
                            srcUrl={currentAttachedDoc.pdfUrl}
                            title={currentAttachedDoc.title}
                            onScreenshotToNote={handlePdfClipToNote}
                            onPenClipToNote={handlePdfClipToNote}
                            onExtractTextToNote={handlePdfTextToNote}
                            className="w-full h-full"
                          />
                        </div>
                      )}

                      {(currentAttachedDoc.pages && currentAttachedDoc.pages.length > 0
                        ? currentAttachedDoc.pages
                        : currentAttachedPage
                          ? [currentAttachedPage]
                          : []
                      ).map((attPg, attIdx) => (
                        <article
                          key={`att-single-${currentAttachedDoc.id}-${attPg.pageNumber || attIdx}`}
                          className="read-article-container"
                        >
                          <div className="read-book-meta-header">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <p className="read-book-kicker text-sky-600">
                                {currentAttachedDoc.authorOrSource || 'Attached Document'} · Page {attPg.pageNumber || attIdx + 1}
                              </p>
                              {attIdx === 0 && (currentAttachedDoc.pdfUrl || currentAttachedDoc.driveFileId) && (
                                <div className="flex items-center gap-2">
                                  {currentAttachedDoc.storageProvider === 'google_drive' && (
                                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35 font-semibold">
                                      Google Drive
                                    </span>
                                  )}
                                  {currentAttachedDoc.pdfUrl && (
                                    <a
                                      href={currentAttachedDoc.pdfUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 hover:underline flex items-center gap-1"
                                    >
                                      <ExternalLink className="w-3 h-3" />
                                      <span>Open Original</span>
                                    </a>
                                  )}
                                </div>
                              )}
                            </div>
                            <h1 className="read-book-headline">
                              {attPg.title || currentAttachedDoc.title}
                            </h1>
                            {attIdx === 0 && currentAttachedDoc.summary && (
                              <p className="read-book-byline text-stone-500 italic">
                                {currentAttachedDoc.summary}
                              </p>
                            )}
                          </div>

                          {attPg.contentHtml && (
                            <div
                              className="read-prose-body leading-relaxed"
                              dangerouslySetInnerHTML={{ __html: attPg.contentHtml }}
                            />
                          )}
                        </article>
                      ))}
                    </>
                  )
                )}
              </div>
            )}

            {/* Pagination Footer (Scrolls to Prev/Next Chapter) */}
            {activeTab === 'main' && !isBookClosed && (
              <div className="read-pane-footer">
                <button
                  type="button"
                  disabled={mainPageNum <= 1}
                  onClick={() => scrollToMainPage(Math.max(1, mainPageNum - 1))}
                  className="read-icon-btn disabled:opacity-30"
                  title="Scroll to Previous Chapter"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-mono text-xs text-stone-500">
                  Chapter {mainPageNum} of {mainBookPages.length} (Vertical Scroll)
                </span>
                <button
                  type="button"
                  disabled={mainPageNum >= mainBookPages.length}
                  onClick={() => scrollToMainPage(Math.min(mainBookPages.length, mainPageNum + 1))}
                  className="read-icon-btn disabled:opacity-30"
                  title="Scroll to Next Chapter"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      {/* ========================================================================= */}
      {/* ATTACHMENT MODAL: TAKE FROM DRIVE OR DEVICE UPLOAD                        */}
      {/* ========================================================================= */}
      {isAttachModalOpen && (
        <div className="read-modal-overlay" onClick={() => setIsAttachModalOpen(false)}>
          <div className="read-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="read-modal-header">
              <h3 className="font-semibold text-lg text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <UploadCloud className="w-4 h-4 text-[#A47C43]" />
                <span>Upload Document</span>
              </h3>
              <button
                type="button"
                className="read-icon-btn"
                onClick={() => setIsAttachModalOpen(false)}
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body: Only 2 Options — Device Upload & Take from Drive */}
            <div className="read-modal-body custom-scrollbar space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs items-start">
                {/* Option 1: Take from Drive + Connect Drive directly below */}
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setUploadTargetMode('drive')}
                    className={`w-full p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      uploadTargetMode === 'drive'
                        ? 'border-amber-500 bg-amber-500/12 ring-1 ring-amber-500/40'
                        : 'border-stone-200 dark:border-[#382518] hover:border-amber-500/40'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold text-stone-900 dark:text-stone-100">
                      <span className="flex items-center gap-2">
                        <HardDrive className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                        <span>Take from Drive</span>
                      </span>
                      {driveAccount.connected && (
                        <span className="text-[10px] font-mono text-[#A47C43] dark:text-amber-400">
                          Connected
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">
                      Open documents from your Google Drive
                    </p>
                  </button>

                  {/* Connect Drive button right below Drive option */}
                  <button
                    type="button"
                    onClick={() => {
                      setUploadTargetMode('drive');
                      setDriveUploadErr(null);
                      if (driveAccount.connected) {
                        void loadDrivePdfFiles(false);
                      } else {
                        connectGoogleDrive()
                          .then(() => {
                            setHasLoadedDriveList(false);
                            void loadDrivePdfFiles(false);
                          })
                          .catch((e: any) =>
                            setDriveUploadErr(e?.message || 'Google Drive OAuth cancelled.')
                          );
                      }
                    }}
                    className="w-full py-2 px-3 rounded-xl border border-amber-500/35 bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <HardDrive className="w-3.5 h-3.5" />
                    <span>{driveAccount.connected ? 'Connect Drive / Refresh' : 'Connect Drive'}</span>
                  </button>
                </div>

                {/* Option 2: Device Upload */}
                <div>
                  <button
                    type="button"
                    onClick={() => setUploadTargetMode('local')}
                    className={`w-full p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      uploadTargetMode === 'local'
                        ? 'border-[#A47C43] bg-[#A47C43]/15 ring-1 ring-[#A47C43]/40'
                        : 'border-stone-200 dark:border-[#382518] hover:border-[#A47C43]/40'
                    }`}
                  >
                    <div className="font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                      <UploadCloud className="w-4 h-4 text-[#A47C43]" />
                      <span>Device Upload</span>
                    </div>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">
                      Upload PDF, Word (.doc/.docx), EPUB, or text files
                    </p>
                  </button>
                </div>
              </div>

              {driveUploadErr && (
                <div className="p-2.5 rounded-xl bg-[#7f1d1d]/12 dark:bg-[#6e171b]/30 border border-[#7f1d1d]/30 dark:border-[#962d32]/50 text-[#6e1418] dark:text-[#e49b9e] text-xs flex items-center justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span className="break-words">{driveUploadErr}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDriveUploadErr(null);
                      connectGoogleDrive()
                        .then(() => {
                          setHasLoadedDriveList(false);
                          void loadDrivePdfFiles(false);
                        })
                        .catch((e: any) =>
                          setDriveUploadErr(e?.message || 'Google Drive OAuth cancelled.')
                        );
                    }}
                    className="px-2.5 py-1 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-[10.5px] font-semibold shrink-0 cursor-pointer"
                  >
                    Connect Drive
                  </button>
                </div>
              )}

              {driveUploadPct !== null && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1.5">
                  <div className="flex justify-between text-[11px] font-mono font-bold text-amber-700 dark:text-amber-300">
                    <span>Uploading to Google Drive...</span>
                    <span>{driveUploadPct}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-stone-200 dark:bg-[#2b1e15] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#85532d] to-[#d4a373] transition-all duration-200"
                      style={{ width: `${driveUploadPct}%` }}
                    />
                  </div>
                </div>
              )}

              <input
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.epub,.txt,.rtf,.odt,.png,.jpg,.jpeg,.webp,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/epub+zip,text/plain"
                className="hidden"
                id="read-file-input"
                disabled={driveUploadPct !== null}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    handleRealPdfFileSelect(file);
                  }
                  e.target.value = '';
                }}
              />

              {/* Panel 1: Take from Drive */}
              {uploadTargetMode === 'drive' && (
                <div className="space-y-3">
                  {(() => {
                    const driveBooks = books.filter(
                      (b) => b.driveFileId || b.storageProvider === 'google_drive'
                    );
                    const mergedDriveFiles: DriveListedPdf[] = [
                      ...drivePickerFiles,
                      ...driveBooks
                        .filter(
                          (b) =>
                            b.driveFileId &&
                            !drivePickerFiles.some((f) => f.id === b.driveFileId)
                        )
                        .map((b) => ({
                          id: b.driveFileId!,
                          name: b.title,
                          size: b.fileSizeBytes ? String(b.fileSizeBytes) : undefined,
                          webViewLink: b.pdfFileUrl,
                        })),
                    ];

                    if (!driveAccount.connected && mergedDriveFiles.length === 0) {
                      return (
                        <div className="p-6 rounded-2xl border border-dashed border-stone-300 dark:border-[#382518] text-center space-y-2.5">
                          <HardDrive className="w-7 h-7 text-[#A47C43] mx-auto" />
                          <p className="text-sm font-semibold text-stone-800 dark:text-stone-100">
                            Google Drive not connected
                          </p>
                          <p className="text-xs text-stone-500">
                            Click Connect Drive above to pick or upload PDFs from your Google Drive.
                          </p>
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                            Google Drive PDFs ({mergedDriveFiles.length})
                          </span>
                          <div className="flex items-center gap-2">
                            {driveAccount.connected && (
                              <button
                                type="button"
                                onClick={() => void loadDrivePdfFiles(false)}
                                disabled={isLoadingDriveFiles}
                                className="px-2.5 py-1 rounded-lg border border-stone-200 dark:border-[#382518] text-[11px] font-semibold text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-[#241911] flex items-center gap-1 cursor-pointer"
                              >
                                <RefreshCw className={`w-3 h-3 ${isLoadingDriveFiles ? 'animate-spin' : ''}`} />
                                <span>Refresh</span>
                              </button>
                            )}
                            <label
                              htmlFor="read-file-input"
                              className="themed-accent-btn px-3 py-1 rounded-lg bg-[#A47C43] hover:bg-[#8e6834] text-white text-[11px] font-semibold cursor-pointer"
                            >
                              + Upload PDF to Drive
                            </label>
                          </div>
                        </div>

                        {isLoadingDriveFiles && mergedDriveFiles.length === 0 ? (
                          <div className="p-6 text-center text-xs text-stone-500">
                            Loading PDFs from Google Drive...
                          </div>
                        ) : mergedDriveFiles.length === 0 ? (
                          <div className="p-6 rounded-xl border border-dashed border-stone-300 dark:border-[#382518] text-center space-y-2">
                            <p className="text-xs text-stone-500">
                              No PDFs found in &ldquo;{DRIVE_APP_FOLDER_NAME}&rdquo; yet.
                            </p>
                            <label
                              htmlFor="read-file-input"
                              className="themed-accent-btn inline-block px-3.5 py-1.5 rounded-lg bg-[#A47C43] hover:bg-[#8e6834] text-white text-xs font-semibold cursor-pointer"
                            >
                              Upload First PDF to Drive
                            </label>
                          </div>
                        ) : (
                          <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar pr-1">
                            {mergedDriveFiles.map((df) => {
                              const matchingBook = books.find((b) => b.driveFileId === df.id);
                              const sizeMb =
                                df.size && Number(df.size) > 0
                                  ? `${(Number(df.size) / (1024 * 1024)).toFixed(2)} MB`
                                  : 'Google Drive PDF';
                              return (
                                <div
                                  key={df.id}
                                  className="p-3 rounded-xl border border-stone-200 dark:border-[#382518] bg-stone-50 dark:bg-[#221811]/85 flex items-center justify-between gap-3 hover:border-amber-500/60 transition-colors"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <FileText className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                                    <div className="min-w-0">
                                      <p className="text-xs font-semibold text-stone-900 dark:text-stone-100 truncate">
                                        {df.name}
                                      </p>
                                      <p className="text-[10.5px] text-stone-500 truncate">{sizeMb}</p>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    className="read-attach-btn shrink-0"
                                    style={{ padding: '5px 11px' }}
                                    onClick={() =>
                                      matchingBook
                                        ? handleAttachBook(matchingBook)
                                        : handleAttachDriveFile(df)
                                    }
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>Attach</span>
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Panel 2: Device Upload + Last 20 Uploaded Documents */}
              {uploadTargetMode === 'local' && (
                <div className="space-y-4">
                  <label htmlFor="read-file-input" className="read-dropzone block">
                    <UploadCloud className="w-8 h-8 text-[#A47C43] mx-auto mb-2" />
                    <p className="text-sm font-semibold text-stone-800 dark:text-stone-200">
                      Upload Document from Device
                    </p>
                    <p className="text-xs text-stone-400 mt-1">
                      Select any PDF, Word (.doc/.docx), Excel (.xls/.xlsx), CSV, EPUB, image, or text file to open right away
                    </p>
                    <span className="themed-accent-btn inline-block mt-3 px-4 py-1.5 rounded-lg bg-[#A47C43] text-white text-xs font-semibold hover:bg-[#8e6834]">
                      Upload Document
                    </span>
                  </label>

                  {recentUploadedDocs.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-[#a69079]">
                        Last {Math.min(20, recentUploadedDocs.length)} Uploaded Documents
                      </div>
                      <div className="space-y-1.5 max-h-56 overflow-y-auto custom-scrollbar pr-1">
                        {recentUploadedDocs.slice(0, 20).map((doc) => (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => handleOpenUploadedDocInRead(doc)}
                            className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-[#382518] bg-stone-50 dark:bg-[#221811]/85 hover:border-amber-500/60 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <FileText className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-stone-900 dark:text-stone-100 truncate">
                                  {doc.fileName}
                                </p>
                                <p className="text-[10px] font-mono text-stone-500 truncate">
                                  {doc.ext.toUpperCase()} · {doc.sizeLabel} · {doc.source}
                                </p>
                              </div>
                            </div>
                            <span className="text-[10.5px] font-semibold text-[#8f5f2c] dark:text-amber-300 shrink-0">
                              Open →
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* RETRACTABLE DRAWER: TABLE OF CONTENTS, CLINICAL INDEX & BOOKMARKS         */}
      {/* ========================================================================= */}
      {isTOCDrawerOpen && (
        <>
          <div
            className="fixed inset-0 top-12 bg-black/40 backdrop-blur-2xs z-40"
            onClick={() => setIsTOCDrawerOpen(false)}
          />
          <aside className="themed-glass-card fixed top-12 bottom-0 right-0 w-80 sm:w-96 bg-white dark:bg-[#18110c] border-l border-stone-200 dark:border-[#352317] shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-200">
            {/* Drawer Header */}
            <div className="p-4 border-b border-stone-200 dark:border-[#352317] flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-base text-stone-900 dark:text-[#efe4d4] flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Textbook Navigation</span>
                </h3>
                <p className="text-[11px] text-stone-500 dark:text-[#a69079] truncate max-w-[240px]">
                  {mainBook.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsTOCDrawerOpen(false)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-600 dark:hover:text-[#efe4d4] hover:bg-stone-100 dark:hover:bg-[#2b1e15]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Navigation Tabs (Contents, Index, Bookmarks) */}
            <div className="p-2 border-b border-stone-200 dark:border-[#352317] flex items-center gap-1 bg-stone-50 dark:bg-[#120c08] text-xs">
              <button
                type="button"
                onClick={() => setTocDrawerTab('toc')}
                className={`flex-1 py-1.5 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  tocDrawerTab === 'toc'
                    ? 'bg-white dark:bg-[#2b1e15] text-stone-900 dark:text-[#efe4d4] shadow-2xs'
                    : 'text-stone-500 hover:text-stone-800 dark:hover:text-[#efe4d4]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-[#A47C43]" />
                <span>Contents</span>
              </button>

              <button
                type="button"
                onClick={() => setTocDrawerTab('index')}
                className={`flex-1 py-1.5 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  tocDrawerTab === 'index'
                    ? 'bg-white dark:bg-[#2b1e15] text-stone-900 dark:text-[#efe4d4] shadow-2xs'
                    : 'text-stone-500 hover:text-stone-800 dark:hover:text-[#efe4d4]'
                }`}
              >
                <Search className="w-3.5 h-3.5 text-sky-600" />
                <span>Index (A-Z)</span>
              </button>

              <button
                type="button"
                onClick={() => setTocDrawerTab('bookmarks')}
                className={`flex-1 py-1.5 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  tocDrawerTab === 'bookmarks'
                    ? 'bg-white dark:bg-[#2b1e15] text-stone-900 dark:text-[#efe4d4] shadow-2xs'
                    : 'text-stone-500 hover:text-stone-800 dark:hover:text-[#efe4d4]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5 text-amber-600" />
                <span>Marks ({bookmarkedPages.length})</span>
              </button>
            </div>

            {/* Drawer Body Content */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar text-xs">
              {/* TAB 1: TABLE OF CONTENTS */}
              {tocDrawerTab === 'toc' && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-stone-400 font-bold px-2 py-1">
                    Chapters & Modules ({mainBook.pages.length})
                  </div>
                  {mainBook.pages.map((p, idx) => {
                    const isCurrent = p.pageNumber === mainPageNum;
                    return (
                      <div
                        key={p.pageNumber}
                        onClick={() => {
                          scrollToMainPage(p.pageNumber);
                          setIsTOCDrawerOpen(false);
                        }}
                        className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                          isCurrent
                            ? 'bg-[#A47C43]/15 border-[#A47C43]/35 text-amber-900 dark:text-amber-100 font-bold shadow-2xs'
                            : 'bg-stone-50 dark:bg-[#211711] border-stone-200/70 dark:border-[#352317] hover:border-amber-500/50 text-stone-700 dark:text-[#d8c7b0]'
                        }`}
                      >
                        <div className="min-w-0 flex-1 pr-2">
                          <div className="text-[10px] font-mono text-amber-700 dark:text-amber-400 uppercase tracking-wider">
                            Ch {idx + 1} · {p.keyTopic}
                          </div>
                          <div className="text-xs truncate font-serif font-bold mt-0.5">
                            {p.title}
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-stone-400 shrink-0">
                          P. {p.pageNumber}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TAB 2: CLINICAL INDEX (A-Z) */}
              {tocDrawerTab === 'index' && (
                <div className="space-y-2">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-stone-400 font-bold px-2 py-1">
                    Index Entries ({mainBook.pages.length})
                  </div>
                  {mainBook.pages.length === 0 ? (
                    <div className="p-4 text-center text-xs text-stone-400">
                      No index entries yet. Open or upload a book to browse chapters.
                    </div>
                  ) : (
                    mainBook.pages.map((p) => (
                      <div
                        key={p.pageNumber}
                        onClick={() => {
                          scrollToMainPage(p.pageNumber);
                          setIsTOCDrawerOpen(false);
                        }}
                        className="p-2.5 rounded-xl border border-stone-200/70 dark:border-[#352317] bg-stone-50 dark:bg-[#211711] hover:border-sky-500/50 transition-all cursor-pointer"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-stone-900 dark:text-stone-100 text-xs">
                            {p.keyTopic || p.title}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-sky-500/10 text-sky-700 dark:text-sky-300">
                            P. {p.pageNumber}
                          </span>
                        </div>
                        {p.summaryPearl && (
                          <p className="text-[10.5px] text-stone-500 dark:text-stone-400 mt-1 leading-snug">
                            {p.summaryPearl}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 3: BOOKMARKS */}
              {tocDrawerTab === 'bookmarks' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between px-2 py-1">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 font-bold">
                      Saved Bookmarks
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleBookmark(mainPageNum)}
                      className="text-xs text-amber-700 dark:text-amber-400 hover:underline font-bold flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Bookmark Page {mainPageNum}</span>
                    </button>
                  </div>

                  {bookmarkedPages.length === 0 ? (
                    <div className="text-center py-8 text-stone-400">
                      <Bookmark className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      <p className="text-xs">No bookmarks saved yet.</p>
                      <button
                        type="button"
                        onClick={() => handleToggleBookmark(mainPageNum)}
                        className="mt-3 px-3 py-1.5 rounded-lg bg-amber-600 text-white font-bold text-xs"
                      >
                        Bookmark Page {mainPageNum}
                      </button>
                    </div>
                  ) : (
                    bookmarkedPages.map((pageNum) => {
                      const pageObj = mainBook.pages.find((p) => p.pageNumber === pageNum);
                      return (
                        <div
                          key={pageNum}
                          className="p-2.5 rounded-xl border border-stone-200/80 dark:border-[#352317] bg-stone-50 dark:bg-[#211711] flex items-center justify-between group"
                        >
                          <div
                            onClick={() => {
                              scrollToMainPage(pageNum);
                              setIsTOCDrawerOpen(false);
                            }}
                            className="min-w-0 flex-1 cursor-pointer"
                          >
                            <div className="flex items-center gap-1.5 font-bold text-xs text-stone-900 dark:text-stone-100">
                              <Bookmark className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                              <span>Page {pageNum}</span>
                            </div>
                            <div className="text-[11px] text-stone-500 truncate mt-0.5">
                              {pageObj?.title || `Page ${pageNum}`}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleBookmark(pageNum)}
                            className="p-1 rounded text-stone-400 hover:text-[#7f1d1d] dark:hover:text-[#c94a4f] transition-colors"
                            title="Remove bookmark"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </aside>
        </>
      )}

      <CloudDriveSaveModal
        file={cloudSaveTarget}
        onClose={() => setCloudSaveTarget(null)}
        onUploaded={({ webViewLink }) => {
          setCopyToast(`Uploaded cleanly to Drive (${webViewLink})`);
          setTimeout(() => setCopyToast(null), 3200);
        }}
      />

      {/* Toast Notification */}
      {copyToast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-2">
          <div className="app-contrast-notification flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold">
            <Check className="w-4 h-4 shrink-0" />
            <span>{copyToast}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReadStudioView;
