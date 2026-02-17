import { Card } from "@/components/ui/card";

const items = [
  { title: "Marketing site", desc: "Composable landing pages, ready to swap sections." },
  { title: "Auth + session", desc: "Client sign-in → server session cookie (HttpOnly)." },
  { title: "Permissions", desc: "Firestore profile roles + perms, flexible over time." }
];

export default function Services() {
  return (
    <section id="services" className="border-b border-border/70">
      <div className="mx-auto w-full max-w-6xl px-6 py-14 md:py-20">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold tracking-tight">Starter modules</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            A clean baseline you can reuse across projects without fighting the stack.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {items.map((it) => (
            <Card key={it.title} className="p-5">
              <div className="text-sm font-medium">{it.title}</div>
              <div className="mt-2 text-sm text-muted-foreground">{it.desc}</div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}