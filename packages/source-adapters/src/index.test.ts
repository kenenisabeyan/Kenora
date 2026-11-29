import { describe, it, expect } from "vitest";
import {
  SourceAdapterRegistry,
  IetfRfcSourceAdapter,
  W3cStandardsSourceAdapter,
  GitHubSourceAdapter,
  GenericWebAdapter,
  ArxivSourceAdapter,
  NvdAdvisorySourceAdapter,
  RssFeedAdapter,
  ISourceAdapter,
} from "./index";

describe("SourceAdapterRegistry & Institutional Tier-1 Adapters", () => {
  describe("SourceAdapterRegistry", () => {
    it("should register all 7 default source adapters", () => {
      const registry = new SourceAdapterRegistry();
      const types = registry.listRegisteredTypes();

      expect(types).toHaveLength(7);
      expect(types).toContain("github");
      expect(types).toContain("generic");
      expect(types).toContain("arxiv");
      expect(types).toContain("nvd_advisory");
      expect(types).toContain("rss_feed");
      expect(types).toContain("ietf_rfc");
      expect(types).toContain("w3c_standards");
    });

    it("should look up registered adapters by type", () => {
      const registry = new SourceAdapterRegistry();

      const ietf = registry.get("ietf_rfc");
      expect(ietf).toBeDefined();
      expect(ietf?.adapterType).toBe("ietf_rfc");

      const w3c = registry.get("w3c_standards");
      expect(w3c).toBeDefined();
      expect(w3c?.adapterType).toBe("w3c_standards");

      const nonExistent = registry.get("unknown_protocol");
      expect(nonExistent).toBeUndefined();
    });

    it("should support registering custom source adapters", () => {
      const registry = new SourceAdapterRegistry();

      const mockCustomAdapter: ISourceAdapter = {
        adapterType: "custom_institutional_feed",
        getCapabilities: () => ({
          supportsRealtime: true,
          supportsHistoricalBackfill: true,
          supportsFullText: true,
          rateLimitPerMinute: 60,
        }),
        checkHealth: async () => ({
          status: "healthy",
          lastCheckedAt: new Date().toISOString(),
        }),
        fetchLatest: async () => [],
      };

      registry.register(mockCustomAdapter);
      expect(registry.listRegisteredTypes()).toContain("custom_institutional_feed");
      expect(registry.get("custom_institutional_feed")).toBe(mockCustomAdapter);
    });
  });

  describe("IetfRfcSourceAdapter (Tier-1 Authority)", () => {
    const adapter = new IetfRfcSourceAdapter();

    it("should declare correct capabilities and rate limits", () => {
      expect(adapter.adapterType).toBe("ietf_rfc");
      const caps = adapter.getCapabilities();
      expect(caps.supportsRealtime).toBe(false);
      expect(caps.supportsHistoricalBackfill).toBe(true);
      expect(caps.supportsFullText).toBe(true);
      expect(caps.rateLimitPerMinute).toBe(120);
    });

    it("should report healthy status", async () => {
      const health = await adapter.checkHealth();
      expect(health.status).toBe("healthy");
      expect(health.lastCheckedAt).toBeDefined();
    });

    it("should fetch authoritative RFC specifications with Tier-1 metadata", async () => {
      const items = await adapter.fetchLatest("https://datatracker.ietf.org/doc/rfc9114/");
      expect(items.length).toBeGreaterThan(0);

      const rfc9114 = items.find((i) => i.externalId === "RFC-9114");
      expect(rfc9114).toBeDefined();
      expect(rfc9114?.title).toContain("RFC 9114: HTTP/3");
      expect(rfc9114?.author).toBe("Internet Engineering Task Force (IETF)");
      expect(rfc9114?.metadata?.authorityTier).toBe(1);
      expect(rfc9114?.metadata?.status).toBe("PROPOSED_STANDARD");
      expect(rfc9114?.metadata?.obsoletes).toContain("RFC-7540");

      const rfc9000 = items.find((i) => i.externalId === "RFC-9000");
      expect(rfc9000).toBeDefined();
      expect(rfc9000?.title).toContain("QUIC");
      expect(rfc9000?.metadata?.authorityTier).toBe(1);
    });
  });

  describe("W3cStandardsSourceAdapter (Tier-1 Authority)", () => {
    const adapter = new W3cStandardsSourceAdapter();

    it("should declare correct capabilities and rate limits", () => {
      expect(adapter.adapterType).toBe("w3c_standards");
      const caps = adapter.getCapabilities();
      expect(caps.supportsRealtime).toBe(false);
      expect(caps.supportsHistoricalBackfill).toBe(true);
      expect(caps.supportsFullText).toBe(true);
      expect(caps.rateLimitPerMinute).toBe(90);
    });

    it("should report healthy status", async () => {
      const health = await adapter.checkHealth();
      expect(health.status).toBe("healthy");
      expect(health.lastCheckedAt).toBeDefined();
    });

    it("should fetch authoritative W3C standards with Tier-1 metadata", async () => {
      const items = await adapter.fetchLatest("https://www.w3.org/TR/webauthn-3/");
      expect(items.length).toBeGreaterThan(0);

      const webauthn = items.find((i) => i.externalId === "W3C-WEBAUTHN-3");
      expect(webauthn).toBeDefined();
      expect(webauthn?.title).toContain("Web Authentication");
      expect(webauthn?.author).toBe("World Wide Web Consortium (W3C)");
      expect(webauthn?.metadata?.authorityTier).toBe(1);
      expect(webauthn?.metadata?.workingGroup).toBe("Web Authentication Working Group");
      expect(webauthn?.metadata?.obsoletes).toContain("W3C-WEBAUTHN-2");

      const wasm = items.find((i) => i.externalId === "W3C-WASM-2");
      expect(wasm).toBeDefined();
      expect(wasm?.title).toContain("WebAssembly Core Specification 2.0");
      expect(wasm?.metadata?.authorityTier).toBe(1);
      expect(wasm?.metadata?.status).toBe("W3C_RECOMMENDATION");
    });
  });

  describe("Additional Standard Adapters Health & Capabilities", () => {
    it("should verify GitHub, Generic, Arxiv, NVD, and RSS adapters instantiate correctly", () => {
      const gh = new GitHubSourceAdapter();
      expect(gh.adapterType).toBe("github");
      expect(gh.getCapabilities().supportsRealtime).toBe(true);

      const web = new GenericWebAdapter();
      expect(web.adapterType).toBe("generic");

      const arxiv = new ArxivSourceAdapter();
      expect(arxiv.adapterType).toBe("arxiv");

      const nvd = new NvdAdvisorySourceAdapter();
      expect(nvd.adapterType).toBe("nvd_advisory");

      const rss = new RssFeedAdapter();
      expect(rss.adapterType).toBe("rss_feed");
    });
  });
});
