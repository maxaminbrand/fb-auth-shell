import { Card } from "@/components/ui/card";

const features = [
  {
    title: "Server-side gating",
    desc: "Use requireAuth() and requireAdmin() in layouts to control access."
  },
  {
    title: "Professional shells",
    desc: "Topbar + collapsible sidebar + mobile drawer nav, animated with motion/react."
  },
  {
    title: "Radix wrappers only",
    desc: "Use /components/ui for buttons/inputs/sheets/menus — no raw form elements in pages."
  },
  {
    title: "Firebase all-in",
    desc: "Auth + Firestore + Storage wired via client/admin modules."
  }
];

export default function Features() {
  return (
    <section id="features" className="border-b border-border/70">
      <div className="mx-auto w-full max-w-6xl px-6 py-14 md:py-20">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold tracking-tight">Built for extension</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Clean seams for roles, permissions, shells, and UI composition.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {features.map((f) => (
            <Card key={f.title} className="p-5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-primary" />
                <div className="text-sm font-medium">{f.title}</div>
              </div>
              <div className="mt-2 text-sm text-muted-foreground">{f.desc}</div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}