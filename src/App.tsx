import React, { useState } from 'react';
import JSZip from 'jszip';
import { TtsStudioTab } from './components/TtsStudioTab';
import {
  DEFAULT_OMNIVOICE_PROFILES,
  OmniVoiceCloningTab,
  type OmniVoiceProfile,
} from './components/OmniVoiceCloningTab';
import { VideoDubbingTab } from './components/VideoDubbingTab';
import { RemotionStudioTab } from './components/RemotionStudioTab';
import {
  AgentArchitectureTab,
  type ScaffoldFileEntry,
} from './components/AgentArchitectureTab';

type StudioTabId = 'tts' | 'omnivoice' | 'dubbing' | 'remotion' | 'architecture';

export default function App() {
  const [activeTab, setActiveTab] = useState<StudioTabId>('tts');
  const [voiceProfiles, setVoiceProfiles] = useState<OmniVoiceProfile[]>(
    DEFAULT_OMNIVOICE_PROFILES
  );
  const [selectedProfileId, setSelectedProfileId] = useState<string>(
    DEFAULT_OMNIVOICE_PROFILES[0].id
  );
  const [isZipping, setIsZipping] = useState<boolean>(false);

  const handleAddProfile = (profile: OmniVoiceProfile) => {
    setVoiceProfiles((prev) => [profile, ...prev]);
  };

  const handleDownloadFullProjectZip = async () => {
    setIsZipping(true);
    try {
      const res = await fetch('/api/project/scaffold');
      const data = await res.json();
      const files: ScaffoldFileEntry[] = Array.isArray(data.files) ? data.files : [];

      const zip = new JSZip();
      const rootFolder = zip.folder('my-project');

      if (rootFolder) {
        for (const f of files) {
          rootFolder.file(f.path, f.content);
        }
      }

      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'bulaq-studio-agent-sdd-scaffold.zip';
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 (Brand wordmark | 5 single-line nav links | 1 primary CTA) */}
      <header className="flex items-center justify-between gap-8 px-6 py-4 border-b border-slate-800 bg-slate-950/90 sticky top-0 z-30 backdrop-blur">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#studio-top"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('tts');
          }}
          className="text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0"
        >
          بۇلاق ستودىيەسى
        </a>

        {/* Zone 2: 5 clean single-line text navigation links */}
        <nav
          aria-label="ئاساسىي ستودىيە يولباشچىسى"
          className="flex items-center gap-6 text-sm font-medium text-slate-300 overflow-x-auto"
        >
          <a
            href="#tts"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('tts');
            }}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
              activeTab === 'tts'
                ? 'text-amber-400 border-amber-400 font-semibold'
                : 'border-transparent hover:text-white'
            }`}
          >
            ئاۋاز ھاسىل قىلىش
          </a>
          <a
            href="#omnivoice"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('omnivoice');
            }}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
              activeTab === 'omnivoice'
                ? 'text-amber-400 border-amber-400 font-semibold'
                : 'border-transparent hover:text-white'
            }`}
          >
            ئاۋاز كىلونلاش
          </a>
          <a
            href="#dubbing"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('dubbing');
            }}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
              activeTab === 'dubbing'
                ? 'text-amber-400 border-amber-400 font-semibold'
                : 'border-transparent hover:text-white'
            }`}
          >
            ۋىدىيو تەرجىمە
          </a>
          <a
            href="#remotion"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('remotion');
            }}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
              activeTab === 'remotion'
                ? 'text-amber-400 border-amber-400 font-semibold'
                : 'border-transparent hover:text-white'
            }`}
          >
            Remotion ۋىدىيو
          </a>
          <a
            href="#architecture"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('architecture');
            }}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
              activeTab === 'architecture'
                ? 'text-amber-400 border-amber-400 font-semibold'
                : 'border-transparent hover:text-white'
            }`}
          >
            Agent ۋە PRD/SPEC
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={handleDownloadFullProjectZip}
            disabled={isZipping}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-500 rounded-lg hover:bg-amber-400 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {isZipping ? 'تەييارلىنىۋاتىدۇ...' : 'Agent قۇرۇلمىسىنى چۈشۈرۈش'}
          </button>
        </div>
      </header>

      {/* Main Studio Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 space-y-6">
        {/* Studio Overview Header & Active Agent Skill Indicator */}
        <section className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800/80 pb-6">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs text-slate-400 flex flex-wrap items-center gap-2">
              <span>بۇلاق ستودىيەسى (Bulaq Studio)</span>
              <span aria-hidden="true">·</span>
              <span>ئۈرۈمچى ئۆلچەملىك تەلەپپۇزى ۋە فۇسھا ئەرەبچە</span>
              <span aria-hidden="true">·</span>
              <span>k2-fsa/OmniVoice</span>
              <span aria-hidden="true">·</span>
              <span>remotion-dev/remotion</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-100">
              ئەقلىي ياردەمچى ئارقىلىق ئاۋاز كىلونلاش، ۋىدىيو تەرجىمە قىلىش ۋە سىن ئىشلەپچىقىرىش سۇپىسى
            </h1>
          </div>

          {/* Interactive Workspace Module Switcher */}
          <div
            role="tablist"
            aria-label="ستودىيە بۆلەكلىرى"
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl"
          >
            {[
              { id: 'tts', label: '1. ئاۋاز ھاسىل قىلىش' },
              { id: 'omnivoice', label: '2. ئاۋاز كىلونلاش (OmniVoice)' },
              { id: 'dubbing', label: '3. ۋىدىيو تەرجىمە ۋە دۇبلىياژ' },
              { id: 'remotion', label: '4. Remotion ۋىدىيو ياساش' },
              { id: 'architecture', label: '5. Agent، Skills ۋە PRD/SPEC' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={activeTab === item.id}
                onClick={() => setActiveTab(item.id as StudioTabId)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === item.id
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>

        {/* Active Module Viewport */}
        {activeTab === 'tts' && <TtsStudioTab />}
        {activeTab === 'omnivoice' && (
          <OmniVoiceCloningTab
            profiles={voiceProfiles}
            selectedProfileId={selectedProfileId}
            onSelectProfile={setSelectedProfileId}
            onAddProfile={handleAddProfile}
          />
        )}
        {activeTab === 'dubbing' && (
          <VideoDubbingTab
            voiceProfiles={voiceProfiles}
            selectedProfileId={selectedProfileId}
            onSelectProfile={setSelectedProfileId}
          />
        )}
        {activeTab === 'remotion' && <RemotionStudioTab />}
        {activeTab === 'architecture' && (
          <AgentArchitectureTab
            onDownloadZip={handleDownloadFullProjectZip}
            isZipping={isZipping}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-900 px-6 py-4 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-4 max-w-7xl w-full mx-auto">
        <div>
          بۇلاق ستودىيەسى (Bulaq Studio) · 100% ساپ ئۇيغۇر تىلى ۋە فۇسھا ئەرەبچە ئاۋاز-سىن قۇرۇلۇشى
        </div>
        <div className="flex items-center gap-3 font-mono">
          <span>.agents/skills</span>
          <span aria-hidden="true">·</span>
          <span>.claude</span>
          <span aria-hidden="true">·</span>
          <span>.gemini</span>
          <span aria-hidden="true">·</span>
          <span>sdd/prd.md &amp; spec.md</span>
        </div>
      </footer>
    </div>
  );
}
