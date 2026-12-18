"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ImagePlus,
  Loader2,
  Palette,
  RefreshCw,
  Save,
  Sparkles,
  User,
} from "lucide-react";
import {
  ApiError,
  createAdminChallenge,
  updateAdminChallenge,
} from "@/lib/api";
import { resolveImageUrl } from "@/lib/utils";
import { ChallengeFormValues, challengeFormSchema } from "@/lib/validations";
import { Challenge } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { QrPreviewCard } from "./QrPreviewCard";

interface ChallengeFormProps {
  mode: "create" | "edit";
  initialChallenge?: Challenge;
}

function generateRandomCode(): string {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  let suffix = "";
  for (let i = 0; i < 8; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `santa-${suffix}`;
}

export function ChallengeForm({ mode, initialChallenge }: ChallengeFormProps) {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(
    initialChallenge?.personImage
      ? resolveImageUrl(initialChallenge.personImage)
      : ""
  );
  const [fileError, setFileError] = useState<string>("");
  const [submitError, setSubmitError] = useState<string>("");

  const defaultUniqueCode = useMemo(
    () => initialChallenge?.uniqueCode || generateRandomCode(),
    [initialChallenge?.uniqueCode]
  );

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ChallengeFormValues>({
    resolver: zodResolver(challengeFormSchema),
    defaultValues: {
      title: initialChallenge?.title || "",
      uniqueCode: defaultUniqueCode,
      isActive: initialChallenge?.isActive ?? true,
      personName: initialChallenge?.personName || "",
      designation: initialChallenge?.designation || "",
      department: initialChallenge?.department || "",
      clues: [
        {
          clueNumber: 1,
          clueText: initialChallenge?.clues?.[0]?.clueText || "",
          expectedAnswer: initialChallenge?.clues?.[0]?.expectedAnswer || "",
        },
        {
          clueNumber: 2,
          clueText: initialChallenge?.clues?.[1]?.clueText || "",
          expectedAnswer: initialChallenge?.clues?.[1]?.expectedAnswer || "",
        },
        {
          clueNumber: 3,
          clueText: initialChallenge?.clues?.[2]?.clueText || "",
          expectedAnswer: initialChallenge?.clues?.[2]?.expectedAnswer || "",
        },
      ],
      successMessage:
        initialChallenge?.successMessage ||
        "Congratulations! You found me! 🎉",
      failureMessage:
        initialChallenge?.failureMessage ||
        "Better luck next Christmas! Time to pay closer attention to your friends!",
      allowRetry: initialChallenge?.allowRetry ?? true,
      qrSettings: {
        foregroundColor:
          initialChallenge?.qrSettings?.foregroundColor || "#14532d",
        backgroundColor:
          initialChallenge?.qrSettings?.backgroundColor || "#ffffff",
      },
    },
  });

  const watchedTitle = watch("title");
  const watchedCode = watch("uniqueCode");
  const watchedActive = watch("isActive");
  const watchedFg = watch("qrSettings.foregroundColor");
  const watchedBg = watch("qrSettings.backgroundColor");

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFileError("");
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setFileError("Please upload a JPG, PNG, or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFileError("Image must be 5MB or smaller.");
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function onSubmit(values: ChallengeFormValues) {
    setSubmitError("");
    setFileError("");

    if (mode === "create" && !selectedFile) {
      setFileError("Please upload a photograph of the Secret Santa person.");
      return;
    }

    const formData = new FormData();
    formData.append("title", values.title);
    formData.append("uniqueCode", values.uniqueCode);
    formData.append("isActive", String(values.isActive));
    formData.append("personName", values.personName);
    formData.append("designation", values.designation || "");
    formData.append("department", values.department || "");
    formData.append("clues", JSON.stringify(values.clues));
    formData.append("successMessage", values.successMessage);
    formData.append("failureMessage", values.failureMessage);
    formData.append("allowRetry", String(values.allowRetry));
    formData.append("qrSettings", JSON.stringify(values.qrSettings));

    if (selectedFile) {
      formData.append("personImage", selectedFile);
    } else if (initialChallenge?.personImage) {
      formData.append("personImage", initialChallenge.personImage);
    }

    try {
      if (mode === "create") {
        await createAdminChallenge(formData);
      } else if (initialChallenge) {
        await updateAdminChallenge(initialChallenge._id, formData);
      }
      router.push("/admin/challenges");
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        setSubmitError(err.message);
      } else {
        setSubmitError("Failed to save challenge. Please try again.");
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6 xl:grid-cols-12">
      <div className="space-y-6 xl:col-span-8">
        {submitError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {submitError}
          </div>
        )}

        {/* General & QR Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-emerald-700" />
              Challenge Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="title">Challenge Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., Marketing Team Gift #1"
                  {...register("title")}
                />
                {errors.title && (
                  <p className="text-xs text-red-600">{errors.title.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="uniqueCode">Unique QR Code ID *</Label>
                <div className="flex gap-2">
                  <Input
                    id="uniqueCode"
                    className="font-mono text-xs"
                    {...register("uniqueCode")}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    title="Regenerate unique code"
                    onClick={() =>
                      setValue("uniqueCode", generateRandomCode(), {
                        shouldValidate: true,
                      })
                    }
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
                {errors.uniqueCode && (
                  <p className="text-xs text-red-600">
                    {errors.uniqueCode.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-slate-800">
                  QR Code Status
                </p>
                <p className="text-xs text-slate-500">
                  Disabled QR codes display an inactive screen when scanned.
                </p>
              </div>
              <Controller
                name="isActive"
                control={control}
                render={({ field }) => (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-slate-600">
                      {field.value ? "Active" : "Disabled"}
                    </span>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </div>
                )}
              />
            </div>
          </CardContent>
        </Card>

        {/* Person Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <User className="h-4 w-4 text-emerald-700" />
              Secret Santa Person Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-6 sm:grid-cols-3">
              <div className="sm:col-span-1">
                <Label>Photograph * (JPG, PNG, WebP)</Label>
                <label className="mt-1.5 flex aspect-square cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 transition hover:border-emerald-500 hover:bg-emerald-50/30">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Person preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center px-3 text-center">
                      <ImagePlus className="mb-2 h-7 w-7 text-slate-400" />
                      <span className="text-xs font-medium text-slate-600">
                        Click to upload photo
                      </span>
                      <span className="mt-1 text-[11px] text-slate-400">
                        Max 5MB
                      </span>
                    </div>
                  )}
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                </label>
                {previewUrl && (
                  <p className="mt-1.5 text-center text-[11px] text-slate-500">
                    Click image to replace
                  </p>
                )}
                {fileError && (
                  <p className="mt-1 text-xs text-red-600">{fileError}</p>
                )}
              </div>

              <div className="space-y-4 sm:col-span-2">
                <div className="space-y-1.5">
                  <Label htmlFor="personName">Person&apos;s Full Name *</Label>
                  <Input
                    id="personName"
                    placeholder="Full name displayed on reveal"
                    {...register("personName")}
                  />
                  {errors.personName && (
                    <p className="text-xs text-red-600">
                      {errors.personName.message}
                    </p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="designation">Designation (Optional)</Label>
                    <Input
                      id="designation"
                      placeholder="e.g., Senior Designer"
                      {...register("designation")}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="department">Department (Optional)</Label>
                    <Input
                      id="department"
                      placeholder="e.g., Product"
                      {...register("department")}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="successMessage">Final Success Message *</Label>
                  <Input
                    id="successMessage"
                    {...register("successMessage")}
                  />
                  {errors.successMessage && (
                    <p className="text-xs text-red-600">
                      {errors.successMessage.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="failureMessage">Failure Message *</Label>
                  <Input
                    id="failureMessage"
                    {...register("failureMessage")}
                  />
                  {errors.failureMessage && (
                    <p className="text-xs text-red-600">
                      {errors.failureMessage.message}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-2.5">
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      Allow Try Again on Failure
                    </p>
                    <p className="text-xs text-slate-500">
                      Show a Try Again button if the user fails all 3 clues.
                    </p>
                  </div>
                  <Controller
                    name="allowRetry"
                    control={control}
                    render={({ field }) => (
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Three Clues */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Three Mystery Clues & Expected Answers
            </CardTitle>
            <p className="text-xs text-slate-500">
              Each clue has its own expected answer. Verification trims whitespace
              and ignores letter casing.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {([0, 1, 2] as const).map((index) => (
              <div
                key={index}
                className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center rounded-lg bg-emerald-900 px-2.5 py-1 text-xs font-semibold text-white">
                    Clue {index + 1} of 3
                  </span>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`clue-text-${index}`}>Clue Text *</Label>
                  <Textarea
                    id={`clue-text-${index}`}
                    placeholder={`Enter clue #${index + 1}...`}
                    {...register(`clues.${index}.clueText` as const)}
                  />
                  {errors.clues?.[index]?.clueText && (
                    <p className="text-xs text-red-600">
                      {errors.clues[index]?.clueText?.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`clue-answer-${index}`}>
                    Expected Answer (Person&apos;s Name) *
                  </Label>
                  <Input
                    id={`clue-answer-${index}`}
                    placeholder="Exact name expected for this clue"
                    {...register(`clues.${index}.expectedAnswer` as const)}
                  />
                  {errors.clues?.[index]?.expectedAnswer && (
                    <p className="text-xs text-red-600">
                      {errors.clues[index]?.expectedAnswer?.message}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* QR Color Customization */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Palette className="h-4 w-4 text-emerald-700" />
              QR Code Appearance
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="fgColor">QR Foreground Color</Label>
              <div className="flex items-center gap-2">
                <input
                  id="fgColor"
                  type="color"
                  value={watchedFg}
                  onChange={(e) =>
                    setValue("qrSettings.foregroundColor", e.target.value, {
                      shouldValidate: true,
                    })
                  }
                  className="h-10 w-12 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
                />
                <Input
                  className="font-mono text-xs"
                  {...register("qrSettings.foregroundColor")}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bgColor">QR Background Color</Label>
              <div className="flex items-center gap-2">
                <input
                  id="bgColor"
                  type="color"
                  value={watchedBg}
                  onChange={(e) =>
                    setValue("qrSettings.backgroundColor", e.target.value, {
                      shouldValidate: true,
                    })
                  }
                  className="h-10 w-12 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
                />
                <Input
                  className="font-mono text-xs"
                  {...register("qrSettings.backgroundColor")}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/admin/challenges")}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                {mode === "create" ? "Create QR Challenge" : "Save Changes"}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Live QR Preview Column */}
      <div className="xl:col-span-4">
        <div className="sticky top-6 space-y-4">
          <div className="px-1">
            <h3 className="text-sm font-semibold text-slate-900">
              Live QR Preview
            </h3>
            <p className="text-xs text-slate-500">
              Preview, copy, or download your QR code before or after saving.
            </p>
          </div>
          <QrPreviewCard
            title={watchedTitle}
            uniqueCode={watchedCode}
            isActive={watchedActive}
            foregroundColor={watchedFg}
            backgroundColor={watchedBg}
          />
        </div>
      </div>
    </form>
  );
}
