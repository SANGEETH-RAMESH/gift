"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download, ExternalLink } from "lucide-react";
import { buildChallengeUrl } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface QrPreviewCardProps {
  title: string;
  uniqueCode: string;
  isActive: boolean;
  foregroundColor: string;
  backgroundColor: string;
  compact?: boolean;
}

export function QrPreviewCard({
  title,
  uniqueCode,
  isActive,
  foregroundColor,
  backgroundColor,
  compact = false,
}: QrPreviewCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const challengeUrl = buildChallengeUrl(uniqueCode || "santa-preview");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(
      challengeUrl,
      {
        width: 600,
        margin: 2,
        color: {
          dark: foregroundColor || "#14532d",
          light: backgroundColor || "#ffffff",
        },
        errorCorrectionLevel: "M",
      },
      (err, url) => {
        if (!err && active) {
          setQrDataUrl(url);
        }
      }
    );
    return () => {
      active = false;
    };
  }, [challengeUrl, foregroundColor, backgroundColor]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(challengeUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  }

  async function handleDownload() {
    const highResUrl = await QRCode.toDataURL(challengeUrl, {
      width: 1024,
      margin: 2,
      color: {
        dark: foregroundColor || "#14532d",
        light: backgroundColor || "#ffffff",
      },
      errorCorrectionLevel: "H",
    });

    const link = document.createElement("a");
    const safeFileTitle = (title || uniqueCode || "secret-santa-qr")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    link.href = highResUrl;
    link.download = `${safeFileTitle}-qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <Card className={compact ? "border-0 shadow-none" : ""}>
      <CardHeader className={compact ? "px-0 pt-0" : ""}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="truncate text-base">
              {title.trim() || "Untitled Challenge"}
            </CardTitle>
            <p className="mt-1 truncate text-xs text-slate-500">
              Code: <span className="font-mono">{uniqueCode || "pending"}</span>
            </p>
          </div>
          <Badge variant={isActive ? "success" : "secondary"}>
            {isActive ? "Active" : "Disabled"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className={compact ? "px-0 pb-0" : ""}>
        <div className="flex flex-col items-center rounded-2xl border border-slate-100 bg-slate-50/70 p-6">
          {qrDataUrl ? (
            <div
              className="overflow-hidden rounded-xl border border-slate-200 p-2 shadow-sm"
              style={{ backgroundColor: backgroundColor || "#ffffff" }}
            >
              <img
                src={qrDataUrl}
                alt={`QR Code for ${title || uniqueCode}`}
                className="h-52 w-52 object-contain"
              />
            </div>
          ) : (
            <div className="flex h-56 w-56 items-center justify-center rounded-xl bg-slate-100 text-xs text-slate-400">
              Generating QR...
            </div>
          )}

          <p className="mt-4 w-full truncate rounded-lg bg-white px-3 py-2 text-center font-mono text-xs text-slate-600 border border-slate-200">
            {challengeUrl}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Button type="button" variant="outline" onClick={handleCopy}>
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy URL
              </>
            )}
          </Button>
          <Button type="button" onClick={handleDownload}>
            <Download className="h-4 w-4" />
            Download PNG
          </Button>
        </div>

        <a
          href={challengeUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-3 flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500 hover:text-emerald-700"
        >
          Open challenge page
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </CardContent>
    </Card>
  );
}
