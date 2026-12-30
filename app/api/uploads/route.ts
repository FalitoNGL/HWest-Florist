import { NextResponse, type NextRequest } from "next/server";
import { verifyAdminToken } from "@/lib/session";
import { SESSION_COOKIE } from "@/lib/session-token";
import { saveUpload, UploadError } from "@/lib/uploads";

function origin(request: NextRequest): string {
    const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const protocol = forwardedProto || request.nextUrl.protocol.replace(/:$/, "");
    const host = request.headers.get("host")?.trim();
    return host ? `${protocol}://${host}` : request.nextUrl.origin;
}

export async function POST(request: NextRequest) {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    if (!(await verifyAdminToken(token))) {
        return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
    }

    let form: FormData;
    try {
        form = await request.formData();
    } catch {
        return NextResponse.json({ error: "Permintaan bukan upload file." }, { status: 400 });
    }

    const file = form.get("file");
    if (!(file instanceof File)) {
        return NextResponse.json({ error: "Kirim satu foto dalam field 'file'." }, { status: 400 });
    }

    try {
        const result = await saveUpload(file, origin(request));
        return NextResponse.json({ url: result.url }, { status: 201 });
    } catch (error) {
        if (error instanceof UploadError) {
            return NextResponse.json({ error: error.message }, { status: error.status });
        }
        console.error("Upload gagal:", error);
        return NextResponse.json({ error: "Upload gagal." }, { status: 500 });
    }
}