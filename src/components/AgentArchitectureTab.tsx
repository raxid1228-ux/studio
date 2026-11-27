import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode, FolderTree, Search } from 'lucide-react';

export interface ScaffoldFileEntry {
  path: string;
  sizeBytes: number;
  content: string;
}

interface AgentArchitectureTabProps {
  onDownloadZip: () => void;
  isZipping: boolean;
}

export const AgentArchitectureTab: React.FC<AgentArchitectureTabProps> = ({
  onDownloadZip,
  isZipping,
}) => {
  const [files, setFiles] = useState<ScaffoldFileEntry[]>([]);
  const [selectedPath, setSelectedPath] = useState<string>('sdd/prd.md');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'sdd' | 'skills' | 'agents'>('all');
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    fetch('/api/project/scaffold')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.files) && data.files.length > 0) {
          setFiles(data.files);
        }
      })
      .catch(() => {});
  }, []);

  const filteredFiles = useMemo(() => {
    return files.filter((f) => {
      if (categoryFilter === 'sdd' && !f.path.startsWith('sdd/')) return false;
      if (categoryFilter === 'skills' && !f.path.startsWith('.agents/skills/')) return false;
      if (
        categoryFilter === 'agents' &&
        !f.path.startsWith('.claude/') &&
        !f.path.startsWith('.gemini/') &&
        !['AGENTS.md', 'CLAUDE.md', 'GEMINI.md', '.mcp.json'].includes(f.path)
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return f.path.toLowerCase().includes(q) || f.content.toLowerCase().includes(q);
      }
      return true;
    });
  }, [files, categoryFilter, searchQuery]);

  const activeFile = useMemo(() => {
    return (
      files.find((f) => f.path === selectedPath) ||
      filteredFiles[0] ||
      null
    );
  }, [files, filteredFiles, selectedPath]);

  const handleCopyFile = () => {
    if (!activeFile) return;
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Architecture Header & Complete ZIP Bundle Download */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100">
            05. Agent قۇرۇلمىسى، Skills ۋە SDD (PRD / SPEC) ھۆججەتلەر مەركىزى
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            .agents/skills/* · .claude/* · .gemini/* · sdd/prd.md · sdd/spec.md · CLAUDE.md · GEMINI.md · AGENTS.md · .mcp.json
          </p>
        </div>

        <button
          type="button"
          onClick={onDownloadZip}
          disabled={isZipping}
          className="px-5 py-2.5 text-xs font-semibold bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          {isZipping ? 'ZIP قۇراشتۇرۇلۇۋاتىدۇ...' : 'بارلىق Agent + Skills + PRD/SPEC نى چۈشۈرۈش (.zip)'}
        </button>
      </div>

      {/* Main Split: Left 4 Columns File Tree | Right 8 Columns Live File Content Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <FolderTree className="w-4 h-4 text-amber-400" />
              پروژېكت مۇندەرىجىسى ({filteredFiles.length} ھۆججەت)
            </h3>
          </div>

          {/* Interactive Category Filter */}
          <div className="grid grid-cols-4 gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg text-xs">
            {[
              { id: 'all', label: 'ھەممىسى' },
              { id: 'sdd', label: 'PRD/SPEC' },
              { id: 'skills', label: 'Skills' },
              { id: 'agents', label: 'Agents' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id as 'all' | 'sdd' | 'skills' | 'agents')}
                className={`py-1.5 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 ${
                  categoryFilter === tab.id
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute right-3 top-2.5" />
            <input
              type="text"
              aria-label="ھۆججەت ئىزدەش"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ھۆججەت نامى ياكى مەزمۇنىنى ئىزدەش..."
              className="w-full rounded-lg bg-slate-950 border border-slate-800 pr-9 pl-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* File Tree List */}
          <div className="space-y-1 max-h-[540px] overflow-y-auto pr-1" dir="ltr">
            {filteredFiles.map((file) => {
              const isSelected = activeFile?.path === file.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-mono transition-colors flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-slate-800 text-amber-400 border border-amber-500/40'
                      : 'text-slate-300 hover:bg-slate-950'
                  }`}
                >
                  <span className="truncate">{file.path}</span>
                  <span className="text-[11px] text-slate-500 tabular-nums shrink-0">
                    {(file.sizeBytes / 1024).toFixed(1)} KB
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 8 Columns: File Inspector */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          {activeFile ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2" dir="ltr">
                  <FileCode className="w-4 h-4 text-amber-400" />
                  <span className="text-sm font-mono font-semibold text-slate-100">
                    my-project/{activeFile.path}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyFile}
                    className="px-3.5 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'كۆچۈرۈلدى' : 'مەزمۇننى كۆچۈرۈش'}
                  </button>
                </div>
              </div>

              <pre
                dir="auto"
                className="p-5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 leading-relaxed overflow-x-auto max-h-[600px] whitespace-pre-wrap"
              >
                <code>{activeFile.content}</code>
              </pre>
            </>
          ) : (
            <p className="text-xs text-slate-400 py-12 text-center">
              سول تەرەپتىكى مۇندەرىجىدىن ھۆججەت تاللاڭ.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
