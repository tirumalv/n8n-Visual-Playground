import React from 'react';

interface CodeBlockProps {
  data: any;
  title?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ data, title }) => {
  return (
    <div className="bg-[#1e1e1e] rounded-md overflow-hidden border border-[#333] h-full flex flex-col">
      {title && (
        <div className="bg-[#252526] px-4 py-2 text-xs font-mono text-gray-400 border-b border-[#333]">
          {title}
        </div>
      )}
      <div className="p-4 overflow-auto flex-1">
        <pre className="text-xs font-mono leading-relaxed text-[#d4d4d4]">
          {JSON.stringify(data, null, 2)}
        </pre>
      </div>
    </div>
  );
};
