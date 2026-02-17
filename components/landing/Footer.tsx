export default function Footer() {
  return (
    <footer>
      <div className="mx-auto w-full max-w-6xl px-6 py-10">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="text-sm font-medium">Next Starter</div>
          <div className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} • Built with Next.js 16 + Tailwind v4
          </div>
        </div>
      </div>
    </footer>
  );
}