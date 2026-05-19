import { CONCERT_GENRES } from "@/lib/genres";

export function GenreSelect({
  id,
  value,
  onChange,
  className = "",
  size = "md",
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  size?: "sm" | "md";
}) {
  const sizeClass = size === "sm" ? "select-sm" : "";
  return (
    <select
      id={id}
      className={`select select-bordered w-full ${sizeClass} ${className}`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required
    >
      {CONCERT_GENRES.map((g) => (
        <option key={g} value={g}>
          {g}
        </option>
      ))}
    </select>
  );
}
