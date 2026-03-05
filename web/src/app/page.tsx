import { ArrowRight, LucideGithub } from "lucide-react";
import Image from "next/image";
import { STEPS, PROVIDERS, CONFIG_ROWS } from "./data";

export default function Home() {
  return (
    <div className="bg-black min-h-screen">
      {/* ━━━ NAVIGATION ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <nav className="fixed top-0 inset-x-0 z-[100] bg-black/80 backdrop-saturate-[180%] backdrop-blur-[20px] border-b border-white/10">
        <div className="max-w-[1080px] mx-auto px-6 flex items-center justify-between h-12">
          <a
            href="#"
            className="flex items-center gap-2.5 text-[#f5f5f7] no-underline"
          >
            <Image
              src="/ccproxy-logo.svg"
              alt="CCProxy"
              width={22}
              height={22}
            />
            <span className="text-[14px] font-semibold tracking-[-0.01em]">
              ccproxy
            </span>
          </a>
          <div className="flex items-center gap-7">
            {["How it works", "Providers", "Quick start"].map((label) => (
              <a
                key={label}
                href={`#${label.toLowerCase().replace(/ /g, "-")}`}
                className="text-[12px] text-[#a1a1a6] no-underline transition-colors duration-200 hover:text-white"
              >
                {label}
              </a>
            ))}
            <a
              href="https://github.com/himasnhu-at/ccproxy.git"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#a1a1a6] flex items-center gap-1.5 text-[12px] no-underline hover:text-white transition-colors"
            >
              <LucideGithub className="w-4 h-4" />
            </a>
          </div>
        </div>
      </nav>

      {/* ━━━ HERO SECTION ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-[120px] px-6 pb-[80px] overflow-hidden">
        {/* Background Glow */}
        <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[900px] h-[500px] pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(41,151,255,0.1)_0%,transparent_70%)] blur-[80px]" />

        <div className="relative z-10 text-center max-w-[720px]">
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[12px] text-[#a1a1a6] mb-8"
            style={{ animation: "fadeInUp 0.7s ease-out both" }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#30d158] inline-block" />
            Open Source · MIT Licensed
          </div>

          <h1
            className="text-[clamp(40px,7vw,72px)] font-bold leading-[1.08] tracking-[-0.04em] text-[#f5f5f7] mb-6"
            style={{ animation: "fadeInUp 0.7s ease-out 0.1s both" }}
          >
            Use Claude Code with{" "}
            <span className="bg-[linear-gradient(135deg,#2997ff,#bf5af2)] bg-clip-text text-transparent">
              any
            </span>{" "}
            AI provider.
          </h1>

          <p
            className="text-[clamp(16px,2.5vw,20px)] text-[#a1a1a6] leading-[1.6] max-w-[560px] mx-auto mb-10"
            style={{ animation: "fadeInUp 0.7s ease-out 0.2s both" }}
          >
            A lightweight proxy that translates Anthropic API requests into
            OpenAI&#8209;compatible format. OpenAI, Gemini, Ollama — one
            command, zero&nbsp;friction.
          </p>

          <div
            className="flex items-center justify-center gap-4 flex-wrap"
            style={{ animation: "fadeInUp 0.7s ease-out 0.3s both" }}
          >
            <a
              href="#quick-start"
              className="btn-primary flex items-center gap-2"
            >
              Get Started <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="https://www.npmjs.com/package/claudebox"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary flex items-center gap-2"
            >
              npm install
            </a>
          </div>
        </div>

        {/* Terminal */}
        <div
          className="relative z-10 max-w-[640px] w-full mt-16"
          style={{ animation: "fadeInUp 0.8s ease-out 0.5s both" }}
        >
          <div className="terminal-window">
            <div className="terminal-titlebar">
              <span className="terminal-dot bg-[#ff5f57]" />
              <span className="terminal-dot bg-[#febc2e]" />
              <span className="terminal-dot bg-[#28c840]" />
              <span className="ml-3 text-[12px] text-[#6e6e73]">Terminal</span>
            </div>
            <div className="terminal-content">
              <div className="text-[#6e6e73]">
                # Start Claude Code with the proxy
              </div>
              <div>
                <span className="text-[#30d158]">$</span>{" "}
                <span className="text-[#f5f5f7]">ccproxy</span>
              </div>
              <div className="text-[#6e6e73] mt-3">
                # Start the proxy server standalone
              </div>
              <div>
                <span className="text-[#30d158]">$</span>{" "}
                <span className="text-[#f5f5f7]">ccproxy</span>{" "}
                <span className="text-[#2997ff]">server</span>
              </div>
              <div className="text-[#6e6e73] mt-3">
                # View your current configuration
              </div>
              <div>
                <span className="text-[#30d158]">$</span>{" "}
                <span className="text-[#f5f5f7]">ccproxy</span>{" "}
                <span className="text-[#2997ff]">config</span>
                <span className="terminal-cursor" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* ━━━ HOW IT WORKS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section id="how-it-works" className="py-[120px] px-6">
        <div className="max-w-[1080px] mx-auto">
          <div className="text-center mb-16">
            <p className="section-label">How it works</p>
            <h2 className="section-heading">Transparent by design.</h2>
            <p className="section-desc mt-4 mx-auto">
              Five steps, zero configuration changes to Claude Code. The proxy
              handles everything silently.
            </p>
          </div>

          <div className="mb-20 max-w-[800px] mx-auto w-full aspect-square relative rounded-3xl overflow-hidden border border-white/10 shadow-[0_0_100px_rgba(41,151,255,0.1)]">
            <img
              src="/ccproxy-working.svg"
              alt="CCProxy Architecture Diagram"
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-4">
            {STEPS.map((s) => (
              <div key={s.num} className="glass-card p-7 text-center">
                <div className="w-12 h-12 rounded-[14px] bg-[#2997ff]/10 flex items-center justify-center mx-auto mb-4 text-[20px]">
                  {s.icon}
                </div>
                <div className="text-[11px] font-semibold text-[#2997ff] tracking-[0.08em] mb-1.5">
                  {s.num}
                </div>
                <h3 className="text-[16px] font-semibold text-[#f5f5f7] mb-2">
                  {s.title}
                </h3>
                <p className="text-[13px] text-[#6e6e73] leading-[1.55]">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* ━━━ PROVIDERS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section id="providers" className="py-[120px] px-6">
        <div className="max-w-[1080px] mx-auto">
          <div className="text-center mb-16">
            <p className="section-label">Providers</p>
            <h2 className="section-heading">Your model, your rules.</h2>
            <p className="section-desc mt-4 mx-auto">
              Switch between providers with a single flag. Each one is
              purpose-built for its ecosystem.
            </p>
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-5">
            {PROVIDERS.map((p) => (
              <div
                key={p.name}
                className="glass-card relative p-8 overflow-hidden"
              >
                {/* Top accent line */}
                <div
                  className="absolute top-0 inset-x-0 h-[2px] opacity-60"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${p.color}, transparent)`,
                  }}
                />

                <h3 className="text-[20px] font-semibold text-[#f5f5f7] mb-2">
                  {p.name}
                </h3>
                <p className="text-[14px] text-[#a1a1a6] leading-[1.6] mb-6">
                  {p.desc}
                </p>

                <div className="flex flex-col gap-2.5">
                  {[
                    { label: "Big model", value: p.big },
                    { label: "Small model", value: p.small },
                  ].map((m) => (
                    <div
                      key={m.label}
                      className="flex items-center justify-between"
                    >
                      <span className="text-[12px] text-[#6e6e73]">
                        {m.label}
                      </span>
                      <code className="text-[12px] font-mono bg-white/5 border border-white/10 rounded-md px-2.5 py-[3px] text-[#f5f5f7]">
                        {m.value}
                      </code>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* ━━━ QUICK START ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section id="quick-start" className="py-[120px] px-6">
        <div className="max-w-[680px] mx-auto">
          <div className="text-center mb-12">
            <p className="section-label">Quick start</p>
            <h2 className="section-heading">Up and running in seconds.</h2>
          </div>

          <div className="code-container">
            <code className="text-[#a1a1a6]">
              <div className="text-[#6e6e73]"># Install globally</div>
              <div>
                <span className="text-[#30d158]">npm</span> install -g
                claude-code-proxy
              </div>
              <br />
              <div className="text-[#6e6e73]"># Or use npx directly</div>
              <div>
                <span className="text-[#30d158]">npx</span> claude-code-proxy
              </div>
              <br />
              <div className="text-[#6e6e73]">
                # Start Claude Code (launches proxy + claude)
              </div>
              <div>
                <span className="text-[#30d158]">ccproxy</span>
              </div>
              <br />
              <div className="text-[#6e6e73]">
                # Start proxy server standalone
              </div>
              <div>
                <span className="text-[#30d158]">ccproxy</span>{" "}
                <span className="text-[#2997ff]">server</span>{" "}
                <span className="text-[#2997ff]">--provider</span>{" "}
                <span className="text-[#ff9f0a]">gemini</span>
              </div>
              <br />
              <div className="text-[#6e6e73]"># View current configuration</div>
              <div>
                <span className="text-[#30d158]">ccproxy</span>{" "}
                <span className="text-[#2997ff]">config</span>
              </div>
            </code>
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* ━━━ CONFIGURATION ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section id="configuration" className="py-[120px] px-6">
        <div className="max-w-[680px] mx-auto">
          <div className="text-center mb-12">
            <p className="section-label">Configuration</p>
            <h2 className="section-heading">Simple, flexible config.</h2>
            <p className="section-desc mt-4 mx-auto">
              Set via environment variables, CLI flags, or{" "}
              <code className="text-[14px] font-mono bg-white/5 border border-white/10 rounded-md px-2 py-0.5">
                ~/.ccproxy/config.json
              </code>
            </p>
          </div>

          <div className="rounded-2xl overflow-hidden border border-white/10 bg-white/[0.02]">
            <table className="config-table">
              <thead>
                <tr>
                  <th>Variable</th>
                  <th>Description</th>
                  <th>Default</th>
                </tr>
              </thead>
              <tbody>
                {CONFIG_ROWS.map((row) => (
                  <tr key={row.var}>
                    <td>
                      <span className="config-var">{row.var}</span>
                    </td>
                    <td>{row.desc}</td>
                    <td className="text-[#6e6e73]">{row.def}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* ━━━ FOOTER ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <footer className="py-16 px-6">
        <div className="max-w-[1080px] mx-auto flex flex-col items-center gap-5 text-center">
          <a
            href="#"
            className="flex items-center gap-2 text-[#f5f5f7] no-underline"
          >
            <Image
              src="/ccproxy-logo.svg"
              alt="CCProxy"
              width={18}
              height={18}
            />
            <span className="text-[14px] font-semibold">ccproxy</span>
          </a>
          <p className="text-[13px] text-[#6e6e73] max-w-[400px]">
            A TypeScript rewrite of{" "}
            <a
              href="https://github.com/1rgs/claude-code-proxy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#a1a1a6] no-underline hover:text-white transition-colors"
            >
              1rgs/claude-code-proxy
            </a>{" "}
            — no LiteLLM dependency, just a fast native proxy.
          </p>
          <div className="flex items-center gap-5">
            <a
              href="https://github.com/himasnhu-at/ccproxy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#6e6e73] hover:text-[#f5f5f7] transition-colors duration-200"
            >
              <LucideGithub className="w-5 h-5" />
            </a>
            <a
              href="https://www.npmjs.com/package/claudebox"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#6e6e73] hover:text-[#f5f5f7] transition-colors duration-200"
            >
              <Image src="/npm.svg" alt="CCProxy" width={40} height={40} />
            </a>
          </div>
          <p className="text-[12px] text-[#48484a]">
            MIT License · Built with Next.js
          </p>
        </div>
      </footer>
    </div>
  );
}
