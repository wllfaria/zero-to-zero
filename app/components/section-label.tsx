export type SectionLabelProps = {
  children: React.ReactNode;
};

export const SectionLabel = ({ children }: SectionLabelProps) => (
  <h2 className="pb-2 font-mono text-[11px] uppercase tracking-[0.2em] text-gray-400 dark:border-gray-800 dark:text-gray-500">
    {children}
  </h2>
);
