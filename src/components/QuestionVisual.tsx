import type {
  BoxVisual,
  ConeVisual,
  DerivativeGraphVisual,
  GridVisual,
  ParabolaVisual,
  PyramidVisual,
  QuestionVisual as QuestionVisualModel,
  TableVisual,
  VariationTableVisual,
  WeightedGraphVisual,
} from '../types/exam';
import { MathText } from './MathText';

interface QuestionVisualProps {
  visual: QuestionVisualModel;
  className?: string;
}

function renderCaption(caption?: string) {
  if (!caption) return null;
  return (
    <figcaption className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
      <MathText content={caption} />
    </figcaption>
  );
}

function TableRenderer({ visual }: { visual: TableVisual }) {
  return (
    <figure className="my-3">
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-700/80 dark:bg-slate-900/60">
        <table className="w-full border-collapse text-center text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-700/80 dark:bg-slate-950/70">
              {visual.headers.map((header, idx) => (
                <th
                  key={`h-${idx}`}
                  scope="col"
                  className="border-r border-slate-200 px-3 py-2 font-semibold text-slate-700 last:border-r-0 dark:border-slate-700/80 dark:text-slate-200"
                >
                  <MathText content={header} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80">
            {visual.rows.map((row, rowIdx) => (
              <tr
                key={`r-${rowIdx}`}
                className="bg-white dark:bg-slate-900/40"
              >
                {row.map((cell, cellIdx) => (
                  <td
                    key={`c-${rowIdx}-${cellIdx}`}
                    className={`border-r border-slate-200 px-3 py-2 last:border-r-0 dark:border-slate-700/80 ${
                      cellIdx === 0
                        ? 'bg-slate-50/70 font-semibold text-slate-800 dark:bg-slate-950/40 dark:text-slate-200'
                        : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <MathText content={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {renderCaption(visual.caption)}
    </figure>
  );
}

function VariationTableRenderer({ visual }: { visual: VariationTableVisual }) {
  const [xLabel, derivLabel, funcLabel] = visual.rowLabels ?? [
    '$x$',
    "$f'(x)$",
    '$f(x)$',
  ];
  const n = visual.xValues.length;
  const totalDataCols = Math.max(1, 2 * n - 1);

  const alignClass = (pos: 'top' | 'mid' | 'bottom') => {
    if (pos === 'top') return 'items-start pt-1.5';
    if (pos === 'bottom') return 'items-end pb-1.5';
    return 'items-center';
  };

  return (
    <figure className="my-3">
      <div
        role="img"
        aria-label={visual.caption ?? 'Bảng biến thiên của hàm số'}
        className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-700/80 dark:bg-slate-900/60"
      >
        <table className="w-full min-w-[360px] border-collapse text-center text-xs sm:text-sm">
          <tbody>
            {/* Row 1: x */}
            <tr className="border-b border-slate-200 dark:border-slate-700/80">
              <th
                scope="row"
                className="w-16 border-r border-slate-200 bg-slate-50 px-2.5 py-2 font-semibold text-slate-800 dark:border-slate-700/80 dark:bg-slate-950/70 dark:text-slate-200"
              >
                <MathText content={xLabel} />
              </th>
              {Array.from({ length: totalDataCols }).map((_, colIdx) => {
                const isPointCol = colIdx % 2 === 0;
                const ptIdx = Math.floor(colIdx / 2);
                return (
                  <td
                    key={`x-${colIdx}`}
                    className={`px-1.5 py-2 font-medium text-slate-800 dark:text-slate-100 ${
                      isPointCol ? 'w-12' : 'min-w-[54px]'
                    }`}
                  >
                    {isPointCol ? (
                      <MathText content={visual.xValues[ptIdx] ?? ''} />
                    ) : null}
                  </td>
                );
              })}
            </tr>

            {/* Row 2: f'(x) */}
            <tr className="border-b border-slate-200 dark:border-slate-700/80">
              <th
                scope="row"
                className="border-r border-slate-200 bg-slate-50 px-2.5 py-2 font-semibold text-slate-800 dark:border-slate-700/80 dark:bg-slate-950/70 dark:text-slate-200"
              >
                <MathText content={derivLabel} />
              </th>
              {Array.from({ length: totalDataCols }).map((_, colIdx) => {
                const isPointCol = colIdx % 2 === 0;
                const idx = Math.floor(colIdx / 2);

                if (isPointCol) {
                  const isInterior = idx > 0 && idx < n - 1;
                  const zeroVal = isInterior
                    ? visual.derivativeZeros
                      ? visual.derivativeZeros[idx - 1]
                      : '0'
                    : null;

                  if (zeroVal === '||') {
                    return (
                      <td key={`d-${colIdx}`} className="px-1 py-0">
                        <div className="mx-auto flex h-9 w-2 justify-between">
                          <span className="h-full w-px bg-slate-600 dark:bg-slate-300" />
                          <span className="h-full w-px bg-slate-600 dark:bg-slate-300" />
                        </div>
                      </td>
                    );
                  }

                  return (
                    <td
                      key={`d-${colIdx}`}
                      className="px-1.5 py-2 font-mono font-semibold text-slate-700 dark:text-slate-200"
                    >
                      {zeroVal ? <MathText content={zeroVal} /> : null}
                    </td>
                  );
                }

                const sign = visual.derivativeSigns[idx] ?? '';
                return (
                  <td
                    key={`d-${colIdx}`}
                    className="px-1.5 py-2 font-mono text-sm font-bold text-blue-700 dark:text-blue-400"
                  >
                    <MathText content={sign} />
                  </td>
                );
              })}
            </tr>

            {/* Row 3: f(x) */}
            <tr>
              <th
                scope="row"
                className="border-r border-slate-200 bg-slate-50 px-2.5 py-2 font-semibold text-slate-800 dark:border-slate-700/80 dark:bg-slate-950/70 dark:text-slate-200"
              >
                <MathText content={funcLabel} />
              </th>
              {Array.from({ length: totalDataCols }).map((_, colIdx) => {
                const isPointCol = colIdx % 2 === 0;
                const idx = Math.floor(colIdx / 2);

                if (isPointCol) {
                  const item = visual.fValues[idx];
                  const isDiscont =
                    idx > 0 &&
                    idx < n - 1 &&
                    visual.derivativeZeros?.[idx - 1] === '||';
                  return (
                    <td key={`f-${colIdx}`} className="h-24 p-0 align-top">
                      <div
                        className={`flex h-24 justify-center px-1 text-slate-900 dark:text-slate-100 ${alignClass(
                          item?.position ?? 'mid',
                        )}`}
                      >
                        {isDiscont && (!item || item.value === '||') ? (
                          <div className="flex h-full w-2 justify-between">
                            <span className="h-full w-px bg-slate-600 dark:bg-slate-300" />
                            <span className="h-full w-px bg-slate-600 dark:bg-slate-300" />
                          </div>
                        ) : (
                          <span className="whitespace-nowrap font-medium">
                            <MathText content={item?.value ?? ''} />
                          </span>
                        )}
                      </div>
                    </td>
                  );
                }

                const dir = visual.arrows[idx] ?? 'up';
                const y1 = dir === 'up' ? 68 : 16;
                const y2 = dir === 'up' ? 16 : 68;
                const headPath =
                  dir === 'up'
                    ? 'M 62 18 L 72 16 L 68 26'
                    : 'M 62 66 L 72 68 L 68 58';

                return (
                  <td key={`f-${colIdx}`} className="h-24 p-0 align-middle">
                    <svg
                      viewBox="0 0 80 84"
                      className="mx-auto h-24 w-full min-w-[48px] max-w-[96px]"
                      aria-hidden="true"
                    >
                      <line
                        x1="8"
                        y1={y1}
                        x2="71"
                        y2={y2}
                        className="stroke-blue-600 dark:stroke-blue-400"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <path
                        d={headPath}
                        fill="none"
                        className="stroke-blue-600 dark:stroke-blue-400"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
      {renderCaption(visual.caption)}
    </figure>
  );
}

function ConeRenderer({ visual }: { visual: ConeVisual }) {
  return (
    <figure className="my-3 flex flex-col items-center">
      <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
        <svg
          viewBox="0 0 260 210"
          role="img"
          aria-label={
            visual.caption ??
            `Hình nón có bán kính đáy ${visual.radiusLabel} và chiều cao ${visual.heightLabel}`
          }
          className="h-auto w-full max-w-[240px]"
        >
          {/* Subtle cone body fill */}
          <path
            d="M 130 28 L 56 156 A 74 22 0 0 0 204 156 Z"
            className="fill-blue-500/8 dark:fill-blue-400/12"
          />
          {/* Back half of base ellipse (dashed) */}
          <path
            d="M 56 156 A 74 22 0 0 1 204 156"
            fill="none"
            className="stroke-slate-400 dark:stroke-slate-500"
            strokeWidth="1.6"
            strokeDasharray="5 4"
          />
          {/* Front half of base ellipse (solid) */}
          <path
            d="M 56 156 A 74 22 0 0 0 204 156"
            fill="none"
            className="stroke-slate-800 dark:stroke-slate-200"
            strokeWidth="2"
          />
          {/* Slant edges */}
          <line
            x1="130"
            y1="28"
            x2="56"
            y2="156"
            className="stroke-slate-800 dark:stroke-slate-200"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="130"
            y1="28"
            x2="204"
            y2="156"
            className="stroke-slate-800 dark:stroke-slate-200"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Height SO */}
          <line
            x1="130"
            y1="28"
            x2="130"
            y2="156"
            className="stroke-blue-600 dark:stroke-blue-400"
            strokeWidth="1.8"
            strokeDasharray="5 4"
          />
          {/* Radius OB */}
          <line
            x1="130"
            y1="156"
            x2="204"
            y2="156"
            className="stroke-teal-600 dark:stroke-teal-400"
            strokeWidth="1.8"
            strokeDasharray="5 4"
          />
          {/* Right angle symbol at O */}
          <path
            d="M 130 146 L 140 146 L 140 156"
            fill="none"
            className="stroke-slate-600 dark:stroke-slate-400"
            strokeWidth="1.4"
          />
          {/* Points S and O */}
          <circle
            cx="130"
            cy="28"
            r="3"
            className="fill-slate-800 dark:fill-slate-100"
          />
          <circle
            cx="130"
            cy="156"
            r="3"
            className="fill-slate-800 dark:fill-slate-100"
          />
          {/* Labels */}
          <text
            x="130"
            y="18"
            textAnchor="middle"
            className="fill-slate-900 text-xs font-bold dark:fill-slate-100"
          >
            S
          </text>
          <text
            x="120"
            y="168"
            textAnchor="end"
            className="fill-slate-900 text-xs font-bold dark:fill-slate-100"
          >
            O
          </text>
          <text
            x="122"
            y="100"
            textAnchor="end"
            className="fill-blue-700 font-mono text-xs font-semibold dark:fill-blue-300"
          >
            {visual.heightLabel}
          </text>
          <text
            x="167"
            y="150"
            textAnchor="middle"
            className="fill-teal-700 font-mono text-xs font-semibold dark:fill-teal-300"
          >
            {visual.radiusLabel}
          </text>
          {visual.slantLabel && (
            <text
              x="182"
              y="88"
              textAnchor="start"
              className="fill-slate-700 font-mono text-xs font-semibold dark:fill-slate-300"
            >
              {visual.slantLabel}
            </text>
          )}
        </svg>
      </div>
      {renderCaption(visual.caption)}
    </figure>
  );
}

function ParabolaRenderer({ visual }: { visual: ParabolaVisual }) {
  return (
    <figure className="my-3 flex flex-col items-center">
      <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
        <svg
          viewBox="0 0 280 192"
          role="img"
          aria-label={
            visual.caption ??
            `Vòm Parabol chiều rộng ${visual.widthLabel}, chiều cao ${visual.heightLabel}`
          }
          className="h-auto w-full max-w-[260px]"
        >
          {/* Arch fill */}
          <path
            d="M 42 146 Q 140 -78 238 146 Z"
            className="fill-blue-500/10 dark:fill-blue-400/14"
          />
          {/* Ground line */}
          <line
            x1="24"
            y1="146"
            x2="256"
            y2="146"
            className="stroke-slate-500 dark:stroke-slate-500"
            strokeWidth="1.5"
          />
          {/* Parabolic arch curve (vertex exactly at (140, 34)) */}
          <path
            d="M 42 146 Q 140 -78 238 146"
            fill="none"
            className="stroke-slate-800 dark:stroke-slate-100"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Dashed vertical height */}
          <line
            x1="140"
            y1="34"
            x2="140"
            y2="146"
            className="stroke-blue-600 dark:stroke-blue-400"
            strokeWidth="1.8"
            strokeDasharray="5 4"
          />
          {/* Right-angle marker */}
          <path
            d="M 140 136 L 150 136 L 150 146"
            fill="none"
            className="stroke-slate-600 dark:stroke-slate-400"
            strokeWidth="1.3"
          />
          {/* Width dimension line */}
          <line
            x1="44"
            y1="168"
            x2="236"
            y2="168"
            className="stroke-teal-600 dark:stroke-teal-400"
            strokeWidth="1.6"
          />
          <path
            d="M 50 164 L 42 168 L 50 172 M 230 164 L 238 168 L 230 172"
            fill="none"
            className="stroke-teal-600 dark:stroke-teal-400"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Key points */}
          <circle
            cx="42"
            cy="146"
            r="3"
            className="fill-slate-800 dark:fill-slate-100"
          />
          <circle
            cx="238"
            cy="146"
            r="3"
            className="fill-slate-800 dark:fill-slate-100"
          />
          <circle
            cx="140"
            cy="34"
            r="3"
            className="fill-blue-600 dark:fill-blue-400"
          />
          {/* Labels */}
          <text
            x="34"
            y="142"
            textAnchor="end"
            className="fill-slate-800 text-xs font-bold dark:fill-slate-200"
          >
            A
          </text>
          <text
            x="246"
            y="142"
            textAnchor="start"
            className="fill-slate-800 text-xs font-bold dark:fill-slate-200"
          >
            B
          </text>
          <text
            x="148"
            y="95"
            textAnchor="start"
            className="fill-blue-700 font-mono text-xs font-semibold dark:fill-blue-300"
          >
            {visual.heightLabel}
          </text>
          <text
            x="140"
            y="185"
            textAnchor="middle"
            className="fill-teal-700 font-mono text-xs font-semibold dark:fill-teal-300"
          >
            {visual.widthLabel}
          </text>
        </svg>
      </div>
      {renderCaption(visual.caption)}
    </figure>
  );
}

function PyramidRenderer({ visual }: { visual: PyramidVisual }) {
  return (
    <figure className="my-3 flex flex-col items-center">
      <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
        <svg
          viewBox="0 0 280 220"
          role="img"
          aria-label={
            visual.caption ?? 'Hình chóp S.ABCD có cạnh bên SA vuông góc đáy'
          }
          className="h-auto w-full max-w-[260px]"
        >
          {/* Base fill */}
          <polygon
            points="96,134 52,184 186,184 230,134"
            className="fill-blue-500/8 dark:fill-blue-400/12"
          />
          {/* Hidden edges (SA, AB, AD) */}
          <line
            x1="96"
            y1="30"
            x2="96"
            y2="134"
            className="stroke-blue-600 dark:stroke-blue-400"
            strokeWidth="1.8"
            strokeDasharray="5 4"
          />
          <line
            x1="96"
            y1="134"
            x2="52"
            y2="184"
            className="stroke-slate-400 dark:stroke-slate-500"
            strokeWidth="1.6"
            strokeDasharray="5 4"
          />
          <line
            x1="96"
            y1="134"
            x2="230"
            y2="134"
            className="stroke-slate-400 dark:stroke-slate-500"
            strokeWidth="1.6"
            strokeDasharray="5 4"
          />
          {/* Right angle symbol between SA and AD */}
          <path
            d="M 96 123 L 107 123 L 107 134"
            fill="none"
            className="stroke-slate-600 dark:stroke-slate-400"
            strokeWidth="1.4"
          />
          {/* Visible edges */}
          <polygon
            points="96,30 52,184 186,184 230,134"
            fill="none"
            className="stroke-slate-800 dark:stroke-slate-200"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <line
            x1="96"
            y1="30"
            x2="186"
            y2="184"
            className="stroke-slate-800 dark:stroke-slate-200"
            strokeWidth="2"
          />
          {/* Vertex dots */}
          {[
            [96, 30],
            [96, 134],
            [52, 184],
            [186, 184],
            [230, 134],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r="2.8"
              className="fill-slate-800 dark:fill-slate-100"
            />
          ))}
          {/* Vertex labels */}
          <text
            x="96"
            y="20"
            textAnchor="middle"
            className="fill-slate-900 text-xs font-bold dark:fill-slate-100"
          >
            S
          </text>
          <text
            x="105"
            y="148"
            className="fill-slate-800 text-xs font-bold dark:fill-slate-200"
          >
            A
          </text>
          <text
            x="40"
            y="194"
            textAnchor="middle"
            className="fill-slate-900 text-xs font-bold dark:fill-slate-100"
          >
            B
          </text>
          <text
            x="194"
            y="196"
            textAnchor="start"
            className="fill-slate-900 text-xs font-bold dark:fill-slate-100"
          >
            C
          </text>
          <text
            x="240"
            y="138"
            textAnchor="start"
            className="fill-slate-900 text-xs font-bold dark:fill-slate-100"
          >
            D
          </text>
          {visual.heightLabel && (
            <text
              x="89"
              y="88"
              textAnchor="end"
              className="fill-blue-700 font-mono text-xs font-semibold dark:fill-blue-300"
            >
              {visual.heightLabel}
            </text>
          )}
          {visual.baseLabel && (
            <text
              x="119"
              y="204"
              textAnchor="middle"
              className="fill-teal-700 font-mono text-xs font-semibold dark:fill-teal-300"
            >
              {visual.baseLabel}
            </text>
          )}
        </svg>
      </div>
      {renderCaption(visual.caption)}
    </figure>
  );
}

function BoxRenderer({ visual }: { visual: BoxVisual }) {
  return (
    <figure className="my-3 flex flex-col items-center">
      <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
        <svg
          viewBox="0 0 280 220"
          role="img"
          aria-label={visual.caption ?? visual.label ?? "Hình hộp ABCD.A'B'C'D'"}
          className="h-auto w-full max-w-[260px]"
        >
          {/* Subtle top & front face fills */}
          <polygon
            points="86,48 48,86 188,86 226,48"
            className="fill-blue-500/10 dark:fill-blue-400/14"
          />
          <polygon
            points="48,86 188,86 188,182 48,182"
            className="fill-blue-500/5 dark:fill-blue-400/8"
          />
          {/* Hidden edges (AA', AB, AD) */}
          <line
            x1="86"
            y1="48"
            x2="86"
            y2="144"
            className="stroke-slate-400 dark:stroke-slate-500"
            strokeWidth="1.6"
            strokeDasharray="5 4"
          />
          <line
            x1="86"
            y1="144"
            x2="48"
            y2="182"
            className="stroke-slate-400 dark:stroke-slate-500"
            strokeWidth="1.6"
            strokeDasharray="5 4"
          />
          <line
            x1="86"
            y1="144"
            x2="226"
            y2="144"
            className="stroke-slate-400 dark:stroke-slate-500"
            strokeWidth="1.6"
            strokeDasharray="5 4"
          />
          {/* Top face */}
          <polygon
            points="86,48 48,86 188,86 226,48"
            fill="none"
            className="stroke-slate-800 dark:stroke-slate-200"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Front & right visible edges */}
          <path
            d="M 48 86 L 48 182 L 188 182 L 226 144 L 226 48 M 188 86 L 188 182"
            fill="none"
            className="stroke-slate-800 dark:stroke-slate-200"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Labels */}
          <text
            x="84"
            y="39"
            textAnchor="middle"
            className="fill-slate-900 text-xs font-bold dark:fill-slate-100"
          >
            A&apos;
          </text>
          <text
            x="36"
            y="88"
            textAnchor="end"
            className="fill-slate-900 text-xs font-bold dark:fill-slate-100"
          >
            B&apos;
          </text>
          <text
            x="194"
            y="97"
            textAnchor="start"
            className="fill-slate-900 text-xs font-bold dark:fill-slate-100"
          >
            C&apos;
          </text>
          <text
            x="234"
            y="48"
            textAnchor="start"
            className="fill-slate-900 text-xs font-bold dark:fill-slate-100"
          >
            D&apos;
          </text>
          <text
            x="94"
            y="141"
            className="fill-slate-700 text-xs font-bold dark:fill-slate-300"
          >
            A
          </text>
          <text
            x="38"
            y="194"
            textAnchor="middle"
            className="fill-slate-900 text-xs font-bold dark:fill-slate-100"
          >
            B
          </text>
          <text
            x="192"
            y="196"
            textAnchor="start"
            className="fill-slate-900 text-xs font-bold dark:fill-slate-100"
          >
            C
          </text>
          <text
            x="236"
            y="148"
            textAnchor="start"
            className="fill-slate-900 text-xs font-bold dark:fill-slate-100"
          >
            D
          </text>
          {visual.dimensions?.length && (
            <text
              x="118"
              y="199"
              textAnchor="middle"
              className="fill-teal-700 font-mono text-xs font-semibold dark:fill-teal-300"
            >
              {visual.dimensions.length}
            </text>
          )}
          {visual.dimensions?.width && (
            <text
              x="216"
              y="174"
              textAnchor="start"
              className="fill-teal-700 font-mono text-xs font-semibold dark:fill-teal-300"
            >
              {visual.dimensions.width}
            </text>
          )}
          {visual.dimensions?.height && (
            <text
              x="40"
              y="138"
              textAnchor="end"
              className="fill-blue-700 font-mono text-xs font-semibold dark:fill-blue-300"
            >
              {visual.dimensions.height}
            </text>
          )}
        </svg>
      </div>
      {renderCaption(visual.caption ?? visual.label)}
    </figure>
  );
}

function DerivativeGraphRenderer({
  visual,
}: {
  visual: DerivativeGraphVisual;
}) {
  const sortedIndices = [0, 1, 2].sort(
    (a, b) => visual.roots[a] - visual.roots[b],
  );
  const r = sortedIndices.map((i) => visual.roots[i]);
  const labels = sortedIndices.map((i) => visual.rootLabels[i]);

  const span = Math.max(2, r[2] - r[0]);
  const pad = span * 0.28;
  const xMin = Math.min(r[0] - pad, -0.6);
  const xMax = Math.max(r[2] + pad, 0.6);

  const svgLeft = 34;
  const svgRight = 296;
  const axisY = 106;
  const maxAmp = 62;

  const mapX = (x: number) =>
    svgLeft + ((x - xMin) / (xMax - xMin)) * (svgRight - svgLeft);

  const sign = visual.startsNegative === false ? -1 : 1;
  const evalPoly = (x: number) =>
    sign * (x - r[0]) * (x - r[1]) * (x - r[2]);

  const sampleCount = 96;
  const rawPts: { x: number; y: number }[] = [];
  let maxAbs = 1e-6;
  for (let i = 0; i <= sampleCount; i++) {
    const t = i / sampleCount;
    const x = xMin + t * (xMax - xMin);
    const y = evalPoly(x);
    rawPts.push({ x, y });
    if (Math.abs(y) > maxAbs) maxAbs = Math.abs(y);
  }

  // Clamp scale around interior extrema so curve stays crisp inside viewBox
  const pathPoints = rawPts
    .map((pt) => {
      const sx = mapX(pt.x);
      const sy = axisY - (pt.y / maxAbs) * maxAmp;
      return `${sx.toFixed(1)},${sy.toFixed(1)}`;
    })
    .join(' ');

  const originX = mapX(0);

  return (
    <figure className="my-3 flex flex-col items-center">
      <div className="w-full max-w-[360px] rounded-xl border border-slate-200/90 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
        <svg
          viewBox="0 0 320 200"
          role="img"
          aria-label={
            visual.caption ??
            `Đồ thị ${visual.curveLabel ?? "y = f'(x)"} cắt trục hoành tại ${labels.join(', ')}`
          }
          className="h-auto w-full"
        >
          {/* Ox axis */}
          <line
            x1="18"
            y1={axisY}
            x2="306"
            y2={axisY}
            className="stroke-slate-600 dark:stroke-slate-400"
            strokeWidth="1.5"
          />
          <path
            d={`M 300 ${axisY - 4} L 308 ${axisY} L 300 ${axisY + 4}`}
            fill="none"
            className="stroke-slate-600 dark:stroke-slate-400"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="306"
            y={axisY + 16}
            textAnchor="end"
            className="fill-slate-700 text-xs font-semibold italic dark:fill-slate-300"
          >
            x
          </text>

          {/* Oy axis */}
          <line
            x1={originX}
            y1="184"
            x2={originX}
            y2="16"
            className="stroke-slate-600 dark:stroke-slate-400"
            strokeWidth="1.5"
          />
          <path
            d={`M ${originX - 4} 22 L ${originX} 14 L ${originX + 4} 22`}
            fill="none"
            className="stroke-slate-600 dark:stroke-slate-400"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x={originX + 8}
            y="22"
            className="fill-slate-700 text-xs font-semibold italic dark:fill-slate-300"
          >
            y
          </text>
          <text
            x={originX - 8}
            y={axisY + 15}
            textAnchor="end"
            className="fill-slate-600 text-[11px] font-medium dark:fill-slate-400"
          >
            O
          </text>

          {/* Curve y = f'(x) */}
          <polyline
            points={pathPoints}
            fill="none"
            className="stroke-blue-600 dark:stroke-blue-400"
            strokeWidth="2.4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Root markers */}
          {r.map((rootVal, idx) => {
            const rx = mapX(rootVal);
            const labelAbove = idx % 2 === 1;
            const isNearOrigin = Math.abs(rootVal) < 1e-6;
            return (
              <g key={`root-${idx}`}>
                <circle
                  cx={rx}
                  cy={axisY}
                  r="3.5"
                  className="fill-rose-600 dark:fill-rose-400"
                />
                {!isNearOrigin && (
                  <text
                    x={rx}
                    y={labelAbove ? axisY - 10 : axisY + 18}
                    textAnchor="middle"
                    className="fill-slate-900 font-mono text-xs font-bold dark:fill-slate-100"
                  >
                    {labels[idx]}
                  </text>
                )}
              </g>
            );
          })}

          {/* Curve label */}
          <text
            x="298"
            y="30"
            textAnchor="end"
            className="fill-blue-700 font-mono text-xs font-semibold dark:fill-blue-300"
          >
            {visual.curveLabel ?? "y = f'(x)"}
          </text>
        </svg>
      </div>
      {renderCaption(visual.caption)}
    </figure>
  );
}

function GridRenderer({ visual }: { visual: GridVisual }) {
  const cols = Math.max(1, Math.min(12, Math.floor(visual.cols)));
  const rows = Math.max(1, Math.min(12, Math.floor(visual.rows)));
  const cell = 30;
  const padX = 28;
  const padY = 24;
  const gridW = cols * cell;
  const gridH = rows * cell;
  const viewW = gridW + padX * 2;
  const viewH = gridH + padY * 2;

  return (
    <figure className="my-3 flex flex-col items-center">
      <div className="max-w-full overflow-x-auto rounded-xl border border-slate-200/90 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
        <svg
          viewBox={`0 0 ${viewW} ${viewH}`}
          role="img"
          aria-label={visual.caption ?? `Lưới ô vuông kích thước ${cols} × ${rows}`}
          style={{ maxWidth: `${Math.max(220, viewW)}px` }}
          className="h-auto w-full"
        >
          <rect
            x={padX}
            y={padY}
            width={gridW}
            height={gridH}
            className="fill-white stroke-slate-700 dark:fill-slate-900 dark:stroke-slate-300"
            strokeWidth="1.8"
          />
          {Array.from({ length: cols - 1 }).map((_, idx) => {
            const x = padX + (idx + 1) * cell;
            return (
              <line
                key={`v-${idx}`}
                x1={x}
                y1={padY}
                x2={x}
                y2={padY + gridH}
                className="stroke-slate-300 dark:stroke-slate-700"
                strokeWidth="1.2"
              />
            );
          })}
          {Array.from({ length: rows - 1 }).map((_, idx) => {
            const y = padY + (idx + 1) * cell;
            return (
              <line
                key={`h-${idx}`}
                x1={padX}
                y1={y}
                x2={padX + gridW}
                y2={y}
                className="stroke-slate-300 dark:stroke-slate-700"
                strokeWidth="1.2"
              />
            );
          })}
          {visual.startLabel && (
            <g>
              <circle
                cx={padX}
                cy={padY + gridH}
                r="4"
                className="fill-teal-600 dark:fill-teal-400"
              />
              <text
                x={padX - 8}
                y={padY + gridH + 14}
                textAnchor="end"
                className="fill-teal-700 text-xs font-bold dark:fill-teal-300"
              >
                {visual.startLabel}
              </text>
            </g>
          )}
          {visual.endLabel && (
            <g>
              <circle
                cx={padX + gridW}
                cy={padY}
                r="4"
                className="fill-blue-600 dark:fill-blue-400"
              />
              <text
                x={padX + gridW + 8}
                y={padY - 4}
                textAnchor="start"
                className="fill-blue-700 text-xs font-bold dark:fill-blue-300"
              >
                {visual.endLabel}
              </text>
            </g>
          )}
        </svg>
      </div>
      {renderCaption(visual.caption)}
    </figure>
  );
}

function WeightedGraphRenderer({ visual }: { visual: WeightedGraphVisual }) {
  const coords: [number, number][] = [
    [68, 50], // vertices[0]: top-left
    [232, 50], // vertices[1]: top-right
    [232, 168], // vertices[2]: bottom-right
    [68, 168], // vertices[3]: bottom-left
  ];

  const posMap = new Map<string, { idx: number; x: number; y: number }>();
  visual.vertices.forEach((name, idx) => {
    posMap.set(name, { idx, x: coords[idx][0], y: coords[idx][1] });
  });

  return (
    <figure className="my-3 flex flex-col items-center">
      <div className="w-full max-w-[320px] rounded-xl border border-slate-200/90 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
        <svg
          viewBox="0 0 300 218"
          role="img"
          aria-label={
            visual.caption ??
            `Đồ thị trọng số gồm 4 đỉnh ${visual.vertices.join(', ')}`
          }
          className="h-auto w-full"
        >
          {/* Edges */}
          {visual.edges.map((edge, idx) => {
            const raw1 = posMap.get(edge.from);
            const raw2 = posMap.get(edge.to);
            if (!raw1 || !raw2) return null;

            const [p1, p2] = raw1.idx < raw2.idx ? [raw1, raw2] : [raw2, raw1];
            const isDiagonal = Math.abs(p1.idx - p2.idx) === 2;
            const t = isDiagonal ? 0.34 : 0.5;
            const lx = p1.x + (p2.x - p1.x) * t;
            const ly = p1.y + (p2.y - p1.y) * t;
            const badgeW = Math.max(24, edge.weight.length * 8 + 10);

            return (
              <g key={`e-${idx}`}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  className="stroke-slate-600 dark:stroke-slate-400"
                  strokeWidth="1.8"
                />
                <rect
                  x={lx - badgeW / 2}
                  y={ly - 10}
                  width={badgeW}
                  height="20"
                  rx="6"
                  className="fill-white stroke-slate-200 dark:fill-slate-900 dark:stroke-slate-700"
                  strokeWidth="1"
                />
                <text
                  x={lx}
                  y={ly + 4}
                  textAnchor="middle"
                  className="fill-teal-700 font-mono text-xs font-bold dark:fill-teal-300"
                >
                  {edge.weight}
                </text>
              </g>
            );
          })}

          {/* Vertices */}
          {visual.vertices.map((name, idx) => {
            const [cx, cy] = coords[idx];
            return (
              <g key={`v-${name}`}>
                <circle
                  cx={cx}
                  cy={cy}
                  r="16"
                  className="fill-white stroke-blue-600 dark:fill-slate-900 dark:stroke-blue-400"
                  strokeWidth="2.2"
                />
                <text
                  x={cx}
                  y={cy + 4}
                  textAnchor="middle"
                  className="fill-slate-900 text-xs font-bold dark:fill-slate-100"
                >
                  {name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      {renderCaption(visual.caption)}
    </figure>
  );
}

export function QuestionVisual({ visual, className }: QuestionVisualProps) {
  return (
    <div className={className}>
      {(() => {
        switch (visual.kind) {
          case 'table':
            return <TableRenderer visual={visual} />;
          case 'variation_table':
            return <VariationTableRenderer visual={visual} />;
          case 'cone':
            return <ConeRenderer visual={visual} />;
          case 'parabola':
            return <ParabolaRenderer visual={visual} />;
          case 'pyramid':
            return <PyramidRenderer visual={visual} />;
          case 'box':
            return <BoxRenderer visual={visual} />;
          case 'derivative_graph':
            return <DerivativeGraphRenderer visual={visual} />;
          case 'grid':
            return <GridRenderer visual={visual} />;
          case 'weighted_graph':
            return <WeightedGraphRenderer visual={visual} />;
        }
      })()}
    </div>
  );
}
