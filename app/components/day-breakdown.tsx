import { fmt } from "../lib/utils";
import { ChartDataPoint } from "../lib/stats";

export type DayBreakdownProps = {
  data: ChartDataPoint[];
};

export const DayBreakdown = ({ data }: DayBreakdownProps) => {
  return (
    <details className="group border border-gray-200 dark:border-gray-800">
      <summary className="flex cursor-pointer select-none items-center justify-between px-4 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-gray-400 hover:bg-gray-50 dark:text-gray-500 dark:hover:bg-gray-900">
        day by day
        <span className="text-gray-400 transition-transform group-open:rotate-180">
          ▾
        </span>
      </summary>

      <div className="overflow-x-auto border-t border-gray-200 dark:border-gray-800">
        <table className="w-full font-mono text-xs">
          <thead>
            <tr className="text-[10px] uppercase tracking-wider text-gray-400 dark:text-gray-500">
              <th className="px-4 py-2 text-left font-medium">date</th>
              <th className="px-4 py-2 text-right font-medium">farmer</th>
              <th className="px-4 py-2 text-right font-medium">mirror</th>
              <th className="px-4 py-2 text-right font-medium">lil gup needs</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => {
              const mirror = row["Mirror (divines)"];
              const farmer = row["Farmer"];
              const diff = farmer != null ? farmer - mirror : null;
              return (
                <tr
                  key={row.date}
                  className="border-t border-gray-100 hover:bg-gray-50 dark:border-gray-800/50 dark:hover:bg-gray-900/50"
                >
                  <td className="px-4 py-2 text-gray-500 dark:text-gray-400">
                    {row.date}
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums text-gray-900 dark:text-gray-100">
                    {fmt(farmer)}
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums text-gray-900 dark:text-gray-100">
                    {fmt(mirror)}
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums text-gray-500 dark:text-gray-400">
                    {diff == null
                      ? "—"
                      : diff > 0
                        ? `+${fmt(diff)} ahead`
                        : diff < 0
                          ? `${fmt(diff)} to go`
                          : "exactly there"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </details>
  );
};
