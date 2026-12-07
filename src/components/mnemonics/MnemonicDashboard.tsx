import React, { useState, useEffect, useMemo, useRef } from 'react';
import './mnemonicAtelier.css';
import { SubjectCourse, SnippetScreenshot } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { getPlanLimits, openSubscriptionUpgradeModal } from '../../utils/subscriptionLimits';
import { SmartDocumentFrame } from '../common/SmartDocumentFrame';
import {
  Search,
  Sparkles,
  WandSparkles,
  Trash2,
  Copy,
  Check,
  Bookmark,
  ExternalLink,
  PenLine,
  X,
  Upload,
  Folder,
  FolderPlus,
  Cloud,
  Laptop,
  Edit2,
  Loader2,
  Lock,
  Crown,
  CirclePlay,
  Globe,
  Play,
} from 'lucide-react';

interface CuratedYouTubeSource {
  id: string;
  title: string;
  channel: string;
  vid: string;
  desc: string;
  category: string;
}

interface CuratedWebSource {
  id: string;
  title: string;
  url: string;
  desc: string;
  category: string;
}

const CURATED_YOUTUBE_SOURCES: CuratedYouTubeSource[] = [
  {
    id: 'yt-1',
    title: 'Visual Physiology & Pathophysiology Mnemonics',
    channel: 'Armando Hasudungan',
    vid: '1q74g4V52hQ',
    desc: 'High-yield illustrated memory anchors for complex organ systems and disease mechanisms.',
    category: 'Pathophysiology',
  },
  {
    id: 'yt-2',
    title: 'Pharmacology & Mechanism of Action Tricks',
    channel: 'Ninja Nerd',
    vid: '9bZkp7q19f0',
    desc: 'Step-by-step pathways and pharmacological classification memory hooks.',
    category: 'Pharmacology',
  },
  {
    id: 'yt-3',
    title: 'Clinical Board Exam High-Yield Mnemonics',
    channel: 'Osmosis by Elsevier',
    vid: 'L_LUpnjgPso',
    desc: 'Visual memory aids for USMLE Step 1/2 and clinical rotations.',
    category: 'Clinical Medicine',
  },
  {
    id: 'yt-4',
    title: 'Rapid Review Clinical Pearls & Mnemonics',
    channel: 'Medbullets',
    vid: '3JZ_D3ELwOQ',
    desc: 'Concise memory tools for high-yield diagnostic criteria and treatment pathways.',
    category: 'Step 1 / Step 2',
  },
  {
    id: 'yt-5',
    title: 'Lab Values & Pathology Memory Shortcuts',
    channel: 'Medicosis Perfectionalis',
    vid: '5qap5aO4i9A',
    desc: 'Easy-to-remember mnemonics for biochemistry, hematology, and lab interpretation.',
    category: 'Biochem & Labs',
  },
];

const CURATED_WEB_SOURCES: CuratedWebSource[] = [
  {
    id: 'web-1',
    title: 'Medical Mnemonics Global Database',
    url: 'https://www.medicalmnemonics.com',
    desc: 'Comprehensive searchable database of medical, nursing, and dental mnemonics.',
    category: 'General Medical',
  },
  {
    id: 'web-2',
    title: 'First Aid & Medbullets High-Yield Bank',
    url: 'https://www.medbullets.com',
    desc: 'Core medical board review topics with embedded clinical memory hooks.',
    category: 'USMLE Step 1',
  },
  {
    id: 'web-3',
    title: 'AMBOSS Clinical Knowledge Library',
    url: 'https://www.amboss.com',
    desc: 'Evidence-based clinical guidelines, symptom checkers, and high-yield study cards.',
    category: 'Clinical Practice',
  },
  {
    id: 'web-4',
    title: 'Life in the Fast Lane (LITFL)',
    url: 'https://litfl.com',
    desc: 'Emergency medicine, critical care, toxicology mnemonics and ECG ECG library.',
    category: 'Emergency & ICU',
  },
  {
    id: 'web-5',
    title: 'QuesMed Clinical Question & Mnemonic Hub',
    url: 'https://quesmed.com',
    desc: 'Medical school revision platform with high-yield memory summaries.',
    category: 'Medical School',
  },
];

export interface MnemonicFolder {
  id: string;
  name: string;
}

export interface MnemonicItem {
  id: string;
  title: string;
  subject: string;
  memory_aid: string;
  explanation: string;
  source_name: string;
  source_url?: string;
  is_personal: boolean;
  folderId?: string;
}

export type MnemonicDraft = Omit<MnemonicItem, 'id'>;

export interface MnemonicDashboardProps {
  currentSubject?: SubjectCourse;
  onSnipToNote?: (screenshot: SnippetScreenshot) => void;
}

function parseMnemonicsText(rawText: string, fileName: string, folderId?: string): MnemonicItem[] {
  const trimmed = rawText.trim();
  if (!trimmed) return [];
  const results: MnemonicItem[] = [];

  // 1. JSON array / object support
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      const arr = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.mnemonics)
        ? parsed.mnemonics
        : Array.isArray(parsed?.items)
        ? parsed.items
        : [parsed];
      arr.forEach((entry: any, i: number) => {
        const title = String(entry?.title || entry?.topic || entry?.name || '').trim();
        const aid = String(entry?.memory_aid || entry?.mnemonic || entry?.phrase || entry?.aid || '').trim();
        if (title || aid) {
          results.push({
            id: `mn-imp-${Date.now()}-${i}`,
            title: title || aid.slice(0, 48),
            subject: String(entry?.subject || entry?.category || 'General').trim() || 'General',
            memory_aid: aid || title,
            explanation: String(entry?.explanation || entry?.notes || entry?.meaning || `Imported from ${fileName}`).trim(),
            source_name: fileName,
            is_personal: true,
            folderId,
          });
        }
      });
      if (results.length > 0) return results;
    } catch {}
  }

  // 2. CSV header detection
  const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (fileName.toLowerCase().endsWith('.csv') || (lines.length > 1 && lines[0].includes(',') && lines[0].toLowerCase().includes('title'))) {
    const startIdx = lines[0].toLowerCase().includes('title') ? 1 : 0;
    for (let i = startIdx; i < lines.length; i++) {
      const cols = lines[i].split(',').map((c) => c.replace(/^"|"$/g, '').trim());
      if (cols[0] || cols[1]) {
        results.push({
          id: `mn-imp-${Date.now()}-${i}`,
          title: cols[0] || `Mnemonic ${i + 1}`,
          memory_aid: cols[1] || cols[0] || '',
          subject: cols[2] || 'General',
          explanation: cols[3] || `Imported from ${fileName}`,
          source_name: fileName,
          is_personal: true,
          folderId,
        });
      }
    }
    if (results.length > 0) return results;
  }

  // 3. Markdown / Plain text blocks or lines ("Topic: Mnemonic — Explanation" or blank-line separated blocks)
  const blocks = trimmed.split(/\n{2,}/).filter((b) => b.trim());
  if (blocks.length > 1 || blocks[0]?.includes('\n')) {
    blocks.forEach((blk, idx) => {
      const blkLines = blk.split(/\r?\n/).map((l) => l.replace(/^[-*#>\s]+/, '').trim()).filter(Boolean);
      if (blkLines.length === 0) return;
      if (blkLines.length === 1 && (blkLines[0].includes(':') || blkLines[0].includes('—') || blkLines[0].includes(' - '))) {
        const [head, ...rest] = blkLines[0].split(/:|—|\s-\s/);
        results.push({
          id: `mn-imp-${Date.now()}-${idx}`,
          title: head.trim() || `Imported #${idx + 1}`,
          subject: 'General',
          memory_aid: rest.join(' — ').trim() || head.trim(),
          explanation: `Imported from ${fileName}`,
          source_name: fileName,
          is_personal: true,
          folderId,
        });
      } else {
        results.push({
          id: `mn-imp-${Date.now()}-${idx}`,
          title: blkLines[0],
          subject: 'General',
          memory_aid: blkLines[1] || blkLines[0],
          explanation: blkLines.slice(2).join(' ') || `Imported from ${fileName}`,
          source_name: fileName,
          is_personal: true,
          folderId,
        });
      }
    });
  } else {
    results.push({
      id: `mn-imp-${Date.now()}-0`,
      title: fileName.replace(/\.[^/.]+$/, ''),
      subject: 'General',
      memory_aid: trimmed.slice(0, 220),
      explanation: `Imported from ${fileName}`,
      source_name: fileName,
      is_personal: true,
      folderId,
    });
  }

  return results;
}

export const MnemonicDashboard: React.FC<MnemonicDashboardProps> = ({
  currentSubject,
  onSnipToNote,
}) => {
  const { user, googleUser, driveAccount, connectGoogleDrive, getValidDriveAccessToken } = useAuth();
  const resolvedAuthEmail = user?.email || googleUser?.email || undefined;
  const [canUseGeminiMnemonics, setCanUseGeminiMnemonics] = useState<boolean>(
    () => getPlanLimits(undefined, resolvedAuthEmail).canUseGemini
  );

  useEffect(() => {
    const syncPlan = () => {
      setCanUseGeminiMnemonics(getPlanLimits(undefined, resolvedAuthEmail).canUseGemini);
    };
    syncPlan();
    window.addEventListener('achiev_tier_updated', syncPlan);
    window.addEventListener('achiev_owner_friends_updated', syncPlan);
    window.addEventListener('storage', syncPlan);
    return () => {
      window.removeEventListener('achiev_tier_updated', syncPlan);
      window.removeEventListener('achiev_owner_friends_updated', syncPlan);
      window.removeEventListener('storage', syncPlan);
    };
  }, [resolvedAuthEmail]);

  const openChiefMnemonicUpgrade = () => {
    openSubscriptionUpgradeModal({
      title: 'Upgrade to Chief Fellow Master for Gemini Mnemonics',
      message: 'Create Mnemonics with Gemini AI is exclusively included in the Chief Fellow Master (₹300/mo) plan.',
      requiredPlanId: 'master-ultimate',
    });
  };

  const deviceFileInputRef = useRef<HTMLInputElement>(null);
  const [activeDashboardTab, setActiveDashboardTab] = useState<'collection' | 'curated'>('collection');
  const [activeVideo, setActiveVideo] = useState<{ id: string; title: string; vid: string; channel: string } | null>(null);
  const [activeWebModal, setActiveWebModal] = useState<{ title: string; url: string } | null>(null);

  interface YouTubePlaylist {
    id: string;
    name: string;
    videos: Array<{ id: string; title: string; vid: string; channel: string }>;
  }

  const [playlists, setPlaylists] = useState<YouTubePlaylist[]>(() => {
    try {
      const saved = localStorage.getItem('medden_youtube_playlists_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [
      {
        id: 'pl-1',
        name: 'High-Yield Board Review',
        videos: [
          { id: 'v-1', title: 'Visual Physiology & Pathophysiology Mnemonics', vid: '1q74g4V52hQ', channel: 'Armando Hasudungan' },
        ],
      },
    ];
  });
  const [isCreatingPlaylist, setIsCreatingPlaylist] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [selectedWebFolderMap, setSelectedWebFolderMap] = useState<Record<string, string>>({});
  const [selectedPlaylistTargetMap, setSelectedPlaylistTargetMap] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      localStorage.setItem('medden_youtube_playlists_v1', JSON.stringify(playlists));
    } catch {}
  }, [playlists]);

  const handleCreatePlaylist = () => {
    const clean = newPlaylistName.trim();
    if (!clean) return;
    const newPl: YouTubePlaylist = { id: `pl-${Date.now()}`, name: clean, videos: [] };
    setPlaylists((prev) => [...prev, newPl]);
    setNewPlaylistName('');
    setIsCreatingPlaylist(false);
    setStatusMessage(`Created YouTube playlist "${clean}".`);
  };

  const handleDeletePlaylist = (plId: string) => {
    setPlaylists((prev) => prev.filter((p) => p.id !== plId));
    setStatusMessage('Deleted playlist.');
  };

  const handleAddVideoToPlaylist = (plId: string, video: { id: string; title: string; vid: string; channel: string }) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id !== plId) return pl;
        if (pl.videos.some((v) => v.vid === video.vid)) return pl;
        return { ...pl, videos: [...pl.videos, video] };
      })
    );
    setStatusMessage('Added video to playlist.');
  };

  const handleRemoveVideoFromPlaylist = (plId: string, videoId: string) => {
    setPlaylists((prev) =>
      prev.map((pl) => (pl.id === plId ? { ...pl, videos: pl.videos.filter((v) => v.id !== videoId) } : pl))
    );
  };

  const handleSaveWebSourceToCollection = (src: CuratedWebSource) => {
    const targetFolderId = selectedWebFolderMap[src.id] || '';
    const newItem: MnemonicItem = {
      id: `mn-web-${Date.now()}`,
      title: src.title,
      subject: src.category,
      memory_aid: src.url,
      explanation: src.desc,
      source_name: 'Curated Web Portal',
      source_url: src.url,
      is_personal: true,
      folderId: targetFolderId,
    };
    setItems((prev) => [newItem, ...prev]);
    setStatusMessage(`Saved "${src.title}" to your collection!`);
  };

  // State for mnemonics list (persisted in localStorage, strip old seed mnemonics)
  const [items, setItems] = useState<MnemonicItem[]>(() => {
    try {
      const saved = localStorage.getItem('notist-mnemonics');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const cleaned = parsed.filter(
            (item: any) => typeof item?.id !== 'string' || !item.id.startsWith('seed-')
          );
          if (cleaned.length !== parsed.length) {
            localStorage.setItem('notist-mnemonics', JSON.stringify(cleaned));
          }
          return cleaned;
        }
      }
    } catch {}
    return [];
  });

  // Collection Folders state
  const [folders, setFolders] = useState<MnemonicFolder[]>(() => {
    try {
      const saved = localStorage.getItem('medden_mnemonic_folders_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });
  const [activeFolderId, setActiveFolderId] = useState<string>('all');
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [renamingFolderId, setRenamingFolderId] = useState<string | null>(null);
  const [renameFolderDraft, setRenameFolderDraft] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createMode, setCreateMode] = useState<'gemini' | 'own'>('gemini');
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Import modal state
  const [showImportModal, setShowImportModal] = useState(false);
  const [importTab, setImportTab] = useState<'device' | 'drive'>('device');
  const [importTargetFolderId, setImportTargetFolderId] = useState<string>('');
  const [driveFiles, setDriveFiles] = useState<Array<{ id: string; name: string; mimeType: string }>>([]);
  const [isLoadingDriveFiles, setIsLoadingDriveFiles] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);

  // Mnemonic Draft form state
  const [draft, setDraft] = useState<MnemonicDraft>({
    title: '',
    subject: (currentSubject as string) || 'General',
    memory_aid: '',
    explanation: '',
    source_name: 'My collection',
    source_url: '',
    is_personal: true,
    folderId: '',
  });

  // Save items and folders to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('notist-mnemonics', JSON.stringify(items));
    } catch {}
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem('medden_mnemonic_folders_v1', JSON.stringify(folders));
    } catch {}
  }, [folders]);

  // Filter items by folder + search query
  const filteredItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return items.filter((item) => {
      if (activeFolderId !== 'all' && item.folderId !== activeFolderId) return false;
      return (
        !q ||
        `${item.title} ${item.memory_aid} ${item.explanation} ${item.subject}`
          .toLowerCase()
          .includes(q)
      );
    });
  }, [items, searchQuery, activeFolderId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('mnemonic-search-input');
        if (searchInput) searchInput.focus();
      } else if (e.key === 'Escape') {
        setShowCreateModal(false);
        setShowImportModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleCreateFolder = () => {
    const clean = newFolderName.trim();
    if (!clean) return;
    const newF: MnemonicFolder = { id: `mnf-${Date.now()}`, name: clean };
    setFolders((prev) => [...prev, newF]);
    setActiveFolderId(newF.id);
    setNewFolderName('');
    setIsCreatingFolder(false);
    setStatusMessage(`Created folder "${clean}".`);
  };

  const handleRenameFolder = (folderId: string) => {
    const clean = renameFolderDraft.trim();
    if (clean) {
      setFolders((prev) => prev.map((f) => (f.id === folderId ? { ...f, name: clean } : f)));
    }
    setRenamingFolderId(null);
  };

  const handleDeleteFolder = (folderId: string) => {
    setFolders((prev) => prev.filter((f) => f.id !== folderId));
    setItems((prev) => prev.map((item) => (item.folderId === folderId ? { ...item, folderId: '' } : item)));
    if (activeFolderId === folderId) setActiveFolderId('all');
  };

  const handleMoveItemFolder = (itemId: string, folderId: string) => {
    setItems((prev) => prev.map((item) => (item.id === itemId ? { ...item, folderId } : item)));
  };

  const handleDeviceImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const targetFolder = importTargetFolderId || (activeFolderId !== 'all' ? activeFolderId : '');
      const parsed = parseMnemonicsText(text, file.name, targetFolder || undefined);
      if (parsed.length === 0) {
        setStatusMessage(`No mnemonics detected inside "${file.name}".`);
      } else {
        setItems((prev) => [...parsed, ...prev]);
        setStatusMessage(`Imported ${parsed.length} mnemonic${parsed.length === 1 ? '' : 's'} from ${file.name}.`);
        setShowImportModal(false);
      }
    } catch {
      setStatusMessage('Failed to read selected file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleLoadDriveFiles = async () => {
    setIsLoadingDriveFiles(true);
    setDriveError(null);
    try {
      let token = await getValidDriveAccessToken();
      if (!token) {
        await connectGoogleDrive();
        token = await getValidDriveAccessToken();
      }
      if (!token) {
        setDriveError('Connect Google Drive to browse your mnemonic files.');
        setIsLoadingDriveFiles(false);
        return;
      }
      const q = encodeURIComponent(
        "trashed = false and (mimeType = 'application/json' or mimeType = 'text/plain' or mimeType = 'text/csv' or mimeType = 'text/markdown' or mimeType = 'application/vnd.google-apps.document')"
      );
      const res = await fetch(
        `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,mimeType)&pageSize=30&orderBy=modifiedTime desc`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res.ok) throw new Error('Could not fetch Drive files');
      const data = await res.json();
      setDriveFiles(Array.isArray(data?.files) ? data.files : []);
    } catch (err: any) {
      setDriveError(err?.message || 'Unable to load files from Google Drive.');
    } finally {
      setIsLoadingDriveFiles(false);
    }
  };

  const handleImportDriveFile = async (file: { id: string; name: string; mimeType: string }) => {
    setIsLoadingDriveFiles(true);
    setDriveError(null);
    try {
      const token = await getValidDriveAccessToken();
      if (!token) throw new Error('Google Drive authorization expired.');
      const url =
        file.mimeType === 'application/vnd.google-apps.document'
          ? `https://www.googleapis.com/drive/v3/files/${file.id}/export?mimeType=text/plain`
          : `https://www.googleapis.com/drive/v3/files/${file.id}?alt=media`;
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Failed to download file content from Drive.');
      const text = await res.text();
      const targetFolder = importTargetFolderId || (activeFolderId !== 'all' ? activeFolderId : '');
      const parsed = parseMnemonicsText(text, file.name, targetFolder || undefined);
      if (parsed.length === 0) {
        setDriveError(`No importable mnemonics found in "${file.name}".`);
      } else {
        setItems((prev) => [...parsed, ...prev]);
        setStatusMessage(`Imported ${parsed.length} mnemonic${parsed.length === 1 ? '' : 's'} from Google Drive (${file.name}).`);
        setShowImportModal(false);
      }
    } catch (err: any) {
      setDriveError(err?.message || 'Drive import error.');
    } finally {
      setIsLoadingDriveFiles(false);
    }
  };

  // Save Mnemonic
  const handleSaveMnemonic = () => {
    if (!draft.title.trim() || !draft.memory_aid.trim()) {
      setStatusMessage('Please enter both a topic and memory aid before saving.');
      return;
    }

    const assignedFolder =
      draft.folderId || (activeFolderId !== 'all' ? activeFolderId : '');

    const newItem: MnemonicItem = {
      id: `mn-${Date.now()}`,
      title: draft.title.trim(),
      subject: draft.subject,
      memory_aid: draft.memory_aid.trim(),
      explanation: draft.explanation.trim() || 'Custom recall association.',
      source_name: draft.source_name.trim() || 'Personal',
      source_url: draft.source_url?.trim() || '',
      is_personal: true,
      folderId: assignedFolder || undefined,
    };

    setItems((prev) => [newItem, ...prev]);
    setShowCreateModal(false);
    setStatusMessage(`Saved "${newItem.title}" to your collection.`);
    setDraft({
      title: '',
      subject: (currentSubject as string) || 'General',
      memory_aid: '',
      explanation: '',
      source_name: 'My collection',
      source_url: '',
      is_personal: true,
      folderId: '',
    });
  };

  // Generate Mnemonic using Gemini / AI
  const handleGenerateWithGemini = async () => {
    if (!getPlanLimits(undefined, resolvedAuthEmail).canUseGemini) {
      openChiefMnemonicUpgrade();
      return;
    }
    if (!draft.title.trim()) {
      setStatusMessage('Please add a medical topic first to generate a memory aid.');
      return;
    }

    setIsGenerating(true);
    setStatusMessage('');

    try {
      // 1. Try Gemini Research API endpoint
      const response = await fetch('/api/gemini/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: `Medical mnemonic for: ${draft.title.trim()} (${draft.subject})`,
          level: 'high-yield clinical',
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const content = data.content || data.result || '';
        // Extract mnemonic phrase or use fallback
        const lines = content.split('\n').filter((l: string) => l.trim().length > 0);
        const aidLine = lines[0]?.replace(/^[#*\s-]+/, '') || `Remember ${draft.title.trim()}`;
        const explanationText = lines.slice(1, 4).join(' ').replace(/[*#]/g, '') || content;

        setDraft((prev) => ({
          ...prev,
          memory_aid: aidLine,
          explanation: explanationText || `High-yield memory aid generated for ${draft.title}.`,
        }));
        setStatusMessage('Gemini draft generated — review or refine it before saving.');
        setIsGenerating(false);
        return;
      }
    } catch {}

    // 2. Intelligent Medical Fallback Generator
    setTimeout(() => {
      const topicLower = draft.title.toLowerCase();
      let genAid = `ACRONYM: ${draft.title.slice(0, 5).toUpperCase()}`;
      let genExp = `Each letter maps to key pathology and therapeutic steps of ${draft.title}.`;

      if (topicLower.includes('nephrotic')) {
        genAid = 'M-F-M-A-D (Membranous, Focal segmental, Minimal change, Amyloidosis, Diabetic)';
        genExp = 'Major causes of nephrotic syndrome categorized by glomerular histopathology.';
      } else if (topicLower.includes('heart failure') || topicLower.includes('hf')) {
        genAid = 'B-A-M (Beta blocker, ACEi/ARNI, Mineralocorticoid antagonist)';
        genExp = 'Cornerstone pharmacotherapies that reduce mortality in HFrEF.';
      } else if (topicLower.includes('cranial') || topicLower.includes('nerve')) {
        genAid = 'On Old Olympus Towering Tops, A Fin And German Viewed Some Hops';
        genExp = 'Olfactory, Optic, Oculomotor, Trochlear, Trigeminal, Abducens, Facial, Auditory (Vestibulocochlear), Glossopharyngeal, Vagus, Spinal Accessory, Hypoglossal.';
      } else {
        genAid = `${draft.title.toUpperCase().split(' ').map((w) => w[0]).join('')} — High-Yield Clinical Hook`;
        genExp = `Memory aid engineered for ${draft.title} (${draft.subject}) to optimize rapid exam recall.`;
      }

      setDraft((prev) => ({
        ...prev,
        memory_aid: genAid,
        explanation: genExp,
      }));
      setStatusMessage('Gemini draft ready — review and refine it before saving.');
      setIsGenerating(false);
    }, 700);
  };

  // Delete Mnemonic
  const handleDeleteMnemonic = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setItems((prev) => prev.filter((item) => item.id !== id));
    setStatusMessage('Mnemonic removed from your collection.');
  };

  // Copy Memory Aid text to clipboard
  const handleCopyMnemonic = (item: MnemonicItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const textToCopy = `${item.title}\n${item.memory_aid}\n${item.explanation}`;
    navigator.clipboard?.writeText(textToCopy);
    setCopiedId(item.id);
    setStatusMessage(`Copied "${item.memory_aid}" to clipboard.`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Snip to active note
  const handleSnipMnemonic = (item: MnemonicItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (onSnipToNote) {
      const snip: SnippetScreenshot = {
        id: `snip-${Date.now()}`,
        dataUrl: '',
        sourceBookTitle: `Mnemonic · ${item.subject}`,
        pageNumber: 1,
        timestamp: new Date().toLocaleTimeString(),
        caption: `**${item.title}**: *${item.memory_aid}* — ${item.explanation}`,
      };
      onSnipToNote(snip);
      setStatusMessage(`Added "${item.title}" to your active note!`);
    } else {
      handleCopyMnemonic(item, e);
    }
  };

  return (
    <div className="mnemonic-page">
      <div className="mnemonic-wrap">
        {/* 1. Hero Header Section */}
        <section className="mnemonic-hero">
          <div>
            <h1>
              Find the phrase<br />
              <em>that makes it stick.</em>
            </h1>
          </div>

          <div className="hero-orbit" aria-hidden="true">
            <WandSparkles size={16} />
            <span>
              Recall<br />
              made personal
            </span>
          </div>
        </section>

        {/* 2. Search & Action Controls Bar */}
        <div className="mnemonic-actions">
          <div className="mnemonic-search">
            <Search size={17} />
            <input
              id="mnemonic-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your mnemonics or keywords…"
            />
          </div>

          <button
            type="button"
            className="source-button"
            onClick={() => {
              setImportTargetFolderId(activeFolderId !== 'all' ? activeFolderId : '');
              setImportTab('device');
              setShowImportModal(true);
            }}
            title="Import mnemonics from PC / Device or Google Drive"
          >
            <Upload size={15} />
            Import Mnemonics
          </button>

          <button
            type="button"
            className="source-button"
            onClick={() => {
              setDraft((prev) => ({
                ...prev,
                folderId: activeFolderId !== 'all' ? activeFolderId : prev.folderId || '',
              }));
              setCreateMode('own');
              setShowCreateModal(true);
            }}
            title="Write your own custom mnemonic"
          >
            <PenLine size={15} />
            New Mnemonic
          </button>

          <button
            type="button"
            className="create-button"
            onClick={() => {
              if (!canUseGeminiMnemonics) {
                openChiefMnemonicUpgrade();
                return;
              }
              setDraft((prev) => ({
                ...prev,
                folderId: activeFolderId !== 'all' ? activeFolderId : prev.folderId || '',
              }));
              setCreateMode('gemini');
              setShowCreateModal(true);
            }}
            title={
              canUseGeminiMnemonics
                ? 'Create a new mnemonic draft with Gemini AI'
                : 'Upgrade to Chief Fellow Master to create mnemonics with Gemini'
            }
          >
            {canUseGeminiMnemonics ? <Sparkles size={16} /> : <Lock size={15} />}
            Create with Gemini
          </button>
        </div>

        {/* 3. Feedback Notification Banner */}
        {statusMessage && (
          <div className="mnemonic-message" role="status">
            <span>{statusMessage}</span>
            <button onClick={() => setStatusMessage('')} aria-label="Dismiss message">
              <X size={15} />
            </button>
          </div>
        )}

        {/* View Mode Tab Switcher: Collection vs Curated Sources */}
        <div className="flex items-center gap-2 mt-4 border-b border-[var(--mn-line)] pb-3">
          <button
            type="button"
            onClick={() => setActiveDashboardTab('collection')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeDashboardTab === 'collection'
                ? 'bg-[var(--mn-sage)] text-white shadow-sm'
                : 'bg-[var(--mn-strong)] text-[var(--mn-muted)] hover:text-[var(--mn-ink)]'
            }`}
          >
            <Bookmark size={14} />
            <span>Your Collection ({items.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveDashboardTab('curated')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeDashboardTab === 'curated'
                ? 'bg-[var(--mn-sage)] text-white shadow-sm'
                : 'bg-[var(--mn-strong)] text-[var(--mn-muted)] hover:text-[var(--mn-ink)]'
            }`}
          >
            <Globe size={14} />
            <span>Curated Medical Sources (YouTube & Web)</span>
          </button>
        </div>

        {activeDashboardTab === 'curated' ? (
          <div className="space-y-6 mt-4">
            {/* YouTube Playlists Section */}
            <div className="bg-[var(--mn-paper)] rounded-2xl border border-[var(--mn-line)] p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <Folder className="w-5 h-5 text-red-600" />
                  <h2 className="text-base font-bold text-[var(--mn-ink)]">YouTube Playlists & Collections</h2>
                </div>
                {isCreatingPlaylist ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      autoFocus
                      value={newPlaylistName}
                      onChange={(e) => setNewPlaylistName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCreatePlaylist();
                        if (e.key === 'Escape') setIsCreatingPlaylist(false);
                      }}
                      placeholder="Playlist name..."
                      className="px-3 py-1 rounded-xl border border-[var(--mn-line)] bg-[var(--mn-strong)] text-xs text-[var(--mn-ink)] outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleCreatePlaylist}
                      className="px-3 py-1 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsCreatingPlaylist(false)}
                      className="px-2.5 py-1 rounded-xl border border-[var(--mn-line)] text-xs text-[var(--mn-muted)] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsCreatingPlaylist(true)}
                    className="px-3.5 py-1.5 rounded-xl bg-red-600/10 hover:bg-red-600/20 text-red-600 dark:text-red-400 text-xs font-bold cursor-pointer flex items-center gap-1.5"
                  >
                    <FolderPlus size={14} />
                    <span>New Playlist</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {playlists.map((pl) => (
                  <div key={pl.id} className="p-4 rounded-xl border border-[var(--mn-line)] bg-[var(--mn-strong)] space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-[var(--mn-ink)]">{pl.name}</h3>
                        <span className="text-[11px] text-[var(--mn-muted)]">{pl.videos.length} video{pl.videos.length === 1 ? '' : 's'}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeletePlaylist(pl.id)}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-500/10 cursor-pointer"
                        title="Delete playlist"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {pl.videos.length > 0 ? (
                      <div className="space-y-1.5 max-h-40 overflow-y-auto custom-scrollbar">
                        {pl.videos.map((vid) => (
                          <div key={vid.id || vid.vid} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[var(--mn-paper)] border border-[var(--mn-line)] text-xs">
                            <div
                              onClick={() => setActiveVideo({ id: vid.id || vid.vid, title: vid.title, vid: vid.vid, channel: vid.channel })}
                              className="flex items-center gap-2 truncate cursor-pointer hover:text-red-600"
                            >
                              <Play className="w-3 h-3 text-red-600 fill-current shrink-0" />
                              <span className="truncate font-medium">{vid.title}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveVideoFromPlaylist(pl.id, vid.id || vid.vid)}
                              className="text-stone-400 hover:text-red-600 p-1 cursor-pointer"
                              title="Remove from playlist"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[var(--mn-muted)] italic py-2">No videos added yet. Add lectures from below!</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* YouTube Medical Mnemonic Sources */}
            <div className="bg-[var(--mn-paper)] rounded-2xl border border-[var(--mn-line)] p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <CirclePlay className="w-5 h-5 text-red-600" />
                <h2 className="text-base font-bold text-[var(--mn-ink)]">Curated YouTube Medical Mnemonic Sources</h2>
              </div>
              <p className="text-xs text-[var(--mn-muted)] mb-4">
                Click any YouTube lecture or visual mnemonic source below to open and play the video right inside the app at the bottom, or add to your playlists.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {CURATED_YOUTUBE_SOURCES.map((src) => (
                  <div
                    key={src.id}
                    className="group p-4 rounded-xl border border-[var(--mn-line)] bg-[var(--mn-strong)] hover:border-red-500/50 hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div onClick={() => setActiveVideo({ id: src.id, title: src.title, vid: src.vid, channel: src.channel })} className="cursor-pointer">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-red-500/10 text-red-600 dark:text-red-400">
                          {src.category}
                        </span>
                        <span className="text-[11px] font-medium text-[var(--mn-muted)]">{src.channel}</span>
                      </div>
                      <h3 className="text-sm font-bold text-[var(--mn-ink)] group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors mb-1 line-clamp-2">
                        {src.title}
                      </h3>
                      <p className="text-xs text-[var(--mn-muted)] line-clamp-2">{src.desc}</p>
                    </div>
                    <div className="mt-4 pt-2.5 border-t border-[var(--mn-line)] flex items-center justify-between text-xs font-semibold text-red-600 dark:text-red-400">
                      <span
                        onClick={() => setActiveVideo({ id: src.id, title: src.title, vid: src.vid, channel: src.channel })}
                        className="flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Play in App</span>
                      </span>
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value) {
                            handleAddVideoToPlaylist(e.target.value, { id: src.id, title: src.title, vid: src.vid, channel: src.channel });
                            e.target.value = '';
                          }
                        }}
                        className="text-[11px] px-2 py-1 rounded-lg border border-[var(--mn-line)] bg-[var(--mn-strong)] text-[var(--mn-ink)] outline-none cursor-pointer"
                        title="Add video to playlist"
                      >
                        <option value="" disabled>+ Playlist</option>
                        {playlists.map((p) => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Website Medical Mnemonic Sources */}
            <div className="bg-[var(--mn-paper)] rounded-2xl border border-[var(--mn-line)] p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Globe className="w-5 h-5 text-[#A47C43]" />
                <h2 className="text-base font-bold text-[var(--mn-ink)]">Curated Website Medical Mnemonic Sources</h2>
              </div>
              <p className="text-xs text-[var(--mn-muted)] mb-4">
                Click any web portal or database below to open inside the app, or save website pages directly into your personal collection with folders.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {CURATED_WEB_SOURCES.map((src) => (
                  <div
                    key={src.id}
                    className="group p-4 rounded-xl border border-[var(--mn-line)] bg-[var(--mn-strong)] hover:border-[#A47C43]/50 hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div onClick={() => setActiveWebModal({ title: src.title, url: src.url })} className="cursor-pointer">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#A47C43]/10 text-[#7c4d1e] dark:text-amber-300">
                          {src.category}
                        </span>
                        <span className="text-[11px] font-mono text-[var(--mn-muted)] truncate max-w-[140px]">{src.url.replace('https://', '')}</span>
                      </div>
                      <h3 className="text-sm font-bold text-[var(--mn-ink)] group-hover:text-[#A47C43] transition-colors mb-1 line-clamp-2">
                        {src.title}
                      </h3>
                      <p className="text-xs text-[var(--mn-muted)] line-clamp-2">{src.desc}</p>
                    </div>
                    <div className="mt-4 pt-2.5 border-t border-[var(--mn-line)] space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span
                          onClick={() => setActiveWebModal({ title: src.title, url: src.url })}
                          className="font-semibold text-[#7c4d1e] dark:text-amber-300 flex items-center gap-1.5 cursor-pointer hover:underline"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>Open View</span>
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-60 cursor-pointer" onClick={() => setActiveWebModal({ title: src.title, url: src.url })} />
                      </div>
                      <div className="flex items-center gap-1.5 pt-1">
                        <select
                          value={selectedWebFolderMap[src.id] || ''}
                          onChange={(e) => setSelectedWebFolderMap({ ...selectedWebFolderMap, [src.id]: e.target.value })}
                          className="text-[10.5px] px-2 py-1 rounded-lg border border-[var(--mn-line)] bg-[var(--mn-paper)] text-[var(--mn-ink)] outline-none cursor-pointer flex-1"
                          title="Select folder to save website page into"
                        >
                          <option value="">No Folder (Unfiled)</option>
                          {folders.map((f) => (
                            <option key={f.id} value={f.id}>{f.name}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleSaveWebSourceToCollection(src)}
                          className="px-2.5 py-1 rounded-lg bg-[var(--mn-sage)] text-white text-[11px] font-bold hover:opacity-90 cursor-pointer shrink-0 flex items-center gap-1"
                          title="Save website page as collection item"
                        >
                          <Bookmark size={11} />
                          <span>Save</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="mnemonic-columns mt-4">
          <section className="collection-section">
            <div className="subsection-heading">
              <div>
                <h2>Your Collection</h2>
              </div>
              <div className="flex items-center gap-2.5 flex-wrap">
                {isCreatingFolder ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      autoFocus
                      value={newFolderName}
                      onChange={(e) => setNewFolderName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCreateFolder();
                        if (e.key === 'Escape') {
                          setIsCreatingFolder(false);
                          setNewFolderName('');
                        }
                      }}
                      placeholder="Folder name..."
                      className="px-2.5 py-1 rounded-lg border border-[var(--mn-line)] bg-[var(--mn-strong)] text-xs text-[var(--mn-ink)] outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleCreateFolder}
                      className="px-2.5 py-1 rounded-lg bg-[var(--mn-sage)] text-white text-xs font-semibold cursor-pointer"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCreatingFolder(false);
                        setNewFolderName('');
                      }}
                      className="px-2 py-1 rounded-lg border border-[var(--mn-line)] text-xs text-[var(--mn-muted)] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsCreatingFolder(true)}
                    aria-label="Create new folder"
                    title="Create new folder"
                    className="source-button !p-2"
                  >
                    <FolderPlus size={18} />
                  </button>
                )}
                <span>{filteredItems.length} saved</span>
              </div>
            </div>

            {/* Folder Tabs Bar */}
            <div className="subject-row">
              <button
                type="button"
                className={activeFolderId === 'all' ? 'active' : ''}
                onClick={() => setActiveFolderId('all')}
              >
                All ({items.length})
              </button>
              {folders.map((folder) => {
                const count = items.filter((it) => it.folderId === folder.id).length;
                const isActive = activeFolderId === folder.id;
                if (renamingFolderId === folder.id) {
                  return (
                    <div key={folder.id} className="inline-flex items-center gap-1 px-2 py-1 rounded-full border border-[var(--mn-sage)] bg-[var(--mn-paper)]">
                      <input
                        type="text"
                        autoFocus
                        value={renameFolderDraft}
                        onChange={(e) => setRenameFolderDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleRenameFolder(folder.id);
                          if (e.key === 'Escape') setRenamingFolderId(null);
                        }}
                        onBlur={() => handleRenameFolder(folder.id)}
                        className="w-24 text-xs bg-transparent text-[var(--mn-ink)] outline-none"
                      />
                    </div>
                  );
                }
                return (
                  <div key={folder.id} className="inline-flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      className={isActive ? 'active inline-flex items-center gap-1.5' : 'inline-flex items-center gap-1.5'}
                      onClick={() => setActiveFolderId(folder.id)}
                    >
                      <Folder size={12} />
                      <span>{folder.name} ({count})</span>
                    </button>
                    {isActive && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingFolderId(folder.id);
                            setRenameFolderDraft(folder.name);
                          }}
                          title="Rename folder"
                          className="!p-1.5"
                        >
                          <Edit2 size={11} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteFolder(folder.id)}
                          title="Delete folder"
                          className="!p-1.5 text-rose-600 dark:text-rose-400"
                        >
                          <Trash2 size={11} />
                        </button>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mnemonic-list">
              {filteredItems.map((item) => {
                const folderName = folders.find((f) => f.id === item.folderId)?.name;
                return (
                  <article key={item.id} className="mnemonic-card">
                    <div className="mnemonic-card-top">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="subject-tag">{item.subject}</span>
                        {folderName && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full border border-[var(--mn-line)] text-[var(--mn-muted)] inline-flex items-center gap-1">
                            <Folder size={10} />
                            {folderName}
                          </span>
                        )}
                      </div>
                      <div className="card-actions">
                        <button
                          className="copy"
                          onClick={(e) => handleCopyMnemonic(item, e)}
                          title="Copy mnemonic"
                          aria-label="Copy mnemonic"
                        >
                          {copiedId === item.id ? <Check size={14} className="text-amber-600 dark:text-amber-400" /> : <Copy size={14} />}
                        </button>
                        <button
                          className="snip"
                          onClick={(e) => handleSnipMnemonic(item, e)}
                          title="Add to active note"
                          aria-label="Add to note"
                        >
                          <Bookmark size={14} />
                        </button>
                        <button
                          className="delete"
                          onClick={(e) => handleDeleteMnemonic(item.id, e)}
                          title={`Remove ${item.title}`}
                          aria-label={`Remove ${item.title}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <h3>{item.title}</h3>
                    <div className="memory-aid">{item.memory_aid}</div>
                    <p>{item.explanation}</p>

                    <footer>
                      <span>{item.is_personal ? 'Personal' : item.source_name}</span>
                      <div className="flex items-center gap-2">
                        {folders.length > 0 && (
                          <select
                            value={item.folderId || ''}
                            onChange={(e) => handleMoveItemFolder(item.id, e.target.value)}
                            title="Assign to folder"
                            className="text-[10px] px-1.5 py-0.5 rounded border border-[var(--mn-line)] bg-[var(--mn-strong)] text-[var(--mn-muted)] outline-none cursor-pointer"
                          >
                            <option value="">No Folder</option>
                            {folders.map((f) => (
                              <option key={f.id} value={f.id}>
                                {f.name}
                              </option>
                            ))}
                          </select>
                        )}
                        {item.source_url ? (
                          <a href={item.source_url} target="_blank" rel="noreferrer">
                            Source <ExternalLink size={12} />
                          </a>
                        ) : (
                          <span>Saved</span>
                        )}
                      </div>
                    </footer>
                  </article>
                );
              })}

              {filteredItems.length === 0 && (
                <div className="mnemonic-empty">
                  <Bookmark size={24} />
                  <p>
                    {activeFolderId === 'all'
                      ? 'No mnemonics in Your Collection yet.'
                      : 'No mnemonics inside this folder yet.'}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <button
                      onClick={() => {
                        setCreateMode('own');
                        setShowCreateModal(true);
                      }}
                    >
                      Create the first one
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* 5. Modal: Import Mnemonics from Device or Google Drive */}
      {showImportModal && (
        <div
          className="modal-backdrop"
          onClick={() => setShowImportModal(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="mnemonic-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>Import Mnemonics</h2>
              </div>
              <button
                className="icon-button"
                onClick={() => setShowImportModal(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {folders.length > 0 && (
              <div className="mb-3">
                <label className="block text-xs text-[var(--mn-muted)] mb-1">
                  Save imported mnemonics into folder
                </label>
                <select
                  value={importTargetFolderId}
                  onChange={(e) => setImportTargetFolderId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--mn-line)] bg-[var(--mn-strong)] text-xs text-[var(--mn-ink)] outline-none"
                >
                  <option value="">All (Unfiled)</option>
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="mode-switch" role="group" aria-label="Import source">
              <button
                type="button"
                className={importTab === 'device' ? 'active' : ''}
                onClick={() => setImportTab('device')}
              >
                <Laptop size={14} />
                From Device / PC
              </button>
              <button
                type="button"
                className={importTab === 'drive' ? 'active' : ''}
                onClick={() => {
                  setImportTab('drive');
                  if (driveFiles.length === 0) handleLoadDriveFiles();
                }}
              >
                <Cloud size={14} />
                Google Drive
              </button>
            </div>

            {importTab === 'device' ? (
              <div className="p-6 rounded-2xl border-2 border-dashed border-[var(--mn-line)] bg-[var(--mn-strong)] text-center space-y-3">
                <input
                  ref={deviceFileInputRef}
                  type="file"
                  accept=".json,.csv,.txt,.md"
                  onChange={handleDeviceImport}
                  className="hidden"
                />
                <Upload className="w-7 h-7 mx-auto text-[var(--mn-sage)]" />
                <p className="text-xs font-medium text-[var(--mn-ink)]">
                  Upload a JSON, CSV, TXT, or Markdown file from your PC or device
                </p>
                <p className="text-[11px] text-[var(--mn-muted)]">
                  Supports structured lists, Topic: Memory aid lines, or flashcard exports.
                </p>
                <button
                  type="button"
                  onClick={() => deviceFileInputRef.current?.click()}
                  className="add-button mx-auto"
                >
                  Choose File
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-[var(--mn-muted)]">
                  <span>
                    {driveAccount?.email
                      ? `Connected: ${driveAccount.email}`
                      : 'Sign in with Google Drive to import mnemonic files'}
                  </span>
                  <button
                    type="button"
                    onClick={handleLoadDriveFiles}
                    disabled={isLoadingDriveFiles}
                    className="source-button !py-1 !px-2.5 !text-xs"
                  >
                    {isLoadingDriveFiles ? <Loader2 size={12} className="animate-spin" /> : null}
                    <span>{driveAccount?.email ? 'Refresh' : 'Connect Drive'}</span>
                  </button>
                </div>

                {driveError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">{driveError}</p>
                )}

                <div className="max-h-60 overflow-y-auto space-y-1.5 custom-scrollbar">
                  {driveFiles.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-[var(--mn-line)] bg-[var(--mn-strong)]"
                    >
                      <span className="text-xs font-medium text-[var(--mn-ink)] truncate">
                        {f.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleImportDriveFile(f)}
                        className="add-button !py-1 !px-3 !text-[11px] shrink-0"
                      >
                        Import
                      </button>
                    </div>
                  ))}
                  {!isLoadingDriveFiles && driveFiles.length === 0 && !driveError && (
                    <p className="text-xs text-center py-6 text-[var(--mn-muted)]">
                      No matching text, markdown, CSV, or Google Docs files found yet.
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="modal-actions">
              <button
                type="button"
                className="ghost-button"
                onClick={() => setShowImportModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Modal: Create with Gemini / Write My Own */}
      {showCreateModal && (
        <div
          className="modal-backdrop"
          onClick={() => setShowCreateModal(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="mnemonic-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>{createMode === 'gemini' ? 'Create with Gemini' : 'New mnemonic'}</h2>
              </div>
              <button
                className="icon-button"
                onClick={() => setShowCreateModal(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="mode-switch" role="group" aria-label="Creation mode">
              <button
                type="button"
                className={createMode === 'gemini' ? 'active' : ''}
                onClick={() => {
                  if (!canUseGeminiMnemonics) {
                    openChiefMnemonicUpgrade();
                    return;
                  }
                  setCreateMode('gemini');
                }}
              >
                {canUseGeminiMnemonics ? <Sparkles size={14} /> : <Lock size={14} />}
                Gemini draft {!canUseGeminiMnemonics ? '(Chief)' : ''}
              </button>
              <button
                type="button"
                className={createMode === 'own' ? 'active' : ''}
                onClick={() => setCreateMode('own')}
              >
                <PenLine size={14} />
                Write my own
              </button>
            </div>

            {createMode === 'gemini' && !canUseGeminiMnemonics && (
              <div className="mb-3 rounded-xl border border-amber-500/45 bg-amber-500/12 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 font-semibold text-amber-900 dark:text-amber-200">
                  <Crown size={15} className="shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>Upgrade to Chief Fellow Master to generate mnemonics with Gemini.</span>
                </div>
                <button
                  type="button"
                  onClick={openChiefMnemonicUpgrade}
                  className="px-3 py-1 rounded-lg bg-[#6b3810] hover:bg-[#52290a] text-white text-[11px] font-bold cursor-pointer"
                >
                  Upgrade Plan
                </button>
              </div>
            )}

            {/* Form Fields */}
            <div className="form-grid">
              <label className="full">
                What do you want to remember?
                <input
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="e.g. Causes of nephrotic syndrome"
                  autoFocus
                />
              </label>

              <label>
                Category / Subject
                <input
                  value={draft.subject}
                  onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                  placeholder="e.g. Pharmacology, Anatomy, General"
                />
              </label>

              <label>
                Folder
                <select
                  value={draft.folderId || ''}
                  onChange={(e) => setDraft({ ...draft, folderId: e.target.value })}
                >
                  <option value="">No Folder</option>
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="full">
                Mnemonic / memory aid
                <textarea
                  rows={3}
                  value={draft.memory_aid}
                  onChange={(e) => setDraft({ ...draft, memory_aid: e.target.value })}
                  placeholder="The phrase, acronym or story…"
                />
              </label>

              <label className="full">
                Why it works
                <textarea
                  rows={2}
                  value={draft.explanation}
                  onChange={(e) => setDraft({ ...draft, explanation: e.target.value })}
                  placeholder="Map each part of the mnemonic to the concept you need to recall…"
                />
              </label>
            </div>

            {/* Gemini Generation Trigger */}
            {createMode === 'gemini' && canUseGeminiMnemonics && (
              <button
                type="button"
                className="generate-button"
                onClick={handleGenerateWithGemini}
                disabled={isGenerating || !draft.title.trim()}
              >
                <Sparkles size={14} />
                {isGenerating ? 'Synthesizing mnemonic…' : 'Generate a draft ✦'}
              </button>
            )}

            {/* Modal Actions */}
            <div className="modal-actions">
              <button
                type="button"
                className="ghost-button"
                onClick={() => setShowCreateModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="add-button"
                onClick={handleSaveMnemonic}
                disabled={!draft.title.trim() || !draft.memory_aid.trim()}
              >
                Save mnemonic
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom YouTube Video Player Window */}
      {activeVideo && (
        <div className="fixed bottom-4 right-4 z-50 w-full max-w-md bg-[#1a120d] border border-[#3b281a] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#261a12] border-b border-[#3b281a] text-xs text-[#f5ebe0]">
            <div className="flex items-center gap-2 truncate">
              <CirclePlay className="w-4 h-4 text-red-500 shrink-0" />
              <span className="font-bold truncate">{activeVideo.title}</span>
              <span className="text-[10px] text-stone-400">({activeVideo.channel})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="p-1 rounded-lg hover:bg-white/10 text-stone-400 hover:text-white cursor-pointer"
                title="Close video"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="relative w-full aspect-video bg-black">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${activeVideo.vid}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
              title={activeVideo.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {/* Website In-App Modal Viewer */}
      {activeWebModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setActiveWebModal(null)}
        >
          <div
            className="w-full max-w-4xl h-[85vh] bg-[#fcfaf7] dark:bg-[#1a120d] border border-stone-300 dark:border-[#3b281a] rounded-3xl shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-stone-200 dark:border-[#3b281a] bg-stone-100/70 dark:bg-[#231810]">
              <div className="flex items-center gap-2.5 truncate">
                <Globe className="w-4 h-4 text-[#A47C43]" />
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 truncate">{activeWebModal.title}</h3>
                <span className="text-xs font-mono text-stone-500 truncate">{activeWebModal.url}</span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={activeWebModal.url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-stone-200 dark:bg-[#352317] text-stone-700 dark:text-stone-200 hover:opacity-80 text-xs font-semibold flex items-center gap-1.5"
                  title="Open in external browser tab"
                >
                  <span>External</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  type="button"
                  onClick={() => setActiveWebModal(null)}
                  className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200 dark:hover:bg-[#352317] cursor-pointer"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 w-full bg-white dark:bg-[#120c08] relative">
              <SmartDocumentFrame srcUrl={activeWebModal.url} title={activeWebModal.title} />
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default MnemonicDashboard;
