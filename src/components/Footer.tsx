interface FooterProps {
  ownerName: string;
  onNavigateAdmin: () => void;
}

export function Footer({ ownerName, onNavigateAdmin }: FooterProps) {
  return (
    <footer className="border-t border-zinc-200/80 bg-white py-8 text-sm text-zinc-600">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
        <p>
          &copy; {new Date().getFullYear()} {ownerName}
        </p>
        <div className="flex items-center gap-6">
          <a href="#Home" className="transition-colors hover:text-zinc-950">
            Back to top
          </a>
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="cursor-pointer transition-colors hover:text-zinc-950"
          >
            Admin
          </button>
        </div>
      </div>
    </footer>
  );
}
