import { NextRequest } from "next/server";

export async function parseChallengeFormOrJson(req: NextRequest): Promise<{
  fields: Record<string, unknown>;
  imageFile: File | null;
}> {
  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("multipart/form-data")) {
    const formData = await req.formData();
    const fields: Record<string, unknown> = {};
    let imageFile: File | null = null;

    for (const [key, value] of formData.entries()) {
      if (key === "personImage" && value instanceof File && value.size > 0) {
        imageFile = value;
      } else if (typeof value === "string") {
        fields[key] = value;
      }
    }

    return { fields, imageFile };
  }

  const json = (await req.json()) as Record<string, unknown>;
  return { fields: json, imageFile: null };
}
