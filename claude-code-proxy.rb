class ClaudeCodeProxy < Formula
  desc "Use Claude Code with any AI provider: OpenAI, Gemini, or Ollama"
  homepage "https://github.com/YOUR_USERNAME/claude-code-proxy"
  url "https://github.com/YOUR_USERNAME/claude-code-proxy/archive/refs/tags/v1.0.0.tar.gz"
  sha256 "REPLACE_WITH_ACTUAL_SHA256"
  license "MIT"

  depends_on "node"

  def install
    system "npm", "install", *Language::Node.std_npm_install_args(libexec)
    bin.install_symlink Dir["#{libexec}/bin/*"]
  end

  test do
    # Start server in background and check health endpoint
    port = free_port
    ENV["PORT"] = port.to_s
    ENV["PREFERRED_PROVIDER"] = "openai"
    ENV["OPENAI_API_KEY"] = "test"
    pid = fork { exec "#{bin}/claude-code-proxy" }
    sleep 2
    assert_match "ok", shell_output("curl -s http://localhost:#{port}/health")
  ensure
    Process.kill("TERM", pid)
  end
end
