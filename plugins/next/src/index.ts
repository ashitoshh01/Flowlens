import fs from "node:fs";
import path from "node:path";

interface NextConfig {
  webpack?: (config: any, context: any) => any;
  [key: string]: unknown;
}

/**
 * FlowLens Next.js Plugin
 *
 * Wraps your next.config to inject the FlowLens browser agent script
 * into every page during development. The agent is injected via a
 * custom webpack plugin that appends the script inline.
 */
export function withFlowLens(nextConfig: NextConfig = {}): NextConfig {
  // Only inject in development
  const isDev = process.env.NODE_ENV !== "production";

  if (!isDev) {
    return nextConfig;
  }

  // Try to find the compiled browser agent
  let agentScript = "";
  const possiblePaths = [
    // From the demo app's perspective (up to workspace root)
    path.resolve(process.cwd(), "../../packages/browser-agent/dist/agent.global.js"),
    path.resolve(process.cwd(), "../packages/browser-agent/dist/agent.global.js"),
    path.resolve(process.cwd(), "node_modules/@flowlens/browser-agent/dist/agent.global.js"),
  ];

  for (const p of possiblePaths) {
    try {
      if (fs.existsSync(p)) {
        agentScript = fs.readFileSync(p, "utf-8");
        break;
      }
    } catch {
      // Continue trying
    }
  }

  if (!agentScript) {
    console.warn(
      "\n⚠️  FlowLens: Could not find compiled browser agent.\n" +
        "   Run `pnpm build:agent` first to build the browser agent.\n"
    );
  }

  return {
    ...nextConfig,
    webpack: (config: any, context: any) => {
      // Apply user's webpack config first
      if (typeof nextConfig.webpack === "function") {
        config = nextConfig.webpack(config, context);
      }

      // Only inject on the client side
      if (!context.isServer && agentScript) {
        // Use webpack's BannerPlugin to inject our script into every entry
        const { webpack } = context;
        config.plugins.push(
          new webpack.BannerPlugin({
            banner: `
              (function() {
                if (typeof window !== 'undefined' && !window.__FLOWLENS_INJECTED__) {
                  window.__FLOWLENS_INJECTED__ = true;
                  var script = document.createElement('script');
                  script.textContent = ${JSON.stringify(agentScript)};
                  script.setAttribute('data-flowlens', 'true');
                  if (document.head) {
                    document.head.appendChild(script);
                  } else {
                    document.addEventListener('DOMContentLoaded', function() {
                      document.head.appendChild(script);
                    });
                  }
                }
              })();
            `,
            raw: true,
            entryOnly: true,
          })
        );
      }

      return config;
    },
  };
}

export default withFlowLens;
