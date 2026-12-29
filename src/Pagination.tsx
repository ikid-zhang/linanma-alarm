import { ChevronLeft, ChevronRight } from "lucide-react";
export default function Pagination({
  total,
  page,
  size,
  go,
  resize,
}: {
  total: number;
  page: number;
  size: number;
  go: (n: number) => void;
  resize: (n: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / size));
  const pageNumbers = Array.from({ length: pages }, (_, i) => i + 1).filter(
    (n) =>
      n === 1 ||
      n === pages ||
      Math.abs(n - page) <= 2 ||
      (page <= 4 && n <= 5) ||
      (page >= pages - 3 && n > pages - 5),
  );
  return (
    <footer>
      共 {total} 条
      <select
        value={size}
        aria-label="每页条数"
        onChange={(e) => {
          resize(+e.target.value);
          go(1);
        }}
      >
        {[10, 20, 50].map((n) => (
          <option key={n} value={n}>
            {n} 条/页
          </option>
        ))}
      </select>
      <button disabled={page === 1} onClick={() => go(page - 1)}>
        <ChevronLeft size={15} />
      </button>
      {pageNumbers.map((n, i) => (
        <div className="flex items-center gap-2" key={n}>
          {n - pageNumbers[i - 1] > 1 && "···"}
          <button className={n === page ? "primary" : ""} onClick={() => go(n)}>
            {n}
          </button>
        </div>
      ))}
      <button disabled={page === pages} onClick={() => go(page + 1)}>
        <ChevronRight size={15} />
      </button>
      前往
      <input
        key={page}
        type="number"
        defaultValue={page}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
        onBlur={(e) => {
          const n = Math.min(pages, Math.max(1, Math.floor(+e.target.value)));
          go(n);
          e.target.value = String(n);
        }}
      />
      页
    </footer>
  );
}
