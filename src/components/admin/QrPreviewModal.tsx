"use client";

import React from "react";
import { Challenge } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { QrPreviewCard } from "./QrPreviewCard";

interface QrPreviewModalProps {
  challenge: Challenge | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QrPreviewModal({
  challenge,
  open,
  onOpenChange,
}: QrPreviewModalProps) {
  if (!challenge) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>QR Code Preview</DialogTitle>
          <DialogDescription>
            Download a high-resolution PNG or copy the challenge link to share.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-2">
          <QrPreviewCard
            compact
            title={challenge.title}
            uniqueCode={challenge.uniqueCode}
            isActive={challenge.isActive}
            foregroundColor={challenge.qrSettings?.foregroundColor || "#14532d"}
            backgroundColor={challenge.qrSettings?.backgroundColor || "#ffffff"}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
