import { ExternalLink, FileText } from 'lucide-react';

export default function SourceLinks({ sources = [] }) {
  if (!sources || sources.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 pt-3 border-t border-slate-200/80">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
        <FileText className="w-3.5 h-3.5 text-[#0F294A]" />
        <span>Official AU Bank Sources</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {sources.map((source) => (
          <a
            key={source.url}
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-[#0F294A] text-[#0F294A] hover:text-white border border-slate-200 hover:border-[#0F294A] text-xs font-medium transition-colors"
          >
            <span>{source.title}</span>
            {source.category && (
              <span className="text-[11px] opacity-70 group-hover:opacity-90">
                · {source.category}
              </span>
            )}
            <ExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100 shrink-0" />
          </a>
        ))}
      </div>
    </div>
  );
}
