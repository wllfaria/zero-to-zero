export const Footer = () => {
  return (
    <footer className="w-full border-t border-gray-200 dark:border-gray-800">
      <p className="mx-auto max-w-5xl px-16 py-4 text-center font-mono text-[10px] uppercase tracking-wider text-gray-400 dark:text-gray-600">
        got a funny idea to add here? message me{" "}
        <a
          href="https://discord.com/users/434825571785244672"
          target="_blank"
          rel="noopener noreferrer"
          className="cursor-pointer underline decoration-gray-300 underline-offset-4 hover:text-gray-900 dark:decoration-gray-700 dark:hover:text-gray-200"
        >
          @4wiru
        </a>{" "}
        on discord
      </p>
    </footer>
  );
};
