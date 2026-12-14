import { useSiteData } from "../lib/data";
import type { AboutEvent, HygraphImagesBlock } from "../lib/types";
import { formatDate } from "../lib/utils";
import Layout from "../components/Layout";

const CATEGORY_ORDER = [
    "performance",
    "exhibition",
    "publications",
    "grants",
    "residencies",
    "education",
];

function normalizeBlocks(
    images?: HygraphImagesBlock | HygraphImagesBlock[] | null
): HygraphImagesBlock[] {
    if (!images) return [];
    return Array.isArray(images) ? images : [images];
}

function groupEventsByCategory(events: AboutEvent[]): Record<string, AboutEvent[]> {
    const grouped: Record<string, AboutEvent[]> = {};
    for (const ev of events) {
        const cat = (ev.category ?? "other").toLowerCase();
        if (!grouped[cat]) grouped[cat] = [];
        grouped[cat].push(ev);
    }
    // Sort each group by date descending
    for (const cat of Object.keys(grouped)) {
        grouped[cat].sort((a, b) => {
            const da = a.startDate ? new Date(a.startDate).getTime() : 0;
            const db = b.startDate ? new Date(b.startDate).getTime() : 0;
            return db - da;
        });
    }
    return grouped;
}

const toTime = (val: string | number | Date | null | undefined) => {
    if (!val) return null;
    const t = new Date(val).getTime();
    return Number.isNaN(t) ? null : t;
};

const getSortTime = (item: AboutEvent) => {
    const start = toTime(item.startDate);
    const end = toTime(item.endDate);

    // Ongoing: has a start date, no end date -> put at top in descending sort
    if (start !== null && end === null) return Infinity;

    // One-time event: no start date, has an end date -> sort by end date
    if (start === null && end !== null) return end;

    // Normal range or both present -> sort by start date (fallback to end)
    return start ?? end ?? -Infinity;
};

export default function About() {
    const { data, loading, error } = useSiteData();
    const about = data.abouts[0];
    const imageBlocks = normalizeBlocks(about?.images);
    const events = about?.events ?? [];
    const grouped = groupEventsByCategory(events);

    return (
        <Layout>
            <div>
                {loading && <div className="text-ink/60">Loading…</div>}
                {error && <div className="text-red-700">Failed to load content.</div>}
                <div className="flex flex-col gap-4 sm:grid sm:grid-cols-[30%_1fr] sm:gap-12">
                    {about && (
                        <div className="flex flex-col gap-6">
                            {about.description?.html && (
                                <div
                                    className="flex flex-col gap-1 text-sm text-ink/80"
                                    dangerouslySetInnerHTML={{ __html: about.description.html }}
                                />
                            )}

                            {imageBlocks.map((block, i) =>
                                (block.images ?? []).map((img, j) => (
                                    <img
                                        key={`${i}-${j}`}
                                        src={img.url}
                                        alt="Nelson Deus"
                                        className="w-full object-cover"
                                    />
                                )),
                            )}
                        </div>

                    )}
                    {events.length > 0 && (
                        <section className="flex flex-col gap-4 md:grid md:grid-cols-[1fr_1fr] md:gap-3">
                            {CATEGORY_ORDER.map((cat) => {
                                const list = grouped[cat];
                                if (!list || list.length === 0) return null;
                                return (
                                    <div key={cat} className="flex flex-col gap-2">
                                        <span className="font-bold uppercase">
                                            {cat}
                                        </span>
                                        <ul className="text-sm flex flex-col gap-4">
                                            {list.sort((a, b) => getSortTime(b) - getSortTime(a)).map((ev) => (
                                                <li key={ev.id} className="flex flex-col gap-1/2">
                                                    {ev.link ? (
                                                        <a href={ev.link ?? undefined} target="_blank" rel="noopener noreferrer" className="hover:underline underline-2 font-medium text-ink">{ev.name}</a>
                                                    ) : <span className="font-medium text-ink">{ev.name}</span>}
                                                    <span className="lowercase flex flex-rowtext-sm text-ink/60">
                                                        {ev.startDate && formatDate(ev.startDate)}
                                                        {ev.startDate && !ev.endDate ? " - now" : ""}
                                                        {ev.endDate && ev.startDate ? " - " : ""} {formatDate(ev.endDate)}
                                                    </span>
                                                    {ev.place && (
                                                        <div className="text-sm text-ink/70">{ev.place}</div>
                                                    )}
                                                    {ev.description && (
                                                        <div className="mt-1 text-xs text-ink/60">
                                                            {ev.description}
                                                        </div>
                                                    )}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                );
                            })}
                        </section>
                    )}</div>
            </div>
        </Layout >
    );
}