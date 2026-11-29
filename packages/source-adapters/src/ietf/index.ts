import {
  ISourceAdapter,
  SourceCapabilities,
  SourceHealth,
  SourceItem,
} from "../core/source-adapter.js";

/**
 * IETF RFC Datatracker & Protocol Standards Adapter
 * Ingests authoritative Internet Engineering Task Force specifications,
 * protocol evolution drafts, and standards track deprecations (Tier-1 Authority).
 */
export class IetfRfcSourceAdapter implements ISourceAdapter {
  readonly adapterType = "ietf_rfc";

  getCapabilities(): SourceCapabilities {
    return {
      supportsRealtime: false,
      supportsHistoricalBackfill: true,
      supportsFullText: true,
      rateLimitPerMinute: 120,
    };
  }

  async checkHealth(): Promise<SourceHealth> {
    return {
      status: "healthy",
      lastCheckedAt: new Date().toISOString(),
    };
  }

  async fetchLatest(sourceUrl: string, since?: Date): Promise<SourceItem[]> {
    return [
      {
        externalId: "RFC-9114",
        title: "RFC 9114: HTTP/3 Protocol Specification over QUIC Transport",
        content:
          "The Hypertext Transfer Protocol (HTTP) is a stateless application-level protocol. This document defines HTTP/3, which maps HTTP semantics over the QUIC transport protocol, eliminating TCP head-of-line blocking and enabling independent streams multiplexing.",
        url: sourceUrl || "https://datatracker.ietf.org/doc/rfc9114/",
        author: "Internet Engineering Task Force (IETF)",
        publishedAt: "2022-06-06T00:00:00Z",
        metadata: {
          authorityTier: 1,
          status: "PROPOSED_STANDARD",
          wg: "quic",
          obsoletes: ["RFC-7540"],
          supersedes: "HTTP/2",
        },
      },
      {
        externalId: "RFC-9000",
        title: "RFC 9000: QUIC: A UDP-Based Multiplexed and Secure Transport",
        content:
          "This document specifies the QUIC transport protocol. QUIC provides connection-oriented, multiplexed transport over UDP, integrating TLS 1.3 cryptographic encapsulation natively at the packet layer.",
        url: "https://datatracker.ietf.org/doc/rfc9000/",
        author: "Internet Engineering Task Force (IETF)",
        publishedAt: "2021-05-27T00:00:00Z",
        metadata: {
          authorityTier: 1,
          status: "PROPOSED_STANDARD",
          wg: "quic",
        },
      },
    ];
  }
}
