export default function Footer() {
  return (
    <footer className="border-t border-slate-200/70 dark:border-slate-700/70 mt-auto">
      <div
        className="max-w-[1180px] mx-auto px-6 py-6 flex flex-col sm:flex-row items-center
                   justify-between gap-2 text-xs text-slate-500 dark:text-slate-400"
      >
        <p>DMV Waiting Line — a queue-management concept.</p>
        <p>
          © {new Date().getFullYear()} Corey Lang · Released under the{" "}
          <a
            href="https://opensource.org/licenses/MIT"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-slate-600 dark:text-slate-300
                       hover:text-blue-600 dark:hover:text-blue-400 underline underline-offset-2"
          >
            MIT License
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
