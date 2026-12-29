// Tableau comparatif simple (questions et articles) : lisible sur téléphone (défilement horizontal) et facile à
// reprendre pour Google et les assistants IA. La 1re colonne sert d'en-tête de ligne.
export type TableData = { caption: string; head: string[]; rows: string[][] };

// Largeur minimale selon le nombre de colonnes : 2 colonnes tiennent sur un téléphone, au-delà le tableau défile.
const MIN_W: Record<number, string> = { 2: "", 3: "min-w-[480px]" };

export function DataTable({ table, titleAs = "h2" }: { table: TableData; titleAs?: "h2" | "h3" }) {
  const Title = titleAs;
  return (
    <section className="mt-8">
      <Title className="text-xl font-semibold text-fg">{table.caption}</Title>
      <div className="mt-3 overflow-x-auto rounded-[16px] border border-white/10">
        <table className={`w-full border-collapse text-left text-[14.5px] leading-snug ${MIN_W[table.head.length] ?? "min-w-[600px]"}`}>
          <caption className="sr-only">{table.caption}</caption>
          <thead className="bg-white/[0.05] text-fg">
            <tr>{table.head.map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody className="text-fg-muted">
            {table.rows.map((r) => (
              <tr key={r[0]} className="border-t border-white/[0.07] align-top">
                {r.map((c, i) => (i === 0
                  ? <th key={i} scope="row" className="px-4 py-3 font-medium text-fg">{c}</th>
                  : <td key={i} className="px-4 py-3">{c}</td>))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.head.length > 2 && <p className="mt-2 text-xs text-fg-faint sm:hidden" aria-hidden="true">Fais glisser le tableau pour tout voir →</p>}
    </section>
  );
}
