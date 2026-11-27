const ConsolePanel = ({
  customInput,
  onInputChange,
  output,
  executionError,
  executionMeta,
  isRunning,
  onClear,
  fill = false,
}) => (
  <section
    aria-label="Output console"
    className={`flex flex-col bg-[#F6F3EC] text-[#23291E] ${
      fill ? "h-full min-h-0 flex-1" : "h-[250px] shrink-0 border-t border-[#DDD5C5] sm:h-[230px]"
    }`}
  >
    <div className="flex shrink-0 items-center justify-between border-b border-[#DDD5C5] bg-[#EFEAE0]/70 px-4 py-2.5 sm:px-5">
      <div>
        <h2 className="text-xs font-bold text-[#23291E]">Output console</h2>
        <p className="text-[10px] text-[#68705E]">Program input & execution result</p>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-[10px] font-semibold text-[#5C6652]">
          {isRunning ? "Executing..." : executionMeta ? executionMeta.status || "Completed" : "Ready"}
        </span>
        <button
          onClick={onClear}
          className="rounded-lg border border-[#CFC6B4] bg-[#FAF8F4] px-2.5 py-1 text-[10px] font-semibold text-[#4A5440] transition hover:border-[#4D642B]/50 hover:text-[#3F5322]"
        >
          Clear
        </button>
      </div>
    </div>

    <div className={`grid min-h-0 flex-1 grid-cols-1 md:grid-cols-2 ${fill ? "grid-rows-[1fr_2fr] md:grid-rows-1" : ""}`}>
      <div className="flex min-h-0 flex-col border-b border-[#DDD5C5] p-3 sm:p-4 md:border-b-0 md:border-r">
        <label htmlFor="stdin" className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.13em] text-[#4D642B]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#4D642B]" />
          Custom input <span className="font-medium normal-case tracking-normal text-[#7A8270]">(stdin)</span>
        </label>
        <textarea
          id="stdin"
          value={customInput}
          onChange={(e) => onInputChange(e.target.value)}
          placeholder="Enter input for your program..."
          className="min-h-0 flex-1 resize-none rounded-xl border border-[#CFC6B4] bg-[#FAF8F4] p-3 font-mono text-xs leading-5 text-[#23291E] outline-none placeholder:text-[#8A9280] focus:border-[#4D642B]"
        />
      </div>

      <div className="flex min-h-0 flex-col p-3 sm:p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.13em] text-[#3F5322]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5C7A33]" />
            Output
          </span>
          {executionMeta && <span className="text-[10px] text-[#7A8270]">Exit: {executionMeta.exitCode ?? "N/A"}</span>}
        </div>
        <div
          data-testid="console-output"
          className="min-h-0 flex-1 overflow-y-auto rounded-xl border border-[#CFC6B4] bg-[#FAF8F4] p-3 font-mono text-xs leading-5"
        >
          {isRunning ? (
            <p className="font-medium text-amber-700">Executing your code...</p>
          ) : (
            <>
              {output ? (
                <pre className="whitespace-pre-wrap wrap-break-words text-[#2C3E18]">{output}</pre>
              ) : (
                !executionError && <p className="text-[#8A9280]">Run your code to see the output here...</p>
              )}
              {executionError && <pre className="mt-2 whitespace-pre-wrap wrap-break-words text-rose-700">{executionError}</pre>}
              {executionMeta && (
                <div className="mt-3 border-t border-[#E3DCCD] pt-2 text-[10px] text-[#68705E]">
                  <p>Execution time: {executionMeta.executionTime ?? "N/A"}</p>
                  <p>Memory: {executionMeta.memory ?? "N/A"}</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  </section>
);

export default ConsolePanel;