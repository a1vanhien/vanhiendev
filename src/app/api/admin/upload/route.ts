import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth-guards";
import { storeImageUpload, UploadError } from "@/lib/uploads/store-image";

/**
 * The image-upload endpoint.
 *
 * POST a `multipart/form-data` body with a `file` field; the stored file is
 * returned as `{ url, size }`.
 *
 * The session check is the authoritative one — the route sits outside the
 * `/admin` tree, so the layout gate does not apply to it.
 */
export async function POST(request: Request) {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let form: FormData;

  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload payload" }, { status: 400 });
  }

  const file = form.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file was provided" }, { status: 400 });
  }

  if (file.size === 0) {
    return NextResponse.json({ error: "The selected file is empty" }, { status: 400 });
  }

  try {
    const stored = await storeImageUpload(file);
    return NextResponse.json(stored);
  } catch (error) {
    if (error instanceof UploadError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { error: "The image could not be saved. Please try again." },
      { status: 500 },
    );
  }
}
